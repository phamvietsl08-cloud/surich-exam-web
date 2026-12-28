/* Surich English – tính năng mở rộng: trò chơi, từ hay sai, bài kiểm tra, cài đặt, admin */
window.VX = {};
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]] } return a };
const pick = (a, n) => shuffle(a).slice(0, n);
const allWords = () => RM.units.flatMap((u, ui) => u.w.map(w => ({ w: w[0], vi: w[1], ex: w[2], u: ui })));
const NAMES = ['Chưa nhớ từ', 'Chọn sai âm', 'Nhấn sai trọng âm', 'Đọc chưa đúng', 'Viết sai hoặc thiếu chữ'];

/* ---------- âm thanh & giọng ---------- */
let AC; function sfx(ok) { if (localStorage.snd === '0') return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination); o.frequency.value = ok ? 880 : 220; o.type = ok ? 'sine' : 'square'; g.gain.value = .08; o.start(); o.stop(AC.currentTime + (ok ? .15 : .25)) } catch { } }
window.pickVoice = u => { const vs = speechSynthesis.getVoices().filter(v => v.lang.startsWith('en')); const name = localStorage.voice; let v = vs.find(x => x.name === name) || vs.find(x => /Google US|Natural|Zira|Mark|David/i.test(x.name)) || vs[0]; if (v) u.voice = v };
const addPts = n => n > 0 && api('/api/points', { n }).catch(() => { });
const postWrong = items => items.length && api('/api/wrong', { items }).catch(() => { });
window.afterLocal = () => { // gọi sau khi nộp bài trắc nghiệm cục bộ
  const qs = S.e.questions, r = S.r; const items = qs.map((q, k) => q._w ? { w: q._w, vi: q._m, ex: q._x, ok: r.detail[k].ok, tag: 'Chưa nhớ từ' } : null).filter(Boolean);
  postWrong(items); addPts(r.score * 2); };

/* ---------- Trang chủ ---------- */
VX.home = async () => {
  const [ex, st, wr] = await Promise.all([api('/api/exams'), api('/api/stats'), api('/api/wrong'), loadRM()]);
  const nd = [...Array(70).keys()].map(i => i + 1).find(d => !RM.done.includes(d)) || 70;
  app.innerHTML = header(`Chào ${esc(me.name)} 👋`, 'Học tiếng Anh cùng cô') + `<main>
  <div class="card"><div class="row"><div>Hôm nay: <b>Ngày ${nd} · ${SPEC[(nd - 1) % 7]}</b><br><small>Đề ${Math.floor((nd - 1) / 7) + 1}: ${esc(RM.units[Math.floor((nd - 1) / 7)].title)}</small></div><button class="btn o" onclick="go('day',${nd})">Làm tiếp</button></div>
  <div class="bar" style="margin-top:8px"><i style="width:${RM.done.length / 70 * 100}%"></i></div><small>${RM.done.length}/70 ngày · <a href="#" onclick="go('road');return false">Lộ trình</a></small></div>
  <div class="card row" style="text-align:center"><div><b style="font-size:22px">${st.today}</b><br><small>điểm hôm nay</small></div><div><b style="font-size:22px">${st.week}</b><br><small>điểm tuần này</small></div><div><b style="font-size:22px">${st.streak}🔥</b><br><small>ngày học liền</small></div></div>
  ${wr.length ? `<div class="card row"><div>Có <b>${wr.length}</b> từ hay sai</div><button class="btn sm g" onclick="go('wrong')">Xem lại</button></div>` : ''}
  <h3>Chơi thêm</h3><div class="row">${GAMES.slice(0, 4).map(g => `<button class="btn g" onclick="go('game','${g.id}')">${g.icon} ${g.name}</button>`).join('')}<button class="btn g" onclick="go('games')">Tất cả…</button></div>
  <h3>Luyện đề gợi ý</h3>${ex.filter(e => !e.tries).slice(0, 3).map(card).join('') || '<div class="card">Em đã làm hết các đề! 🎉</div>'}</main>` + nav('home') };

