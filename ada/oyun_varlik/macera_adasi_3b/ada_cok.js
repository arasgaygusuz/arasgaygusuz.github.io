/* Çok oyunculu (Supabase Realtime, yalnız "broadcast"; veritabanı yok, hiçbir şey kaydedilmez).
   Gönderilen YALNIZ: rastgele oturum no, karakter no, konum, yön, hız. İsim, yazı, il/ilçe YOK (çocuk güvenliği).
   Gelen her veri katı doğrulanır (tür, aralık, sayı); geçersiz olan atılır. Dış betik yüklenmez: Phoenix kanal protokolü elle konuşulur. */
const KIMLIK = /^[0-9a-f]{8}$/;
const SINIR = { xz: 5000, y: 600, hiz: 30 };

export function cokOyuncuKur(ayar) {
  const ben = Array.from(crypto.getRandomValues(new Uint8Array(4)), b => b.toString(16).padStart(2, '0')).join('');
  const konu = 'realtime:' + ayar.kanal, uzak = new Map();
  let ws = null, ref = 1, hb = 0, deneme = 0, istenen = false, yenidenT = 0, sonYolla = 0, sonKonum = null;
  const ham = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
  const sayi = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= -a && v <= b;

  function gecerli(p) {
    if (!p || typeof p !== 'object') return null;
    if (typeof p.id !== 'string' || !KIMLIK.test(p.id) || p.id === ben) return null;
    if (!Number.isInteger(p.k) || p.k < 0 || p.k >= (ayar.karakterSayisi || 1)) return null;
    if (!sayi(p.x, SINIR.xz, SINIR.xz) || !sayi(p.z, SINIR.xz, SINIR.xz) || !sayi(p.y, SINIR.y, SINIR.y)) return null;
    if (!sayi(p.r, 10, 10) || !sayi(p.h, 0, SINIR.hiz)) return null;
    return { id: p.id, k: p.k, x: p.x, y: p.y, z: p.z, r: p.r, h: p.h };
  }
  function gelen(m) {
    if (m.topic !== konu || m.event !== 'broadcast' || !m.payload || m.payload.event !== 'p') return;
    const g = gecerli(m.payload.payload); if (!g) return;
    if (!uzak.has(g.id) && uzak.size >= (ayar.enCok || 12)) return;
    const o = uzak.get(g.id) || { id: g.id, ilk: true };
    Object.assign(o, g, { son: Date.now() }); uzak.set(g.id, o);
  }
  function ac() {
    istenen = true;
    if (ws || !ayar.url) return;
    try { ws = new WebSocket('wss://' + ayar.url + '/realtime/v1/websocket?apikey=' + encodeURIComponent(ayar.key) + '&vsn=1.0.0'); } catch (e) { ws = null; return; }
    ws.onopen = () => {
      deneme = 0;
      ham({ topic: konu, event: 'phx_join', payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } }, ref: String(ref++), join_ref: '1' });
      hb = setInterval(() => ham({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(ref++) }), 25000);
    };
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } gelen(m); };
    ws.onerror = () => {};
    ws.onclose = () => { clearInterval(hb); ws = null; if (istenen) { clearTimeout(yenidenT); yenidenT = setTimeout(ac, Math.min(30000, 1000 * Math.pow(2, deneme++))); } };
  }
  function kapat() { istenen = false; clearTimeout(yenidenT); clearInterval(hb); if (ws) { try { ws.close(); } catch (e) { } ws = null; } uzak.clear(); sonKonum = null; }
  /* Her karede çağır: hareket varsa saniyede ~4, durgunken 2 sn'de bir gönderir. */
  function gonder(d) {
    const t = Date.now(), r2 = v => Math.round(v * 100) / 100;
    const kipir = !sonKonum || Math.hypot(d.x - sonKonum.x, d.z - sonKonum.z) > 0.05 || Math.abs(d.yaw - sonKonum.yaw) > 0.05;
    if (t - sonYolla < (kipir ? 250 : 2000)) return;
    sonYolla = t; sonKonum = { x: d.x, z: d.z, yaw: d.yaw };
    ham({ topic: konu, event: 'broadcast', payload: { type: 'broadcast', event: 'p', payload: { id: ben, k: d.k, x: r2(d.x), y: r2(d.y), z: r2(d.z), r: r2(d.yaw), h: r2(d.hiz) } }, ref: String(ref++) });
  }
  function temizle(zamanAsimi) { const t = Date.now(); const dusen = []; uzak.forEach((o, id) => { if (t - o.son > (zamanAsimi || 8000)) { dusen.push(o); uzak.delete(id); } }); return dusen; }
  return { ben, ac, kapat, gonder, temizle, uzak, acikMi: () => !!(ws && ws.readyState === 1), gecerli, gelen };
}
