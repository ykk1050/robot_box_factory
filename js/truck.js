// 🚛 트럭 쌓기 퍼즐: 무너진 짐을 다시 쌓는다.
// 상자마다 마주 보는 두 면에 "쌓는 면" 스티커가 있다. 상자를 굴려 쌓는 면이 위·아래로 가게 한 뒤,
// 트럭 안의 정해진 자리(번호)로 끌어다 놓는다(또는 상자를 누르고 자리를 누른다). 위 칸은 아래 칸을 먼저 채워야 한다.
// 입체 CSS는 오래된 패드에서 깨질 수 있어 SVG로 그린 평면 정육면체(보이는 면 3개)를 쓴다.

const NS = 'http://www.w3.org/2000/svg';
function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  kids.flat().forEach((c) => { if (c != null) e.append(c); });
  return e;
}
function svg(tag, attrs = {}) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

const COLORS = ['#e8b36a', '#d99a5b', '#f0c987', '#c98c52'];
const TAGS = ['①', '②', '③', '④'];
// 방향: T 위, B 아래, L 왼쪽 앞(보이는 면), Lb 그 맞은편, R 오른쪽 앞(보이는 면), Rb 그 맞은편
const ROLL = {
  // ↘ 오른쪽 앞으로 굴리기: 위 → 오른쪽 앞 → 아래 → 뒤 → 위
  se: { T: 'R', R: 'B', B: 'Rb', Rb: 'T' },
  nw: { T: 'Rb', Rb: 'B', B: 'R', R: 'T' },
  sw: { T: 'L', L: 'B', B: 'Lb', Lb: 'T' },
  ne: { T: 'Lb', Lb: 'B', B: 'L', L: 'T' },
};

