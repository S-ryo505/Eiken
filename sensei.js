/* ========== ママと えいご（おうち先生ページ） ==========
   sensei.html で ひらくと この画面になる。記録は 子どもの きろく（S.crs）に入るので、
   同期を つなげば タブレット・ママのスマホ・サブのタブレット どれでも 同じ進み具合になる */
const SESS = [
  { name: 'であう', icon: '👋', core: true, what: '今週の 文を 聞いて まねる' },
  { name: 'つかう', icon: '💬', core: true, what: '会話ごっこ（ふたりモード）' },
  { name: 'あそぶ', icon: '🎲', core: false, what: 'ゲーム ＋ ここえいご' },
  { name: 'たしかめる', icon: '✅', core: false, what: 'できるかな チェック' },
];
const LENS = [[30, 'フル版', '30分'], [15, '短縮版', '15分（★の部分だけ）'], [5, 'ミニ版', '5分（寝る前などに）']];
let LESSON = null; // いま開いている回 {n, s, len}

/* ---------- 記録と進み具合 ---------- */
function crs() { S.crs = S.crs || { start: CRS_START, done: {}, ck: {}, skip: {} }; ['done', 'ck', 'skip'].forEach(k => S.crs[k] = S.crs[k] || {}); return S.crs; }
const kd = k => new Date(k + 'T00:00:00');
const daysBetween = (a, b) => Math.round((kd(b) - kd(a)) / DAY);
const nm = t => String(t).split('{name}').join(S.name || 'ここ');
const wk = n => CRS.find(w => w.n === n);
const sDone = (n, s) => crs().done[n + '-' + s];
const sFull = (n, s) => { const d = sDone(n, s); return d && d.len >= 15; };
const coreDone = n => sFull(n, 1) && sFull(n, 2);
function weekFinished(n) {
  const c = crs(); if (c.skip[n]) return true;
  if (!coreDone(n)) return false;
  if (sFull(n, 3) && sFull(n, 4)) return true;
  const d = [sDone(n, 1).d, sDone(n, 2).d].sort().pop();
  return daysBetween(d, todayKey()) >= 4; // ★が おわって 4日たったら 次の週へ
}
function curWeek() { for (const w of CRS) if (!weekFinished(w.n)) return w.n; return CRS[CRS.length - 1].n; }
function planWeek() { return Math.max(0, Math.min(CRS.length, Math.floor(daysBetween(crs().start, todayKey()) / 7) + 1)); }
function nextSess(n) { for (const s of [1, 2, 3, 4]) if (!sFull(n, s)) return s; return 0; }
const bookWords = w => (w.bk || []).flatMap(n => (CMAP['L' + n] || { words: [] }).words);
const crsActive = () => S && S.crs && Object.keys(S.crs.done || {}).length;

/* ---------- 画面の部品 ---------- */
const sp = (en, ja, big) => `<div class="ph ${big ? 'big' : ''}"><button class="play mini" data-say="${esc(nm(en))}">🔊</button><button class="play mini slow" data-slow="${esc(nm(en))}" aria-label="ゆっくり">🐢</button><div><div class="en-font e">${esc(nm(en))}</div>${ja ? `<div class="j">${esc(nm(ja))}</div>` : ''}</div></div>`;
const wordChips = ws => `<div class="wchips">${ws.map(w => `<button class="wc" data-say="${esc(w.en)}"><span class="wp">${w.em && w.em[0] !== '§' ? w.em : w.em ? picSVG(w.em.slice(1)) : '🔤'}</span><span class="en-font">${esc(w.en)}</span><small>${esc(w.ja)}</small></button>`).join('')}</div>`;
const mamaSay = arr => arr && arr.length ? `<div class="msay">${arr.map(t => `<div>🗣️ ${esc(nm(t))}</div>`).join('')}</div>` : '';
const steps = arr => `<ol class="how">${arr.map(t => `<li>${esc(nm(t))}</li>`).join('')}</ol>`;
function bindSay(root = document) {
  root.querySelectorAll('[data-say]').forEach(b => b.onclick = () => say(b.dataset.say));
  root.querySelectorAll('[data-slow]').forEach(b => b.onclick = () => say(b.dataset.slow, 0.55));
}
function senseiHead(title, back) {
  setTimeout(() => { const b = $('#backBtn'); if (b) b.onclick = () => (back || sensei)(); }, 0);
  return `<div class="topbar"><button class="iconbtn" id="backBtn" aria-label="もどる">←</button><div class="ttl" style="font-size:19px">${title}</div></div>`;
}
// ここえいご の 画面（かたちあそび・ABC）から もどってきたとき
function senseiBack() { if (LESSON) return lesson(LESSON.n, LESSON.s, LESSON.len, true); sensei(); }

