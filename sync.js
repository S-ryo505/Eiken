/* ========== 端末どうしの同期（まなドリと同じしくみ） ==========
   ・保存先：GitHub の非公開リポジトリ（まなドリと同じ manadori-data でOK）
     ここえいごの記録は kokoeigo/ フォルダに入れるので、まなドリ（data/）とはべつべつ
   ・中身はこの端末で gzip → AES-GCM(256bit) で暗号化してから送る
   ・鍵は家族の合言葉から PBKDF2(SHA-256, 60万回) で作る（まなドリと同じ作り方なので、同じ合言葉なら同じ鍵）
   ・版番号は GitHub のファイルの sha（ちがう版への上書きは GitHub が断る → 合体し直す）
   ・1人ぶん＝1ファイル（kokoeigo/p-<id>.bin） */
const SYNC_KEY = 'kokoeigo:sync';
const GH_ITER = 600000, GH_DIR = 'kokoeigo/', GH_CHECK = 'keycheck', GH_OK = 'kokoeigo-ok';
let SYNC = { ghr: '', ght: '', ghk: '', ghb: '', ghBase: '', revs: {}, h: {}, last: 0, err: '' };
let SYNC_LINK = null, SYNCING = null, SYNC_AGAIN = false, SYNC_TM = null, SYNC_STATE = '';
function loadSync() { try { const r = localStorage.getItem(SYNC_KEY); if (r) SYNC = Object.assign(SYNC, JSON.parse(r)); } catch (e) { } SYNC.revs = SYNC.revs || {}; SYNC.h = SYNC.h || {}; }
function saveSync() { try { localStorage.setItem(SYNC_KEY, JSON.stringify(SYNC)); } catch (e) { } }
function syncOn() { return !!(SYNC.ghr && SYNC.ght && SYNC.ghk); }
// 同じサイト（s-ryo505.github.io）の まなドリ で同期を設定ずみなら、その保存先と鍵を そのまま使える
function manadoriSync() { try { const m = JSON.parse(localStorage.getItem('manadori:sync') || 'null'); return m && m.ghr && m.ght && m.ghk ? m : null; } catch (e) { return null; } }

/* ---------- 暗号化 ---------- */
const b64e = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const b64d = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
async function ghDeriveKey(pass, repo) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode('manadori-sync:' + repo.toLowerCase()), iterations: GH_ITER }, base, { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  return b64e(new Uint8Array(await crypto.subtle.exportKey('raw', k)));
}
let GH_KEY = null;
async function ghKey() { if (!GH_KEY) GH_KEY = await crypto.subtle.importKey('raw', b64d(SYNC.ghk), 'AES-GCM', false, ['encrypt', 'decrypt']); return GH_KEY; }
async function gzipU8(u8, dir) {
  if (typeof CompressionStream === 'undefined') return null;
  const s = new Blob([u8]).stream().pipeThrough(dir === 'c' ? new CompressionStream('gzip') : new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
async function ghEnc(text) { // "MD1" + 方式(1byte) + iv(12) + 暗号文（まなドリと同じ形）
  let body = new TextEncoder().encode(text), z = 0; const g = await gzipU8(body, 'c'); if (g) { body = g; z = 1; }
  const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await ghKey(), body));
  const out = new Uint8Array(16 + ct.length); out.set([77, 68, 49, z]); out.set(iv, 4); out.set(ct, 16); return out;
}
async function ghDec(u8) {
  if (!(u8[0] === 77 && u8[1] === 68 && u8[2] === 49)) throw new Error('同期データの形式がちがいます');
  let pt; try { pt = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u8.subarray(4, 16) }, await ghKey(), u8.subarray(16))); }
  catch (e) { throw new Error('合言葉がちがいます（暗号を解けません）'); }
  if (u8[3] === 1) { const g = await gzipU8(pt, 'd'); if (!g) throw new Error('この端末のブラウザが古いため読めません'); pt = g; }
  return new TextDecoder().decode(pt);
}
function hashStr(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36) + ':' + s.length; }

