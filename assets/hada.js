/* THSL hada ground: purple bands with ordered-dither edges, silver glint on the light-to-dark seams,
   a light dark pass over the brightest silver, and a thin sparkle. Seeded, so it never changes between visits.
   Drawn by Labcoat from SD Pixie Rapp's mark-making. Copyright (c) 2026 SD Pixie Rapp. All rights reserved. */
window.THSL_hada = function (canvas, keepSel) {
  // Vertical bands in two purples, edges dithered with a 4x4 Bayer matrix, the same ground as the lab's Linktree.
  // Seeded, so the pattern is the same on every visit.
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function draw() {
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(1, Math.round(rect.width)), h = Math.max(1, Math.round(rect.height));
    var px = 4, cols = Math.ceil(w / px), rows = Math.ceil(h / px);
    canvas.width = cols; canvas.height = rows;
    var cr = canvas.getBoundingClientRect(), keep = [];
    (keepSel ? canvas.parentNode.querySelectorAll(keepSel) : []).forEach(function (el) {
      var r = el.getBoundingClientRect();
      var rng2 = document.createRange(); rng2.selectNodeContents(el); var tr = rng2.getBoundingClientRect();
      keep.push([tr.left - cr.left, tr.top - cr.top, tr.right - cr.left, tr.bottom - cr.top]);
    });
    function kf(X, Y) {
      var best = 0;
      for (var i = 0; i < keep.length; i++) {
        var k = keep[i], dx = Math.max(k[0] - X, 0, X - k[2]), dy = Math.max(k[1] - Y, 0, Y - k[3]);
        var f = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 36); if (f > best) best = f;
      }
      return best;
    }
    var cs = getComputedStyle(document.documentElement);
    var A = cs.getPropertyValue('--band-a').trim() || '#3d1580';
    var B = cs.getPropertyValue('--band-b').trim() || '#2b0c5e';
    var S1 = '#5f4f8f', S2 = '#9d97c2', S3 = '#e4e1f2', D = '#1a0938';
    var r = rng(57), waves = [];
    for (var k = 0; k < 5; k++) waves.push([0.05 + r() * 0.12, r() * 6.28, 0.3 + r() * 0.7, 0.004 + r() * 0.008, r() * 6.28]);
    // second field, same kind of bands, for the silver layer
    var r2 = rng(911), silver = [];
    for (var k = 0; k < 5; k++) silver.push([0.16 + r2() * 0.22, r2() * 6.28, 0.3 + r2() * 0.7, 0.008 + r2() * 0.016, r2() * 6.28]);
    for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
      var v = 0;
      for (var k = 0; k < waves.length; k++) { var q = waves[k]; v += q[2] * Math.sin(x * q[0] + q[1] + Math.sin(y * q[3] + q[4]) * 0.6); }
      v = (v / 2.6 + 1) / 2;
      var t = bayer[(y % 4) * 4 + (x % 4)] / 16;
      ctx.fillStyle = v > t * 0.5 + 0.38 ? A : B;
      // silver glint: brightest in the middle of each light-to-dark crossing, fading out to both sides,
      // so the bands read as a shine sliding over metal instead of as raised ridges
      var lvl = 0, kk = kf(x * px, y * px);
      var edge = 1 - Math.abs(v - 0.6) / 0.2;
      if (edge > 0) {
        var u = 0;
        for (var k = 0; k < silver.length; k++) { var q = silver[k]; u += q[2] * Math.sin(x * q[0] * 0.35 + q[1] + y * q[3] * 1.6 + Math.sin(y * q[3] + q[4]) * 0.6); }
        u = (u / 2.6 + 1) / 2;                      // slow variation so the glint brightens and fades along each edge
        var g = edge * edge * (0.45 + 0.75 * u);
        g *= 1 - 0.75 * kk;
        var t2 = bayer[((y + 2) % 4) * 4 + ((x + 1) % 4)] / 16;
        if (g > t2 * 0.9 + 0.12) { lvl = g > t2 * 0.6 + 0.62 ? 1 : (g > t2 * 0.7 + 0.36 ? 0.55 : 0); ctx.fillStyle = lvl === 1 ? S3 : (lvl ? S2 : S1); }
      }
      var nx = x / cols, ny = y / rows;
      var d = nx * 0.85 + ny * 0.55 - 0.62;                 // distance from the light's sweep line
      var sweep = Math.exp(-d * d / 0.045);
      var hsh = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; hsh = hsh - Math.floor(hsh);
      var p = (0.012 + 0.055 * sweep) * (1 - 0.85 * kk) * 0.67;   // cut by a third: sheen, not glitter
      if (hsh < p) ctx.fillStyle = hsh < p * 0.3 ? S3 : (hsh < p * 0.65 ? S2 : S1);
      // the opposite pass: a light scatter of the darkest value over the brightest silver
      if (lvl > 0) {
        var h2 = Math.sin(x * 39.3468 + y * 11.135) * 24634.6345; h2 = h2 - Math.floor(h2);
        if (h2 < 0.11 * lvl * (0.6 + 0.8 * sweep)) ctx.fillStyle = D;
      }
      ctx.fillRect(x, y, 1, 1);
    }
  }
  canvas.style.imageRendering = 'pixelated';
  draw();
  var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(draw, 150); });
};