/* ---------- アプリの様子（連携） ---------- */
function appStatus() {
  const last7 = [...Array(7)].map((_, k) => dayOffset(-k)), L = S.log || {};
  const days = last7.filter(d => (L[d] && L[d].q) || (S.days || {})[d]).length, sets = last7.filter(d => (L[d] && L[d].set) || S.lessonDay === d).length;
  const rv = (S.review || []).slice(-3).reverse().map(r => { const [gi] = r.k.split('-').map(Number); return GRAMMAR[gi] && GRAMMAR[gi].name; }).filter(Boolean);
  const weak = Object.entries(S.words || {}).filter(([, s]) => s.ng >= 2 && s.b <= 1).sort((a, b) => b[1].ng - a[1].ng).slice(0, 4).map(([id]) => WMAP[id]).filter(Boolean);
  const seenL = Object.keys(S.words || {}).map(id => WMAP[id]).filter(w => w && w.un).map(w => w.un);
  return { days, sets, today: setDone(), rv: [...new Set(rv)], weak, lesson: seenL.length ? Math.max(...seenL) : 0 };
}

/* ---------- トップ ---------- */
function sensei() {
  DEBUG = true; LESSON = null;
  const c = crs(), cw = curWeek(), pw = planWeek(), W = wk(cw), ns = nextSess(cw), A = appStatus();
  const before = daysBetween(todayKey(), c.start) > 0;
  const behind = pw - cw;
  const pace = before ? `📅 ${c.start.slice(5).replace('-', '/')} から スタート予定です。先に 1回 ためしてみても OK。`
    : behind >= 3 ? `けいかくより ${behind}週 ゆっくりです。あせらなくて大丈夫。しばらく <b>15分版で ★の2回だけ</b> 進めると 追いつけます（予備の週も 2週 あります）。`
    : behind >= 1 ? `けいかくより ${behind}週 ゆっくり。このペースで十分です。`
    : 'けいかくどおり 進んでいます 👍';
  const empty = !S.name;
  show(`<div class="sub sensei">
   <div class="topbar"><div class="ttl" style="font-size:20px">👩‍🏫 ママと えいご</div><button class="iconbtn" id="sKid" aria-label="ここえいご">🐰</button></div>
   ${empty ? `<div class="panel" style="border:3px solid var(--purple)"><b>はじめに：子どもの きろくと つなぐ</b>
     <p class="small">このページは、ここえいご の きろく（進み具合・まちがえた ところ）を 使います。<br>・<b>子どものタブレット</b>なら、先に ここえいご で 名前を入れてください。<br>・<b>ママのスマホ・サブのタブレット</b>なら、下の ボタンから 同期を つないでください（子どものタブレットで 送る「つなぐリンク」を ひらいても OK）。</p>
     <button class="btn purple" id="sConn">☁️ 同期を つなぐ</button></div>` : ''}
   <div class="panel"><div class="small">${esc(S.name || '（なまえ未設定）')} ・ ${pace}</div>
     <div class="wkhead"><span class="wkn">第${cw}週</span><b>${esc(W.title)}</b></div>
     <div class="small">ねらい：${esc(nm(W.goal))}</div>
     <div class="sesgrid">${SESS.map((x, i) => { const s = i + 1, d = sDone(cw, s); return `<button class="ses ${d && d.len >= 15 ? 'ok' : d ? 'mini' : ''} ${s === ns ? 'now' : ''}" data-s="${s}"><span class="si">${d && d.len >= 15 ? '✅' : x.icon}</span><b>${s}. ${x.name}${x.core ? '<i>★</i>' : ''}</b><small>${d ? `${d.d.slice(5).replace('-', '/')} ${d.len}分` : x.what}</small></button>`; }).join('')}</div>
     <div class="small">★の2回が できれば、その週は OK。のこり2回は できたら。${coreDone(cw) ? '<b>★ 2回 クリア！</b> 4日たつか、のこりを やると 次の週に すすみます。' : ''}</div>
     ${coreDone(cw) ? `<button class="btn sm mint" id="sNextW" style="margin-top:8px">次の週へ すすむ ▶</button>` : ''}
   </div>
   ${ns ? `<div class="panel today"><b>きょうの おすすめ：${ns}. ${SESS[ns - 1].name}${SESS[ns - 1].core ? ' ★' : ''}</b><div class="small">何分 できそう？</div>
     <div class="lens">${LENS.map(([m, a, b]) => `<button class="btn ${m === 30 ? '' : m === 15 ? 'mint' : 'sub'}" data-len="${m}"><b>${b.split('（')[0]}</b><small>${a}${b.includes('（') ? '（' + b.split('（')[1] : ''}</small></button>`).join('')}</div></div>`
    : `<div class="panel today"><b>今週の 4回 ぜんぶ おわりました 🎉</b><button class="btn" id="sNextW2">次の週へ ▶</button></div>`}
   <div class="panel"><b>🐰 ここえいご の ようす</b>
     <div class="stats"><div><b>${A.today ? '✓' : 'まだ'}</b><span>きょうの<br>ワンセット</span></div><div><b>${A.days}</b><span>さいきん7日で<br>やった日</span></div><div><b>${A.lesson ? 'L' + A.lesson : '-'}</b><span>単語の本<br>ここまで</span></div></div>
     ${A.rv.length ? `<div class="small" style="margin-top:6px">アプリで まちがえた かたち：<b>${A.rv.map(esc).join('、')}</b>（次の回の はじめに 少し ふれます）</div>` : ''}
     ${A.weak.length ? `<div class="small">苦手な ことば：${A.weak.map(w => `<button class="tag en-font" data-say="${esc(w.en)}">🔊 ${esc(w.en)}</button>`).join(' ')}</div>` : ''}
     <div class="small">今週の かたち（${W.g.map(g => GRAMMAR[g].name).join('・') || 'なし'}）を、ここえいご の 毎日の ワンセットで 多めに 出します。</div></div>
   <div class="menu3"><button class="btn sub" id="sPlan">📅 ぜんたいの けいかく</button><button class="btn sub" id="sGuide">📖 教え方の コツ</button><button class="btn sub" id="sSet">⚙️ 設定・同期</button></div>
   <p class="small center">ここえいご v${APP_VER}・ママと えいご${typeof syncOn === 'function' && syncOn() ? `・☁️ ${typeof syncWhen === 'function' ? syncWhen() : ''}` : ''}</p></div>`);
  SCR = 'sensei';
  bindSay();
  $$('.ses').forEach(b => b.onclick = () => lenPick(cw, +b.dataset.s));
  $$('[data-len]').forEach(b => b.onclick = () => lesson(cw, ns, +b.dataset.len));
  const nx = () => { if (!confirm(`第${cw}週を おわりにして、第${cw + 1}週へ すすみますか？`)) return; crs().skip[cw] = Date.now(); save(); sensei(); };
  if ($('#sNextW')) $('#sNextW').onclick = nx; if ($('#sNextW2')) $('#sNextW2').onclick = nx;
  $('#sPlan').onclick = plan; $('#sGuide').onclick = guide; $('#sSet').onclick = crsSettings;
  $('#sKid').onclick = () => { location.href = './'; };
  if ($('#sConn')) $('#sConn').onclick = () => syncSetup();
}
function lenPick(n, s) {
  modal(`<div class="center"><b style="font-size:18px">第${n}週 ${s}. ${SESS[s - 1].name}</b><div class="small">何分 できそう？</div>
    <div class="lens" style="margin-top:10px">${LENS.map(([m, a, b]) => `<button class="btn ${m === 30 ? '' : m === 15 ? 'mint' : 'sub'}" data-l="${m}"><b>${b.split('（')[0]}</b><small>${a}</small></button>`).join('')}</div>
    <button class="btn sm sub" onclick="closeModal()" style="margin-top:10px">やめる</button></div>`);
  $$('[data-l]').forEach(b => b.onclick = () => { closeModal(); lesson(n, s, +b.dataset.l); });
}

