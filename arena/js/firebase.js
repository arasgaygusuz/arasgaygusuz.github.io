// Çevrimiçi katman — Supabase (dosya adı eski; oyun kodu aynı kalsın diye Firebase RTDB uyumlu küçük bir katman)
// Desteklenen: database.ref('rooms/KOD[/alt/yol]') set/remove/once/on('value')/off/child,
// database.ref('globalLeaderboard') push + orderByChild/equalTo/startAt/limitToLast/once,
// auth.signInAnonymously(), auth.currentUser.uid, firebase.database.ServerValue.TIMESTAMP
// Yayınlanabilir (publishable) anahtar herkese açıktır; veriyi RLS korur. Gizli anahtar BURAYA YAZILMAZ.

const SUPABASE_URL = 'https://xvxrriyljnaxcpiogpjd.supabase.co';
const SUPABASE_KEY = 'sb_publishable_zS384f4jJtKmpiIRn1-Hbg_4r6aEZTO';

let sb = null;
let database = null;
let auth = null;
let isFirebaseInitialized = false;

// Room Management
let roomRef = null;
let playersRef = null;
let gameRef = null;

const firebase = { database: { ServerValue: { TIMESTAMP: { '.sv': 'timestamp' } } } };

function _zamanCoz(v) {
    if (v && typeof v === 'object') {
        if (v['.sv'] === 'timestamp') return Date.now();
        if (Array.isArray(v)) return v.map(_zamanCoz);
        const o = {};
        for (const k of Object.keys(v)) o[k] = _zamanCoz(v[k]);
        return o;
    }
    return v;
}

function _degerAl(kok, yol) {
    let v = kok;
    for (const k of yol) {
        if (v == null || typeof v !== 'object') return null;
        v = v[k];
    }
    return v === undefined ? null : v;
}

function _snapshot(v) {
    const d = v === undefined ? null : v;
    return { val: () => d, exists: () => d !== null };
}

// Oda başına tek realtime kanalı + önbellek
const _odalar = {};
function _odaKaydi(kod) {
    if (_odalar[kod]) return _odalar[kod];
    const k = { kod, veri: null, hazir: false, dinleyiciler: new Set(), kanal: null };
    k.kanal = sb.channel('oda-' + kod)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'arena_odalar', filter: 'kod=eq.' + kod }, (p) => {
            k.veri = p.eventType === 'DELETE' ? null : (p.new ? p.new.veri : null);
            k.hazir = true;
            _bildir(k);
        })
        .subscribe();
    _odalar[kod] = k;
    return k;
}

function _bildir(k) {
    for (const d of Array.from(k.dinleyiciler)) {
        const v = _degerAl(k.veri, d.yol);
        const s = JSON.stringify(v);
        if (d.son === s) continue;
        d.son = s;
        try { d.cb(_snapshot(v)); } catch (e) { console.error(e); }
    }
}

async function _odaOku(kod) {
    const { data, error } = await sb.from('arena_odalar').select('veri').eq('kod', kod).maybeSingle();
    if (error) throw error;
    return data ? data.veri : null;
}

class Ref {
    constructor(yol) { this.yol = yol; }
    child(p) { return new Ref(this.yol.concat(String(p).split('/').filter(Boolean))); }
    _oda() { return this.yol[0] === 'rooms' && this.yol.length >= 2; }
    _alt() { return this.yol.slice(2); }

    async once() {
        if (this._oda()) return _snapshot(_degerAl(await _odaOku(this.yol[1]), this._alt()));
        return _snapshot(null);
    }

    on(olay, cb) {
        if (this.yol.join('/') === '.info/connected') {
            setTimeout(() => cb(_snapshot(true)), 0);
            return cb;
        }
        if (!this._oda()) return cb;
        const k = _odaKaydi(this.yol[1]);
        const d = { yol: this._alt(), cb, son: undefined, ref: this };
        k.dinleyiciler.add(d);
        // RTDB gibi: ilk değer hemen gelir
        _odaOku(this.yol[1]).then((v) => {
            if (!k.hazir) { k.veri = v; k.hazir = true; }
            if (k.dinleyiciler.has(d)) {
                const val = _degerAl(k.veri, d.yol);
                const s = JSON.stringify(val);
                if (d.son !== s) { d.son = s; cb(_snapshot(val)); }
            }
        }).catch((e) => console.warn('oda okunamadı', e));
        return cb;
    }

