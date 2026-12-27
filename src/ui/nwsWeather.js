// Live National Weather Service (api.weather.gov) Moab Valley Weather & Desert Alerts Controller
// Zero-build, zero-API-key, cached in localStorage (15 min) with graceful offline/file:// fallback.
window.MoabMap = window.MoabMap || {};

(function (ns) {
  const CACHE_KEY = 'moab_pixel_nws_weather_v1';
  const CACHE_TTL_MS = 15 * 60 * 1000;
  const MOAB_LAT = 38.5733;
  const MOAB_LON = -109.5498;
  const STATION_ID = 'KCNY'; // Canyonlands Regional Airport (Moab, UT)

  function cToF(c) {
    if (c == null || Number.isNaN(Number(c))) return null;
    return Math.round((Number(c) * 9) / 5 + 32);
  }

  function kmhToMph(kmh) {
    if (kmh == null || Number.isNaN(Number(kmh))) return null;
    return Math.round(Number(kmh) * 0.621371);
  }

  function degToCompass(deg) {
    if (deg == null || Number.isNaN(Number(deg))) return '';
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(((Number(deg) % 360) / 45)) % 8];
  }

  function classifyCondition(desc, isDaytime) {
    const s = String(desc || '').toLowerCase();
    if (/thunder|storm|lightning/.test(s)) return { icon: '⛈', kind: 'storm', isRain: true, isSnow: false, isCloudy: true };
    if (/snow|sleet|flurr|blizzard|ice/.test(s)) return { icon: '❄', kind: 'snow', isRain: false, isSnow: true, isCloudy: true };
    if (/rain|shower|drizzle|sprinkle/.test(s)) return { icon: '🌧', kind: 'rain', isRain: true, isSnow: false, isCloudy: true };
    if (/wind|breez|gust|blow|dust|haze/.test(s)) return { icon: '💨', kind: 'windy', isRain: false, isSnow: false, isCloudy: false };
    if (/overcast|mostly cloudy|cloudy/.test(s)) return { icon: '☁', kind: 'cloudy', isRain: false, isSnow: false, isCloudy: true };
    if (/partly|few clouds|scattered|mostly clear/.test(s)) return { icon: isDaytime === false ? '🌙' : '⛅', kind: 'partly', isRain: false, isSnow: false, isCloudy: false };
    return { icon: isDaytime === false ? '🌙' : '☀', kind: 'clear', isRain: false, isSnow: false, isCloudy: false };
  }

  function parseWindMph(str) {
    const m = String(str || '').match(/(\d+)/g);
    if (!m || !m.length) return 6;
    return Number(m[m.length - 1]) || 6;
  }

  function loadCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      if (!obj || !obj.fetchedAt || Date.now() - obj.fetchedAt > CACHE_TTL_MS) return null;
      return obj;
    } catch {
      return null;
    }
  }

  function saveCache(data) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage errors
    }
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  class NwsWeatherController {
    constructor(opts) {
      this.opts = opts || {};
      this.onWeatherChange = this.opts.onWeatherChange;
      this.chipBtn = document.getElementById('weather-chip-btn');
      this.popover = document.getElementById('weather-popover');
      this.closeBtn = document.getElementById('weather-close-btn');
      this.refreshBtn = document.getElementById('weather-refresh-btn');
      this.bodyEl = document.getElementById('weather-popover-body');
      this.updatedEl = document.getElementById('weather-updated-label');

      this.state = {
        loading: false,
        live: false,
        tempF: null,
        desc: 'Moab Desert Sky',
        icon: '☀',
        kind: 'clear',
        windMph: 6,
        gustMph: null,
        windDir: 'SW',
        humidity: null,
        forecastTitle: '',
        forecastShort: '',
        forecastDetail: '',
        alerts: [],
        fetchedAt: 0,
        isDaytime: true,
        isRain: false,
        isSnow: false,
        isCloudy: false,
      };

      this._bindEvents();
      const cached = loadCache();
      if (cached) {
        this.state = { ...this.state, ...cached, loading: false };
        this._render();
        this._emit();
      } else {
        this._render();
        this.refresh(false);
      }
    }

    _bindEvents() {
      if (this.chipBtn) {
        this.chipBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (ns.sfx) ns.sfx.playClick();
          if (!this.popover) return;
          const willOpen = this.popover.classList.contains('hidden');
          this.popover.classList.toggle('hidden', !willOpen);
          this.chipBtn.setAttribute('aria-expanded', String(willOpen));
          this.chipBtn.classList.toggle('popover-open', willOpen);
        });
      }
      if (this.closeBtn) {
        this.closeBtn.addEventListener('click', () => {
          if (ns.sfx) ns.sfx.playClose();
          this.close();
        });
      }
      if (this.refreshBtn) {
        this.refreshBtn.addEventListener('click', () => {
          if (ns.sfx) ns.sfx.playClick();
          this.refresh(true);
        });
      }
      document.addEventListener('pointerdown', (e) => {
        if (!this.popover || this.popover.classList.contains('hidden')) return;
        const inPop = this.popover.contains(e.target);
        const onBtn = this.chipBtn && this.chipBtn.contains(e.target);
        if (!inPop && !onBtn) this.close();
      });
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') this.close();
      });
    }

    close() {
      if (this.popover) this.popover.classList.add('hidden');
      if (this.chipBtn) {
        this.chipBtn.setAttribute('aria-expanded', 'false');
        this.chipBtn.classList.remove('popover-open');
      }
    }

    _emit() {
      if (typeof this.onWeatherChange === 'function') {
        this.onWeatherChange({
          tempF: this.state.tempF,
          windMph: this.state.windMph || 6,
          gustMph: this.state.gustMph || 0,
          kind: this.state.kind,
          isWindy: (this.state.windMph || 0) >= 16 || (this.state.gustMph || 0) >= 24,
          isRain: Boolean(this.state.isRain),
          isSnow: Boolean(this.state.isSnow),
          isCloudy: Boolean(this.state.isCloudy),
          hasAlert: (this.state.alerts || []).length > 0,
        });
      }
    }

    async _fetchJson(url, timeoutMs) {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs || 9000) : null;
      try {
        const resp = await fetch(url, {
          headers: { Accept: 'application/geo+json, application/json' },
          signal: ctrl ? ctrl.signal : undefined,
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        return await resp.json();
      } finally {
        if (timer) clearTimeout(timer);
      }
    }

    async refresh(force) {
      if (this.state.loading) return;
      if (!force) {
        const cached = loadCache();
        if (cached) {
          this.state = { ...this.state, ...cached, loading: false };
          this._render();
          this._emit();
          return;
        }
      }
      this.state.loading = true;
      this._render();

      try {
        // Fetch latest KCNY airport observation, NWS point metadata, and active Moab alerts in parallel!
        const [obsRes, ptRes, alertRes] = await Promise.allSettled([
          this._fetchJson(`https://api.weather.gov/stations/${STATION_ID}/observations/latest`, 8500),
          this._fetchJson(`https://api.weather.gov/points/${MOAB_LAT},${MOAB_LON}`, 8500),
          this._fetchJson(`https://api.weather.gov/alerts/active?point=${MOAB_LAT},${MOAB_LON}`, 8500),
        ]);

        let tempF = null;
        let desc = '';
        let windMph = null;
        let gustMph = null;
        let windDir = '';
        let humidity = null;
        let isDaytime = true;

        if (obsRes.status === 'fulfilled' && obsRes.value && obsRes.value.properties) {
          const p = obsRes.value.properties;
          tempF = cToF(p.temperature && p.temperature.value);
          desc = p.textDescription || '';
          windMph = kmhToMph(p.windSpeed && p.windSpeed.value);
          gustMph = kmhToMph(p.windGust && p.windGust.value);
          windDir = degToCompass(p.windDirection && p.windDirection.value);
          if (p.relativeHumidity && p.relativeHumidity.value != null) {
            humidity = Math.round(Number(p.relativeHumidity.value));
          }
          if (p.icon && String(p.icon).includes('/night/')) isDaytime = false;
        }

        let forecastTitle = '';
        let forecastShort = '';
        let forecastDetail = '';
        if (ptRes.status === 'fulfilled' && ptRes.value && ptRes.value.properties && ptRes.value.properties.forecast) {
          try {
            const fc = await this._fetchJson(ptRes.value.properties.forecast, 8500);
            const first = fc && fc.properties && fc.properties.periods && fc.properties.periods[0];
            if (first) {
              forecastTitle = first.name || 'Today';
              forecastShort = first.shortForecast || '';
              forecastDetail = first.detailedForecast || '';
              if (tempF == null && first.temperature != null) tempF = Math.round(Number(first.temperature));
              if (!desc && forecastShort) desc = forecastShort;
              if (windMph == null && first.windSpeed) windMph = parseWindMph(first.windSpeed);
              if (!windDir && first.windDirection) windDir = first.windDirection;
              if (typeof first.isDaytime === 'boolean') isDaytime = first.isDaytime;
            }
          } catch {
            // Forecast optional if observation already succeeded
          }
        }

        const alerts = [];
        if (alertRes.status === 'fulfilled' && alertRes.value && Array.isArray(alertRes.value.features)) {
          for (const feat of alertRes.value.features.slice(0, 3)) {
            const pr = feat && feat.properties;
            if (!pr) continue;
            alerts.push({
              event: pr.event || 'Weather Alert',
              severity: pr.severity || 'Moderate',
              headline: pr.headline || pr.event || 'Active NWS Advisory for Moab',
              ends: pr.ends || pr.expires || '',
            });
          }
        }

        if (tempF == null && !desc) {
          throw new Error('NWS weather unavailable');
        }

        const cls = classifyCondition(desc || forecastShort, isDaytime);
        const nextState = {
          loading: false,
          live: true,
          tempF,
          desc: desc || forecastShort || 'Clear',
          icon: cls.icon,
          kind: cls.kind,
          windMph: windMph != null ? windMph : 6,
          gustMph,
          windDir: windDir || 'SW',
          humidity,
          forecastTitle: forecastTitle || 'Moab Forecast',
          forecastShort: forecastShort || desc || 'Desert skies',
          forecastDetail,
          alerts,
          fetchedAt: Date.now(),
          isDaytime,
          isRain: cls.isRain,
          isSnow: cls.isSnow,
          isCloudy: cls.isCloudy,
        };
        this.state = nextState;
        saveCache(nextState);
      } catch {
        this.state.loading = false;
        this.state.live = false;
      }

      this._render();
      this._emit();
    }

    _render() {
      const st = this.state;
      const hasAlert = st.alerts && st.alerts.length > 0;

      if (this.chipBtn) {
        const tempTxt = st.tempF != null ? `${st.tempF}°F` : (st.loading ? '…' : 'NWS');
        const windPart = st.live && st.windMph >= 15 ? ` · ${st.windMph}mph` : '';
        const alertBadge = hasAlert ? '<span class="weather-alert-dot" aria-label="Active weather alert">!</span>' : '';
        this.chipBtn.innerHTML = `<span class="weather-glyph" aria-hidden="true">${st.icon}</span><span class="weather-temp">${tempTxt}${windPart}</span>${alertBadge}`;
        this.chipBtn.classList.toggle('has-alert', hasAlert);
        this.chipBtn.title = hasAlert
          ? `Live Moab Weather (${tempTxt}, ${st.desc}) — Active Alert: ${st.alerts[0].event}`
          : st.live
            ? `Live Moab NWS Weather: ${tempTxt}, ${st.desc}, Wind ${st.windMph} mph ${st.windDir} — Click for forecast`
            : 'Moab Live NWS Weather — Click to view or refresh';
      }

      if (this.refreshBtn) {
        this.refreshBtn.disabled = Boolean(st.loading);
        this.refreshBtn.textContent = st.loading ? '…' : '↻ Live';
      }

      if (this.updatedEl) {
        if (st.loading) {
          this.updatedEl.textContent = 'Syncing…';
        } else if (st.live && st.fetchedAt) {
          const d = new Date(st.fetchedAt);
          this.updatedEl.textContent = `NWS · ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
        } else {
          this.updatedEl.textContent = 'NWS Moab';
        }
      }

      if (!this.bodyEl) return;
      if (!st.live) {
        this.bodyEl.innerHTML = `
          <div class="weather-offline-note">
            <strong>National Weather Service (Moab · KCNY)</strong><br/>
            ${st.loading ? 'Fetching live Moab conditions and desert alerts…' : 'Live weather temporarily offline. Click <strong>↻ Live</strong> to retry.'}
          </div>
        `;
        return;
      }

      const windStr = st.gustMph
        ? `${st.windDir} ${st.windMph} mph (gusts ${st.gustMph})`
        : `${st.windDir} ${st.windMph} mph`;
      const humStr = st.humidity != null ? `${st.humidity}%` : '—';

      let alertsHtml = '';
      if (hasAlert) {
        alertsHtml = st.alerts.map((a) => {
          const sev = String(a.severity || '').toLowerCase();
          const sevCls = sev === 'extreme' || sev === 'severe' ? 'severe' : 'advisory';
          return `
            <div class="weather-alert-box ${sevCls}">
              <div class="weather-alert-title">⚠ ${esc(a.event)}</div>
              <div class="weather-alert-headline">${esc(a.headline)}</div>
            </div>
          `;
        }).join('');
      } else {
        alertsHtml = `<div class="weather-clear-alerts">✓ No active NWS heat, wind, or flash-flood alerts for Moab</div>`;
      }

      this.bodyEl.innerHTML = `
        <div class="weather-hero-row">
          <div class="weather-hero-icon">${st.icon}</div>
          <div class="weather-hero-main">
            <div class="weather-hero-temp">${st.tempF != null ? `${st.tempF}°F` : '—'} <span class="weather-hero-cond">${esc(st.desc)}</span></div>
            <div class="weather-hero-station">Moab Valley · Canyonlands Field (KCNY)</div>
          </div>
        </div>
        <div class="weather-metrics-row">
          <div class="weather-metric"><span class="wm-lbl">WIND</span><span class="wm-val">${esc(windStr)}</span></div>
          <div class="weather-metric"><span class="wm-lbl">HUMIDITY</span><span class="wm-val">${esc(humStr)}</span></div>
        </div>
        ${st.forecastShort ? `
          <div class="weather-forecast-box">
            <div class="wf-head">${esc(st.forecastTitle)}</div>
            <div class="wf-text">${esc(st.forecastDetail || st.forecastShort)}</div>
          </div>
        ` : ''}
        ${alertsHtml}
      `;
    }
  }

  ns.NwsWeatherController = NwsWeatherController;
})(window.MoabMap);