/* ---------- 1回ぶんの 台本 ---------- */
function sessionSteps(W, s) {
  const D = W.detail, bw = bookWords(W), prev = wk(W.n - 1), A = appStatus();
  const game = D ? D.game : CRS_GAMES[(W.n + s) % CRS_GAMES.length];
  const ritual = { t: 'あいさつ（毎回 おなじ）', m: [3, 2], html: `${mamaSay(['（🔊を押すか、ママが言う）'])}${sp('Hello! How are you?', 'こんにちは！ げんき？', 1)}
      <div class="small">{name}が「I'm happy.」などで 答えたら OK。こまったら 下から えらばせる。</div>${sp("I'm happy. / I'm fine. / I'm sleepy.", 'うれしい／げんき／ねむい')}
      ${prev && s === 1 ? `<div class="small" style="margin-top:6px">先週の 1文も 1回だけ：</div>${sp(prev.key[0][0], prev.key[0][1])}` : ''}
      ${(s === 1 || s === 4) && (A.rv.length || A.weak.length) ? `<div class="note">🐰 アプリで まちがえた ところ：${A.rv.map(esc).join('、')}${A.weak.length ? `<br>${A.weak.map(w => `<button class="tag en-font" data-say="${esc(w.en)}">🔊 ${esc(w.en)}</button>`).join(' ')}` : ''}<br><span class="small">「これ むずかしかった？」と 1つだけ 聞いて、🔊で いっしょに 言えば十分。</span></div>` : ''}` };
  const keyStep = (min) => ({ t: '今週の 文を 聞いて まねる', m: min, core: true, html: `${mamaSay(s === 1 ? ['「今週は これを 言えるように なろう」', '（1つずつ 🔊 → いっしょに まねする × 3回）'] : ['「先に ちょっと おさらい」（1回ずつ 🔊 → まねっこ）'])}${W.key.map(k => sp(k[0], k[1])).join('')}${W.extra ? `<div class="small" style="margin-top:6px">あわせて：</div><div class="wchips">${W.extra.map(e => `<button class="wc" data-say="${esc(e[0])}"><span class="wp">${esc(e[1])}</span><span class="en-font">${esc(e[0])}</span></button>`).join('')}</div>` : ''}
      <div class="small">ポイント：🐢は ゆっくり。最初は ママも いっしょに 言う → 慣れたら {name} だけで。</div>` });
  const wordsStep = (min, title = '本の ことばを 聞く') => ({ t: `${title}（Lesson ${W.bk.join('・')}）`, m: min, html: bw.length ? `${mamaSay(['「わかる ことば ある？」（絵を 見ながら 押していく）'])}${wordChips(bw.slice(0, 18))}<div class="small">ぜんぶ やらなくて OK。ここえいご の 毎日の ワンセットでも 順番に 出てきます。</div>` : '<div class="small">この週は 本の ことばは ありません。</div>' });
  const wrap = { t: 'ほめて おわる', m: [3, 2], core: true, html: `${mamaSay(['「きょうの いちばん よかったところは ○○！」（できたことを 1つ 具体的に）'])}${sp('Good job! See you!', 'よくできました！ またね')}
      <div class="small">下の「おわった」を押すと、{name}の ここえいご に ⭐が 入ります。</div>` };
  const appBtn = W.app === 'abc' ? `<button class="btn purple sm" data-app="abc">🔤 ここえいご の ABC を ひらく</button>` : W.g.length ? W.g.map(g => `<button class="btn purple sm" data-app="g${g}">🎵 かたちあそび「${esc(GRAMMAR[g].name)}」を ひらく</button>`).join(' ') : '';
  if (s === 1) return [ritual, keyStep([8, 5]),
    D ? { t: D.use.title, m: [10, 6], core: true, html: `${steps(D.use.how)}${mamaSay(D.use.say)}` }
      : { t: 'ことばを 入れかえて 言ってみる', m: [10, 6], core: true, html: `${steps(['上の文の ことばを、下の 本の ことばに 入れかえて 言ってみる', '例：「' + nm(W.key[0][0]) + '」の 一部を かえる', 'ママが 🔊 で 本の ことばを 聞かせて → {name} が 文に 入れて 言う'])}${wordChips(bw.slice(0, 8))}` },
    wordsStep([6, 0]), wrap];
  if (s === 2) return [ritual, keyStep([5, 3]),
    { t: '会話ごっこ（ふたりモード）', m: [10, 7], core: true, html: `${mamaSay(['「ママが A、{name} が B ね」', '（1行ずつ 🔊 → 言う。2回めは 🔊 なしで）'])}<button class="btn purple" data-duo="1">🎭 ふたりモードで ひらく</button><div class="dlgprev">${W.dlg.map(l => `<div><b>${l[0]}</b> <span class="en-font">${esc(nm(l[1]))}</span></div>`).join('')}</div>` },
    { t: '役を 交代 ＋ ことばを 入れかえ', m: [9, 0], html: `${steps(['こんどは {name} が A、ママが B', 'できたら、会話の 一部を 本の ことばに 入れかえて もう1回（ちがう答えを 考えるのが 楽しいところ）'])}${wordChips(bw.slice(0, 8))}` },
    wrap];
  if (s === 3) return [ritual,
    { t: 'ゲーム：' + game.name, m: [15, 10], core: true, html: `${steps(game.how)}${wordChips(bw.slice(0, 12))}` },
    { t: 'ここえいご で いっしょに', m: [9, 0], html: appBtn ? `${mamaSay(['「アプリでも やってみよう。ママも 見てるね」'])}${appBtn}<div class="small">おわったら ← で この画面に もどります。</div>` : '<div class="small">この週は ここえいご の「かいわ」か「ならべかえ」を 1回 いっしょに。</div>' },
    wrap];
  const chk = D ? D.check : [...W.key.slice(0, 3).map(k => ['「' + nm(k[1]) + '」は 英語で？', k[0]]), ...bw.filter(w => w.em && w.em[0] !== '§').slice(0, 3).map(w => [w.em + ' は 英語で？', w.en])];
  return [ritual,
    { t: '会話を 1回 通す', m: [5, 0], html: `<button class="btn purple sm" data-duo="1">🎭 ふたりモード</button>` },
    { t: 'できるかな チェック', m: [12, 10], core: true, html: `${mamaSay(['（日本語で 聞いて、英語で 答えてもらう。答えは「こたえ」で 確認）', '「全部 できなくて 大丈夫。△は また 今度」'])}
      <div class="chk">${chk.map((c, i) => { const v = ((crs().ck[W.n] || {})[i] || [])[0]; return `<div class="ci"><div class="q">${esc(nm(c[0]))}</div><div class="a" hidden><button class="play mini" data-say="${esc(nm(c[1]))}">🔊</button> <span class="en-font">${esc(nm(c[1]))}</span></div>
        <div class="cb"><button class="btn sm sub" data-ans="${i}">こたえ</button><button class="btn sm ${v === 1 ? 'mint' : 'sub'}" data-ck="${i}" data-v="1">◯</button><button class="btn sm ${v === 0 ? 'purple' : 'sub'}" data-ck="${i}" data-v="0">△</button></div></div>`; }).join('')}</div>` },
    { t: 'ここえいご で ふくしゅう', m: [7, 0], html: `${mamaSay(['「アプリの『おうちの人と見る』を いっしょに 見よう」'])}<button class="btn purple sm" data-app="review">📒 おうちの人と見る を ひらく</button> ${appBtn}` },
    wrap];
}
function lesson(n, s, len, keep) {
  const W = wk(n); LESSON = { n, s, len, tick: keep && LESSON && LESSON.n === n && LESSON.s === s ? LESSON.tick : {} };
  let body;
  if (len === 5) {
    const k = W.key[0], q = (W.detail ? W.detail.check : [[nm(W.key[1] ? W.key[1][1] : k[1]) + ' は 英語で？', W.key[1] ? W.key[1][0] : k[0]]])[0];
    body = `<div class="step"><div class="sh"><b>1. 今週の 1文を 3回</b><span>2分</span></div>${mamaSay(['（🔊 → いっしょに まねする × 3回）'])}${sp(k[0], k[1], 1)}</div>
      <div class="step"><div class="sh"><b>2. 1問だけ クイズ</b><span>2分</span></div>${mamaSay(['「' + nm(q[0]) + '」'])}<div class="small">こたえ：</div>${sp(q[1], '')}</div>
      <div class="step"><div class="sh"><b>3. ほめて おわる</b><span>1分</span></div>${sp('Good job! Good night!', 'よくできました！ おやすみ')}</div>`;
  } else {
    const st = sessionSteps(W, s).filter(x => len === 30 || x.m[1] > 0);
    body = st.map((x, i) => `<div class="step ${LESSON.tick[i] ? 'ticked' : ''}" data-i="${i}"><div class="sh"><b>${i + 1}. ${esc(nm(x.t))}${x.core ? ' <i class="star">★</i>' : ''}</b><span>${x.m[len === 30 ? 0 : 1]}分</span><button class="tick" data-tick="${i}" aria-label="できた">${LESSON.tick[i] ? '✅' : '⬜'}</button></div>${nm(x.html)}</div>`).join('');
  }
  const D = W.detail;
  show(`<div class="sub sensei">${senseiHead(`第${n}週 ${s}. ${SESS[s - 1].name}（${len}分）`)}
    <details class="panel mama" ${s === 1 && len !== 5 && !keep ? 'open' : ''}><summary><b>ママへ：今週の ポイント</b>（はじめに 1分で 読む）</summary>
      <p><b>${esc(W.title)}</b>：${esc(nm(W.goal))}</p>
      ${D ? D.intro.map(t => `<p>${esc(nm(t))}</p>`).join('') : `<p>今週の かたち：${W.g.map(g => esc(GRAMMAR[g].name) + '（' + esc(GRAMMAR[g].tip) + '）').join('、') || 'とくになし'}</p><p class="small">この週は「かんたん版」の 台本です（くわしい台本は 順番に 追加します）。</p>`}
      ${D && D.tips ? `<ul>${D.tips.map(t => `<li>${esc(nm(t))}</li>`).join('')}</ul>` : ''}
      <div class="small">いつでも：英語の音は 🔊 に まかせる／まちがいは「おしい！もう1回 聞いてみよう」／できたことを 具体的に ほめる</div></details>
    ${body}
    <div class="panel center"><b>おわったら 押してください</b><div class="small">${len >= 15 ? (SESS[s - 1].core ? 'この回は ★（必須）です。' : '') : 'ミニ版は 記録だけ（週の ★には 数えません）。'}</div>
      <button class="btn big" id="lDone">✅ おわった（${len}分版）</button></div></div>`);
  SCR = 'lesson';
  bindSay();
  $$('[data-tick]').forEach(b => b.onclick = () => { const i = +b.dataset.tick; LESSON.tick[i] = !LESSON.tick[i]; b.textContent = LESSON.tick[i] ? '✅' : '⬜'; b.closest('.step').classList.toggle('ticked', LESSON.tick[i]); });
  $$('[data-duo]').forEach(b => b.onclick = () => duo(W));
  $$('[data-app]').forEach(b => b.onclick = () => { const a = b.dataset.app; if (a === 'abc') abc(); else if (a === 'review') review(); else grammarLesson(GRAMMAR[+a.slice(1)]); });
  $$('[data-ans]').forEach(b => b.onclick = () => { const a = b.closest('.ci').querySelector('.a'); a.hidden = false; const t = a.querySelector('[data-say]'); if (t) say(t.dataset.say); });
  $$('[data-ck]').forEach(b => b.onclick = () => { const c = crs(), i = +b.dataset.ck; c.ck[n] = c.ck[n] || {}; c.ck[n][i] = [+b.dataset.v, Date.now()]; save(); b.parentNode.querySelectorAll('[data-ck]').forEach(x => x.className = 'btn sm ' + (x === b ? (b.dataset.v === '1' ? 'mint' : 'purple') : 'sub')); });
  $('#lDone').onclick = () => finishLesson(n, s, len);
}
function finishLesson(n, s, len) {
  const c = crs(), k = n + '-' + s, old = c.done[k];
  const wasCore = coreDone(n);
  if (!old || old.len <= len) c.done[k] = { d: todayKey(), len, t: Date.now() };
  const L = dlog(); L.mm = (L.mm || 0) + 1;
  addStar(len >= 30 ? 10 : len >= 15 ? 6 : 2);
  save(); LESSON = null;
  confetti(); sfx('fan');
  const msg = !wasCore && coreDone(n) ? `第${n}週の ★ 2回 クリア！ 🎉` : 'おつかれさまでした！';
  modal(`<div class="center"><div style="font-size:56px">💮</div><b style="font-size:20px">${msg}</b><p>${esc(S.name)}の ここえいご に ⭐${len >= 30 ? 10 : len >= 15 ? 6 : 2} が 入りました。</p><button class="btn big" id="mOk">もどる</button></div>`);
  $('#mOk').onclick = () => { closeModal(); sensei(); };
}