/* ---------- Cài đặt ---------- */
VX.me = async () => {
  const vs = speechSynthesis.getVoices().filter(v => v.lang.startsWith('en'));
  app.innerHTML = header('Cài đặt') + `<main><div class="card"><b>${esc(me.name)}</b><br>Tài khoản: ${esc(me.username)} ${me.cls ? '· Lớp ' + esc(me.cls) : ''}</div>
  <div class="card"><h4>Giọng đọc mẫu</h4><select id="vc"><option value="">Tự chọn giọng hay nhất</option>${vs.map(v => `<option ${localStorage.voice === v.name ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select>
  <button class="btn sm g" onclick="speakT('Hello! This is how I sound.')">Nghe thử</button>
  <p><label><input type="checkbox" id="sn" style="width:auto" ${localStorage.snd !== '0' ? 'checked' : ''}> Tiếng báo đúng, sai</label></p></div>
  <div class="card"><h4>Đổi mật khẩu</h4><input id="o" type="password" placeholder="Mật khẩu cũ"><input id="n" type="password" placeholder="Mật khẩu mới"><div class="err" id="e"></div><button class="btn" id="ch">Đổi</button></div>
  <button class="btn g w" onclick="go('hist')">Lịch sử làm bài</button><br><br><button class="btn o w" onclick="logout()">Đăng xuất</button></main>` + nav('me');
  $('#vc').onchange = e => localStorage.voice = e.target.value; $('#sn').onchange = e => localStorage.snd = e.target.checked ? '1' : '0';
  $('#ch').onclick = async () => { try { await api('/api/password', { oldPassword: $('#o').value, newPassword: $('#n').value }); $('#e').textContent = ''; alert('Đã đổi mật khẩu') } catch (e) { $('#e').textContent = e.message } } };

/* ---------- Luyện đề (+ bài kiểm tra theo đề) ---------- */
VX.exams = async () => {
  const [ex] = await Promise.all([api('/api/exams'), loadRM()]); const g = {}; ex.forEach(e => (g[e.group] = g[e.group] || []).push(e));
  app.innerHTML = header('Luyện đề') + `<main>${Object.entries(g).map(([k, v]) => `<h3>${esc(k)}</h3>${v.map(card).join('')}`).join('')}
  <h3>Bài kiểm tra theo đề</h3>${RM.units.map((u, i) => `<div class="card"><b>Đề ${i + 1}: ${esc(u.title)}</b><div class="row" style="margin-top:6px">
  <button class="btn sm g" onclick="go('kt',[${i},'tu'])">Mini test 1: từ vựng và xếp câu</button><button class="btn sm g" onclick="go('kt',[${i},'cau'])">Mini test 2: phát âm và dịch</button></div></div>`).join('')}</main>` + nav('exams') };

/* ---------- Từ hay sai ---------- */
VX.wrong = async () => {
  const wr = await api('/api/wrong'); await loadRM();
  app.innerHTML = header('Từ hay sai', 'Từ nào đúng 3 lần ở 3 ngày khác nhau sẽ được xóa khỏi danh sách') + `<main>${wr.length ? `<button class="btn o w" onclick="wrongQuiz()">Ôn ${wr.length} từ này</button>` : '<div class="card">Chưa có từ nào hay sai. Tuyệt vời! 🎉</div>'}
  ${wr.map(x => `<div class="card row"><div><b class="en">${esc(x.w)}</b> — ${esc(x.vi)} <span class="pill">${esc(x.tag)}</span><div class="en" style="color:#667">${esc(x.ex)}</div><small>Đã đúng ${x.days.length}/3 ngày</small></div><button class="btn sm g" onclick="speakT('${esc(x.w).replace(/'/g, "\\'")}')">🔊</button></div>`).join('')}</main>` + nav('wrong');
  window._wr = wr };
function mkVocabQ(w, pool) { const wr = shuffle(pool.filter(x => x.w !== w.w && x.vi !== w.vi)).slice(0, 3), o = shuffle([...wr.map(x => x.vi), w.vi]); return { q: '"' + w.w + '" nghĩa là gì?', options: o, answer: o.indexOf(w.vi), explain: w.w + ' = ' + w.vi + '. Ví dụ: ' + w.ex, _w: w.w, _m: w.vi, _x: w.ex } }
function wrongQuiz() { const pool = allWords(); const qs = shuffle(window._wr).map(x => mkVocabQ({ w: x.w, vi: x.vi, ex: x.ex }, pool));
  S = { e: { id: 'local', title: 'Ôn từ hay sai', minutes: 15, questions: qs }, a: [], i: 0, t0: Date.now(), flag: {}, local: true, back: 'wrong' };
  S.tm = setInterval(() => { const t = $('#tm'); if (!t) return clearInterval(S.tm); const s = Math.floor((Date.now() - S.t0) / 1000); t.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') }, 1000); drawQ() }

/* ---------- Trò chơi ---------- */
const GAMES = [
  { id: 'match', icon: '🃏', name: 'Ghép thẻ', d: 'Ghép từ tiếng Anh với nghĩa' },
  { id: 'daily', icon: '🔤', name: 'Đoán từ mỗi ngày', d: 'Mỗi ngày một từ, 6 lượt đoán' },
  { id: 'tf', icon: '✅', name: 'Đúng hay sai', d: 'Nghĩa này đúng hay sai?' },
  { id: 'fill', icon: '✏️', name: 'Điền vào câu', d: 'Chọn từ điền chỗ trống' },
  { id: 'scramble', icon: '🔀', name: 'Xếp chữ', d: 'Sắp xếp chữ cái thành từ' },
  { id: 'order', icon: '🧩', name: 'Xếp câu', d: 'Sắp xếp từ thành câu' },
  { id: 'listen', icon: '🎧', name: 'Nghe rồi chọn', d: 'Nghe từ và chọn nghĩa' },
  { id: 'sound', icon: '🎯', name: 'Săn âm, trọng âm', d: 'Tìm âm khác, trọng âm đúng' }];
VX.games = async () => { await loadRM();
  app.innerHTML = header('Chơi thêm', 'Các trò chơi nhỏ, chơi để nhớ từ lâu hơn') + `<main>${GAMES.map(g => `<div class="card row"><div><b>${g.icon} ${g.name}</b><br><small>${g.d}</small></div><button class="btn sm" onclick="go('game','${g.id}')">Chơi</button></div>`).join('')}
  <div class="card row"><div><b>🎤 Luyện nói</b><br><small>Nghe mẫu, đọc to và được chấm</small></div><button class="btn sm" onclick="go('speak')">Vào</button></div></main>` + nav('games') };
const gameFrame = (title, inner) => { app.innerHTML = header(title) + `<main><a href="#" onclick="go('games');return false">← Trò chơi</a><div id="g">${inner}</div></main>` + nav('games') };
VX.game = async id => { if (!RM) await loadRM(); await ({ match, daily, tf: () => mcqGame('Đúng hay sai', genTF), fill: () => mcqGame('Điền vào câu', genFill), scramble: () => tileGame('Xếp chữ', genScramble), order: () => tileGame('Xếp câu', genOrder), listen: () => mcqGame('Nghe rồi chọn', genListen), sound })[id]() };

function mcqGame(title, gen) { const G = { r: gen(), i: 0, sc: 0, items: [], lock: false };
  const draw = () => { if (G.i >= G.r.length) { addPts(G.sc); postWrong(G.items); return gameFrame(title, `<div class="card" style="text-align:center"><div style="font-size:42px;font-weight:700;color:var(--p)">${G.sc}/${G.r.length}</div>+${G.sc} điểm<br><br><button class="btn" id="again">Chơi lại</button></div>`), $('#again').onclick = () => mcqGame(title, gen) }
    const r = G.r[G.i]; G.lock = false;
    gameFrame(title, `<div class="bar"><i style="width:${G.i / G.r.length * 100}%"></i></div><div class="card"><div class="en" style="font-size:18px">${r.html}</div>${r.listen ? '<button class="btn sm g" id="pl">🔊 Nghe lại</button>' : ''}${r.options.map((o, k) => `<div class="opt" data-k="${k}"><b>${'ABCD'[k]}</b><span>${esc(o)}</span></div>`).join('')}</div>`);
    if (r.listen) { $('#pl').onclick = () => speakT(r.listen); setTimeout(() => speakT(r.listen), 300) }
    document.querySelectorAll('.opt').forEach(el => el.onclick = () => { if (G.lock) return; G.lock = true; const k = +el.dataset.k, ok = k === r.answer; sfx(ok); if (ok) G.sc++; el.classList.add(ok ? 'ok' : 'bad'); if (!ok) document.querySelectorAll('.opt')[r.answer].classList.add('ok');
      if (r.word) G.items.push({ w: r.word.w, vi: r.word.vi, ex: r.word.ex, ok, tag: r.tag || 'Chưa nhớ từ' }); G.i++; setTimeout(draw, ok ? 700 : 1400) }) };
  draw() }
const genTF = () => { const P = allWords(); return pick(P, 8).map(w => { const t = Math.random() < .5, m = t ? w.vi : shuffle(P.filter(x => x.vi !== w.vi))[0].vi; return { html: `<b>${esc(w.w)}</b> nghĩa là <b>${esc(m)}</b>`, options: ['Đúng', 'Sai'], answer: t ? 0 : 1, word: w } }) };
const genFill = () => { const P = allWords().filter(w => !w.w.includes(' ') && w.ex.toLowerCase().includes(w.w.toLowerCase())); return pick(P, 8).map(w => { const o = shuffle([w.w, ...pick(P.filter(x => x.w !== w.w), 3).map(x => x.w)]); return { html: esc(w.ex.replace(new RegExp(w.w, 'i'), '______')) + `<div class="vi">Từ cần điền nghĩa là: ${esc(w.vi)}</div>`, options: o, answer: o.indexOf(w.w), word: w, tag: 'Viết sai hoặc thiếu chữ' } }) };
const genListen = () => { const P = allWords(); return pick(P, 8).map(w => { const o = shuffle([w.vi, ...pick(P.filter(x => x.vi !== w.vi), 3).map(x => x.vi)]); return { html: 'Nghe và chọn nghĩa đúng', listen: w.w, options: o, answer: o.indexOf(w.vi), word: w, tag: 'Đọc chưa đúng' } }) };
const STRESS = [['teacher', ['tea', 'cher'], 0], ['machine', ['ma', 'chine'], 1], ['happy', ['hap', 'py'], 0], ['begin', ['be', 'gin'], 1], ['family', ['fa', 'mi', 'ly'], 0], ['important', ['im', 'por', 'tant'], 1], ['education', ['ed', 'u', 'ca', 'tion'], 2], ['agree', ['a', 'gree'], 1], ['water', ['wa', 'ter'], 0], ['polite', ['po', 'lite'], 1], ['beautiful', ['beau', 'ti', 'ful'], 0], ['together', ['to', 'geth', 'er'], 1], ['environment', ['en', 'vi', 'ron', 'ment'], 1], ['technology', ['tech', 'nol', 'o', 'gy'], 1], ['hospital', ['hos', 'pi', 'tal'], 0], ['career', ['ca', 'reer'], 1]];
const SOUNDS = [[['heat', 'meat', 'bread', 'seat'], 2, 'bread /e/, còn lại /iː/'], [['cook', 'book', 'moon', 'look'], 2, 'moon /uː/, còn lại /ʊ/'], [['city', 'cat', 'cinema', 'cent'], 1, 'cat /k/, còn lại /s/'], [['read', 'bed', 'head', 'bread'], 0, 'read /iː/ (hiện tại), còn lại /e/'], [['church', 'chemist', 'cheese', 'chair'], 1, 'chemist /k/, còn lại /tʃ/'], [['house', 'hour', 'hand', 'hat'], 1, 'hour âm h câm'], [['plays', 'cats', 'books', 'stops'], 0, 'plays /z/, còn lại /s/'], [['wanted', 'looked', 'stopped', 'washed'], 0, 'wanted /ɪd/, còn lại /t/']];
const sound = () => mcqGame('Săn âm, trọng âm', () => shuffle([...pick(STRESS, 4).map(([w, sy, a]) => ({ html: `Trọng âm chính của <b>${w}</b> rơi vào âm tiết nào?`, listen: w, options: sy, answer: a })), ...pick(SOUNDS, 4).map(([o, a, e]) => ({ html: 'Chọn từ có phần phát âm KHÁC các từ còn lại', options: o, answer: a }))]).map(r => r));
function tileGame(title, gen) { const rounds = gen(); let i = 0, sc = 0; const items = [];
  const draw = () => { if (i >= rounds.length) { addPts(sc); postWrong(items); gameFrame(title, `<div class="card" style="text-align:center"><div style="font-size:42px;font-weight:700;color:var(--p)">${sc}/${rounds.length}</div>+${sc} điểm<br><br><button class="btn" id="again">Chơi lại</button></div>`); return $('#again').onclick = () => tileGame(title, gen) }
    const r = rounds[i]; let built = []; const sep = r.join;
    const render = () => { $('#g').innerHTML = `<div class="bar"><i style="width:${i / rounds.length * 100}%"></i></div><div class="card"><div class="vi">${esc(r.hint)}</div><div class="en" id="ans" style="min-height:44px;font-size:20px;border-bottom:2px dashed #cdd3f3;margin:10px 0">${esc(built.map(k => r.tokens[k]).join(sep))}</div>
      <div class="row" style="justify-content:center">${r.shuf.map(k => `<button class="btn g" data-k="${k}" ${built.includes(k) ? 'disabled' : ''}>${esc(r.tokens[k])}</button>`).join('')}</div><br><button class="btn sm g" id="rs">Xếp lại từ đầu</button></div>`;
      $('#rs').onclick = () => { built = []; render() };
      $('#g').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { built.push(+b.dataset.k); if (built.length < r.tokens.length) return render(); const ok = built.map(k => r.tokens[k]).join(sep) === r.tokens.join(sep); sfx(ok); if (ok) sc++; if (r.word) items.push({ ...r.word, ok, tag: 'Viết sai hoặc thiếu chữ' }); $('#ans').innerHTML = (ok ? '✅ ' : '❌ Đáp án: ') + esc(r.tokens.join(sep)); i++; setTimeout(draw, ok ? 700 : 1600) }) };
    render() };
  gameFrame(title, ''); draw() }
const genScramble = () => pick(allWords().filter(w => !w.w.includes(' ')), 6).map(w => { const t = [...w.w]; let s; do s = shuffle(t.map((_, k) => k)); while (s.every((k, j) => k === j) && t.length > 1); return { hint: w.vi, tokens: t, shuf: s, join: '', word: w } });
const genOrder = () => pick(allWords(), 5).map(w => { const t = w.ex.split(' '); let s; do s = shuffle(t.map((_, k) => k)); while (s.every((k, j) => k === j)); return { hint: 'Sắp xếp thành câu có chứa: ' + w.w + ' (' + w.vi + ')', tokens: t, shuf: s, join: ' ', word: w } });
function match() { const ws = pick(allWords().filter(w => w.w.length < 16), 6); const cards = shuffle(ws.flatMap(w => [{ t: w.w, p: w.w, en: 1 }, { t: w.vi, p: w.w }])); let sel = null, done = new Set(), moves = 0;
  const draw = () => { $('#g').innerHTML = `<div class="card">Số lượt: ${moves} · Đã ghép ${done.size / 2}/6</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${cards.map((c, k) => `<div class="opt ${done.has(k) ? 'ok' : sel === k ? 'sel' : ''}" data-k="${k}" style="justify-content:center;text-align:center;min-height:60px;align-items:center">${esc(c.t)}</div>`).join('')}</div>`;
    $('#g').querySelectorAll('[data-k]').forEach(el => el.onclick = () => { const k = +el.dataset.k; if (done.has(k) || sel === k) return; if (cards[k].en) speakT(cards[k].t); if (sel === null) { sel = k; return draw() } moves++; const a = cards[sel], b = cards[k]; if (a.p === b.p && !!a.en !== !!b.en) { done.add(sel); done.add(k); sfx(1); sel = null; if (done.size === 12) { addPts(6); $('#g').innerHTML = `<div class="card" style="text-align:center"><h2>🎉 Hoàn thành sau ${moves} lượt!</h2>+6 điểm<br><br><button class="btn" id="again">Chơi lại</button></div>`; return $('#again').onclick = match } } else { sfx(0); sel = null } draw() }) };
  gameFrame('Ghép thẻ', ''); draw() }
function daily() { const P = allWords().filter(w => /^[a-z]{4,9}$/.test(w.w)); const day = new Date().toISOString().slice(0, 10), idx = Math.floor(Date.now() / 864e5) % P.length, w = P[idx], key = 'daily' + day;
  let g = JSON.parse(localStorage[key] || '[]'); const L = w.w.length;
  const solved = g.includes(w.w), over = solved || g.length >= 6;
  const rows = g.map(x => '<div style="display:flex;gap:4px;margin:4px 0">' + [...x].map((c, k) => `<span style="width:34px;height:34px;display:grid;place-items:center;border-radius:6px;color:#fff;font-weight:700;background:${w.w[k] === c ? '#1a9c4a' : w.w.includes(c) ? '#e0a800' : '#889'}">${c.toUpperCase()}</span>`).join('') + '</div>').join('');
  gameFrame('Đoán từ mỗi ngày', `<div class="card"><div class="vi" style="font-size:16px">Nghĩa: <b>${esc(w.vi)}</b> · ${L} chữ cái · bắt đầu bằng "${w.w[0].toUpperCase()}"</div>${rows}
  ${over ? `<p>${solved ? '🎉 Đúng rồi!' : 'Đáp án: <b>' + w.w + '</b>'} Quay lại vào ngày mai nhé.</p><button class="btn sm g" onclick="speakT('${w.w}')">🔊 ${w.w}</button>` : `<input id="gi" maxlength="${L}" placeholder="Nhập từ ${L} chữ cái" autocapitalize="none"><button class="btn w" id="gb">Đoán (${g.length}/6)</button><div class="err" id="ge"></div>`}</div>`);
  if (!over) $('#gb').onclick = () => { const v = $('#gi').value.toLowerCase().trim(); if (!/^[a-z]+$/.test(v) || v.length !== L) return $('#ge').textContent = 'Cần đúng ' + L + ' chữ cái.'; g.push(v); localStorage[key] = JSON.stringify(g); sfx(v === w.w); if (v === w.w) addPts(5); else if (g.length >= 6) postWrong([{ ...w, ok: false, tag: 'Viết sai hoặc thiếu chữ' }]); daily() } }

/* ---------- Bài kiểm tra theo đề ---------- */
let K = null;
VX.kt = async ([ui, kind]) => { if (!RM) await loadRM(); const u = RM.units[ui], P = allWords(), items = [];
  if (kind === 'tu') { pick(u.w, 10).forEach(w => { const o = mkVocabQ({ w: w[0], vi: w[1], ex: w[2] }, P); items.push({ sec: 'Nghĩa của từ', type: 'mcq', ...o }) });
    pick(u.w, 5).forEach(w => { const t = w[2].split(' '); items.push({ sec: 'Xếp câu', type: 'order', hint: 'Sắp xếp thành câu hoàn chỉnh', tokens: t, shuf: shuffle(t.map((_, k) => k)), explain: 'Câu đúng: ' + w[2] }) }) }
  else { u.s.forEach(s => items.push({ sec: 'Phát âm và đọc to', type: 'speak', text: s, explain: 'Câu mẫu: ' + s }));
    const T = [], tr = (RM.tr || []); pick(u.w, 5).forEach(w => items.push({ sec: 'Dịch Việt sang Anh', type: 'type', q: 'Viết từ tiếng Anh có nghĩa: ' + w[1], ans: w[0], explain: w[0] + ' = ' + w[1] }));
    pick(u.w, 5).forEach(w => { const o = mkVocabQ({ w: w[0], vi: w[1], ex: w[2] }, P); items.push({ sec: 'Dịch Anh sang Việt', type: 'mcq', ...o }) }) }
  K = { ui, kind, items, i: 0, a: [], t0: Date.now(), u }; ktDraw() };
function ktDraw() { clearInterval(S.tm); const it = K.items[K.i], n = K.items.length;
  const body = { mcq: () => `<div class="en" style="font-size:18px">${esc(it.q)}</div>${it.options.map((o, k) => `<div class="opt ${K.a[K.i] === k ? 'sel' : ''}" data-o="${k}"><b>${'ABCD'[k]}</b><span>${esc(o)}</span></div>`).join('')}`,
    order: () => { const b = K.a[K.i] || []; return `<div class="vi">${it.hint}</div><div class="en" style="min-height:44px;font-size:19px;border-bottom:2px dashed #cdd3f3;margin:10px 0">${esc(b.map(k => it.tokens[k]).join(' '))}</div><div class="row" style="justify-content:center">${it.shuf.map(k => `<button class="btn g" data-t="${k}" ${b.includes(k) ? 'disabled' : ''}>${esc(it.tokens[k])}</button>`).join('')}</div><br><button class="btn sm g" id="rs">Xếp lại từ đầu</button>` },
    type: () => `<div class="en" style="font-size:18px">${esc(it.q)}</div><input id="ty" class="en" autocapitalize="none" value="${esc(K.a[K.i] || '')}" placeholder="Gõ đáp án">`,
    speak: () => `<div class="vi">Đọc to câu sau</div><div class="en" style="font-size:19px">${esc(it.text)}</div><div class="row"><button class="btn sm g" id="pl">🔊 Nghe mẫu</button><button class="btn sm o" id="mic">🎤 Nói</button><button class="btn sm g" id="skip">Bỏ qua</button></div><div id="sr" class="sc">${K.a[K.i] != null ? 'Điểm đọc: ' + K.a[K.i] + '%' : ''}</div>` }[it.type]();
  app.innerHTML = `<header><div class="row"><a style="color:#fff" onclick="if(confirm('Thoát bài kiểm tra?'))go('exams')">✕ Thoát</a><span class="timer" id="tm">00:00</span><span>Câu ${K.i + 1}/${n}</span></div></header>
  <main><div class="bar"><i style="width:${K.a.filter(x => x != null && x !== '').length / n * 100}%"></i></div><div class="card"><span class="pill">${esc(it.sec)}</span><br>${body}</div>
  <div class="row"><button class="btn g" ${K.i ? '' : 'disabled'} onclick="K.i--;ktDraw()">Câu trước</button>${K.i < n - 1 ? '<button class="btn" onclick="K.i++;ktDraw()">Câu sau</button>' : '<button class="btn o" onclick="ktSubmit()">Nộp bài</button>'}</div>
  <div class="card"><div class="pal">${K.items.map((_, k) => `<span class="${K.a[k] != null && K.a[k] !== '' ? 'd' : ''} ${k === K.i ? 'c' : ''}" onclick="K.i=${k};ktDraw()">${k + 1}</span>`).join('')}</div></div></main>`;
  S.tm = setInterval(() => { const t = $('#tm'); if (!t) return clearInterval(S.tm); const s = Math.floor((Date.now() - K.t0) / 1000); t.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') }, 1000);
  document.querySelectorAll('[data-o]').forEach(el => el.onclick = () => { K.a[K.i] = +el.dataset.o; ktDraw() });
  document.querySelectorAll('[data-t]').forEach(el => el.onclick = () => { const b = K.a[K.i] = K.a[K.i] || []; b.push(+el.dataset.t); ktDraw() });
  if ($('#rs')) $('#rs').onclick = () => { K.a[K.i] = []; ktDraw() };
  if ($('#ty')) $('#ty').oninput = e => K.a[K.i] = e.target.value;
  if (it.type === 'speak') { $('#pl').onclick = () => speakT(it.text); $('#skip').onclick = () => { K.a[K.i] = 0; ktDraw() };
    $('#mic').onclick = () => { const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return alert('Cần Chrome hoặc Edge để nhận giọng nói.'); const rc = new SR(); rc.lang = 'en-US'; $('#sr').textContent = '🎙 Đang nghe...';
      rc.onresult = ev => { const n = t => t.toLowerCase().replace(/[^a-z' ]/g, '').split(/\s+/).filter(Boolean), tw = n(it.text), hw = n(ev.results[0][0].transcript); K.a[K.i] = Math.round(tw.filter(w => hw.includes(w)).length / tw.length * 100); ktDraw() }; rc.onerror = e => $('#sr').textContent = 'Lỗi mic: ' + e.error; rc.start() } } }
function ktSubmit() { const un = K.items.filter((_, k) => K.a[k] == null || K.a[k] === '').length; if (un && !confirm('Còn ' + un + ' câu chưa làm. Vẫn nộp?')) return; clearInterval(S.tm);
  const res = K.items.map((it, k) => { const a = K.a[k]; let ok = false; if (it.type === 'mcq') ok = a === it.answer; if (it.type === 'order') ok = !!a && a.length === it.tokens.length && a.map(x => it.tokens[x]).join(' ') === it.tokens.join(' '); if (it.type === 'type') ok = (a || '').trim().toLowerCase() === it.ans.toLowerCase(); if (it.type === 'speak') ok = (a || 0) >= 60; return { it, a, ok } });
  const sc = res.filter(r => r.ok).length, secs = {}; res.forEach(r => { const s = secs[r.it.sec] = secs[r.it.sec] || { s: 0, t: 0 }; s.t++; if (r.ok) s.s++ });
  addPts(sc); postWrong(res.filter(r => r.it.type === 'mcq' && r.it._w).map(r => ({ w: r.it._w, vi: r.it._m, ex: r.it._x, ok: r.ok, tag: 'Chưa nhớ từ' })).concat(res.filter(r => r.it.type === 'type').map(r => ({ w: r.it.ans, vi: r.it.explain.split(' = ')[1], ex: '', ok: r.ok, tag: 'Viết sai hoặc thiếu chữ' }))).concat(res.filter(r => r.it.type === 'speak' && !r.ok).map(r => ({ w: r.it.text.split(' ').slice(0, 3).join(' '), vi: 'Câu: ' + r.it.text, ex: r.it.text, ok: false, tag: 'Đọc chưa đúng' }))));
  const wrongs = res.filter(r => !r.ok); const mins = Math.max(1, Math.round((Date.now() - K.t0) / 60000));
  app.innerHTML = header('Kết quả', 'Đề ' + (K.ui + 1) + ': ' + esc(K.u.title)) + `<main><div class="card" style="text-align:center"><div style="font-size:44px;font-weight:700;color:var(--p)">${sc} trên ${res.length}</div>${mins} phút</div>
  <div class="card">${Object.entries(secs).map(([k, v]) => `<div class="row"><span>${esc(k)}</span><b>${v.s}/${v.t}</b></div><div class="bar"><i style="width:${v.s / v.t * 100}%"></i></div><br>`).join('')}</div>
  <div class="card"><h4>${wrongs.length} câu chưa đúng</h4>${wrongs.map(r => `<div style="border-bottom:1px solid #eee;padding:6px 0"><span class="pill">${esc(r.it.sec)}</span> <div class="en">${esc(r.it.q || r.it.text || r.it.hint)}</div><div class="vi">💡 ${esc(r.it.explain || '')}</div></div>`).join('') || 'Không có câu sai!'}</div>
  <div class="row"><button class="btn g" onclick="go('kt',[K.ui,K.kind])">Làm lại</button><button class="btn" onclick="go('exams')">Về Luyện đề</button></div></main>` + nav('exams') }

/* ---------- Bài đọc: phần Dịch sau khi nộp ---------- */
window.extraResult = e => !(e.translations && e.translations.length) ? '' : `<div class="card"><h4>Dịch sang tiếng Anh</h4>${e.translations.map((t, k) => `<div style="margin:10px 0"><div class="vi" style="font-size:15px">${esc(t.vi)}</div><textarea rows="2" class="en" placeholder="Bản dịch của em"></textarea><button class="btn sm g" onclick="this.nextElementSibling.style.display='block';this.style.display='none'">Xem bản dịch mẫu</button><div class="en" style="display:none;background:#e6f8ec;padding:8px;border-radius:8px">${esc(t.sample)}</div></div>`).join('')}</div>`;

/* ================= ADMIN ================= */
const csv = (rows, name) => { const b = new Blob(['\ufeff' + rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n')], { type: 'text/csv' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click() };
VX.admin = async () => { const s = await api('/api/admin/students'); const classes = [...new Set(s.map(x => x.cls).filter(Boolean))];
  app.innerHTML = header('Quản lý học sinh', s.length + ' học sinh') + `<main><div class="card"><h4>Thêm học sinh</h4><div class="row"><input id="n" placeholder="Họ tên" style="flex:1"><input id="c" placeholder="Lớp" style="flex:1"></div><div class="row"><input id="u" placeholder="Tên đăng nhập" style="flex:1"><input id="p" placeholder="Mật khẩu (>=6)" style="flex:1"></div><div class="err" id="e"></div><button class="btn" id="add">Thêm</button></div>
  <div class="card"><div class="row"><input id="q" placeholder="Tìm theo tên, tài khoản..." style="flex:2"><select id="fc" style="flex:1"><option value="">Tất cả lớp</option>${classes.map(c => `<option>${esc(c)}</option>`).join('')}</select><button class="btn sm g" id="ex">Xuất CSV</button></div>
  <div style="overflow:auto"><table id="tb"></table></div></div></main>` + nav('admin');
  const draw = () => { const q = $('#q').value.toLowerCase(), c = $('#fc').value; $('#tb').innerHTML = '<tr><th>Họ tên</th><th>Lớp</th><th>Tài khoản</th><th>Lần</th><th>TB%</th><th></th></tr>' + s.filter(x => (!c || x.cls === c) && (x.name + x.username).toLowerCase().includes(q)).map(x => `<tr><td><a href="#" onclick="go('adminst',['${x.id}','${esc(x.name)}']);return false">${esc(x.name)}</a></td><td>${esc(x.cls)}</td><td>${esc(x.username)}</td><td>${x.attempts}</td><td>${x.avg}</td><td><button class="btn sm g" onclick="resetPw('${x.id}')">Đặt MK</button> <button class="btn sm g" onclick="editSt('${x.id}','${esc(x.name)}','${esc(x.cls)}')">Sửa</button> <button class="btn sm o" onclick="delSt('${x.id}')">Xóa</button></td></tr>`).join('') };
  $('#q').oninput = draw; $('#fc').onchange = draw; draw();
  $('#ex').onclick = () => csv([['Họ tên', 'Lớp', 'Tài khoản', 'Số lần', 'TB%'], ...s.map(x => [x.name, x.cls, x.username, x.attempts, x.avg])], 'hoc-sinh.csv');
  $('#add').onclick = async () => { try { await api('/api/admin/student', { name: $('#n').value, cls: $('#c').value, username: $('#u').value.trim(), password: $('#p').value }); admin() } catch (e) { $('#e').textContent = e.message } } };
VX.adminst = async ([id, name]) => { const r = await api('/api/admin/student/results?id=' + id);
  app.innerHTML = header(esc(name), 'Kết quả làm bài') + `<main><a href="#" onclick="go('admin');return false">← Học sinh</a><div class="card"><table><tr><th>Đề</th><th>Điểm</th><th>Lúc</th></tr>${r.map(x => `<tr><td>${esc(x.title)}</td><td>${x.score}/${x.total}</td><td>${new Date(x.at).toLocaleString('vi')}</td></tr>`).join('') || '<tr><td colspan=3>Chưa làm bài nào.</td></tr>'}</table></div></main>` + nav('admin') };
VX.adminres = async () => { const r = await api('/api/admin/results');
  app.innerHTML = header('Kết quả làm bài') + `<main><button class="btn sm g" id="ex">Xuất CSV</button><div class="card" style="overflow:auto"><table><tr><th>Học sinh</th><th>Đề</th><th>Điểm</th><th>Lúc</th></tr>${r.map(x => `<tr><td>${esc(x.student)}</td><td>${esc(x.title)}</td><td>${x.score}/${x.total}</td><td>${new Date(x.at).toLocaleString('vi')}</td></tr>`).join('')}</table></div></main>` + nav('adminres');
  $('#ex').onclick = () => csv([['Học sinh', 'Đề', 'Điểm', 'Tổng', 'Thời gian'], ...r.map(x => [x.student, x.title, x.score, x.total, new Date(x.at).toLocaleString('vi')])], 'ket-qua.csv') };
let EQ = [];
const qBlock = (q, k) => `<div class="card" data-q="${k}"><div class="row"><b>Câu ${k + 1}</b><button class="btn sm o" onclick="rmQ(${k})">Xóa</button></div><textarea class="qq" rows="2" placeholder="Nội dung câu hỏi (dùng &lt;u&gt;..&lt;/u&gt; để gạch chân)">${esc(q.q)}</textarea><input class="qv" placeholder="Dịch tiếng Việt / hướng dẫn (tuỳ chọn)" value="${esc(q.vi)}">
 ${q.options.map((o, i) => `<div class="row" style="flex-wrap:nowrap"><input type="radio" name="r${k}" value="${i}" style="width:auto" ${q.answer === i ? 'checked' : ''}><b>${'ABCD'[i]}</b><input class="qo" value="${esc(o)}" placeholder="Đáp án ${'ABCD'[i]}"></div>`).join('')}<input class="qe" placeholder="Giải thích (tuỳ chọn)" value="${esc(q.explain)}"></div>`;
const readQ = () => [...document.querySelectorAll('[data-q]')].map(el => ({ q: el.querySelector('.qq').value.trim(), vi: el.querySelector('.qv').value.trim(), options: [...el.querySelectorAll('.qo')].map(i => i.value.trim()), answer: +(el.querySelector('input[type=radio]:checked') || { value: 0 }).value, explain: el.querySelector('.qe').value.trim() }));
const rmQ = k => { EQ = readQ(); EQ.splice(k, 1); drawEQ() }, drawEQ = () => $('#qs').innerHTML = EQ.map(qBlock).join('');
const newQ = () => ({ q: '', vi: '', options: ['', '', '', ''], answer: 0, explain: '' });
VX.adminexam = async () => { const ex = await api('/api/exams'); EQ = [newQ()];
  app.innerHTML = header('Quản lý đề thi', ex.length + ' đề') + `<main>
  <div class="card"><h4>Tạo / sửa đề</h4><div class="row"><input id="eid" placeholder="Mã đề (vd: mini-02)" style="flex:1"><input id="et" placeholder="Tên đề" style="flex:2"></div><div class="row"><select id="eg" style="flex:1"><option>Mini test</option><option>Đọc hiểu</option><option>Bài kiểm tra</option></select><input id="em" type="number" value="30" placeholder="Số phút" style="flex:1"></div>
  <textarea id="ep" rows="3" placeholder="Đoạn văn đọc hiểu (nếu có)"></textarea><textarea id="etr" rows="2" placeholder="Bài dịch (mỗi dòng: câu tiếng Việt | bản dịch mẫu tiếng Anh) – tuỳ chọn"></textarea>
  <div id="qs"></div><div class="row"><button class="btn g" id="aq">+ Thêm câu</button><button class="btn" id="sv">Lưu đề</button></div><div class="err" id="e"></div></div>
  <div class="card"><h4>Dán nhanh nhiều câu</h4><small>Mỗi dòng: Câu hỏi | A | B | C | D | đáp án đúng (A/B/C/D) | giải thích</small><textarea id="bulk" rows="5"></textarea><button class="btn g" id="bk">Thêm các câu này</button></div>
  <div class="card"><h4>Nhập JSON / file</h4><input type="file" id="f" accept=".json"><textarea id="j" rows="5" placeholder="Dán JSON 1 đề hoặc mảng nhiều đề"></textarea><button class="btn g" id="imp">Nhập JSON</button></div>
  ${ex.map(e => `<div class="card row"><div><b>${esc(e.title)}</b> <span class="pill">${esc(e.id)}</span><br><small>${esc(e.group)} · ${e.count} câu</small></div><div><button class="btn sm g" onclick="editEx('${e.id}')">Sửa</button> <button class="btn sm o" onclick="delEx('${e.id}')">Xóa</button></div></div>`).join('')}</main>` + nav('adminexam'); drawEQ();
  $('#aq').onclick = () => { EQ = readQ(); EQ.push(newQ()); drawEQ() };
  $('#bk').onclick = () => { EQ = readQ().filter(q => q.q); $('#bulk').value.split('\n').filter(l => l.trim()).forEach(l => { const p = l.split('|').map(x => x.trim()); if (p.length >= 6) EQ.push({ q: p[0], vi: '', options: p.slice(1, 5), answer: Math.max(0, 'ABCD'.indexOf(p[5].toUpperCase())), explain: p[6] || '' }) }); $('#bulk').value = ''; drawEQ() };
  $('#f').onchange = async ev => $('#j').value = await ev.target.files[0].text();
  $('#imp').onclick = async () => { try { let d = JSON.parse($('#j').value); if (!Array.isArray(d)) d = [d]; for (const e of d) await api('/api/admin/exam', e); adminexam() } catch (e) { $('#e').textContent = e.message } };
  $('#sv').onclick = async () => { try { const qs = readQ().filter(q => q.q); const tr = $('#etr').value.split('\n').filter(l => l.includes('|')).map(l => { const [vi, sample] = l.split('|'); return { vi: vi.trim(), sample: sample.trim() } });
    await api('/api/admin/exam', { id: $('#eid').value.trim(), title: $('#et').value.trim(), group: $('#eg').value, minutes: +$('#em').value || 30, passage: $('#ep').value.trim() || undefined, translations: tr, questions: qs }); alert('Đã lưu đề'); adminexam() } catch (e) { $('#e').textContent = e.message } } };
async function editEx(id) { const e = await api('/api/exam?id=' + id); $('#eid').value = e.id; $('#et').value = e.title; $('#eg').value = e.group; $('#em').value = e.minutes; $('#ep').value = e.passage || ''; $('#etr').value = (e.translations || []).map(t => t.vi + ' | ' + t.sample).join('\n'); EQ = e.questions.map(q => ({ ...q, vi: q.vi || '', explain: q.explain || '', options: [...q.options, '', '', '', ''].slice(0, 4) })); drawEQ(); window.scrollTo(0, 0) }
VX.adminroad = async () => { const d = await api('/api/admin/roadmap');
  app.innerHTML = header('Lộ trình 70 ngày', 'Chỉnh nội dung 10 đề: từ vựng, ngữ pháp, câu luyện nói') + `<main><div class="card"><small>JSON là mảng các đề: {"title","grammar","w":[["từ","nghĩa","ví dụ"]],"g":[{"q","options","answer","explain"}],"s":["câu luyện nói"]}. Mỗi đề nên có đủ 10 từ để các ngày học đúng.</small><textarea id="rj" rows="18" style="font-family:monospace;font-size:12px">${esc(JSON.stringify(d, null, 1))}</textarea><div class="err" id="e"></div><button class="btn" id="sv">Lưu lộ trình</button></div></main>` + nav('adminroad');
  $('#sv').onclick = async () => { try { await api('/api/admin/roadmap', JSON.parse($('#rj').value)); RM = null; alert('Đã lưu') } catch (e) { $('#e').textContent = e.message } } };

/* để các lời gọi nội bộ (vd. adminexam() sau khi lưu) dùng bản mới */
['home','exams','admin','adminexam','adminres'].forEach(k => window[k] = VX[k]);