// 정육면체 그림: 보이는 면 3개(위·왼쪽 앞·오른쪽 앞)와 스티커
function cubeSvg(box, size) {
  const s = size / 2 - 2, c = { x: size / 2, y: size / 2 };
  const P = (x, y) => ({ x: c.x + x * s, y: c.y + y * s });
  const top = P(0, -1), ur = P(0.866, -0.5), lr = P(0.866, 0.5), bot = P(0, 1), ll = P(-0.866, 0.5), ul = P(-0.866, -0.5), mid = P(0, 0);
  const g = svg('svg', { viewBox: `0 0 ${size} ${size}`, width: size, height: size, class: 'tcube' });
  const face = (pts, shade, dir, m) => {
    g.append(svg('polygon', { points: pts.map((p) => `${p.x},${p.y}`).join(' '), fill: shade, stroke: '#7a5530', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
    const id = box.at[dir];
    if (box.stack.includes(id)) {
      // 쌓는 면 스티커: 면 안쪽에 파란 네모와 글자 (면 모양대로 기울인다)
      const grp = svg('g', { transform: `matrix(${m.join(' ')})` });
      grp.append(svg('rect', { x: 0.18, y: 0.18, width: 0.64, height: 0.64, rx: 0.06, fill: '#4d96ff', stroke: '#fff', 'stroke-width': 0.05 }));
      const t = svg('text', { x: 0.5, y: 0.46, 'text-anchor': 'middle', 'font-size': 0.2, fill: '#fff', 'font-weight': 'bold' });
      t.textContent = '쌓는';
      const t2 = svg('text', { x: 0.5, y: 0.7, 'text-anchor': 'middle', 'font-size': 0.2, fill: '#fff', 'font-weight': 'bold' });
      t2.textContent = '면';
      grp.append(t, t2);
      g.append(grp);
    } else if (box.care.includes(id)) {
      const grp = svg('g', { transform: `matrix(${m.join(' ')})` });
      const t = svg('text', { x: 0.5, y: 0.62, 'text-anchor': 'middle', 'font-size': 0.36 });
      t.textContent = '🏷';
      grp.append(t);
      g.append(grp);
    }
  };
  const mat = (o, u, v) => [u.x - o.x, u.y - o.y, v.x - o.x, v.y - o.y, o.x, o.y];
  face([ul, top, ur, mid], box.color, 'T', mat(ul, top, mid));
  face([ul, mid, bot, ll], shade(box.color, 0.82), 'L', mat(ul, mid, ll));
  face([mid, ur, lr, bot], shade(box.color, 0.68), 'R', mat(mid, ur, bot));
  return g;
}
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.round(v * k).toString(16).padStart(2, '0');
  return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255);
}

// 트럭 칸: 가로 3칸 × 2층. 목표 자리는 무작위(위층은 그 아래 칸도 목표일 때만)
function pickSlots(count) {
  for (;;) {
    const bottom = [0, 1, 2].filter(() => Math.random() < 0.8);
    if (bottom.length < 2) continue;
    const top = bottom.filter(() => Math.random() < 0.6).map((c) => c + 3);
    const all = [...bottom, ...top];
    if (all.length === count) return all.sort(() => Math.random() - 0.5);
  }
}

export function openTruckPuzzle(host, { count = 4, sfx = () => {}, onDone }) {
  const t0 = performance.now();
  let wrong = 0, sel = null, finished = false;
  const slots = pickSlots(count);
  const boxes = slots.map((slot, i) => {
    // 쌓는 면 짝은 처음에 옆으로 누워 있다(굴려야 한다)
    const ids = { T: 0, B: 1, L: 2, Lb: 3, R: 4, Rb: 5 };
    const lay = Math.random() < 0.5 ? ['L', 'Lb'] : ['R', 'Rb'];
    const other = lay[0] === 'L' ? ['R', 'Rb'] : ['L', 'Lb'];
    return { i, slot, color: COLORS[i % COLORS.length], tag: TAGS[i], at: { ...ids }, stack: [ids[lay[0]], ids[lay[1]]], care: [ids[other[0]], ids[other[1]]], placed: false, el: null };
  });
  const upright = (b) => b.stack.includes(b.at.T);
  const msg = el('p', { class: 'tp-msg' }, '📦 쌓는 면이 위·아래로 오게 굴린 뒤, 같은 번호 자리로 옮겨요.');
  const say = (t, bad) => { msg.textContent = t; msg.classList.toggle('bad', !!bad); };

  // 트럭 칸
  const bay = el('div', { class: 'tp-bay' });
  const cells = [];
  for (let k = 0; k < 6; k++) {
    const want = boxes.find((b) => b.slot === k);
    const c = el('button', { class: 'tp-slot' + (want ? ' want' : ''), 'data-slot': k, 'aria-label': want ? `${want.tag}번 상자 자리` : '빈 칸' }, want ? el('span', { class: 'tp-num', style: `color:${shade(want.color, 0.6)}` }, want.tag) : null);
    c.addEventListener('click', () => { if (sel) tryPlace(sel, k); });
    cells[k] = c;
  }
  // 위층(3~5)을 먼저 그려 화면 위쪽에 오게
  [3, 4, 5, 0, 1, 2].forEach((k) => bay.append(cells[k]));

  // 상자 대기 칸
  const tray = el('div', { class: 'tp-tray' });
  const rollBtn = (d, label, aria) => el('button', { class: 'tp-roll', 'aria-label': aria, onclick: () => roll(d) }, label);
  const pad = el('div', { class: 'tp-pad' },
    rollBtn('nw', '↖', '왼쪽 뒤로 굴리기'), rollBtn('ne', '↗', '오른쪽 뒤로 굴리기'),
    el('span', { class: 'tp-padtxt' }, '굴리기'),
    rollBtn('sw', '↙', '왼쪽 앞으로 굴리기'), rollBtn('se', '↘', '오른쪽 앞으로 굴리기'));

  function drawBox(b) {
    const size = 92;
    const wrap = el('div', { class: 'tp-box' + (sel === b ? ' sel' : '') + (upright(b) ? ' ok' : ''), 'data-box': b.i },
      cubeSvg(b, size), el('span', { class: 'tp-tag', style: `background:${shade(b.color, 0.55)}` }, b.tag));
    wrap.addEventListener('pointerdown', (e) => startDrag(e, b));
    if (b.el) b.el.replaceWith(wrap); else tray.append(wrap);
    b.el = wrap;
  }
  function select(b) {
    sel = b;
    boxes.forEach((x) => { if (!x.placed) drawBox(x); });
    cells.forEach((c, k) => c.classList.toggle('glow', !!sel && sel.slot === k));
  }
  function roll(d) {
    if (!sel || finished) { say('먼저 굴릴 상자를 눌러 골라요.'); sfx('no'); return; }
    const m = ROLL[d], at = { ...sel.at };
    for (const [from, to] of Object.entries(m)) at[to] = sel.at[from];
    sel.at = at;
    sfx('thud', { rate: 0.95 + Math.random() * 0.1 });
    drawBox(sel);
    sel.el.classList.add('roll-' + d);
    if (upright(sel)) say(`좋아요! ${sel.tag}번 상자의 쌓는 면이 위·아래로 왔어요. 이제 ${sel.tag} 자리로 옮겨요.`);
  }
  function tryPlace(b, k) {
    if (finished || b.placed) return;
    if (!upright(b)) { wrong++; sfx('no'); say('📦 쌓는 면이 위·아래로 와야 쌓을 수 있어요. 굴려서 맞춰요!', true); shake(b.el); return; }
    if (b.slot !== k) { wrong++; sfx('no'); say(`${b.tag}번 상자는 ${b.tag} 표시가 있는 자리에 넣어요.`, true); shake(cells[k]); return; }
    if (k >= 3 && !boxes.some((x) => x.slot === k - 3 && x.placed)) { wrong++; sfx('no'); say('위층은 아래 칸을 먼저 채워야 쌓을 수 있어요!', true); shake(cells[k]); return; }
    b.placed = true;
    sfx('thud');
    sfx('ok');
    cells[k].classList.remove('want', 'glow');
    cells[k].classList.add('full');
    cells[k].innerHTML = '';
    cells[k].append(cubeSvg(b, 70));
    b.el.remove();
    sel = null;
    cells.forEach((c) => c.classList.remove('glow'));
    const left = boxes.filter((x) => !x.placed);
    if (!left.length) { finish(); return; }
    say(`쿵! ${b.tag}번 상자를 실었어요. 남은 상자 ${left.length}개!`);
    select(left[0]);
  }
  function shake(x) { if (!x) return; x.classList.remove('tp-shake'); void x.offsetWidth; x.classList.add('tp-shake'); }

  // 끌어서 놓기 (마우스·터치 모두). 조금만 움직이면 누른 것으로 본다
  function startDrag(e, b) {
    if (finished || b.placed) return;
    e.preventDefault();
    if (sel !== b) select(b);
    const src = b.el, r = src.getBoundingClientRect();
    const sx = e.clientX, sy = e.clientY;
    let ghost = null;
    try { src.setPointerCapture(e.pointerId); } catch (_) { /* 무시 */ }
    const move = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!ghost && Math.hypot(dx, dy) < 8) return;
      if (!ghost) { ghost = src.cloneNode(true); ghost.classList.add('tp-ghost'); Object.assign(ghost.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px' }); document.body.append(ghost); src.classList.add('lift'); }
      ghost.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`;
      const over = slotAt(ev.clientX, ev.clientY);
      cells.forEach((c, k) => c.classList.toggle('hover', k === over));
    };
    const up = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      src.removeEventListener('pointermove', move); src.removeEventListener('pointerup', up); src.removeEventListener('pointercancel', up);
      cells.forEach((c) => c.classList.remove('hover'));
      if (!ghost) return; // 그냥 눌렀다: 고르기만
      ghost.remove(); src.classList.remove('lift');
      const k = slotAt(ev.clientX, ev.clientY);
      if (k != null && ev.type === 'pointerup') tryPlace(b, k);
    };
    src.addEventListener('pointermove', move); src.addEventListener('pointerup', up); src.addEventListener('pointercancel', up);
  }
  function slotAt(x, y) {
    for (let k = 0; k < 6; k++) {
      const r = cells[k].getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return k;
    }
    return null;
  }

  const clock = el('span', { class: 'tp-clock' });
  const quit = el('button', { class: 'btn ghost small', onclick: () => { if (!finished) { finished = true; close(0); } } }, '그만하기');
  const card = el('div', { class: 'card tp-card' },
    el('div', { class: 'tp-head' }, el('h2', {}, '🚛 짐 다시 쌓기'), clock, quit),
    msg,
    el('div', { class: 'tp-main' },
      el('div', { class: 'tp-truck' }, el('div', { class: 'tp-cab' }, '🚚'), bay),
      el('div', { class: 'tp-side' }, tray, pad)));
  const ov = el('div', { class: 'overlay tp' }, card);
  host.append(ov);
  boxes.forEach(drawBox);
  select(boxes[0]);
  const tick = setInterval(() => { clock.textContent = `⏱ ${Math.floor((performance.now() - t0) / 1000)}초`; }, 250);

  function finish() {
    finished = true;
    const sec = (performance.now() - t0) / 1000;
    say(`다 쌓았어요! ${Math.round(sec)}초 걸렸어요.`);
    sfx('clear');
    setTimeout(() => close(sec), 900);
  }
  function close(sec) {
    clearInterval(tick);
    ov.remove();
    onDone(sec, wrong);
  }
}