/* ---------- ふたりモード（会話ごっこ） ---------- */
function duo(W) {
  let swap = false, cur = 0;
  const draw = () => {
    const who = r => (r === 'A') !== swap ? 'ママ' : S.name || 'ここ';
    show(`<div class="sub sensei duo">${senseiHead('🎭 ふたりモード', () => LESSON ? lesson(LESSON.n, LESSON.s, LESSON.len, true) : sensei())}
      <div class="small center">1行ずつ 🔊 → その人が まねして 言う。2回めは 🔊 を押さずに 言ってみよう</div>
      ${W.dlg.map((l, i) => `<button class="line ${l[0] === 'A' ? 'a' : 'b'} ${i === cur ? 'on' : ''}" data-i="${i}"><span class="who">${esc(who(l[0]))}</span><span class="en-font e">${esc(nm(l[1]))}</span><span class="j">${esc(nm(l[2]))}</span></button>`).join('')}
      <div class="row2"><button class="btn sub" id="dAll">▶ ぜんぶ 聞く</button><button class="btn mint" id="dSwap">🔁 役を 交代</button></div></div>`);
    SCR = 'lesson';
    $$('.line').forEach(b => b.onclick = () => { cur = +b.dataset.i; $$('.line').forEach(x => x.classList.toggle('on', x === b)); say(nm(W.dlg[cur][1])); cur = Math.min(cur + 1, W.dlg.length - 1); });
    $('#dAll').onclick = async () => { for (let i = 0; i < W.dlg.length; i++) { $$('.line').forEach((x, j) => x.classList.toggle('on', j === i)); await say(nm(W.dlg[i][1])); await sleep(700); } };
    $('#dSwap').onclick = () => { swap = !swap; cur = 0; draw(); };
  };
  draw();
}

