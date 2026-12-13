
(function () {
  function ciz(g, x, y, G) {
    const U = G / 30, L = 1.5 * G, ox = x + U, cy = y + G / 2;
    g.fillStyle = '#ffffff'; g.fillRect(x, y, U, G);
    g.fillStyle = '#E30A17'; g.fillRect(ox, y, L, G);
    const dx = ox + 0.5 * G, ix = dx + 0.0625 * G;
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(dx, cy, 0.25 * G, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#E30A17'; g.beginPath(); g.arc(ix, cy, 0.2 * G, 0, Math.PI * 2); g.fill();
    const yr = 0.125 * G, yx = (ix - 0.2 * G) + G / 3 + yr, ic = yr * 0.381966;
    g.fillStyle = '#ffffff'; g.beginPath();
    for (let i = 0; i < 10; i++) { const a = Math.PI + i * Math.PI / 5, r = i % 2 ? ic : yr; const px = yx + Math.cos(a) * r, py = cy + Math.sin(a) * r; i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.closePath(); g.fill();
  }
  window.TurkBayragi = { ciz, oran: { uckurluk: 1 / 30, boy: 1.5, ayX: 0.5, ayCap: 0.5, icCap: 0.4, icKayma: 0.0625, yildizCap: 0.25, yildizUzak: 1 / 3 } };
})();
