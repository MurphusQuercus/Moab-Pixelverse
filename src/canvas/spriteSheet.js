// Zero-Build Pixelorama Sprite-Sheet Preloader & Crisp Pixel-Snapped Animator for Moab Pixelverse
window.MoabMap = window.MoabMap || {};

(function (ns) {
  const images = {};
  const ready = {};

  function preloadAll() {
    const manifest = ns.SPRITE_MANIFEST || {};
    Object.keys(manifest).forEach((key) => {
      const cfg = manifest[key];
      if (!cfg || !cfg.src) return;
      const img = new Image();
      img.onload = () => {
        images[key] = img;
        ready[key] = true;
      };
      img.onerror = () => {
        ready[key] = false; // Graceful fallback to procedural sprites.js!
      };
      img.src = cfg.src;
    });
  }

  function isReady(key) {
    return !!ready[key] && !!images[key];
  }

  function drawAnimated(ctx, key, row, t, phase, x, y, opts) {
    if (!isReady(key)) return false;
    const cfg = ns.SPRITE_MANIFEST[key];
    const img = images[key];
    const o = opts || {};
    const fps = o.fps || cfg.fps || 8;
    const cols = cfg.cols || 1;
    const clampedRow = Math.max(0, Math.min((cfg.rows || 1) - 1, row | 0));
    const frameIdx = Math.floor(Math.abs((t || 0) * fps + (phase || 0) * cols)) % cols;

    const sx = frameIdx * cfg.frameW;
    const sy = clampedRow * cfg.frameH;
    const scale = o.scale || 1;
    const dw = Math.round(cfg.frameW * scale);
    const dh = Math.round(cfg.frameH * scale);
    const ax = o.anchorX != null ? o.anchorX : (cfg.anchorX != null ? cfg.anchorX : 0.5);
    const ay = o.anchorY != null ? o.anchorY : (cfg.anchorY != null ? cfg.anchorY : 0.5);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (o.alpha != null && o.alpha < 1) ctx.globalAlpha *= o.alpha;
    ctx.translate(Math.round(x), Math.round(y));
    if (o.rotation) ctx.rotate(o.rotation);
    const flipX = o.flipX ? -1 : 1;
    const flipY = o.flipY ? -1 : 1;
    if (flipX !== 1 || flipY !== 1) ctx.scale(flipX, flipY);
    ctx.drawImage(
      img,
      sx, sy, cfg.frameW, cfg.frameH,
      Math.round(-dw * ax), Math.round(-dh * ay), dw, dh
    );
    ctx.restore();
    return true;
  }

  preloadAll();

  ns.SpriteSheets = {
    isReady,
    drawAnimated,
    preloadAll,
  };
})(window.MoabMap);