/* ---------- ぜんたいの けいかく（印刷できる） ---------- */
function plan() {
  const c = crs(), cw = curWeek();
  const st = n => weekFinished(n) ? '✅' : n === cw ? '▶ いま' : '';
  const range = n => { const d = kd(c.start); d.setDate(d.getDate() + (n - 1) * 7); const e = new Date(d); e.setDate(e.getDate() + 6); return `${d.getMonth() + 1}/${d.getDate()}〜`; };
  show(`<div class="sub sensei plan">${senseiHead('📅 ぜんたいの けいかく（6か月）')}
    <div class="panel small">1週＝4回（★2回は必須）。1回 30分／15分／5分。日付は めやすで、できなかった週は そのまま 後ろに ずれます。最後の 2週は 予備です。<br>「文法」は ここえいご の かたちあそび の名前、「本」は 単語の本の Lesson です。</div>
    ${CRS_MONTHS.map((mt, mi) => `<div class="panel"><b>${mt}</b><table class="pt"><tr><th>週</th><th>テーマ／言えるように なること</th><th>文法・本</th><th></th></tr>
      ${CRS.filter(w => w.m === mi + 1).map(w => `<tr class="${w.n === cw ? 'cur' : ''}"><td>${w.n}<div class="small">${range(w.n)}</div></td><td><b>${esc(w.title)}</b><div class="small">${esc(nm(w.goal))}</div><div class="small en-font">${esc(nm(w.key[0][0]))}</div></td><td class="small">${w.g.map(g => esc(GRAMMAR[g].name)).join('<br>') || '-'}<br>${w.bk.length ? '本 L' + w.bk.join('・') : ''}</td><td>${st(w.n)}${w.detail ? '' : '<div class="small">かんたん版</div>'}</td></tr>`).join('')}</table></div>`).join('')}
    <button class="btn sub noprint" onclick="window.print()">🖨️ 印刷する</button></div>`);
  SCR = 'sensei-doc';
}

