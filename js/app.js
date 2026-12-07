/* בינינו · Just Us – couples game (pass-and-play, one phone) */
(() => {
  'use strict';

  const STORE_KEY = 'binenu.v1';
  const app = document.getElementById('app');
  const modal = document.getElementById('modal');
  const toastEl = document.getElementById('toast');

  /* ---------------- state ---------------- */
  const defaults = {
    lang: 'he',
    players: null, // [{name, g:'m'|'f'}, …]
    levels: { light: true, deep: true, romantic: true, spicy: false },
    adult: false,
    seen: {},
  };
  let S = load();
  let G = {}; // current game state (not persisted)
  let installEvt = null;
  const gTimer = { id: null };

  function load() {
    try { return Object.assign({}, defaults, JSON.parse(localStorage.getItem(STORE_KEY)) || {}); }
    catch { return { ...defaults }; }
  }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch {} }

  /* ---------------- text helpers ---------------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = () => UI[S.lang];

  // a = addressee, b = partner
  function fill(text, a, b, extra = {}) {
    let out = String(text)
      .replace(/\{([^{}|]*)\|([^{}]*)\}/g, (_, m, f) => (a && a.g === 'f' ? f : m))
      .replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g, (_, m, f) => (b && b.g === 'f' ? f : m));
    out = esc(out)
      .replace(/%N%/g, a ? esc(a.name) : '')
      .replace(/%P%/g, b ? esc(b.name) : '');
    for (const k in extra) out = out.replaceAll(`%${k}%`, esc(extra[k]));
    return out;
  }
  const tx = (key, a, b, extra) => fill(L()[key], a, b, extra);
  const P = (i) => S.players[i];
  const other = (i) => S.players[1 - i];
  const shuffle = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const enabledLevels = () => Object.keys(LEVELS).filter((l) => S.levels[l]);

  // draw without repeats until the pool is exhausted
  function draw(pool, items, idOf) {
    const seen = new Set(S.seen[pool] || []);
    let avail = items.filter((x) => !seen.has(idOf(x)));
    if (!avail.length) {
      toast(L().emptyDeck);
      const ids = new Set(items.map(idOf));
      S.seen[pool] = (S.seen[pool] || []).filter((id) => !ids.has(id));
      avail = items;
    }
    const it = shuffle(avail);
    S.seen[pool] = [...(S.seen[pool] || []), idOf(it)];
    save();
    return it;
  }
  const talkItems = (levels) =>
    levels.flatMap((lvl) => CARDS[lvl].map((c, i) => ({ ...c, lvl, id: lvl + i })));
  const levelTag = (lvl) => `${LEVELS[lvl].emoji} ${LEVELS[lvl][S.lang]}`;

  /* ---------------- ui helpers ---------------- */
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }
  function openModal(html) {
    modal.innerHTML = `<div class="sheet">${html}</div>`;
    modal.classList.remove('hidden');
  }
  function closeModal() { modal.classList.add('hidden'); modal.innerHTML = ''; }
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  function confetti() {
    const colors = ['#f6c343', '#f4892f', '#e0407b', '#6c3fc7', '#19b3a6', '#2e6fd8'];
    for (let i = 0; i < 60; i++) {
      const c = document.createElement('i');
      c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.color = colors[i % colors.length];
      c.style.animationDuration = 1.8 + Math.random() * 1.6 + 's';
      c.style.animationDelay = Math.random() * 0.4 + 's';
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 4000);
    }
  }
  const vibrate = (ms) => navigator.vibrate && navigator.vibrate(ms);

  function applyLang() {
    document.documentElement.lang = S.lang;
    document.documentElement.dir = S.lang === 'he' ? 'rtl' : 'ltr';
  }


  function topbar(title, { back = true } = {}) {
    const left = back
      ? `<button class="icon-btn" data-act="home" aria-label="${esc(L().back)}"><span class="flip">←</span></button>`
      : `<button class="icon-btn" data-act="settings" aria-label="${esc(L().settings)}">⚙️</button>`;
    const right = !back && canInstall()
      ? `<button class="icon-btn" data-act="install" aria-label="${esc(L().install)}">📲</button>`
      : `<span style="width:44px"></span>`;
    return `<div class="topbar">${left}<div class="title">${title || ''}</div>${right}</div>`;
  }

  /* ---------------- navigation ---------------- */
  function go(screen) {
    G = { screen };
    if (screen !== 'home' && screen !== 'setup') history.pushState({ s: screen }, '');
    render();
  }
  window.addEventListener('popstate', () => { closeModal(); G = { screen: 'home' }; render(); });

  function render() {
    applyLang();
    if (!S.players && G.screen !== 'setup') G = { screen: 'setup', first: true };
    clearInterval(gTimer.id); gTimer.id = null;
    const screens = { home, setup, talk, know, td, wheel, guided };
    (screens[G.screen] || home)();
    window.scrollTo(0, 0);
  }

  /* ---------------- screens ---------------- */
  function home() {
    const l = L();
    const chips = Object.keys(LEVELS)
      .map((k) => `<button class="chip ${S.levels[k] ? 'on' : ''}" data-l="${k}" data-act="level">${levelTag(k)}</button>`)
      .join('');
    const modes = [['talk', '💬'], ['know', '🧠'], ['td', '🎭'], ['wheel', '🎡']]
      .map(([k, e]) => `<button class="mode ${k}" data-act="mode" data-m="${k}">
          <span class="emoji">${e}</span><b>${esc(l.modes[k].t)}</b><span>${esc(l.modes[k].d)}</span></button>`)
      .join('');
    app.innerHTML = `
      ${topbar('', { back: false })}
      <div class="hero full"><div class="hero-art">${ART.holding}</div><h1 class="brand">${esc(l.appName)}</h1><p class="tagline">${esc(l.tagline)}</p></div>
      <button class="couple" data-act="setup">${esc(P(0).name)} <span class="heart">❤</span> ${esc(P(1).name)} <span style="opacity:.6">✎</span></button>
      ${canInstall() ? `<button class="install-btn" data-act="install">📲 ${esc(l.downloadPhone)}</button>` : ''}
      <div class="section-title">${esc(l.levelsTitle)}</div>
      <div class="chips">${chips}</div>
      <div class="section-title">${esc(l.chooseGame)}</div>
      ${S.commit ? `<div class="commit home-commit"><small>📌 ${esc(GU().commit)}</small><p>${esc(S.commit.text)}</p></div>` : ''}
      <button class="mode guided" data-act="mode" data-m="guided">
        <span class="badge">⭐ ${esc(GU().featured)}</span><span class="emoji">🕯️</span>
        <b>${esc(GU().mode)}: ${esc(GUIDED_INFO.title[S.lang])}</b>
        <span>${esc(GU().modeDesc)} · ${esc(GUIDED_INFO.sub[S.lang].split('·')[1].trim())}</span></button>
      <div class="modes">${modes}</div>`;
  }

  function setup() {
    const l = L();
    const ps = S.players || [{ name: '', g: 'm' }, { name: '', g: 'f' }];
    G.draft = G.draft || ps.map((p) => ({ ...p }));
    const box = (i) => `
      <div class="player-box">
        <label for="n${i}">${esc(i ? l.player2 : l.player1)}</label>
        <input id="n${i}" class="input" maxlength="16" placeholder="${esc(l.namePh)}" value="${esc(G.draft[i].name)}" data-i="${i}" autocomplete="off">
        <div class="seg">
          <button data-act="gender" data-i="${i}" data-g="m" class="${G.draft[i].g === 'm' ? 'on' : ''}">${esc(l.male)}</button>
          <button data-act="gender" data-i="${i}" data-g="f" class="${G.draft[i].g === 'f' ? 'on' : ''}">${esc(l.female)}</button>
        </div>
      </div>`;
    app.innerHTML = `
      ${S.players ? topbar(esc(l.players)) : `<div class="topbar"><span></span><button class="icon-btn" data-act="lang">${S.lang === 'he' ? 'EN' : 'עב'}</button></div>`}
      <div class="hero full short"><div class="hero-art">${ART.hug}</div><h1 class="brand">${esc(l.appName)}</h1><p class="tagline">${esc(l.whoPlays)}</p></div>
      <div class="panel">${box(0)}${box(1)}</div>
      <div class="spacer"></div>
      <button class="btn mt" data-act="saveSetup">${esc(S.players ? l.save : l.start)} ✨</button>`;
    app.querySelectorAll('input[data-i]').forEach((inp) =>
      inp.addEventListener('input', () => { G.draft[+inp.dataset.i].name = inp.value; }));
  }

  /* ---- talk cards ---- */
  function talk() {
    const l = L();
    if (G.turn == null) { G.turn = 0; G.card = drawTalk(); }
    const a = P(G.turn), b = other(G.turn);
    app.innerHTML = `
      ${topbar(esc(l.modes.talk.t))}
      <div class="turn"><span class="dot"></span>${tx('turnOf', a, b)}</div>
      <div class="deck">
        <div class="card stacked ${G.card.lvl}" id="card">
          <span class="tag">${levelTag(G.card.lvl)}</span>
          <p class="q">${fill(G.card[S.lang], a, b)}</p>
        </div>
      </div>
      <p class="hint">⇆</p>
      <button class="btn" data-act="nextTalk">${esc(l.next)} →</button>`;
    enableSwipe(document.getElementById('card'), () => nextTalk());
  }
  function drawTalk() {
    return draw('talk', talkItems(enabledLevels()), (x) => x.id);
  }
  function nextTalk(dir = 'l') {
    const card = document.getElementById('card');
    if (card) card.classList.add(dir === 'r' ? 'out-r' : 'out-l');
    vibrate(8);
    setTimeout(() => { G.turn = 1 - G.turn; G.card = drawTalk(); talk(); }, 260);
  }
  function enableSwipe(el, onSwipe) {
    if (!el) return;
    let x0 = null, dx = 0;
    el.addEventListener('pointerdown', (e) => { x0 = e.clientX; dx = 0; el.style.transition = 'none'; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', (e) => {
      if (x0 == null) return;
      dx = e.clientX - x0;
      el.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
    });
    const end = () => {
      if (x0 == null) return;
      x0 = null; el.style.transition = 'transform .25s'; el.style.transform = '';
      if (Math.abs(dx) > 80) { el.style.transition = 'none'; el.style.transform = ''; nextTalk(dx > 0 ? 'r' : 'l'); }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }

  /* ---- how well do you know me ---- */
  const KNOW_ROUNDS = 10;
  function know() {
    const l = L();
    if (G.round == null) Object.assign(G, { round: 0, scores: [0, 0], phase: 'secret', q: drawKnow() });
    const ans = G.round % 2, gus = 1 - ans;
    const head = `${topbar(esc(l.modes.know.t))}
      <div class="progress"><i style="width:${(G.round / KNOW_ROUNDS) * 100}%"></i></div>
      <div class="scores">${[0, 1].map((i) => `<span class="score-pill">${esc(P(i).name)}<b>${G.scores[i]}</b></span>`).join('')}</div>`;

    if (G.phase === 'secret') {
      app.innerHTML = `${head}
        <div class="turn"><span class="dot"></span>${tx('secretFor', P(ans), P(gus))}</div>
        <div class="deck"><div class="card deep"><span class="tag">${tx('round', null, null, { A: G.round + 1, B: KNOW_ROUNDS })}</span>
          <p class="q">${fill(G.q[S.lang][0], P(ans), P(gus))}</p>
          <textarea class="input" id="secret" placeholder="${esc(l.secretPh)}" maxlength="140"></textarea></div></div>
        <button class="btn" data-act="lock" disabled>🔒 ${esc(l.lockIt)}</button>`;
      const ta = document.getElementById('secret'), btn = app.querySelector('[data-act=lock]');
      ta.addEventListener('input', () => { btn.disabled = !ta.value.trim(); });
    } else if (G.phase === 'pass') {
      app.innerHTML = `${head}
        <div class="pass-screen"><div class="big">📱</div>
          <h2>${tx('passTo', P(gus), P(ans))}</h2>
          <button class="btn" data-act="ready">${tx('imReady', P(gus), P(ans))}</button></div>`;
    } else if (G.phase === 'guess') {
      app.innerHTML = `${head}
        <div class="turn"><span class="dot"></span>${tx('turnOf', P(gus), P(ans))}</div>
        <div class="deck"><div class="card romantic"><span class="tag">${tx('round', null, null, { A: G.round + 1, B: KNOW_ROUNDS })}</span>
          <p class="q">${fill(G.q[S.lang][1], P(gus), P(ans))}</p>
          <textarea class="input" id="guess" placeholder="${esc(l.guessPh)}" maxlength="140"></textarea></div></div>
        <button class="btn" data-act="revealKnow" disabled>✨ ${esc(l.reveal)}</button>`;
      const ta = document.getElementById('guess'), btn = app.querySelector('[data-act=revealKnow]');
      ta.addEventListener('input', () => { btn.disabled = !ta.value.trim(); });
    } else if (G.phase === 'reveal') {
      app.innerHTML = `${head}
        <div class="deck"><div class="card neutral">
          <p class="q" style="font-size:1.15rem">${fill(G.q[S.lang][1], P(gus), P(ans))}</p>
          <div class="reveal-box"><small>${tx('answerWas', P(gus), P(ans))}</small><p>${esc(G.secret)}</p></div>
          <div class="reveal-box"><small>${tx('guessWas', P(gus), P(ans))}</small><p>${esc(G.guess)}</p></div>
        </div></div>
        <p class="turn">${tx('judge', P(gus), P(ans))}</p>
        <div class="stack">
          <button class="btn" data-act="judge" data-pts="2">🎯 ${esc(l.exact)}</button>
          <div class="row"><button class="btn ghost" data-act="judge" data-pts="1">${esc(l.close)}</button>
          <button class="btn ghost" data-act="judge" data-pts="0">${esc(l.miss)}</button></div>
        </div>`;
    } else if (G.phase === 'done') {
      const total = G.scores[0] + G.scores[1];
      const ratio = total / (KNOW_ROUNDS * 2);
      const title = l.knowTitles.find(([min]) => ratio >= min)[1];
      app.innerHTML = `${topbar(esc(l.results))}
        <div class="pass-screen"><div class="hero-art">${ART.hug}</div>
          <div class="result-title">${esc(title)}</div>
          <div class="scores">${[0, 1].map((i) => `<span class="score-pill">${esc(P(i).name)}<b>${G.scores[i]}</b></span>`).join('')}</div>
          <div class="stack" style="width:100%">
            <button class="btn" data-act="mode" data-m="know">${esc(l.playAgain)} 🔁</button>
            <button class="btn ghost" data-act="home">${esc(l.home)}</button>
          </div></div>`;
      confetti();
    }
  }
  function drawKnow() { return draw('know', KNOW.map((q, i) => ({ ...q, id: i })), (x) => x.id); }

  /* ---- truth or dare ---- */
  function td() {
    const l = L();
    if (G.turn == null) Object.assign(G, { turn: 0, scores: [0, 0], phase: 'pick' });
    const a = P(G.turn), b = other(G.turn);
    const head = `${topbar(esc(l.modes.td.t))}
      <div class="scores">${[0, 1].map((i) => `<span class="score-pill">${esc(P(i).name)}<b>${G.scores[i]}</b></span>`).join('')}</div>`;
    if (G.phase === 'pick') {
      app.innerHTML = `${head}
        <div class="turn"><span class="dot"></span>${tx('pick', a, b)}</div>
        <div class="td-pick">
          <button class="t" data-act="tdPick" data-k="truth"><span>🗣️</span>${esc(l.truth)}</button>
          <button class="d" data-act="tdPick" data-k="dare"><span>⚡</span>${esc(l.dare)}</button>
        </div>`;
    } else {
      app.innerHTML = `${head}
        <div class="turn"><span class="dot"></span>${tx('turnOf', a, b)}</div>
        <div class="deck"><div class="card ${G.kind}">
          <span class="tag">${G.kind === 'truth' ? '🗣️ ' + esc(l.truth) : '⚡ ' + esc(l.dare)} · ${levelTag(G.item.lvl)}</span>
          <p class="q">${fill(G.item[S.lang], a, b)}</p></div></div>
        <div class="row"><button class="btn ghost" data-act="tdDone" data-pts="0">${esc(l.pass)}</button>
        <button class="btn" data-act="tdDone" data-pts="1">${esc(l.done)}</button></div>`;
    }
  }

  /* ---- wheel ---- */
  const SEG_STYLE = {
    light: ['#f6c343', '☀️', 1], deep: ['#4b55d6', '🌊'], romantic: ['#e0407b', '💗'], spicy: ['#c7303f', '🔥'],
    truth: ['#19b3a6', '🗣️'], dare: ['#f4892f', '⚡'], hug: ['#6c3fc7', '🤗'], kiss: ['#b3245e', '💋'], choose: ['#2e6fd8', '🎯'],
    laugh: ['#f6c343', '😂', 1], praise: ['#19b3a6', '💛'],
  };
  // laugh / kind words / closeness; spicy joins only when that level is on
  function wheelSegments() {
    return ['laugh', 'praise', 'hug', 'laugh', 'praise', 'kiss', 'choose', ...(S.levels.spicy ? ['spicy'] : [])];
  }
  function wheelSVG(segs, a, b) {
    const n = segs.length, s = 360 / n, r = 96;
    const pt = (deg, rad) => [100 + rad * Math.sin((deg * Math.PI) / 180), 100 - rad * Math.cos((deg * Math.PI) / 180)];
    const slices = segs.map((k, i) => {
      const [x1, y1] = pt(i * s, r), [x2, y2] = pt((i + 1) * s, r);
      const mid = i * s + s / 2;
      const label = k === 'choose' ? b.name : L().wheelLabels[k];
      const [tx_, ty] = pt(mid, 60);
      return `<path d="M100 100 L${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2} Z" fill="${SEG_STYLE[k][0]}" stroke="#14102a" stroke-width="1.4"/>
        <g transform="rotate(${mid > 180 ? mid + 90 : mid - 90} ${tx_} ${ty})"><text x="${tx_}" y="${ty}" text-anchor="middle" dominant-baseline="central" fill="${SEG_STYLE[k][2] ? '#2a1606' : '#fff'}" font-size="8.5" font-weight="800" direction="${S.lang === 'he' ? 'rtl' : 'ltr'}">${SEG_STYLE[k][1]} ${esc(label).slice(0, 12)}</text></g>`;
    }).join('');
    return `<svg viewBox="0 0 200 200"><g id="wheelRot" style="transform:rotate(${G.rot}deg)">
      <circle cx="100" cy="100" r="99" fill="#14102a"/>${slices}</g></svg>`;
  }
  function wheel() {
    const l = L();
    if (G.turn == null) Object.assign(G, { turn: 0, rot: 0, phase: 'spin' });
    const a = P(G.turn), b = other(G.turn);
    if (G.phase === 'spin') {
      G.segs = wheelSegments();
      app.innerHTML = `${topbar(esc(l.modes.wheel.t))}
        <div class="turn"><span class="dot"></span>${tx('turnOf', a, b)}</div>
        <div class="wheel-wrap"><div class="pointer"></div>${wheelSVG(G.segs, a, b)}
          <button class="hub" data-act="spin">${esc(l.spin)}</button></div>`;
    } else {
      const it = G.item;
      app.innerHTML = `${topbar(esc(l.modes.wheel.t))}
        <div class="turn"><span class="dot"></span>${tx('turnOf', a, b)}</div>
        <div class="deck"><div class="card ${it.cls}"><span class="tag">${it.tag}</span>
          <p class="q">${fill(it[S.lang], a, b)}</p></div></div>
        <button class="btn" data-act="wheelNext">${esc(l.done)}</button>`;
    }
  }
  function spin() {
    if (G.spinning) return;
    G.spinning = true;
    G.rot += 360 * 5 + Math.floor(Math.random() * 360);
    const g = document.getElementById('wheelRot');
    g.style.transform = `rotate(${G.rot}deg)`;
    vibrate(15);
    setTimeout(() => {
      G.spinning = false;
      const n = G.segs.length, s = 360 / n;
      const at = (360 - (G.rot % 360)) % 360;
      const k = G.segs[Math.min(n - 1, Math.floor(at / s))];
      G.item = wheelResult(k);
      G.phase = 'result';
      vibrate([20, 40, 20]);
      wheel();
    }, 5000);
  }
  function wheelResult(k) {
    const lvls = enabledLevels();
    if (LEVELS[k]) {
      const c = draw('talk', talkItems([k]), (x) => x.id);
      return { ...c, cls: k, tag: levelTag(k) };
    }
    if (k === 'truth' || k === 'dare') {
      const list = (k === 'truth' ? TRUTH : DARE).map((x, i) => ({ ...x, id: i })).filter((x) => lvls.includes(x.lvl));
      const c = draw(k, list, (x) => x.id);
      return { ...c, cls: k, tag: (k === 'truth' ? '🗣️ ' + esc(L().truth) : '⚡ ' + esc(L().dare)) };
    }
    const list = WHEEL_ACTIONS[k].map((x, i) => ({ ...x, id: i }));
    const c = list.length > 1 ? draw('wheel-' + k, list, (x) => x.id) : list[0];
    const label = k === 'choose' ? esc(other(G.turn).name) : esc(L().wheelLabels[k]);
    const cls = { hug: 'deep', kiss: 'romantic', laugh: 'light', praise: 'deep' }[k] || 'neutral';
    return { ...c, cls, tag: `${SEG_STYLE[k][1]} ${label}` };
  }

  /* ---- guided evening ---- */
  const GU = () => GUIDED_UI[S.lang];
  const nl2br = (s) => s.replace(/\n/g, '<br>');
  function guidedIndex(id) { return G.script.findIndex((n) => n.id === id); }
  function guided() {
    if (!G.script) Object.assign(G, { script: buildGuided(), idx: 0, A: Math.random() < 0.5 ? 0 : 1 });
    clearInterval(gTimer.id); gTimer.id = null;
    const n = G.script[G.idx], gu = GU(), lang = S.lang;
    const wi = n.who === 'A' ? G.A : n.who === 'B' ? 1 - G.A : null;
    const a = wi == null ? null : P(wi), b = wi == null ? null : other(wi);
    const f = (o) => (o ? nl2br(fill(o[lang], a, b)) : '');

    let stageBar = '';
    if (n.st >= 1 && n.st <= 4) {
      const st = GUIDED_INFO.stages[n.st];
      stageBar = `<div class="stagebar">${[1, 2, 3, 4].map((i) => `<i class="${i < n.st ? 'done' : i === n.st ? 'on' : ''}"></i>`).join('')}</div>
        <div class="stage-label">${fill(gu.stage, null, null, { A: n.st })} · <b>${esc(st[lang])}</b> · ${fill(gu.min, null, null, { A: st.min })}</div>`;
    }
    const who = n.type === 'end' || n.type === 'say' ? ''
      : `<div class="turn"><span class="dot"></span>${wi == null ? esc(gu.both) + ' 💞' : tx('turnOf', a, b)}</div>`;
    const guide = (txt) => txt ? `<div class="guide"><span class="g-av">🌿</span><div><small>${esc(GUIDE_NAME[lang])}</small><p>${txt}</p></div></div>` : '';
    const skip = `<button class="link-btn" data-act="gNext">${esc(gu.skip)} ⏭</button>`;
    let body = '';

    if (G.light) {
      body = `<div class="deck"><div class="card light"><span class="tag">${levelTag('light')}</span>
          <p class="q">${fill(G.light.card[lang], P(G.A), other(G.A))}</p></div></div>
        <button class="btn" data-act="gLightDone">${esc(gu.continue_)}</button>`;
    } else if (n.type === 'say') {
      body = `<div class="deck"><div class="card neutral"><div class="card-art">${ART.couch}</div>
          <p class="q">${esc(GUIDED_INFO.title[lang])}</p><p class="sub">${f(n.text)}</p></div></div>
        ${guide(f(n.guide))}
        <p class="disclaimer">${esc(gu.disclaimer)}</p>
        <button class="btn" data-act="gNext">${f(n.btn)} ✨</button>`;
    } else if (n.type === 'prompt') {
      body = `<div class="deck"><div class="card ${['', 'light', 'deep', 'romantic', 'deep'][n.st]}"><p class="q">${f(n.text)}</p></div></div>
        ${guide(f(n.guide))}
        <button class="btn" data-act="gNext">${f(n.btn)}</button>${skip}`;
    } else if (n.type === 'choice') {
      body = `<div class="deck small"><div class="card neutral"><p class="q">${f(n.text)}</p></div></div>
        ${guide(f(n.guide))}
        <div class="stack">${n.opts.map((o, i) => `<button class="btn ${i ? 'ghost' : ''}" data-act="gChoose" data-i="${i}">${f(o.t)}</button>`).join('')}</div>`;
    } else if (n.type === 'pick') {
      if (G.picked == null) {
        body = `<div class="deck small"><div class="card ${n.st === 3 ? 'romantic' : 'deep'}"><p class="q">${f(n.text)}</p></div></div>
          <div class="stack">${n.opts.map((o, i) => `<button class="opt" data-act="gPick" data-i="${i}">${f(o)}</button>`).join('')}</div>${skip}`;
      } else {
        body = `<div class="deck"><div class="card ${n.st === 3 ? 'romantic' : 'deep'}"><span class="big">🗣️</span><p class="q">${f(n.opts[G.picked])}</p></div></div>
          <button class="btn" data-act="gNext">${f(n.btn)}</button>`;
      }
    } else if (n.type === 'touch') {
      if (G.touch == null) {
        body = `<div class="deck small"><div class="card romantic"><span class="big">🤲</span><p class="q">${f(n.text)}</p></div></div>
          <div class="chips center">${n.opts.map((o, i) => `<button class="chip big-chip" data-act="gTouch" data-i="${i}">${f(o)}</button>`).join('')}</div>`;
      } else {
        body = `<div class="deck small"><div class="card romantic"><span class="big">🤲</span><p class="q">${f(n.opts[G.touch])}</p></div></div>
          ${guide(f(n.guide))}
          <div class="chips center">${n.phrases.map((p) => `<span class="pill">${f(p)}</span>`).join('')}</div>
          <div class="row mt"><button class="btn ghost" data-act="gTimer" id="gTimer">⏱ ${esc(gu.timer)}</button>
          <button class="btn" data-act="gNext">${f(n.btn)}</button></div>`;
      }
    } else if (n.type === 'input') {
      body = `<div class="deck small"><div class="card deep"><span class="big">📌</span><p class="q">${f(n.text)}</p>
          <textarea class="input" id="gInput" maxlength="160" placeholder="${esc(n.ph[lang])}"></textarea></div></div>
        ${guide(f(n.guide))}
        <button class="btn" data-act="gSave">${f(n.btn)}</button>`;
    } else if (n.type === 'end') {
      body = `<div class="pass-screen"><div class="hero-art">${ART.hug}</div>
          <div class="result-title">${f(n.text)}</div>
          ${S.commit ? `<div class="commit"><small>📌 ${esc(gu.commit)}</small><p>${esc(S.commit.text)}</p></div>` : ''}
          ${guide(f(n.guide))}
          <button class="btn" data-act="home">${esc(L().home)}</button></div>`;
      if (!G.celebrated) { G.celebrated = true; confetti(); }
    }

    app.innerHTML = `${topbar(esc(gu.mode))}${stageBar}${who}${body}`;
  }
  function gGo(id) {
    G.idx = id ? guidedIndex(id) : G.idx + 1;
    G.picked = G.touch = null;
    vibrate(8);
    guided();
  }

  /* ---------------- settings & gates ---------------- */
  function settings() {
    const l = L();
    openModal(`<h3>⚙️ ${esc(l.settings)}</h3>
      <div class="section-title">${esc(l.language)}</div>
      <div class="seg"><button data-act="setLang" data-v="he" class="${S.lang === 'he' ? 'on' : ''}">עברית</button>
        <button data-act="setLang" data-v="en" class="${S.lang === 'en' ? 'on' : ''}">English</button></div>
      <div class="stack mt">
        <button class="btn ghost" data-act="setup">👫 ${esc(l.players)}</button>
        <button class="btn ghost" data-act="resetSeen">🔀 ${esc(l.resetCards)}</button>
        ${canInstall() ? `<button class="btn ghost" data-act="install">📲 ${esc(l.install)}</button>` : ''}
        <button class="btn" data-act="closeModal">${esc(l.close_)}</button>
      </div>`);
  }
  function spicyGate() {
    const l = L();
    openModal(`<h3>🔥 ${esc(LEVELS.spicy[S.lang])}</h3><p>${esc(l.spicyGate)}</p>
      <div class="stack"><button class="btn" data-act="adultYes">${esc(l.yes18)}</button>
      <button class="btn ghost" data-act="closeModal">${esc(l.no)}</button></div>`);
  }

  /* ---------------- install (PWA) ---------------- */
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const isAndroid = () => /android/i.test(navigator.userAgent);
  const isPhone = () => isIOS() || isAndroid();
  // offered everywhere except inside the installed app itself
  const canInstall = () => !isStandalone();
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); installEvt = e;
    if (G.screen === 'home') render();
  });
  window.addEventListener('appinstalled', () => { installEvt = null; toast(L().installed); render(); });
  const appUrl = () => location.href.split('#')[0].split('?')[0];
  async function install() {
    closeModal();
    if (installEvt) {
      installEvt.prompt();
      await installEvt.userChoice.catch(() => {});
      installEvt = null; render();
      return;
    }
    const l = L();
    let steps, extra = '';
    if (isIOS()) steps = l.iosInstall;
    else if (isAndroid()) steps = l.androidInstall;
    else {
      steps = l.desktopInstall;
      extra = `<div class="link-box" dir="ltr">${esc(appUrl())}</div>
        <div class="row mt">
          ${navigator.share ? `<button class="btn ghost" data-act="shareLink">${esc(l.share)}</button>` : ''}
          <button class="btn ghost" data-act="copyLink">${esc(l.copyLink)}</button>
        </div>`;
    }
    openModal(`<h3>📲 ${esc(l.install)}</h3><p>${esc(steps)}</p>${extra}
      <button class="btn mt" data-act="closeModal">${esc(l.close_)}</button>`);
  }

  /* ---------------- actions ---------------- */
  const actions = {
    home: () => { closeModal(); if (history.state && history.state.s) history.back(); else { G = { screen: 'home' }; render(); } },
    settings,
    install,
    shareLink: () => navigator.share({ title: L().appName, url: appUrl() }).catch(() => {}),
    copyLink: async () => {
      try { await navigator.clipboard.writeText(appUrl()); toast(L().copied); }
      catch { toast(appUrl()); }
    },
    closeModal,
    setup: () => { closeModal(); G = { screen: 'setup' }; render(); },
    lang: () => { S.lang = S.lang === 'he' ? 'en' : 'he'; save(); render(); },
    setLang: (el) => { S.lang = el.dataset.v; save(); closeModal(); render(); },
    gender: (el) => { G.draft[+el.dataset.i].g = el.dataset.g; render(); },
    saveSetup: () => {
      const d = G.draft.map((p, i) => ({ name: p.name.trim() || (i ? 'B' : 'A'), g: p.g }));
      S.players = d; save(); G = { screen: 'home' }; render();
    },
    level: (el) => {
      const k = el.dataset.l;
      if (k === 'spicy' && !S.levels.spicy && !S.adult) return spicyGate();
      if (S.levels[k] && enabledLevels().length === 1) return toast(L().needLevel);
      S.levels[k] = !S.levels[k]; save(); render();
    },
    adultYes: () => { S.adult = true; S.levels.spicy = true; save(); closeModal(); render(); },
    resetSeen: () => { S.seen = {}; save(); closeModal(); toast(L().resetDone); },
    mode: (el) => {
      const m = el.dataset.m;
      if (G.screen === m) { G = { screen: m }; render(); } else go(m);
    },
    nextTalk: () => nextTalk(),
    lock: () => { G.secret = document.getElementById('secret').value.trim(); G.phase = 'pass'; know(); },
    ready: () => { G.phase = 'guess'; know(); },
    revealKnow: () => { G.guess = document.getElementById('guess').value.trim(); G.phase = 'reveal'; know(); },
    judge: (el) => {
      const pts = +el.dataset.pts, gus = 1 - (G.round % 2);
      G.scores[gus] += pts;
      if (pts === 2) { confetti(); vibrate(30); }
      G.round++;
      if (G.round >= KNOW_ROUNDS) G.phase = 'done';
      else { G.phase = 'secret'; G.q = drawKnow(); G.secret = G.guess = ''; }
      know();
    },
    tdPick: (el) => {
      const k = el.dataset.k, lvls = enabledLevels();
      const list = (k === 'truth' ? TRUTH : DARE).map((x, i) => ({ ...x, id: i })).filter((x) => lvls.includes(x.lvl));
      G.kind = k; G.item = draw(k, list, (x) => x.id); G.phase = 'card'; vibrate(10); td();
    },
    tdDone: (el) => {
      G.scores[G.turn] += +el.dataset.pts;
      G.turn = 1 - G.turn; G.phase = 'pick'; td();
    },
    spin,
    gNext: () => gGo(G.script[G.idx].go),
    gChoose: (el) => {
      const o = G.script[G.idx].opts[+el.dataset.i];
      if (o.light) { G.light = { card: draw('talk', talkItems(['light']), (x) => x.id), then: o.go }; guided(); }
      else gGo(o.go);
    },
    gLightDone: () => { const then = G.light.then; G.light = null; gGo(then); },
    gPick: (el) => { G.picked = +el.dataset.i; guided(); },
    gTouch: (el) => { G.touch = +el.dataset.i; guided(); },
    gTimer: (el) => {
      if (gTimer.id) { clearInterval(gTimer.id); gTimer.id = null; el.textContent = '⏱ ' + GU().timer; return; }
      let left = 120;
      const tick = () => {
        el.textContent = `⏸ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
        if (left-- <= 0) { clearInterval(gTimer.id); gTimer.id = null; el.textContent = '✓'; vibrate([30, 60, 30]); }
      };
      tick(); gTimer.id = setInterval(tick, 1000);
    },
    gSave: () => {
      const v = document.getElementById('gInput').value.trim();
      if (v) { S.commit = { text: v, date: Date.now() }; save(); }
      gGo();
    },
    wheelNext:() => { G.turn = 1 - G.turn; G.phase = 'spin'; wheel(); },
  };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const fn = actions[el.dataset.act];
    if (fn) fn(el);
  });

  /* ---------------- boot ---------------- */
  G = { screen: 'home' };
  render();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