/* ---------- GitHub とのやりとり ---------- */
async function ghFetch(path, opt, ms) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms || 30000);
  try {
    const r = await fetch((SYNC.ghBase || 'https://api.github.com') + path, Object.assign({ cache: 'no-store', signal: ac.signal }, opt || {},
      { headers: Object.assign({ 'Authorization': 'Bearer ' + SYNC.ght, 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, (opt && opt.headers) || {}) }));
    if (r.status === 401) throw new Error('鍵（トークン）が正しくないか、期限が切れています');
    if (r.status === 403 && r.headers.get('x-ratelimit-remaining') === '0') throw new Error('GitHubの回数制限です。しばらくしてからもう一度');
    return r;
  } catch (e) { if (e.name === 'AbortError') throw new Error('時間切れ（電波を確認してください）'); if (e instanceof TypeError) throw new Error('つながりません（電波を確認してください）'); throw e; }
  finally { clearTimeout(t); }
}
const ghRepoPath = () => '/repos/' + SYNC.ghr.split('/').map(encodeURIComponent).join('/');
async function ghList() {
  const r = await ghFetch(ghRepoPath() + '/git/trees/' + encodeURIComponent(SYNC.ghb || 'main') + '?recursive=1');
  if (r.status === 409 || r.status === 404) return {}; // まだ空のリポジトリ
  if (!r.ok) throw new Error('一覧を読めませんでした（' + r.status + '）');
  const j = await r.json(), out = {};
  (j.tree || []).forEach(e => { if (e.type === 'blob' && e.path.startsWith(GH_DIR) && e.path.endsWith('.bin')) out[e.path.slice(GH_DIR.length, -4)] = e.sha; });
  return out;
}
async function ghRead(sha, ms) {
  const r = await ghFetch(ghRepoPath() + '/git/blobs/' + sha, {}, ms);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('読めませんでした（' + r.status + '）');
  const j = await r.json();
  return ghDec(b64d(String(j.content || '').replace(/\s/g, '')));
}
async function ghWrite(name, base, data, ms) {
  const body = { message: 'kokoeigo ' + name, content: b64e(await ghEnc(data)), branch: SYNC.ghb || 'main' }; if (base) body.sha = base;
  const r = await ghFetch(ghRepoPath() + '/contents/' + GH_DIR + encodeURIComponent(name) + '.bin', { method: 'PUT', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }, ms || 60000);
  if (r.ok) { const j = await r.json(); return { ok: true, rev: j.content.sha }; }
  if (r.status === 409 || r.status === 422) return { conflict: true }; // ほかの端末が先に書いた
  if (r.status === 403 || r.status === 404) throw new Error('書きこむ権限がありません（トークンの権限「Contents：Read and write」を確認）');
  throw new Error('保存できませんでした（' + r.status + '）');
}
async function ghPing() {
  const r = await ghFetch(ghRepoPath());
  if (r.status === 404) throw new Error('リポジトリが見つかりません（名前・トークンの対象リポジトリを確認）');
  if (!r.ok) throw new Error('つながりません（' + r.status + '）');
  const j = await r.json(); SYNC.ghb = j.default_branch || 'main';
  if (j.private === false) throw new Error('このリポジトリは公開（Public）になっています。非公開（Private）のリポジトリを使ってください');
  if (j.permissions && j.permissions.push === false) throw new Error('書きこむ権限がありません（トークンの権限「Contents：Read and write」を確認）');
  const L = await ghList(); // 合言葉の確認：暗号化した目印ファイルを読めるか（なければ作る）
  if (L[GH_CHECK]) { if (await ghRead(L[GH_CHECK]) !== GH_OK) throw new Error('合言葉がちがいます'); }
  else { const w = await ghWrite(GH_CHECK, 0, GH_OK); if (!w.ok) throw new Error('最初の保存ができませんでした'); }
}

/* ---------- 2台の記録を合体する ----------
   ふえるだけの数（⭐・答えた数・日ごとの記録）は「多い方」、ことばは「あとで答えた方」、
   せってい・きせかえなどは「あとで変えた方」。リセットしたら、それより前の記録は使わない */