/* ---------- 教え方の コツ ---------- */
function guide() {
  show(`<div class="sub sensei">${senseiHead('📖 ママへ：教え方の コツ')}
  <div class="panel"><b>ママの 役わりは「先生」ではなく「相手役・ほめ役」</b>
    <ul><li>英語の 正しい音は ぜんぶ 🔊 が出します（🐢 は ゆっくり）。ママの 発音は 気にしなくて 大丈夫。</li>
    <li>ママが やることは 3つだけ：①台本の 日本語を そのまま 読む ②🔊 を押して いっしょに まねする ③会話の 相手をする。</li>
    <li>文法の 説明は しなくて OK。「この 形で 言う」と まねする ことが いちばんの 近道です。説明が ほしそうなときは、ここえいご の かたちあそび（🎵）が 絵と音で 説明します。</li></ul></div>
  <div class="panel"><b>1回の 流れ</b>
    <ol><li>あいさつ（毎回 同じ：Hello! How are you?）</li><li>今週の 文を 聞いて まねる</li><li>使ってみる（会話ごっこ・ゲーム）</li><li>ほめて おわる → 「おわった」を押す（ここえいご に ⭐）</li></ol>
    <p class="small">時間が ないときは 15分版（★の部分だけ）か 5分版（寝る前に 1文）。<b>0回より 5分のほうが ずっと 効きます。</b></p></div>
  <div class="panel"><b>週の 進み方</b>
    <ul><li>1週＝4回。<b>★の 2回（であう・つかう）</b>が できれば、その週は OK です。</li><li>★が おわって 4日たつか、のこり 2回も やると、自動で 次の週に なります。「次の週へ すすむ」で 早めても OK。</li>
    <li>曜日は 決めなくて 大丈夫。できなかった週は そのまま 次の週に 続きます（6か月で 26週ぶん。最後の 2週は 予備）。</li></ul></div>
  <div class="panel"><b>声かけの コツ</b>
    <ul><li>まちがえたら「ちがう」ではなく「おしい！ もう1回 🔊 聞いてみよう」。</li><li>ほめるときは 具体的に（「hungry の 言い方、🔊 そっくり！」）。</li><li>カタカナで 書いて 読ませない（耳で 覚えるのが このアプリの ねらいです）。</li><li>答えが 日本語でも OK。「英語だと？」と 🔊 → いっしょに 言えば 十分。</li><li>ママが わざと まちがえて、{name} に 直してもらうと 盛り上がります。</li></ul></div>
  <div class="panel"><b>こんなとき</b>
    <p><b>Q. やりたがらない</b><br>その日は 5分版で 1文だけ。ゲームの回（3. あそぶ）から やっても OK です。</p>
    <p><b>Q. 30分 もたない</b><br>15分版に して、のこりは 別の日に。小学生の 集中は 10〜15分が ひと区切りと 言われています。</p>
    <p><b>Q. ママも わからない 単語が 出た</b><br>🔊 を押せば 正しい音が 出ます。意味は 日本語が 横に 書いてあります。「ママも いっしょに 覚えよう」で OK。</p>
    <p><b>Q. 何週も できなかった</b><br>そのまま 止まっていた 週から 再開すれば 大丈夫です。予定より 遅れても、15分版で ★だけ やれば 追いつけます。</p></div>
  <div class="panel"><b>ここえいご との つながり</b>
    <ul><li>今週の 文法を、ここえいご の 毎日の ワンセットで 多めに 出します（「かいわ・ぶん」の 段階）。</li><li>アプリで まちがえた 文法・苦手な ことばは、この ページの トップと 毎回の はじめに 出ます。</li><li>「おわった」を押すと、ここえいご に ⭐（30分＝10・15分＝6・5分＝2）。パパからの ごほうびにも 数えます。</li><li>ここえいご の ⚙️ → おうちの人モード の グラフに、ママとの回が ♥ で 出ます。</li></ul></div></div>`.split('{name}').join(esc(S.name || 'ここ')));
  SCR = 'sensei-doc';
}

