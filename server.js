const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || __dirname;
fs.mkdirSync(DATA_DIR, { recursive: true });
const DB_FILE = path.join(DATA_DIR, 'data.json');
const PUB = __dirname; const STATIC = ['index.html', 'extra.js', 'logo.jpg'];

const hash = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex');
const mkUser = (username, password, name, role, cls = '') => {
  const salt = crypto.randomBytes(8).toString('hex');
  return { id: crypto.randomUUID(), username, name, role, cls, salt, hash: hash(password, salt), created: Date.now() };
};

let db;
if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
else {
  db = { users: [mkUser('admin', process.env.ADMIN_PASSWORD || 'admin123', 'Quản trị viên', 'admin')], exams: require('./seed'), results: [], sessions: {} };
  save();
}
(function mergeSeed() {
  db.seeded = db.seeded || [];
  for (const e of require('./seed')) if (!db.seeded.includes(e.id)) { db.seeded.push(e.id); const i = db.exams.findIndex(x => x.id === e.id); if (i >= 0) db.exams[i] = e; else db.exams.push(e); }
  save();
})();
function save() { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 1)); }

const send = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(obj)); };
const body = req => new Promise(r => { let b = ''; req.on('data', c => { b += c; if (b.length > 5e6) req.destroy(); }); req.on('end', () => { try { r(JSON.parse(b || '{}')); } catch { r({}); } }); });
const pub = u => ({ id: u.id, username: u.username, name: u.name, role: u.role, cls: u.cls, created: u.created });
const authUser = req => { const t = (req.headers.authorization || '').replace('Bearer ', ''); const id = db.sessions[t]; return db.users.find(u => u.id === id); };
const stripAnswers = e => ({ ...e, questions: e.questions.map(({ answer, explain, ...q }) => q) });