const maxBy = (x, y, f) => !x ? y : !y ? x : f(x) >= f(y) ? x : y;
function mergeNum(a, b) { const o = Object.assign({}, a || {}); for (const [k, v] of Object.entries(b || {})) o[k] = Math.max(o[k] || 0, v || 0); return o; }
function mergeDay(a, b) { // {d, n, ...}：日がちがえば新しい日、同じ日なら多い方
  if (!a) return b || null; if (!b) return a;
  if (a.d !== b.d) return a.d > b.d ? a : b;
  return (a.n || 0) > (b.n || 0) ? a : b;
}
function mergeProf(a, b) { // a：この端末、b：GitHub
  if (!b) return a; if (!a) return b;
  if ((a.ep || 0) !== (b.ep || 0)) return JSON.parse(JSON.stringify((a.ep || 0) > (b.ep || 0) ? a : b)); // 「きろくを けす」をした方が新しい
  const ua = a._u || {}, ub = b._u || {}, lw = k => (ua[k] || 0) > (ub[k] || 0) ? a : b; // 同じならGitHub側（先に送った方）
  const o = {};
  o.ep = a.ep || 0;
  o._u = mergeNum(ua, ub);
  o.name = lw('name').name || a.name || b.name;
  o.set = JSON.parse(JSON.stringify(lw('set').set || a.set || b.set)); o.rwBase = lw('set').rwBase;
  o.wear = (lw('look').wear || []).slice(); o.bg = lw('look').bg;
  o.review = JSON.parse(JSON.stringify(lw('review').review || []));
  // ⭐：もらった数・つかった数は ふえるだけ → 多い方
  o.earned = Math.max(a.earned || 0, b.earned || 0);
  const spent = Math.max((a.earned || 0) - (a.stars || 0), (b.earned || 0) - (b.stars || 0), 0);
  o.stars = Math.max(0, o.earned - spent);
  o.own = [...new Set([...(a.own || []), ...(b.own || [])])];
  // れんぞく日数
  const s = (a.lastDay || '') !== (b.lastDay || '') ? ((a.lastDay || '') > (b.lastDay || '') ? a : b) : ((a.streak || 0) >= (b.streak || 0) ? a : b);
  o.lastDay = s.lastDay; o.streak = s.streak; o.best = Math.max(a.best || 0, b.best || 0, o.streak || 0);
  o.lessonDay = [a.lessonDay || '', b.lessonDay || ''].sort().pop();
  o.days = mergeNum(a.days, b.days);
  o.bond = mergeNum(a.bond, b.bond);
  // ことば：あとで答えた方（時刻がなければ、答えた回数が多い方）
  o.words = {};
  for (const id of new Set([...Object.keys(a.words || {}), ...Object.keys(b.words || {})])) {
    const x = (a.words || {})[id], y = (b.words || {})[id];
    o.words[id] = !x ? y : !y ? x : (x.t || 0) !== (y.t || 0) ? ((x.t || 0) > (y.t || 0) ? x : y) : ((x.ok + x.ng) > (y.ok + y.ng) ? x : y);
  }
  // 日ごとの記録（グラフ・ごほうび用）
  o.log = {};
  for (const d of new Set([...Object.keys(a.log || {}), ...Object.keys(b.log || {})])) {
    const x = (a.log || {})[d], y = (b.log || {})[d];
    if (!x || !y) { o.log[d] = x || y; continue; }
    o.log[d] = { q: Math.max(x.q || 0, y.q || 0), ok: Math.max(x.ok || 0, y.ok || 0), ms: Math.max(x.ms || 0, y.ms || 0), st: Math.max(x.st || 0, y.st || 0), h: mergeNum(x.h, y.h) };
    const mm = Math.max(x.mm || 0, y.mm || 0); if (mm) o.log[d].mm = mm;
    const st = Math.max(x.set || 0, y.set || 0); if (st) o.log[d].set = st;
  }
  // きょうのワンセット：同じ日なら進んでいる方（同じならGitHub側＝2台で同じ問題）
  const ta = a.today, tb = b.today;
  o.today = !ta ? tb : !tb ? ta : ta.d !== tb.d ? (ta.d > tb.d ? ta : tb) : ((ta.st || 0) > (tb.st || 0) ? ta : tb);
  o.okw = mergeDay(a.okw, b.okw);
  o.mg = mergeDay(a.mg, b.mg); if (o.mg) o.mg = Object.assign({}, o.mg, { best: Math.max((a.mg || {}).best || 0, (b.mg || {}).best || 0) });
  // 声に出した ことば（その日の分）
  if ((a.spokeDay || '') !== (b.spokeDay || '')) { const x = (a.spokeDay || '') > (b.spokeDay || '') ? a : b; o.spokeDay = x.spokeDay; o.spoke = (x.spoke || []).slice(); }
  else { o.spokeDay = a.spokeDay; o.spoke = [...new Set([...(a.spoke || []), ...(b.spoke || [])])]; }
  // ミニテストの記録
  const mk = {}; [...(a.mock || []), ...(b.mock || [])].forEach(x => mk[JSON.stringify(x)] = x);
  o.mock = Object.values(mk).sort((x, y) => (x.d || '').localeCompare(y.d || '')).slice(-30);
  // きょうの なかま
  const bb = (a.bd || '') > (b.bd || '') ? a : b; o.bi = bb.bi; o.bd = bb.bd;
  // パパからの ごほうび：長い方。「わたした ✓」は あとで変えた方
  const ra = a.rw || [], rb = b.rw || [], rp = lw('rwp') === a ? ra : rb;
  o.rw = (ra.length >= rb.length ? ra : rb).map((x, i) => Object.assign({}, x, rp[i] ? { paid: !!rp[i].paid } : {}));
  // ママと えいご：おわった回は 長い方（同じなら あと）、チェックは あとで つけた方、開始日は あとで かえた方
  if (a.crs || b.crs) {
    const ca = a.crs || {}, cb = b.crs || {}, c = {};
    const sx = (ca.su || 0) > (cb.su || 0) ? ca : cb.start ? cb : ca; c.start = sx.start; c.su = Math.max(ca.su || 0, cb.su || 0);
    c.done = Object.assign({}, ca.done); for (const [k, v] of Object.entries(cb.done || {})) { const q = c.done[k]; if (!q || v.len > q.len || (v.len === q.len && (v.t || 0) > (q.t || 0))) c.done[k] = v; }
    c.skip = mergeNum(ca.skip, cb.skip);
    c.ck = JSON.parse(JSON.stringify(ca.ck || {})); for (const [n, m] of Object.entries(cb.ck || {})) { const t = c.ck[n] = c.ck[n] || {}; for (const [i, v] of Object.entries(m)) if (!t[i] || (v[1] || 0) > (t[i][1] || 0)) t[i] = v; }
    o.crs = c;
  }
  // そのほか（知らない項目）はこの端末の値
  for (const k of Object.keys(a)) if (!(k in o) && k !== '_h') o[k] = a[k];
  for (const k of Object.keys(b)) if (!(k in o) && k !== '_h') o[k] = b[k];
  return o;
}
// 「あとで変えた方」を決めるための、項目ごとの最終変更時刻（save のたびに app.js から よぶ）
const SECS = { name: P => P.name, set: P => [P.set, P.rwBase], look: P => [P.wear, P.bg], review: P => P.review, rwp: P => (P.rw || []).map(x => x.paid ? 1 : 0) };
function stampProf(P, quiet) {
  P._u = P._u || {}; P._h = P._h || {};
  for (const k in SECS) { const h = hashStr(JSON.stringify(SECS[k](P)) || ''); if (!quiet && P._h[k] !== undefined && P._h[k] !== h) P._u[k] = Date.now(); P._h[k] = h; }
}
const profOut = P => { const o = Object.assign({}, P); delete o._h; return o; };
const profEmpty = P => !P || (!P.name && !Object.keys(P.words || {}).length);