/* ---------- 設定 ---------- */
function crsSettings() {
  const c = crs(), cw = curWeek();
  show(`<div class="sub sensei">${senseiHead('⚙️ 設定・同期')}
    <div class="panel"><div class="field"><label>スタートの日（予定の 日付の めやすに 使います）</label><input type="date" id="cStart" value="${c.start}" style="font-size:18px;padding:8px;border-radius:12px;border:2px solid var(--line)"></div>
    <div class="field"><label>いまの 週を かえる（とばした 週は ✅ あつかい）</label><select id="cWeek">${CRS.map(w => `<option value="${w.n}" ${w.n === cw ? 'selected' : ''}>第${w.n}週 ${esc(w.title)}</option>`).join('')}</select></div>
    <button class="btn sm" id="cSave">保存</button></div>
    ${typeof syncPanelHTML === 'function' ? syncPanelHTML() : ''}
    <div class="panel small">このページの アドレス：<span class="en-font">${esc(location.origin + location.pathname)}</span><br>スマホでは Chrome の ︙ →「ホーム画面に追加」で アプリのように ひらけます。</div></div>`);
  SCR = 'sync';
  if (typeof syncPanelBind === 'function') syncPanelBind();
  $('#cSave').onclick = () => {
    const v = $('#cStart').value; if (/^\d{4}-\d{2}-\d{2}$/.test(v)) c.start = v;
    const to = +$('#cWeek').value;
    CRS.forEach(w => { if (w.n < to) { if (!weekFinished(w.n)) c.skip[w.n] = Date.now(); } else if (c.skip[w.n]) delete c.skip[w.n]; });
    c.su = Date.now(); save(); toast('保存しました'); sensei();
  };
}

/* ---------- 子どもの ホームに 出す カード ---------- */
function kidCrsCard() {
  if (!S || !S.crs || (daysBetween(todayKey(), crs().start) > 0 && !crsActive())) return '';
  const W = wk(curWeek());
  return `<div class="crscard"><div class="small">👩 ママと えいご　第${W.n}週「${esc(W.title)}」</div><button class="say en-font" data-say="${esc(nm(W.key[0][0]))}">🔊 ${esc(nm(W.key[0][0]))}</button></div>`;
}
