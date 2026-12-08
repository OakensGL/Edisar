/* v0.5.9: smooth scrolling story text (STORY crawl, Chapter III ending crawl, credits).
   Before, every line was re-rasterized with fillText/strokeText at a fractional y each
   frame. The glyph rasterizer snaps glyphs to the device-pixel grid, so a ~0.65 px/frame
   scroll came out as 0, 1, 0, 1 device-pixel steps (measured), i.e. the text trembled.
   Now every line is rasterized once into its own offscreen bitmap at device resolution
   (same transform and shadow math as before), and each frame the bitmaps are blitted at
   the sub-pixel scroll offset with bilinear smoothing, each with its own edge-fade alpha. */
(() => {
  const { W } = SD;

  /* ---------- frame-time steadying ----------
     Real refresh is steady, but rAF timestamps jitter a little. Snap dt to the nearest
     refresh multiple when it is close; otherwise fall back to the raw dt (then let the
     caller's position catch-up handle it). */
  const clock = { ema: 1 / 60 };
  SD.steadyDt = function (dt) {
    if (!(dt > 0)) return 0;
    const c = clock;
    if (dt < 0.04) {
      c.ema += (dt - c.ema) * 0.05;
      const base = c.ema < 0.0062 ? 1 / 240 : c.ema < 0.0104 ? 1 / 144 : c.ema < 0.0139 ? 1 / 120 : c.ema < 0.025 ? 1 / 60 : c.ema < 0.04 ? 1 / 30 : c.ema;
      const k = Math.max(1, Math.round(dt / base));
      if (k <= 3 && Math.abs(dt - k * base) < 0.3 * base) return k * base;
    }
    return dt;
  };

  /* Position that follows targetPos at a constant speed (target's speed), so
     irregular frame timing does not change the per-frame scroll step, while staying
     within ~6 px of the true position (audio sync of the crawl). */
  SD.ScrollPos = class {
    constructor() { this.p = null; this.prevTarget = null; this.prevIdeal = 0; }
    reset() { this.p = null; this.prevTarget = null; }
    step(target, sdt) {
      if (this.p == null || this.prevTarget == null) { this.p = target; this.prevTarget = target; this.prevIdeal = 0; return this.p; }
      const ideal = Math.max(0, target - this.prevTarget);
      this.prevTarget = target;
      let adv = ideal;
      if (ideal > 0 && this.prevIdeal > 0) {
        const r = ideal / this.prevIdeal;
        if (r > 0.5 && r < 1.5) adv = this.prevIdeal + (ideal - this.prevIdeal) * 0.25;
      }
      this.prevIdeal = ideal > 0 ? ideal : this.prevIdeal;
      this.p += adv;
      const err = target - this.p;
      this.p += err * 0.04;
      if (Math.abs(target - this.p) > 6) this.p = target;
      return this.p;
    }
  };

  /* Each line is rasterized once (full opacity, with its shadow/stroke) into its own
     small bitmap at device resolution. Every frame the bitmaps are blitted at the
     sub-pixel scroll offset with bilinear smoothing, each with its own edge-fade alpha.
     That keeps the old per-line fade exactly, while the glyphs never get re-rasterized. */
  SD.ScrollText = class {
    /* lines: [{ y (block-local top, logical), x (logical centre), font, size, paint(ctx, x, y) }] */
    constructor(lines, fade, opt = {}) {
      this.lines = lines;
      this.fade = fade;
      this.centreFrac = opt.centreFrac == null ? 0.55 : opt.centreFrac;
      this.pad = opt.pad || 44;
      this.k = 0;
      for (const ln of lines) { ln.bmp = null; }
    }
    scale() { return (SD.view && SD.view.scale) || 1; }
    ensure() {
      const k = this.scale();
      if (this.k === k) return;
      this.k = k;
      for (const ln of this.lines) {
        const P = this.pad;
        const wLog = W, hLog = ln.size * 1.45 + P * 2;
        const c = SD.mkCanvas(Math.max(1, Math.round(wLog * k)), Math.max(1, Math.round(hLog * k)));
        const x = c.getContext('2d');
        x.setTransform(k, 0, 0, k, 0, 0);
        x.textAlign = 'center'; x.textBaseline = 'top';
        x.font = ln.font;
        ln.paint(x, ln.x, P);
        ln.bmp = c;
        ln.pad = P;
      }
    }
    /* topY: screen y (logical) where block-local y = 0 sits. */
    draw(g, topY) {
      this.ensure();
      const k = this.k;
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'high';
      for (const ln of this.lines) {
        const top = topY + ln.y;
        const e = this.fade(top + ln.size * this.centreFrac);
        if (e <= 0) continue;
        g.globalAlpha = Math.min(1, e);
        g.drawImage(ln.bmp, 0, (top - ln.pad) * k);
      }
      g.restore();
    }
  };
})();