    off() {
        if (!this._oda()) return;
        const k = _odalar[this.yol[1]];
        if (!k) return;
        for (const d of Array.from(k.dinleyiciler)) if (d.ref === this) k.dinleyiciler.delete(d);
        if (k.dinleyiciler.size === 0) { sb.removeChannel(k.kanal); delete _odalar[this.yol[1]]; }
    }

    async set(deger) {
        const v = _zamanCoz(deger);
        if (!this._oda()) throw new Error('desteklenmeyen yol');
        if (this.yol.length === 2) {
            const { error } = await sb.from('arena_odalar').upsert({ kod: this.yol[1], veri: v, guncelleme: new Date().toISOString() });
            if (error) throw error;
        } else {
            const { error } = await sb.rpc('arena_oda_yaz', { p_kod: this.yol[1], p_yol: this._alt(), p_deger: v });
            if (error) throw error;
        }
    }

    async remove() {
        if (!this._oda()) return;
        if (this.yol.length === 2) {
            const { error } = await sb.from('arena_odalar').delete().eq('kod', this.yol[1]);
            if (error) throw error;
        } else {
            const { error } = await sb.rpc('arena_oda_yaz', { p_kod: this.yol[1], p_yol: this._alt(), p_deger: null });
            if (error) throw error;
        }
    }

    async push(deger) {
        if (this.yol.join('/') !== 'globalLeaderboard') throw new Error('desteklenmeyen yol');
        await auth.signInAnonymously();
        const v = _zamanCoz(deger);
        const { error } = await sb.from('arena_skor').insert({
            oyuncular: v.players, kazanan: String(v.winner).slice(0, 40), soru_sayisi: v.questionCount, tarih: v.date,
        });
        if (error) throw error;
    }

    orderByChild(alan) { return new SkorSorgu(this, alan); }
}

class SkorSorgu {
    constructor(ref, alan) { this.ref = ref; this.alan = alan; this.esit = null; this.baslangic = null; this.adet = 100; }
    equalTo(v) { this.esit = v; return this; }
    startAt(v) { this.baslangic = v; return this; }
    limitToLast(n) { this.adet = n; return this; }
    async once() {
        let q = sb.from('arena_skor').select('id, oyuncular, kazanan, soru_sayisi, tarih, zaman');
        if (this.esit !== null) q = q.eq('tarih', this.esit);
        if (this.baslangic !== null) q = q.gte('tarih', this.baslangic);
        const { data, error } = await q.order('zaman', { ascending: false }).limit(this.adet);
        if (error) throw error;
        const o = {};
        for (const r of data || []) {
            o['k' + r.id] = {
                players: r.oyuncular, winner: r.kazanan, questionCount: r.soru_sayisi,
                timestamp: Date.parse(r.zaman), date: r.tarih,
            };
        }
        return _snapshot(o);
    }
}

function initializeFirebase() {
    try {
        sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
        database = { ref: (p) => new Ref(String(p).split('/').filter(Boolean)) };
        auth = {
            currentUser: null,
            async signInAnonymously() {
                const { data } = await sb.auth.getSession();
                let user = data.session && data.session.user;
                if (!user) {
                    const r = await sb.auth.signInAnonymously();
                    if (r.error || !r.data.user) throw r.error || new Error('anonim giriş olmadı');
                    user = r.data.user;
                }
                auth.currentUser = { uid: user.id };
                return auth.currentUser;
            },
        };

        database.ref('.info/connected').on('value', (snapshot) => {
            const connected = snapshot.val();
            updateConnectionStatus(connected, connected ? 'Çevrimiçi bağlı' : 'Bağlantı Kesildi');
            isFirebaseInitialized = connected;
        });

        console.log('☁️ Supabase katmanı hazır');
        return true;
    } catch (error) {
        console.error('❌ Çevrimiçi katman başlatılamadı:', error);
        updateConnectionStatus(false, 'Bağlantı Hatası');
        isFirebaseInitialized = false;
        return false;
    }
}

function updateConnectionStatus(connected, message) {
    const dot = document.getElementById('connection-dot');
    const text = document.getElementById('connection-text');

    if (dot && text) {
        if (connected) {
            dot.classList.add('connected');
            text.textContent = message || 'Bağlandı';
        } else {
            dot.classList.remove('connected');
            text.textContent = message || 'Bağlantı Kesildi';
        }
    }
}

// Export to global scope
window.initializeFirebase = initializeFirebase;
window.updateConnectionStatus = updateConnectionStatus;
window.isFirebaseInitialized = () => isFirebaseInitialized;