const routes = {
  'POST /api/register': async (req, res) => {
    const { username, password, name, cls } = await body(req);
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username || '')) return send(res, 400, { error: 'Tên đăng nhập 3-20 ký tự (chữ, số, _).' });
    if (!password || password.length < 6) return send(res, 400, { error: 'Mật khẩu tối thiểu 6 ký tự.' });
    if (db.users.some(u => u.username.toLowerCase() === username.toLowerCase())) return send(res, 400, { error: 'Tên đăng nhập đã tồn tại.' });
    const u = mkUser(username, password, (name || username).slice(0, 40), 'student', (cls || '').slice(0, 20));
    db.users.push(u); const t = crypto.randomUUID(); db.sessions[t] = u.id; save();
    send(res, 200, { token: t, user: pub(u) });
  },
  'POST /api/login': async (req, res) => {
    const { username, password } = await body(req);
    const u = db.users.find(x => x.username.toLowerCase() === (username || '').toLowerCase());
    if (!u || hash(password || '', u.salt) !== u.hash) return send(res, 401, { error: 'Sai tên đăng nhập hoặc mật khẩu.' });
    const t = crypto.randomUUID(); db.sessions[t] = u.id; save(); send(res, 200, { token: t, user: pub(u) });
  },
  'GET /api/me': async (req, res, u) => send(res, 200, { user: pub(u) }),
  'POST /api/password': async (req, res, u) => {
    const { oldPassword, newPassword } = await body(req);
    if (hash(oldPassword || '', u.salt) !== u.hash) return send(res, 400, { error: 'Mật khẩu cũ không đúng.' });
    if (!newPassword || newPassword.length < 6) return send(res, 400, { error: 'Mật khẩu mới tối thiểu 6 ký tự.' });
    u.salt = crypto.randomBytes(8).toString('hex'); u.hash = hash(newPassword, u.salt); save(); send(res, 200, { ok: 1 });
  },
  'GET /api/exams': async (req, res, u) => {
    const mine = db.results.filter(r => r.userId === u.id);
    send(res, 200, db.exams.map(e => ({ id: e.id, group: e.group, title: e.title, minutes: e.minutes, count: e.questions.length,
      best: Math.max(-1, ...mine.filter(r => r.examId === e.id).map(r => r.score)), tries: mine.filter(r => r.examId === e.id).length })));
  },
  'GET /api/exam': async (req, res, u, q) => {
    const e = db.exams.find(x => x.id === q.get('id')); if (!e) return send(res, 404, { error: 'Không tìm thấy đề.' });
    send(res, 200, u.role === 'admin' ? e : stripAnswers(e));
  },
  'POST /api/submit': async (req, res, u) => {
    const { examId, answers, seconds } = await body(req);
    const e = db.exams.find(x => x.id === examId); if (!e) return send(res, 404, { error: 'Không tìm thấy đề.' });
    let score = 0; const detail = e.questions.map((q, i) => { const ok = answers && answers[i] === q.answer; if (ok) score++; return { chosen: answers ? answers[i] ?? null : null, answer: q.answer, ok, explain: q.explain }; });
    const r = { id: crypto.randomUUID(), userId: u.id, examId, score, total: e.questions.length, seconds: seconds | 0, at: Date.now() };
    db.results.push(r); save(); send(res, 200, { ...r, detail });
  },
  'GET /api/history': async (req, res, u) => {
    send(res, 200, db.results.filter(r => r.userId === u.id).sort((a, b) => b.at - a.at).map(r => ({ ...r, title: (db.exams.find(e => e.id === r.examId) || {}).title || r.examId })));
  },
  'GET /api/roadmap': async (req, res, u) => send(res, 200, { units: db.roadmap || require('./roadmap'), done: (db.progress = db.progress || {})[u.id] || [] }),
  'POST /api/progress': async (req, res, u) => {
    const { day } = await body(req); db.progress = db.progress || {};
    const d = db.progress[u.id] = db.progress[u.id] || [];
    if (Number.isInteger(day) && day >= 1 && day <= 70 && !d.includes(day)) d.push(day);
    save(); send(res, 200, { done: d });
  },
  'GET /api/wrong': async (req, res, u) => send(res, 200, Object.entries((db.wrong = db.wrong || {})[u.id] || {}).map(([w, x]) => ({ w, ...x }))),
  'POST /api/wrong': async (req, res, u) => {
    const { items } = await body(req); db.wrong = db.wrong || {}; const m = db.wrong[u.id] = db.wrong[u.id] || {}; const day = new Date().toISOString().slice(0, 10);
    for (const it of (items || []).slice(0, 200)) {
      if (!it || !it.w) continue; const k = String(it.w).slice(0, 60);
      if (!it.ok) m[k] = { vi: it.vi || '', ex: it.ex || '', tag: it.tag || 'Chưa nhớ từ', days: [] };
      else if (m[k]) { if (!m[k].days.includes(day)) m[k].days.push(day); if (m[k].days.length >= 3) delete m[k]; }
    }
    save(); send(res, 200, { ok: 1 });
  },
  'GET /api/stats': async (req, res, u) => {
    const log = ((db.stats = db.stats || {})[u.id] || {}); const key = d => d.toISOString().slice(0, 10); const now = new Date();
    let week = 0, streak = 0; for (let i = 0; i < 7; i++) week += log[key(new Date(now - i * 864e5))] || 0;
    for (let i = 0; i < 400; i++) { if (log[key(new Date(now - i * 864e5))]) streak++; else if (i > 0) break; }
    send(res, 200, { today: log[key(now)] || 0, week, streak, total: Object.values(log).reduce((a, b) => a + b, 0) });
  },
  'POST /api/points': async (req, res, u) => {
    const { n } = await body(req); db.stats = db.stats || {}; const log = db.stats[u.id] = db.stats[u.id] || {}; const k = new Date().toISOString().slice(0, 10);
    log[k] = (log[k] || 0) + Math.max(0, Math.min(200, n | 0)); save(); send(res, 200, { ok: 1 });
  },
  // ---- admin ----
  'GET /api/admin/roadmap': async (req, res) => send(res, 200, db.roadmap || require('./roadmap')),
  'POST /api/admin/roadmap': async (req, res) => {
    const d = await body(req); const arr = d.units || d; const ok = Array.isArray(arr) && arr.length && arr.every(u => u.title && Array.isArray(u.w) && Array.isArray(u.g) && Array.isArray(u.s));
    if (!ok) return send(res, 400, { error: 'JSON lộ trình không hợp lệ (mảng đề: title, grammar, w[], g[], s[]).' });
    db.roadmap = arr; save(); send(res, 200, { ok: 1 });
  },
  'GET /api/admin/student/results': async (req, res, u, q) => send(res, 200, db.results.filter(r => r.userId === q.get('id')).sort((a, b) => b.at - a.at).map(r => ({ ...r, title: (db.exams.find(e => e.id === r.examId) || {}).title || r.examId }))),
  'GET /api/admin/students': async (req, res) => send(res, 200, db.users.filter(x => x.role === 'student').map(x => {
    const rs = db.results.filter(r => r.userId === x.id);
    return { ...pub(x), attempts: rs.length, avg: rs.length ? Math.round(rs.reduce((s, r) => s + r.score / r.total, 0) / rs.length * 100) : 0 };
  })),
  'POST /api/admin/student': async (req, res) => {
    const { username, password, name, cls } = await body(req);
    if (!username || !password || password.length < 6) return send(res, 400, { error: 'Thiếu tên đăng nhập hoặc mật khẩu (>=6 ký tự).' });
    if (db.users.some(u => u.username.toLowerCase() === username.toLowerCase())) return send(res, 400, { error: 'Tên đăng nhập đã tồn tại.' });
    db.users.push(mkUser(username, password, name || username, 'student', cls || '')); save(); send(res, 200, { ok: 1 });
  },
  'POST /api/admin/student/update': async (req, res) => {
    const { id, name, cls, password } = await body(req); const x = db.users.find(u => u.id === id && u.role === 'student');
    if (!x) return send(res, 404, { error: 'Không tìm thấy học sinh.' });
    if (name !== undefined) x.name = name; if (cls !== undefined) x.cls = cls;
    if (password) { if (password.length < 6) return send(res, 400, { error: 'Mật khẩu >= 6 ký tự.' }); x.salt = crypto.randomBytes(8).toString('hex'); x.hash = hash(password, x.salt); }
    save(); send(res, 200, { ok: 1 });
  },
  'POST /api/admin/student/delete': async (req, res) => {
    const { id } = await body(req); db.users = db.users.filter(u => !(u.id === id && u.role === 'student'));
    db.results = db.results.filter(r => r.userId !== id); save(); send(res, 200, { ok: 1 });
  },
  'GET /api/admin/results': async (req, res) => send(res, 200, db.results.sort((a, b) => b.at - a.at).slice(0, 500).map(r => ({
    ...r, student: (db.users.find(u => u.id === r.userId) || {}).name || '?', title: (db.exams.find(e => e.id === r.examId) || {}).title || r.examId }))),
  'POST /api/admin/exam': async (req, res) => {
    const e = await body(req);
    const ok = e && e.id && e.title && Array.isArray(e.questions) && e.questions.length && e.questions.every(q => q.q && Array.isArray(q.options) && q.options.length >= 2 && Number.isInteger(q.answer));
    if (!ok) return send(res, 400, { error: 'JSON đề không hợp lệ (cần id, title, questions[{q, options[], answer}]).' });
    const ex = { id: String(e.id), group: e.group || 'Bài kiểm tra', title: e.title, minutes: e.minutes || 30, passage: e.passage, translations: Array.isArray(e.translations) ? e.translations : [], questions: e.questions.map(q => ({ q: q.q, vi: q.vi || '', options: q.options, answer: q.answer, explain: q.explain || '' })) };
    const i = db.exams.findIndex(x => x.id === ex.id); if (i >= 0) db.exams[i] = ex; else db.exams.push(ex);
    save(); send(res, 200, { ok: 1 });
  },
  'POST /api/admin/exam/delete': async (req, res) => { const { id } = await body(req); db.exams = db.exams.filter(e => e.id !== id); save(); send(res, 200, { ok: 1 }); }
};

const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname.startsWith('/api/')) {
    const key = req.method + ' ' + url.pathname, h = routes[key];
    if (!h) return send(res, 404, { error: 'Not found' });
    let u = null;
    if (key !== 'POST /api/login' && key !== 'POST /api/register') {
      u = authUser(req); if (!u) return send(res, 401, { error: 'Chưa đăng nhập.' });
      if (url.pathname.startsWith('/api/admin/') && u.role !== 'admin') return send(res, 403, { error: 'Không có quyền.' });
    }
    try { return await h(req, res, u, url.searchParams); } catch (err) { console.error(err); return send(res, 500, { error: 'Lỗi máy chủ.' }); }
  }
  let name = url.pathname.slice(1); if (!STATIC.includes(name)) name = 'index.html'; const f = path.join(PUB, name);
  res.writeHead(200, { 'Content-Type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(PORT, () => console.log('Chạy tại http://localhost:' + PORT + '  (admin / admin123)'));

