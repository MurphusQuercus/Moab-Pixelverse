// Moab Pixelverse — Zero-Build HD-2D WebGL Normal-Mapped Lighting, Dynamic Point Lights & Shader Water Reflections
// Inspired by *Octopath Traveler II*, *Sea of Stars*, and *Eastward*!
// Renders crisp 16-bit pixel-quantized GPU shaders on an offscreen WebGL canvas composited cleanly into MapEngine,
// with automatic untainted-DEM fallback for direct file:// opens and zero-error graceful fallback if WebGL is disabled.
window.MoabMap = window.MoabMap || {};

(function (ns) {
  const MAX_LIGHTS = 36;

  const VERT_SRC = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  // =========================================================================
  // SHADER 1: REAL-TIME 16-BIT WATER REFLECTIONS & FLOWING CAUSTICS
  // =========================================================================
  const WATER_FRAG_SRC = `
    precision mediump float;
    varying vec2 v_uv;
    uniform sampler2D u_water;
    uniform vec4 u_cam;      // cam.x, cam.y, cam.zoom, time
    uniform vec2 u_view;     // viewW, viewH
    uniform vec2 u_world;    // worldW, worldH
    uniform int u_mode;      // 0=morning, 1=noon, 2=sunset, 3=night
    uniform float u_wind;    // wind speed factor (0.7..2.2)

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    void main() {
      vec2 screenPx = v_uv * u_view;
      vec2 worldPos = (screenPx - u_view * 0.5) / u_cam.z + u_cam.xy;
      if (worldPos.x < 0.0 || worldPos.x > u_world.x || worldPos.y < 0.0 || worldPos.y > u_world.y) {
        discard;
      }

      // Snap to crisp 2-world-px pixel grid (*Sea of Stars* retro water reflections!)
      vec2 qPos = floor(worldPos * 0.5) * 2.0;
      vec2 wUv = qPos / u_world;
      vec4 wSample = texture2D(u_water, wUv);
      float mask = wSample.r;
      if (mask < 0.14) discard;

      vec2 flow = normalize((wSample.gb - 0.5) * 2.0 + vec2(0.001, 0.0));
      vec2 perp = vec2(-flow.y, flow.x);
      float depth = wSample.a;
      float t = u_cam.w * (0.85 + u_wind * 0.28);

      // Dual-frequency flow-aligned caustic shimmer
      float along = dot(qPos, flow);
      float across = dot(qPos, perp);
      float w1 = sin(along * 0.085 - t * 3.1 + sin(across * 0.16 + t * 1.4) * 1.6);
      float w2 = cos(along * 0.145 - t * 4.2 - across * 0.21);
      float caustic = smoothstep(0.35, 0.92, (w1 * 0.55 + w2 * 0.45));

      // Shimmering red-rock canyon & sky mirror bands along riverbanks!
      float rippleBand = sin(across * 0.24 + sin(along * 0.05 - t * 2.1) * 2.4);
      float shoreRefl = (1.0 - depth) * smoothstep(0.1, 0.85, rippleBand);

      // Crisp twinkling pixel water glints
      vec2 cell = floor(qPos / 6.0);
      float rnd = hash21(cell);
      float glint = step(0.955, rnd) * smoothstep(0.45, 0.95, sin(t * 4.8 + rnd * 40.0));

      vec3 col = vec3(0.55, 0.92, 0.98);
      float alpha = 0.0;

      if (u_mode == 0) {
        // Morning: crisp peach-gold dawn reflections & aqua caustics
        vec3 skyRefl = mix(vec3(0.42, 0.85, 0.96), vec3(1.0, 0.84, 0.58), shoreRefl);
        col = mix(skyRefl, vec3(1.0, 0.96, 0.84), glint);
        alpha = (caustic * 0.20 + shoreRefl * 0.22 + glint * 0.42) * mask;
      } else if (u_mode == 1) {
        // High Noon: luminous Sea-of-Stars aqua caustics & sunlit diamond glints + warm red-rock bank reflection
        vec3 baseRefl = mix(vec3(0.45, 0.90, 0.96), vec3(0.96, 0.62, 0.42), shoreRefl * 0.65);
        col = mix(baseRefl, vec3(1.0, 0.99, 0.92), glint);
        alpha = (caustic * 0.22 + shoreRefl * 0.16 + glint * 0.48) * mask;
      } else if (u_mode == 2) {
        // Moab Sunset: DRAMATIC glowing alpenglow orange-gold & crimson-rose canyon reflections in the river!
        vec3 sunsetMirror = mix(vec3(0.98, 0.52, 0.34), vec3(1.0, 0.86, 0.48), caustic);
        sunsetMirror = mix(sunsetMirror, vec3(0.72, 0.28, 0.54), (1.0 - caustic) * (1.0 - shoreRefl) * 0.45);
        col = mix(sunsetMirror, vec3(1.0, 0.96, 0.78), glint);
        alpha = (0.14 + caustic * 0.28 + shoreRefl * 0.26 + glint * 0.52) * mask;
      } else {
        // Starry Night: deep indigo silver moonlit ripples & shimmering reflected stars!
        vec3 moonCol = mix(vec3(0.32, 0.56, 0.88), vec3(0.76, 0.90, 1.0), caustic);
        col = mix(moonCol, vec3(0.95, 0.98, 1.0), glint);
        alpha = (caustic * 0.24 + shoreRefl * 0.10 + glint * 0.62) * mask;
      }

      gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.72));
    }
  `;

  // =========================================================================
  // SHADER 2: HD-2D NORMAL-MAPPED DIRECTIONAL SUN/MOON + DYNAMIC POINT LIGHTS
  //   u_pass == 0 -> Multiply Lightmap (real dot(N,L) cliff sculpting + cool shadows + point-light relief!)
  //   u_pass == 1 -> Screen/Additive Bloom (golden rim alpenglow + sun shafts + glowing lantern/neon/fire bloom!)
  // =========================================================================
  const LIGHT_FRAG_SRC = `
    precision mediump float;
    varying vec2 v_uv;
    uniform sampler2D u_normals;
    uniform vec4 u_cam;          // cam.x, cam.y, cam.zoom, time
    uniform vec2 u_view;         // viewW, viewH
    uniform vec2 u_world;        // worldW, worldH
    uniform int u_mode;          // 0=morning, 1=noon, 2=sunset, 3=night
    uniform int u_pass;          // 0=multiply lightmap, 1=additive bloom/rim
    uniform int u_lightCount;
    uniform vec4 u_lightPos[${MAX_LIGHTS}]; // x, y, radius, intensity
    uniform vec4 u_lightCol[${MAX_LIGHTS}]; // r, g, b, flickerSeed

    void main() {
      vec2 screenPx = v_uv * u_view;
      vec2 worldPos = (screenPx - u_view * 0.5) / u_cam.z + u_cam.xy;
      if (worldPos.x < 0.0 || worldPos.x > u_world.x || worldPos.y < 0.0 || worldPos.y > u_world.y) {
        if (u_pass == 0) {
          gl_FragColor = vec4(1.0, 1.0, 1.0, 1.0);
        } else {
          discard;
        }
        return;
      }

      // Snap normal sampling cleanly to 2-world-px pixel steps for crisp HD-2D lighting bands!
      vec2 qPos = floor(worldPos * 0.5) * 2.0;
      vec4 nTex = texture2D(u_normals, qPos / u_world);
      vec3 N = normalize(nTex.rgb * 2.0 - 1.0);
      float relief = nTex.a;

      // Directional sun/moon vector per time of day (Morning East -> Noon Overhead -> Sunset West -> Night Moon!)
      vec3 L = normalize(vec3(-0.36, -0.42, 0.83));
      vec3 ambCol = vec3(0.95, 0.94, 0.96);
      vec3 sunCol = vec3(0.14, 0.13, 0.10);
      vec3 rimCol = vec3(1.0, 0.92, 0.72);
      float rimPower = 0.0;

      if (u_mode == 0) {
        // Morning: Golden eastern sunrise raking across East-facing Moab Canyon walls & western shadow slopes!
        L = normalize(vec3(0.82, -0.26, 0.51));
        ambCol = vec3(0.84, 0.80, 0.91);
        sunCol = vec3(0.32, 0.25, 0.15);
        rimCol = vec3(1.0, 0.84, 0.54);
        rimPower = 0.22;
      } else if (u_mode == 1) {
        // High Noon: Crisp sculpted overhead desert sun with subtle cool-plum canyon contrast
        L = normalize(vec3(-0.38, -0.44, 0.81));
        ambCol = vec3(0.88, 0.86, 0.91);
        sunCol = vec3(0.22, 0.21, 0.17);
        rimCol = vec3(1.0, 0.94, 0.78);
        rimPower = 0.08;
      } else if (u_mode == 2) {
        // Moab Sunset: Low dramatic western red-gold sun blazing on cliffs + rich Octopath royal-plum shadows!
        L = normalize(vec3(-0.90, 0.22, 0.37));
        ambCol = vec3(0.68, 0.48, 0.64);
        sunCol = vec3(0.56, 0.32, 0.16);
        rimCol = vec3(1.0, 0.62, 0.26);
        rimPower = 0.36;
      } else {
        // Starry Night: Cool silver-indigo moonlight sculpting mesas while town lamps glow warmly!
        L = normalize(vec3(0.44, -0.58, 0.68));
        ambCol = vec3(0.34, 0.36, 0.58);
        sunCol = vec3(0.17, 0.22, 0.36);
        rimCol = vec3(0.58, 0.74, 1.0);
        rimPower = 0.14;
      }

      float ndl = clamp(dot(N, L), 0.0, 1.0);
      // Soft 4-step Octopath HD-2D cel-sculpted lighting curve blended with smooth normal falloff
      float celNdl = mix(ndl, floor(ndl * 4.5 + 0.35) / 4.5, 0.35);
      // Modulate relief so towering cliffs get bold directional sculpting while Downtown streets stay balanced!
      float effNdl = mix(0.68, celNdl, clamp(relief * 1.15, 0.24, 1.0));

      vec3 directLight = ambCol + sunCol * effNdl;

      // Accumulate dynamic normal-mapped GPU point lights (streetlamps, neon, campfires, burning shuttle/pit!)
      vec3 ptDiffuse = vec3(0.0);
      vec3 ptBloom = vec3(0.0);
      float t = u_cam.w;

      for (int i = 0; i < ${MAX_LIGHTS}; i++) {
        if (i >= u_lightCount) break;
        vec4 lp = u_lightPos[i];
        vec2 d = lp.xy - worldPos;
        float r = lp.z;
        float dist2 = dot(d, d);
        if (dist2 < r * r) {
          float dist = sqrt(dist2);
          float att = 1.0 - dist / r;
          att = att * att;
          vec4 lc = u_lightCol[i];
          float flick = 0.90 + 0.10 * sin(t * (3.8 + mod(lc.a, 4.0)) + lc.a * 11.3);
          vec3 pDir = normalize(vec3(d, 38.0));
          float pNdl = mix(0.62, clamp(dot(N, pDir), 0.0, 1.0), relief * 0.65);
          ptDiffuse += lc.rgb * (att * lp.w * flick * (0.65 + 0.55 * pNdl));
          ptBloom += lc.rgb * (att * att * lp.w * flick * 0.52);
        }
      }

      if (u_pass == 0) {
        // MULTIPLY LIGHTMAP: darkens shadow faces & night terrain, lifted cleanly back to bright warm light under lamps!
        vec3 finalMul = clamp(directLight + ptDiffuse * 0.95, vec3(0.28, 0.27, 0.44), vec3(1.18, 1.15, 1.12));
        gl_FragColor = vec4(finalMul, 1.0);
      } else {
        // SCREEN/ADDITIVE BLOOM PASS: glowing sandstone rim alpenglow + directional sun shafts + lantern/fire bloom!
        float rim = pow(clamp(ndl, 0.0, 1.0), 2.8) * smoothstep(0.42, 0.95, relief) * rimPower;
        vec3 bloom = rimCol * rim + ptBloom;

        // Subtle HD-2D directional golden sun-kiss shaft at Morning & Sunset
        if (u_mode == 2) {
          float sunGrad = pow(clamp(1.0 - length(v_uv - vec2(0.12, 0.22)) * 1.25, 0.0, 1.0), 2.0);
          bloom += vec3(1.0, 0.66, 0.32) * sunGrad * 0.16;
        } else if (u_mode == 0) {
          float dawnGrad = pow(clamp(1.0 - length(v_uv - vec2(0.88, 0.18)) * 1.35, 0.0, 1.0), 2.0);
          bloom += vec3(1.0, 0.86, 0.58) * dawnGrad * 0.14;
        }

        gl_FragColor = vec4(clamp(bloom, 0.0, 0.85), 1.0);
      }
    }
  `;

  class MoabHd2dWebGL {
    constructor() {
      this.canvas = document.createElement('canvas');
      this.gl = null;
      this.ready = false;
      this.enabled = true;
      this.normalsReady = false;
      this.waterReady = false;
      this.normalTex = null;
      this.waterTex = null;
      this.waterProg = null;
      this.lightProg = null;
      this.quadBuf = null;
      this.lightPosBuf = new Float32Array(MAX_LIGHTS * 4);
      this.lightColBuf = new Float32Array(MAX_LIGHTS * 4);
      this._w = 0;
      this._h = 0;
      this._init();
    }

    _compile(gl, type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    _link(gl, vsSrc, fsSrc) {
      const vs = this._compile(gl, gl.VERTEX_SHADER, vsSrc);
      const fs = this._compile(gl, gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;
      const p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        gl.deleteProgram(p);
        return null;
      }
      return p;
    }

    _createTex(gl, filter) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      return tex;
    }

    _buildFallbackDemNormals(gl) {
      // Pure untainted JS Uint8Array fallback synthesized from ns.DemElevation (works even on file://!)
      const dem = ns.DemElevation;
      if (!dem || !dem.sampleFeet) return false;
      const gw = 230;
      const gh = 301;
      const cell = 20;
      const data = new Uint8Array(gw * gh * 4);
      for (let y = 0; y < gh; y++) {
        for (let x = 0; x < gw; x++) {
          const wx = (x + 0.5) * cell;
          const wy = (y + 0.5) * cell;
          const sl = dem.sampleSlope(wx, wy, cell);
          const nx = -sl.dzdx * 1.8;
          const ny = -sl.dzdy * 1.8;
          const nz = 1.0;
          const inv = 1.0 / Math.hypot(nx, ny, nz);
          const idx = (y * gw + x) * 4;
          data[idx] = Math.max(0, Math.min(255, Math.round((nx * inv * 0.5 + 0.5) * 255)));
          data[idx + 1] = Math.max(0, Math.min(255, Math.round((ny * inv * 0.5 + 0.5) * 255)));
          data[idx + 2] = Math.max(0, Math.min(255, Math.round((nz * inv * 0.5 + 0.5) * 255)));
          data[idx + 3] = Math.max(64, Math.min(255, Math.round(70 + Math.min(185, sl.slopeMag * 95))));
        }
      }
      gl.bindTexture(gl.TEXTURE_2D, this.normalTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gw, gh, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      this.normalsReady = true;
      return true;
    }

    _init() {
      let gl = null;
      try {
        gl = this.canvas.getContext('webgl', {
          alpha: true,
          premultipliedAlpha: false,
          antialias: false,
          depth: false,
          stencil: false,
          preserveDrawingBuffer: false,
        });
      } catch {
        gl = null;
      }
      if (!gl) return;
      this.gl = gl;

      this.waterProg = this._link(gl, VERT_SRC, WATER_FRAG_SRC);
      this.lightProg = this._link(gl, VERT_SRC, LIGHT_FRAG_SRC);
      if (!this.waterProg || !this.lightProg) return;

      this.quadBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

      this.waterLocs = {
        pos: gl.getAttribLocation(this.waterProg, 'a_pos'),
        water: gl.getUniformLocation(this.waterProg, 'u_water'),
        cam: gl.getUniformLocation(this.waterProg, 'u_cam'),
        view: gl.getUniformLocation(this.waterProg, 'u_view'),
        world: gl.getUniformLocation(this.waterProg, 'u_world'),
        mode: gl.getUniformLocation(this.waterProg, 'u_mode'),
        wind: gl.getUniformLocation(this.waterProg, 'u_wind'),
      };
      this.lightLocs = {
        pos: gl.getAttribLocation(this.lightProg, 'a_pos'),
        normals: gl.getUniformLocation(this.lightProg, 'u_normals'),
        cam: gl.getUniformLocation(this.lightProg, 'u_cam'),
        view: gl.getUniformLocation(this.lightProg, 'u_view'),
        world: gl.getUniformLocation(this.lightProg, 'u_world'),
        mode: gl.getUniformLocation(this.lightProg, 'u_mode'),
        pass: gl.getUniformLocation(this.lightProg, 'u_pass'),
        lightCount: gl.getUniformLocation(this.lightProg, 'u_lightCount'),
        lightPos: gl.getUniformLocation(this.lightProg, 'u_lightPos'),
        lightCol: gl.getUniformLocation(this.lightProg, 'u_lightCol'),
      };

      this.normalTex = this._createTex(gl, gl.LINEAR);
      this.waterTex = this._createTex(gl, gl.LINEAR);
      this._buildFallbackDemNormals(gl);

      const nImg = new Image();
      nImg.onload = () => {
        try {
          gl.bindTexture(gl.TEXTURE_2D, this.normalTex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, nImg);
          this.normalsReady = true;
        } catch {
          // On restricted file:// origins, seamlessly keep untainted DemElevation normal map!
        }
      };
      nImg.src = 'src/data/hd2d_normals.png?v=100';

      const wImg = new Image();
      wImg.onload = () => {
        try {
          gl.bindTexture(gl.TEXTURE_2D, this.waterTex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, wImg);
          this.waterReady = true;
        } catch {
          this.waterReady = false;
        }
      };
      wImg.src = 'src/data/hd2d_water_mask.png?v=101';

      this.ready = true;
    }

    _ensureSize(viewW, viewH) {
      // Half-CSS-pixel / 1x CSS pixel cap keeps crisp 16-bit lighting & rock-solid 60 FPS on 4K & mobile!
      const rw = Math.max(160, Math.round(viewW));
      const rh = Math.max(160, Math.round(viewH));
      if (this._w !== rw || this._h !== rh) {
        this._w = rw;
        this._h = rh;
        this.canvas.width = rw;
        this.canvas.height = rh;
      }
      this.gl.viewport(0, 0, this._w, this._h);
    }

    _modeIndex(timeOfDay) {
      if (timeOfDay === 'morning') return 0;
      if (timeOfDay === 'sunset') return 2;
      if (timeOfDay === 'night') return 3;
      return 1;
    }

    renderWater(cam, viewW, viewH, t, timeOfDay, windFactor) {
      if (!this.ready || !this.enabled || !this.waterReady) return null;
      const gl = this.gl;
      this._ensureSize(viewW, viewH);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.BLEND);

      gl.useProgram(this.waterProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
      gl.enableVertexAttribArray(this.waterLocs.pos);
      gl.vertexAttribPointer(this.waterLocs.pos, 2, gl.FLOAT, false, 0, 0);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.waterTex);
      gl.uniform1i(this.waterLocs.water, 0);
      gl.uniform4f(this.waterLocs.cam, cam.x, cam.y, cam.zoom, t);
      gl.uniform2f(this.waterLocs.view, viewW, viewH);
      gl.uniform2f(this.waterLocs.world, ns.WORLD.width, ns.WORLD.height);
      gl.uniform1i(this.waterLocs.mode, this._modeIndex(timeOfDay));
      gl.uniform1f(this.waterLocs.wind, windFactor || 1.0);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return this.canvas;
    }

    _uploadLights(lights) {
      const count = Math.min(MAX_LIGHTS, lights ? lights.length : 0);
      for (let i = 0; i < count; i++) {
        const l = lights[i];
        const o = i * 4;
        this.lightPosBuf[o] = l.x;
        this.lightPosBuf[o + 1] = l.y;
        this.lightPosBuf[o + 2] = l.r;
        this.lightPosBuf[o + 3] = l.intensity;
        this.lightColBuf[o] = l.cr;
        this.lightColBuf[o + 1] = l.cg;
        this.lightColBuf[o + 2] = l.cb;
        this.lightColBuf[o + 3] = l.seed || i;
      }
      return count;
    }

    renderLightPass(passIdx, cam, viewW, viewH, t, timeOfDay, lights) {
      if (!this.ready || !this.enabled || !this.normalsReady) return null;
      const gl = this.gl;
      this._ensureSize(viewW, viewH);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.BLEND);

      gl.useProgram(this.lightProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
      gl.enableVertexAttribArray(this.lightLocs.pos);
      gl.vertexAttribPointer(this.lightLocs.pos, 2, gl.FLOAT, false, 0, 0);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.normalTex);
      gl.uniform1i(this.lightLocs.normals, 0);
      gl.uniform4f(this.lightLocs.cam, cam.x, cam.y, cam.zoom, t);
      gl.uniform2f(this.lightLocs.view, viewW, viewH);
      gl.uniform2f(this.lightLocs.world, ns.WORLD.width, ns.WORLD.height);
      gl.uniform1i(this.lightLocs.mode, this._modeIndex(timeOfDay));
      gl.uniform1i(this.lightLocs.pass, passIdx);

      const count = this._uploadLights(lights);
      gl.uniform1i(this.lightLocs.lightCount, count);
      if (count > 0) {
        gl.uniform4fv(this.lightLocs.lightPos, this.lightPosBuf);
        gl.uniform4fv(this.lightLocs.lightCol, this.lightColBuf);
      }

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return this.canvas;
    }
  }

  ns.MoabHd2dWebGL = MoabHd2dWebGL;
})(window.MoabMap);
