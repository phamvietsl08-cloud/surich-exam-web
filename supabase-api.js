/* Surich English – Supabase Auth, Protected Routes & Database adapter (cho GitHub Pages) */
(function () {
  const URL = (window.SUPABASE_URL || '').trim();
  const KEY = (window.SUPABASE_PUBLISHABLE_KEY || '').trim();
  if (!URL || !KEY || !window.supabase) return; // Không cấu hình Supabase -> dùng Node server cục bộ

  const sb = window.supabase.createClient(URL, KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
  });
  // Client phụ không lưu session, dùng để Admin tạo tài khoản học sinh mà không bị đăng xuất Admin
  const sbNoPersist = window.supabase.createClient(URL, KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });

  window.SURICH_SUPABASE = sb;
  const toEmail = u => String(u || '').trim().toLowerCase() + '@surich.local';
  const ADMIN_ROUTES = new Set(['admin', 'adminexam', 'adminroad', 'adminres', 'adminst']);
  const PUBLIC_ROUTES = new Set();

  async function loadProfile() {
    const { data: { user }, error } = await sb.auth.getUser();
    if (error || !user) return null;
    const { data: p, error: pe } = await sb.from('profiles').select('id, username, name, role, cls, disabled, created_at').eq('id', user.id).single();
    if (pe || !p || p.disabled) {
      await sb.auth.signOut();
      return null;
    }
    return { id: p.id, username: p.username, name: p.name, role: p.role, cls: p.cls || '', created: new Date(p.created_at).getTime() };
  }

  // Bảo vệ route: chưa đăng nhập -> về màn hình đăng nhập; không phải admin -> chặn vào trang admin
  const origGo = window.go;
  window.go = async function (v, a) {
    if (!PUBLIC_ROUTES.has(v)) {
      if (!me) {
        me = await loadProfile();
        if (!me) return authView('login');
      }
      if (ADMIN_ROUTES.has(v) && me.role !== 'admin') {
        return origGo('home');
      }
    }
    return origGo(v, a);
  };

  window.logout = async function () {
    clearInterval(S.tm);
    await sb.auth.signOut();
    localStorage.removeItem('t');
    token = '';
    me = null;
    RM = null;
    authView('login');
  };

  // Lắng nghe thay đổi phiên đăng nhập Supabase
  sb.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT' && me) {
      me = null;
      RM = null;
      authView('login');
    }
  });

  // Thay thế hàm api() để toàn bộ giao diện cũ chạy thẳng trên Supabase
  window.api = async function (p, b) {
    const url = new window.URL(p, 'http://local');
    const path = url.pathname;
    const q = url.searchParams;

    // 1. Auth
    if (path === '/api/register') {
      const username = (b.username || '').trim();
      if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) throw new Error('Tên đăng nhập 3-20 ký tự (chữ, số, _).');
      if (!b.password || b.password.length < 6) throw new Error('Mật khẩu tối thiểu 6 ký tự.');
      const { data, error } = await sb.auth.signUp({
        email: toEmail(username),
        password: b.password,
        options: { data: { username, name: (b.name || username).slice(0, 40), cls: (b.cls || '').slice(0, 20) } }
      });
      if (error) throw new Error(error.message.includes('already registered') ? 'Tên đăng nhập đã tồn tại.' : error.message);
      if (!data.session) throw new Error('Tài khoản đã tạo nhưng Supabase đang bật xác nhận email. Hãy tắt "Confirm email" trong Supabase Auth -> Providers -> Email.');
      const profile = await loadProfile();
      if (!profile) throw new Error('Không tải được hồ sơ người dùng.');
      return { token: data.session.access_token, user: profile };
    }

    if (path === '/api/login') {
      const username = (b.username || '').trim();
      const { data, error } = await sb.auth.signInWithPassword({ email: toEmail(username), password: b.password || '' });
      if (error) throw new Error('Sai tên đăng nhập hoặc mật khẩu.');
      const profile = await loadProfile();
      if (!profile) throw new Error('Tài khoản đã bị khóa hoặc không tồn tại.');
      return { token: data.session.access_token, user: profile };
    }

    if (path === '/api/me') {
      const profile = await loadProfile();
      if (!profile) throw new Error('Chưa đăng nhập.');
      return { user: profile };
    }

    if (path === '/api/password') {
      if (!b.newPassword || b.newPassword.length < 6) throw new Error('Mật khẩu mới tối thiểu 6 ký tự.');
      // Xác thực lại mật khẩu cũ trước khi đổi
      const { error: chkErr } = await sb.auth.signInWithPassword({ email: toEmail(me.username), password: b.oldPassword || '' });
      if (chkErr) throw new Error('Mật khẩu cũ không đúng.');
      const { error } = await sb.auth.updateUser({ password: b.newPassword });
      if (error) throw new Error(error.message);
      return { ok: 1 };
    }

    // 2. Học sinh: Đề thi & Nộp bài (chấm điểm server-side qua RPC)
    if (path === '/api/exams') {
      const { data, error } = await sb.rpc('get_exams_list');
      if (error) throw new Error(error.message);
      return data || [];
    }

    if (path === '/api/exam') {
      const id = q.get('id');
      if (me && me.role === 'admin') {
        const { data, error } = await sb.from('exams').select('*').eq('id', id).single();
        if (error) throw new Error('Không tìm thấy đề.');
        return { id: data.id, group: data.group_name, title: data.title, minutes: data.minutes, passage: data.passage, translations: data.translations || [], questions: data.questions || [] };
      }
      const { data, error } = await sb.rpc('get_exam_student', { p_exam_id: id });
      if (error || !data) throw new Error('Không tìm thấy đề.');
      return data;
    }

    if (path === '/api/submit') {
      const { data, error } = await sb.rpc('submit_exam', {
        p_exam_id: b.examId,
        p_answers: b.answers || [],
        p_seconds: b.seconds | 0
      });
      if (error) throw new Error(error.message);
      return data;
    }

    if (path === '/api/history') {
      const { data, error } = await sb.from('results').select('id, exam_id, exam_title, score, total, seconds, created_at').eq('user_id', me.id).order('created_at', { ascending: false }).limit(200);
      if (error) throw new Error(error.message);
      return (data || []).map(r => ({ id: r.id, examId: r.exam_id, title: r.exam_title || r.exam_id, score: r.score, total: r.total, seconds: r.seconds, at: new Date(r.created_at).getTime() }));
    }

    // 3. Lộ trình 70 ngày
    if (path === '/api/roadmap') {
      const [{ data: cfg, error: ce }, { data: prog, error: pe }] = await Promise.all([
        sb.from('app_settings').select('value').eq('key', 'roadmap').single(),
        sb.from('roadmap_progress').select('day').eq('user_id', me.id)
      ]);
      if (ce) throw new Error(ce.message);
      if (pe) throw new Error(pe.message);
      return { units: (cfg && cfg.value) || [], done: (prog || []).map(x => x.day) };
    }

    if (path === '/api/progress') {
      const day = b.day | 0;
      if (day >= 1 && day <= 70) {
        const { error } = await sb.from('roadmap_progress').upsert({ user_id: me.id, day }, { onConflict: 'user_id,day' });
        if (error) throw new Error(error.message);
      }
      const { data } = await sb.from('roadmap_progress').select('day').eq('user_id', me.id);
      return { done: (data || []).map(x => x.day) };
    }

    // 4. Từ hay sai
    if (path === '/api/wrong' && !b) {
      const { data, error } = await sb.from('wrong_words').select('word, vi, example, tag, ok_days').eq('user_id', me.id).order('updated_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data || []).map(x => ({ w: x.word, vi: x.vi, ex: x.example, tag: x.tag, days: x.ok_days || [] }));
    }

    if (path === '/api/wrong' && b) {
      const day = new Date().toISOString().slice(0, 10);
      const { data: existing } = await sb.from('wrong_words').select('word, ok_days').eq('user_id', me.id);
      const map = new Map((existing || []).map(x => [x.word, x.ok_days || []]));
      for (const it of (b.items || []).slice(0, 200)) {
        if (!it || !it.w) continue;
        const w = String(it.w).slice(0, 60);
        if (!it.ok) {
          await sb.from('wrong_words').upsert({ user_id: me.id, word: w, vi: it.vi || '', example: it.ex || '', tag: it.tag || 'Chưa nhớ từ', ok_days: [] }, { onConflict: 'user_id,word' });
          map.set(w, []);
        } else if (map.has(w)) {
          const days = [...map.get(w)];
          if (!days.includes(day)) days.push(day);
          if (days.length >= 3) {
            await sb.from('wrong_words').delete().eq('user_id', me.id).eq('word', w);
            map.delete(w);
          } else {
            await sb.from('wrong_words').update({ ok_days: days }).eq('user_id', me.id).eq('word', w);
            map.set(w, days);
          }
        }
      }
      return { ok: 1 };
    }

    // 5. Thống kê & điểm
    if (path === '/api/stats') {
      const { data, error } = await sb.from('daily_stats').select('stat_date, points').eq('user_id', me.id).order('stat_date', { ascending: false }).limit(400);
      if (error) throw new Error(error.message);
      const log = Object.fromEntries((data || []).map(x => [x.stat_date, x.points]));
      const key = d => d.toISOString().slice(0, 10);
      const now = new Date();
      let week = 0, streak = 0;
      for (let i = 0; i < 7; i++) week += log[key(new Date(now - i * 864e5))] || 0;
      for (let i = 0; i < 400; i++) {
        if (log[key(new Date(now - i * 864e5))]) streak++;
        else if (i > 0) break;
      }
      const total = Object.values(log).reduce((a, c) => a + c, 0);
      return { today: log[key(now)] || 0, week, streak, total };
    }

    if (path === '/api/points') {
      const { error } = await sb.rpc('add_points', { p_n: Math.max(0, Math.min(200, b.n | 0)) });
      if (error) throw new Error(error.message);
      return { ok: 1 };
    }

    // 6. Admin
    if (path === '/api/admin/students') {
      const { data, error } = await sb.rpc('admin_list_students');
      if (error) throw new Error(error.message);
      return data || [];
    }

    if (path === '/api/admin/student') {
      const username = (b.username || '').trim();
      if (!/^[a-zA-Z0-9_]{3,20}$/.test(username) || !b.password || b.password.length < 6) {
        throw new Error('Tên đăng nhập 3-20 ký tự và mật khẩu >= 6 ký tự.');
      }
      const { error } = await sbNoPersist.auth.signUp({
        email: toEmail(username),
        password: b.password,
        options: { data: { username, name: (b.name || username).slice(0, 40), cls: (b.cls || '').slice(0, 20) } }
      });
      if (error) throw new Error(error.message.includes('already registered') ? 'Tên đăng nhập đã tồn tại.' : error.message);
      return { ok: 1 };
    }

    if (path === '/api/admin/student/update') {
      if (b.password) {
        throw new Error('Vì lý do bảo mật trên web tĩnh, để đặt lại mật khẩu học sinh hãy vào Supabase Dashboard -> Authentication -> Users.');
      }
      const upd = {};
      if (b.name !== undefined) upd.name = b.name;
      if (b.cls !== undefined) upd.cls = b.cls;
      const { error } = await sb.from('profiles').update(upd).eq('id', b.id).eq('role', 'student');
      if (error) throw new Error(error.message);
      return { ok: 1 };
    }

    if (path === '/api/admin/student/delete') {
      const { error } = await sb.rpc('admin_disable_student', { p_student_id: b.id });
      if (error) throw new Error(error.message);
      return { ok: 1 };
    }

    if (path === '/api/admin/student/results') {
      const { data, error } = await sb.from('results').select('id, exam_id, exam_title, score, total, seconds, created_at').eq('user_id', q.get('id')).order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data || []).map(r => ({ id: r.id, examId: r.exam_id, title: r.exam_title || r.exam_id, score: r.score, total: r.total, seconds: r.seconds, at: new Date(r.created_at).getTime() }));
    }

    if (path === '/api/admin/results') {
      const { data, error } = await sb.rpc('admin_list_results');
      if (error) throw new Error(error.message);
      return data || [];
    }

    if (path === '/api/admin/exam') {
      const ok = b && b.id && b.title && Array.isArray(b.questions) && b.questions.length && b.questions.every(x => x.q && Array.isArray(x.options) && x.options.length >= 2 && Number.isInteger(x.answer));
      if (!ok) throw new Error('JSON đề không hợp lệ (cần id, title, questions[{q, options[], answer}]).');
      const row = {
        id: String(b.id),
        group_name: b.group || 'Bài kiểm tra',
        title: b.title,
        minutes: b.minutes || 30,
        passage: b.passage || null,
        translations: Array.isArray(b.translations) ? b.translations : [],
        questions: b.questions.map(x => ({ q: x.q, vi: x.vi || '', options: x.options, answer: x.answer, explain: x.explain || '' }))
      };
      const { error } = await sb.from('exams').upsert(row, { onConflict: 'id' });
      if (error) throw new Error(error.message);
      return { ok: 1 };
    }

    if (path === '/api/admin/exam/delete') {
      const { error } = await sb.from('exams').delete().eq('id', b.id);
      if (error) throw new Error(error.message);
      return { ok: 1 };
    }

    if (path === '/api/admin/roadmap' && !b) {
      const { data, error } = await sb.from('app_settings').select('value').eq('key', 'roadmap').single();
      if (error) throw new Error(error.message);
      return (data && data.value) || [];
    }

    if (path === '/api/admin/roadmap' && b) {
      const arr = b.units || b;
      const ok = Array.isArray(arr) && arr.length && arr.every(u => u.title && Array.isArray(u.w) && Array.isArray(u.g) && Array.isArray(u.s));
      if (!ok) throw new Error('JSON lộ trình không hợp lệ (mảng đề: title, grammar, w[], g[], s[]).');
      const { error } = await sb.from('app_settings').upsert({ key: 'roadmap', value: arr }, { onConflict: 'key' });
      if (error) throw new Error(error.message);
      return { ok: 1 };
    }

    throw new Error('Endpoint chưa hỗ trợ: ' + path);
  };

  // Khởi động phiên đăng nhập Supabase khi mở trang
  window.addEventListener('DOMContentLoaded', async () => {
    me = await loadProfile();
    if (me) go(me.role === 'admin' ? 'admin' : 'home');
    else authView('login');
  });
})();