/* ---------- 同期の本体 ---------- */
// クイズ中は いま使っている人の記録を 書きかえない（終わってから合体する）
const syncIdle = () => ['home', 'welcome', 'settings', 'sync', 'sensei', 'sensei-doc', 'lesson'].includes(typeof SCR !== 'undefined' ? SCR : '');
function applyProf(id, m) {
  let P = root.profiles[id];
  if (!P) { P = root.profiles[id] = {}; }
  for (const k of Object.keys(P)) if (k !== '_h') delete P[k];
  Object.assign(P, JSON.parse(JSON.stringify(m)));
  fixProfile(P); stampProf(P, true);
}
async function syncProf(id, L, opt) {
  const name = 'p-' + id;
  let rev = L[name] || 0, remote = null;
  const busy = id === root.cur && !syncIdle();
  if (rev && rev !== SYNC.revs[name]) {
    if (busy) return 'later'; // ほかの端末の分は、クイズが おわってから
    const txt = await ghRead(rev); remote = txt ? JSON.parse(txt) : null;
  }
  let changed = false;
  for (let tries = 0; tries < 4; tries++) {
    if (remote) {
      const P = root.profiles[id], m = mergeProf(P ? profOut(P) : null, remote);
      if (JSON.stringify(m) !== JSON.stringify(P ? profOut(P) : null)) { applyProf(id, m); changed = true; }
      remote = null;
    }
    const P = root.profiles[id]; if (!P) return changed;
    if (!rev && profEmpty(P)) return changed; // からっぽの人は送らない
    const s = JSON.stringify(profOut(P)), h = hashStr(s);
    if (rev && h === SYNC.h[name]) { SYNC.revs[name] = rev; return changed; }
    const w = await ghWrite(name, rev, s);
    if (w.ok) { SYNC.revs[name] = w.rev; SYNC.h[name] = h; return changed; }
    // ほかの端末が先に書いた → 読みなおして合体
    const L2 = await ghList(); rev = L2[name] || 0;
    if (busy) return 'later';
    remote = rev ? JSON.parse(await ghRead(rev)) : null;
  }
  return changed;
}
async function syncNow(opt = {}) {
  if (!syncOn() || trial) return false;
  if (SYNCING) { SYNC_AGAIN = true; return SYNCING; }
  SYNCING = (async () => {
    let changed = false, later = false; SYNC_STATE = 'busy'; syncBadge();
    try {
      if (opt.mine !== false) save(true);
      const L = await ghList();
      const ids = new Set(Object.keys(root.profiles));
      Object.keys(L).forEach(n => { if (n.startsWith('p-')) ids.add(n.slice(2)); });
      for (const id of ids) {
        const r = await syncProf(id, L, opt);
        if (r === 'later') later = true; else if (r) changed = true;
      }
      // はじめてつないだ端末：からっぽの人しかいなければ、GitHubにいる人に切りかえる
      if (syncIdle() && profEmpty(root.profiles[root.cur])) {
        const other = Object.keys(root.profiles).find(id => id !== root.cur && !profEmpty(root.profiles[id]));
        if (other) { delete root.profiles[root.cur]; root.cur = other; changed = true; }
      }
      S = root.profiles[root.cur];
      save(true);
      SYNC.last = Date.now(); SYNC.err = ''; SYNC_STATE = 'ok';
    } catch (e) {
      SYNC.err = String(e.message || e); SYNC_STATE = 'err';
      if (opt.manual) toast('同期できませんでした：' + SYNC.err);
    } finally { saveSync(); syncBadge(); }
    if (later) syncSoon(15000);
    if (changed) syncRefresh();
    return changed;
  })();
  try { return await SYNCING; } finally { SYNCING = null; if (SYNC_AGAIN) { SYNC_AGAIN = false; syncSoon(1500); } }
}
function syncSoon(ms) {
  if (!syncOn() || trial) return;
  clearTimeout(SYNC_TM);
  SYNC_TM = setTimeout(() => { if (syncIdle()) syncNow(); else syncSoon(15000); }, ms == null ? 8000 : ms);
}
// ほかの端末の記録が入ったら、ホーム画面だけ描きなおす（ポップアップが出ているときは そのまま）
function syncRefresh() {
  if (typeof checkReward === 'function' && S && S.name) checkReward();
  if ($('#modal')) return;
  if (SCR === 'home' || SCR === 'welcome' || (SCR === 'sensei' && !LESSON && typeof sensei === 'function')) home();
  else if (SCR === 'settings') toast('☁️ ほかの端末の きろくを うけとりました');
}
function syncWhen() { if (!SYNC.last) return 'まだ同期していません'; const d = new Date(SYNC.last); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; }
function syncStatus() {
  if (SYNC_STATE === 'busy') return '🔄 同期中…';
  if (SYNC.err) return '⚠️ 同期できませんでした：' + esc(SYNC.err);
  return SYNC.last ? '✅ さいごの同期：' + syncWhen() : 'まだ同期していません';
}
function syncBadge() { const s = $('#syncst'); if (s) s.innerHTML = syncStatus(); }

/* ---------- 画面 ---------- */
// せってい画面に出す パネル（app.js の settings() から よぶ）
function syncPanelHTML() {
  if (!syncOn()) return DEBUG ? `<div class="panel"><b>☁️ 端末どうしの同期</b><p class="small">タブレットとスマホなど、2台以上で 同じきろくを 使うための せっていです。</p><button class="btn sm purple" id="syGo">☁️ 同期を せっていする</button></div>` : '';
  return `<div class="panel"><b>☁️ 端末どうしの同期</b><div class="small" id="syncst" style="margin:6px 0">${syncStatus()}</div>
    <button class="btn sm sub" id="syNow">いますぐ 同期</button>
    ${DEBUG ? `<p class="small">保存先：${esc(SYNC.ghr)}（kokoeigo フォルダ・暗号化あり）<br>アプリを ひらいた時・もんだいが おわった時・とじた時に 自動で同期します。</p>
    <div class="seg"><button id="syLink">ほかの端末をつなぐリンク</button><button id="syOff">この端末の同期をやめる</button></div>
    <p class="small">リンクには 合言葉は入っていません。家族の外には 送らないでください。</p>` : ''}</div>`;
}
function syncPanelBind() {
  const g = $('#syGo'); if (g) g.onclick = () => syncSetup();
  const n = $('#syNow'); if (n) n.onclick = () => syncNow({ manual: true }).then(c => { if (!SYNC.err) toast(c ? '同期しました（新しい きろくを うけとりました）' : '同期しました'); });
  const l = $('#syLink'); if (l) l.onclick = syncShareLink;
  const o = $('#syOff'); if (o) o.onclick = () => {
    if (!confirm('この端末の同期を やめますか？（きろくは この端末と GitHub の りょうほうに のこります）')) return;
    Object.assign(SYNC, { ghr: '', ght: '', ghk: '', ghb: '', revs: {}, h: {}, err: '', last: 0 }); GH_KEY = null; SYNC_STATE = ''; saveSync(); settings();
  };
}
function syncSetup() {
  const M = manadoriSync(), L = SYNC_LINK || {};
  show(`<div class="sub">${subHead('☁️ 端末どうしの同期', () => (window.SENSEI ? sensei() : S.name ? settings() : welcome()))}
   <div class="panel"><p class="small" style="margin-top:0">2台以上で 同じきろくを 使うための せっていです（おうちの人へ）。きろくは <b>この端末で暗号化</b>してから、GitHub の非公開リポジトリの <b>kokoeigo</b> フォルダに置きます。まなドリ（中学生の記録）とは べつのファイルです。</p></div>
   ${M && !L.r ? `<div class="panel" style="border:3px solid var(--mint)"><b>まなドリと同じ保存先で つなぐ（おすすめ）</b>
     <p class="small">この端末の まなドリは「${esc(M.ghr)}」に つながっています。合言葉を入れなくても、同じ鍵で つなげます。</p>
     <button class="btn mint" id="syM">この保存先で つなぐ</button></div>` : ''}
   <div class="panel" id="synccard"><b>${M && !L.r ? 'または 手で入れる' : '保存先を 入れる'}</b>
     ${L.r ? `<p class="small" style="color:var(--purple)">🔗 つなぐリンクから ひらきました。<b>家族の合言葉</b>を入れて「つなぐ」を おしてください。</p>` : ''}
     <div class="field"><label>リポジトリ名（例：S-ryo505/manadori-data）</label><input type="text" id="syr" value="${esc(L.r || '')}" placeholder="ユーザー名/リポジトリ名" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
     <div class="field"><label>鍵（トークン。github_pat_ で始まる長い文字）</label><input type="password" id="syt" value="${esc(L.t || '')}" placeholder="github_pat_…" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
     <div class="field"><label>家族の合言葉（まなドリと同じもの。全部の端末で同じ）</label><input type="password" id="syp" placeholder="8文字以上" autocomplete="off" autocapitalize="off"></div>
     <label class="small" style="display:block"><input type="checkbox" id="syShow"> 入力した文字を表示する</label>
     <button class="btn purple" id="sygo" style="margin-top:10px">つなぐ</button>
     <p class="small">合言葉を わすれると、GitHub に置いた きろくは だれにも読めなくなります（この端末の きろくは のこります）。</p></div></div>`);
  SCR = 'sync';
  $('#syShow').onchange = e => ['syt', 'syp'].forEach(i => $('#' + i).type = e.target.checked ? 'text' : 'password');
  $('#sygo').onclick = () => syncConnect($('#syr').value, $('#syt').value, $('#syp').value);
  const m = $('#syM'); if (m) m.onclick = () => syncConnect(M.ghr, M.ght, null, M.ghk, M.ghBase);
  if (L.r) setTimeout(() => { const p = $('#syp'); if (p) p.focus(); }, 300);
}
async function syncConnect(repo, token, pass, key, base) {
  repo = String(repo || '').trim().replace(/^https?:\/\/github\.com\//, '').replace(/\.git$/, '').replace(/\/+$/, ''); token = String(token || '').trim();
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) { toast('リポジトリ名は「ユーザー名/リポジトリ名」の形で入れてください'); return false; }
  if (!token) { toast('鍵（トークン）を入れてください'); return false; }
  if (!key && String(pass || '').length < 8) { toast('合言葉は8文字以上にしてください'); return false; }
  if (!(window.crypto && crypto.subtle)) { toast('このブラウザでは暗号化が使えません（https のページで開いてください）'); return false; }
  const btn = key ? $('#syM') : $('#sygo'); if (btn) { btn.disabled = true; btn.textContent = key ? 'つないでいます…' : '鍵を作っています…（数秒）'; }
  const old = JSON.parse(JSON.stringify(SYNC));
  try {
    Object.assign(SYNC, { ghr: repo, ght: token, ghBase: base || '', revs: {}, h: {}, err: '' }); GH_KEY = null;
    SYNC.ghk = key || await ghDeriveKey(pass, repo);
    if (btn) btn.textContent = 'つないでいます…';
    await ghPing();
  } catch (e) { SYNC = old; GH_KEY = null; if (btn) { btn.disabled = false; btn.textContent = key ? 'この保存先で つなぐ' : 'つなぐ'; } toast('つなげませんでした：' + e.message); return false; }
  SYNC_LINK = null; saveSync(); toast('つながりました。同期します…');
  await syncNow({ manual: true });
  if (!SYNC.err) toast('同期が かんりょうしました ☁️');
  home(); return true;
}
function syncLink() {
  const o = { r: SYNC.ghr, t: SYNC.ght }; if (SYNC.ghBase) o.b = SYNC.ghBase;
  return location.origin + location.pathname + '#sync=' + encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(o)))));
}
function syncShareLink() {
  const link = syncLink();
  if (navigator.share) { navigator.share({ title: 'ここえいご 同期のリンク', text: 'この端末で ひらいて、家族の合言葉を入れると、ここえいごの同期が つながります', url: link }).catch(() => { }); return; }
  (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(() => toast('リンクを コピーしました')).catch(() => prompt('このリンクを コピーしてください', link));
}
function syncFromHash() {
  const m = String(location.hash || '').match(/^#sync=(.+)$/); if (!m) return false;
  history.replaceState(null, '', location.pathname + location.search);
  let c; try { c = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1]))))); } catch (e) { toast('同期のリンクが 正しくありません'); return false; }
  SYNC_LINK = { r: c.r, t: c.t }; if (c.b) SYNC.ghBase = c.b;
  syncSetup(); toast('家族の合言葉を入れて「つなぐ」を おしてね'); return true;
}

/* ---------- いつ同期するか ---------- */
document.addEventListener('visibilitychange', () => {
  if (!syncOn()) return;
  if (document.visibilityState === 'hidden') syncNow(); // アプリを とじた／うらに まわした（クイズ中なら 送るだけ）
  else if (Date.now() - (SYNC.last || 0) > 20000 && syncIdle()) syncNow(); // もどってきた
});
window.addEventListener('online', () => syncSoon(1000));
function syncBoot() { loadSync(); if (!syncFromHash() && syncOn()) syncNow(); }
