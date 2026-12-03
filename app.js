'use strict';
// 내 영어 표현장 — 외부 라이브러리 없음.
// 데이터: Supabase(공통 DB)에 저장하고, 이 기기에는 오프라인용 사본만 둔다.
// 보안 원칙: 사용자가 붙여넣은 내용은 절대 HTML 로 해석하지 않는다 (textContent 만 사용).

(function () {
  const CFG = window.EN_CONFIG || {};
  const API = (CFG.SUPABASE_URL || '').replace(/\/+$/, '');
  const KEY = CFG.SUPABASE_KEY || '';
  const CLOUD = Boolean(API && KEY && /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(API));

  const STORE_KEY = 'en-notebook-v1';
  const PENDING_KEY = 'en-notebook-pending';
  const SESSION_KEY = 'en-notebook-session';
  const TYPES = ['단어', '숙어', '구동사', '슬랭·줄임말', '직역투 교정'];
  const FIELDS = [
    ['type', '유형'], ['source', '출처'], ['sentence', '원문 문장'], ['literal', '직역'],
    ['natural', '의역'], ['meaning', '뜻·뉘앙스'], ['register', '격식도'],
    ['mine', '내 원래 문장'], ['example', '예문'], ['note', '비교·메모'],
  ];
  // 앱 필드 ↔ DB 컬럼
  const COLS = {
    expr: 'expr', type: 'ctype', source: 'source', sentence: 'sentence', literal: 'lit', natural: 'nat',
    meaning: 'meaning', register: 'formality', mine: 'mine', example: 'example', note: 'note', ipa: 'ipa',
    created: 'created', due: 'due', level: 'level', used: 'used', id: 'id',
  };
  const KEY_ALIASES = {
    '표현': 'expr', '유형': 'type', '출처': 'source', '원문 문장': 'sentence', '원문': 'sentence',
    '직역': 'literal', '의역': 'natural', '뜻·뉘앙스': 'meaning', '뜻': 'meaning', '뉘앙스': 'meaning',
    '뜻/뉘앙스': 'meaning', '격식도': 'register', '내 원래 문장': 'mine', '예문': 'example',
    '다른 예문': 'example', '추가 예문': 'example', '예문들': 'example',
    '비교·메모': 'note', '비교/메모': 'note', '비교': 'note', '차이': 'note', '차이점': 'note', '메모': 'note',
    '참고': 'note', '헷갈리는 표현': 'note', '비슷한 표현과 차이': 'note',
    '발음': 'ipa', '발음기호': 'ipa', 'IPA': 'ipa', '발음 기호': 'ipa',
  };
  const MAX_TEXT = 2000;
  const MAX_CARDS = 5000;
  const INTERVALS = [0, 1, 3, 7, 14, 30, 60]; // 단계별 다음 복습까지 일수
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

  const TYPE_EMOJI = { '단어': '📘', '숙어': '🧩', '구동사': '🚀', '슬랭·줄임말': '😎', '직역투 교정': '🔧' };
  const SOURCE_EMOJI = { '채팅': '💬', '말해보카': '📗', '음성': '🎙️', '읽기': '📰', '사전': '📖', '일기': '📔', '작문': '✍️' };

  const $ = (id) => document.getElementById(id);
  // 원숭이 마스코트. face: f-saechim(새침) f-praise(칭찬해) f-ppijim(삐짐) f-ppudeut(뿌듯) f-meong(멍)
  const mascot = (face) => {
    const s = $('tplMascot').content.firstElementChild.cloneNode(true);
    if (face) s.querySelector('use').setAttribute('href', `#${face}`);
    return s;
  };
  const badge = (t) => {
    const b = el('span', 'badge', `${TYPE_EMOJI[t] || '🏷️'} ${t}`);
    b.dataset.t = t;
    return b;
  };
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  // ---------- 로컬 저장 ----------
  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function writeJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) {
      return false;
    }
  }
  function saveLocal() {
    if (!writeJSON(STORE_KEY, cards)) alert('이 기기에 저장하지 못했어요. 저장 공간이 부족하거나 개인정보 보호 모드일 수 있어요.');
  }

  function clean(v) {
    if (typeof v !== 'string') return '';
    return v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, MAX_TEXT);
  }
  function sanitizeCard(c) {
    if (!c || typeof c !== 'object') return null;
    const out = { expr: clean(c.expr) };
    if (!out.expr) return null;
    for (const [k] of FIELDS) out[k] = clean(c[k]);
    out.id = typeof c.id === 'string' && UUID_RE.test(c.id) ? c.id : crypto.randomUUID();
    out.created = validDate(c.created) || today();
    out.due = validDate(c.due) || today();
    out.level = Number.isInteger(c.level) && c.level >= 0 && c.level < INTERVALS.length ? c.level : 0;
    out.used = c.used === true;
    out.ipa = clean(c.ipa).slice(0, 300);
    // 휴지통: 지운 시각 (ISO). 비어 있으면 살아 있는 카드
    out.deleted = typeof c.deleted === 'string' && /^\d{4}-\d{2}-\d{2}T[\d:.]+(Z|[+-]\d{2}:?\d{2})?$/.test(c.deleted) ? c.deleted : '';
    return out;
  }
  const live = () => cards.filter((c) => !c.deleted);
  const trashed = () => cards.filter((c) => c.deleted);
  const TRASH_DAYS = 30;
  function validDate(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : ''; }
  function today(offsetDays) {
    const d = new Date();
    if (offsetDays) d.setDate(d.getDate() + offsetDays);
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
  const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();

  let cards = (readJSON(STORE_KEY, []) || []).map(sanitizeCard).filter(Boolean);
  let pending = readJSON(PENDING_KEY, []);
  if (!Array.isArray(pending)) pending = [];
  let session = readJSON(SESSION_KEY, null);
  let filter = '전체';
  let query = '';

  // ---------- 클라우드 (Supabase REST, 라이브러리 없이) ----------
  function toRow(c) {
    const r = {};
    for (const [k, col] of Object.entries(COLS)) r[col] = c[k];
    // 발음기호는 서버가 채우므로, 비어 있으면 보내지 않는다 (서버 값을 지우지 않게)
    if (!c.ipa) delete r.ipa;
    r.deleted_at = c.deleted || null;
    r.updated_at = new Date().toISOString();
    return r;
  }
  function fromRow(r) {
    const c = {};
    for (const [k, col] of Object.entries(COLS)) c[k] = r[col] == null ? '' : r[col];
    c.level = Number(r.level) || 0;
    c.used = r.used === true;
    c.deleted = r.deleted_at ? new Date(r.deleted_at).toISOString() : '';
    return sanitizeCard(c);
  }

  async function authCall(path, body) {
    const res = await fetch(`${API}/auth/v1/${path}`, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.msg || data.error_description || data.message || `HTTP ${res.status}`), { status: res.status });
    return data;
  }
  function setSession(data) {
    session = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + (Number(data.expires_in) || 3600) * 1000,
      email: (data.user && data.user.email) || (session && session.email) || '',
    };
    writeJSON(SESSION_KEY, session);
  }
  async function token() {
    if (!session) return null;
    if (Date.now() < session.expires_at - 60000) return session.access_token;
    try {
      setSession(await authCall('token?grant_type=refresh_token', { refresh_token: session.refresh_token }));
      return session.access_token;
    } catch (e) {
      if (e.status === 400 || e.status === 401) logout(true);
      throw e;
    }
  }
  async function rest(method, query, body, extraHeaders, table) {
    const t = await token();
    if (!t) throw new Error('not logged in');
    const res = await fetch(`${API}/rest/v1/${table || 'cards'}${query}`, {
      method,
      headers: Object.assign({ apikey: KEY, Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' }, extraHeaders || {}),
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
    return res.status === 204 ? null : res.json().catch(() => null);
  }

  // 변경은 "할 일 목록(pending)"에 쌓았다가 서버로 보낸다 → 오프라인에서도 안전
  function queue(op) {
    if (!CLOUD) return;
    if (op.op === 'upsert') pending = pending.filter((p) => !(p.op === 'upsert' && p.card.id === op.card.id));
    pending.push(op);
    writeJSON(PENDING_KEY, pending);
    scheduleSync();
  }

  let syncTimer = null;
  let syncing = false;
  let prefetchedIpa = false;
  function scheduleSync() {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(sync, 600);
  }
  async function sync() {
    if (!CLOUD) return setStatus('local');
    if (!session) return setStatus('login');
    if (syncing) return scheduleSync();
    if (!navigator.onLine) return setStatus('offline');
    syncing = true;
    setStatus('syncing');
    try {
      while (pending.length) {
        const op = pending[0];
        if (op.op === 'upsert') {
          await rest('POST', '?on_conflict=id', [toRow(op.card)], { Prefer: 'resolution=merge-duplicates,return=minimal' });
        } else if (op.op === 'delete' && UUID_RE.test(op.id)) {
          await rest('DELETE', `?id=eq.${op.id}`);
        } else if (op.op === 'log' && op.row && UUID_RE.test(op.row.id)) {
          await rest('POST', '?on_conflict=id', [op.row], { Prefer: 'resolution=ignore-duplicates,return=minimal' }, 'review_log');
        }
        // 보내는 사이에 같은 카드가 또 바뀌면 새 작업이 뒤에 붙어 있으므로, 보낸 그 작업만 정확히 뺀다
        pending = pending.filter((p) => p !== op);
        writeJSON(PENDING_KEY, pending);
      }
      const rows = await rest('GET', '?select=*&order=created.desc&limit=5000');
      if (Array.isArray(rows)) {
        // 서버에서 받는 사이에 새로 생긴 변경(아직 못 보낸 것)은 덮어쓰지 않고 살린다
        const fresh = rows.map(fromRow).filter(Boolean);
        const deleted = new Set(pending.filter((p) => p.op === 'delete').map((p) => p.id));
        const waiting = pending.filter((p) => p.op === 'upsert').map((p) => p.card);
        const waitIds = new Set(waiting.map((c) => c.id));
        cards = fresh.filter((c) => !deleted.has(c.id) && !waitIds.has(c.id)).concat(waiting);
        purgeOldTrash();
        if (pending.length) scheduleSync();
        saveLocal();
        renderList();
      }
      setStatus('ok');
      refreshTodayStats();
      // 발음기호가 없는 카드는 뒤에서 미리 채워 둔다 (30장에 요청 1번, 한 번 채우면 저장)
      if (!prefetchedIpa) {
        prefetchedIpa = true;
        const need = live().filter((c) => !c.ipa).slice(0, 30);
        if (need.length) setTimeout(() => { ensureIpa(need).catch(() => {}); }, 1500);
      }
    } catch (e) {
      setStatus(session ? 'error' : 'login');
    } finally {
      syncing = false;
    }
  }

  function setStatus(s) {
    const map = {
      local: '📱 이 기기에만 저장',
      login: '🔒 로그인 · 회원가입',
      syncing: '⏳ 동기화 중',
      ok: '☁️ 동기화됨',
      offline: '📴 오프라인 (나중에 동기화)',
      error: '⚠️ 동기화 실패 · 눌러서 다시',
    };
    const b = $('syncStatus');
    b.textContent = map[s] || '';
    b.dataset.s = s;
  }
  $('syncStatus').addEventListener('click', () => {
    if (!CLOUD) return;
    if (!session) openLogin();
    else sync();
  });

  // ---------- 로그인 (이메일 + 비밀번호, 새 가입은 서버에서 막아 둠) ----------
  let authMode = 'login';
  function setAuthMode(mode) {
    authMode = mode;
    const signup = mode === 'signup';
    $('tabLogin').setAttribute('aria-selected', String(!signup));
    $('tabSignup').setAttribute('aria-selected', String(signup));
    $('authTitle').textContent = signup ? '회원가입' : '로그인';
    $('authNote').textContent = signup
      ? '초대 코드를 받은 사람만 가입할 수 있어요. 비밀번호는 6자 이상이에요.'
      : '로그인하면 폰·패드·PC 어디서든 같은 표현장을 봐요. 한 번 로그인하면 계속 유지돼요.';
    $('signupPw2').hidden = !signup;
    $('signupCode').hidden = !signup;
    $('loginPw').autocomplete = signup ? 'new-password' : 'current-password';
    $('btnLogin').textContent = signup ? '가입하고 시작하기' : '로그인';
    $('loginMsg').textContent = '';
    $('panelFindId').hidden = true;
    $('panelFindPw').hidden = true;
  }
  $('tabLogin').addEventListener('click', () => setAuthMode('login'));
  $('tabSignup').addEventListener('click', () => setAuthMode('signup'));

  function openLogin() {
    $('loginMsg').textContent = '';
    $('loginPw').value = '';
    $('signupPw2').value = '';
    setAuthMode(cards.length || localStorage.getItem('en-notebook-seen') ? 'login' : 'signup');
    const last = lastEmail();
    if (last && !$('loginEmail').value) $('loginEmail').value = last;
    $('dlgLogin').showModal();
  }

  // ----- 아이디 · 비밀번호 찾기 -----
  const LAST_EMAIL_KEY = 'en-notebook-last-email';
  function lastEmail() {
    try { return localStorage.getItem(LAST_EMAIL_KEY) || ''; } catch (e) { return ''; }
  }
  $('btnFindId').addEventListener('click', () => {
    $('panelFindPw').hidden = true;
    $('panelFindId').hidden = !$('panelFindId').hidden;
    const last = lastEmail();
    $('lastEmailBox').hidden = !last;
    $('btnUseLastEmail').hidden = !last;
    $('lastEmailBox').textContent = last ? `이 기기에서 로그인했던 아이디: ${last}` : '';
  });
  $('btnUseLastEmail').addEventListener('click', () => {
    setAuthMode('login');
    $('loginEmail').value = lastEmail();
    $('loginPw').focus();
  });
  $('btnFindPw').addEventListener('click', () => {
    $('panelFindId').hidden = true;
    $('panelFindPw').hidden = !$('panelFindPw').hidden;
    $('resetEmail').value = $('loginEmail').value.trim() || lastEmail();
    $('resetMsg').textContent = '';
  });
  $('btnSendReset').addEventListener('click', async () => {
    const email = $('resetEmail').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { $('resetMsg').textContent = '이메일 주소를 확인해 주세요.'; return; }
    $('btnSendReset').disabled = true;
    try {
      // 가입 여부와 상관없이 같은 안내를 보여 준다 (남의 이메일 가입 여부를 알 수 없게)
      const redirect = location.origin + location.pathname;
      await authCall(`recover?redirect_to=${encodeURIComponent(redirect)}`, { email });
      $('resetMsg').textContent = '📧 가입된 이메일이면 재설정 메일이 가요. 받은편지함과 스팸함을 확인해 주세요. (보내는 곳: Supabase, 제목: Reset Your Password)';
    } catch (e) {
      $('resetMsg').textContent = e.status === 429
        ? '메일은 1시간에 몇 통까지만 보낼 수 있어요. 잠시 후 다시 해 주세요.'
        : '메일을 보내지 못했어요. 잠시 후 다시 해 주세요.';
    } finally {
      $('btnSendReset').disabled = false;
    }
  });

  // 재설정 메일 링크로 들어오면 주소 뒤(#)에 임시 로그인 정보가 붙어 온다 → 바로 지우고 새 비밀번호 화면
  function handleRecoveryLink() {
    if (!location.hash || location.hash.length < 10) return;
    const p = new URLSearchParams(location.hash.slice(1));
    const type = p.get('type');
    const at = p.get('access_token');
    const err = p.get('error_description');
    if (!type && !err) return;
    history.replaceState(null, '', location.pathname + location.search);
    if (err) { alert('재설정 링크가 만료됐거나 이미 사용됐어요. 비밀번호 찾기를 다시 해 주세요.'); return; }
    if (type !== 'recovery' || !at) return;
    setSession({ access_token: at, refresh_token: p.get('refresh_token') || '', expires_in: Number(p.get('expires_in')) || 3600 });
    $('newPwMsg').textContent = '';
    $('dlgNewPw').showModal();
  }
  $('btnSaveNewPw').addEventListener('click', async () => {
    const a = $('newPw1').value;
    const b = $('newPw2').value;
    if (a.length < 6) { $('newPwMsg').textContent = '6자 이상으로 정해 주세요.'; return; }
    if (a !== b) { $('newPwMsg').textContent = '두 비밀번호가 서로 달라요.'; return; }
    $('btnSaveNewPw').disabled = true;
    try {
      const t = await token();
      const res = await fetch(`${API}/auth/v1/user`, {
        method: 'PUT',
        headers: { apikey: KEY, Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: a }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = String(data.msg || data.message || data.error_code || '');
        $('newPwMsg').textContent = /same|different/i.test(msg) ? '예전과 다른 비밀번호로 정해 주세요.'
          : /reauth/i.test(msg) ? '링크가 오래됐어요. 비밀번호 찾기를 다시 해 주세요.'
          : '바꾸지 못했어요. 비밀번호 찾기를 다시 해 주세요.';
        return;
      }
      if (data.email) {
        session.email = data.email;
        writeJSON(SESSION_KEY, session);
        try { localStorage.setItem(LAST_EMAIL_KEY, data.email); } catch (e) { /* ignore */ }
      }
      $('newPw1').value = '';
      $('newPw2').value = '';
      $('dlgNewPw').close();
      toast('🔑 비밀번호를 바꿨어요! 홈 화면 앱에서도 새 비밀번호로 로그인하면 돼요.');
      sync();
    } catch (e) {
      $('newPwMsg').textContent = '인터넷 연결을 확인해 주세요.';
    } finally {
      $('btnSaveNewPw').disabled = false;
    }
  });

  async function signupCall(email, password, code) {
    const res = await fetch(`${API}/functions/v1/signup`, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, code }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || 'server'), { code: data.error || 'server', status: res.status });
  }
  const SIGNUP_ERR = {
    code: '초대 코드가 맞지 않아요.',
    exists: '이미 가입된 이메일이에요. 로그인 탭에서 로그인해 주세요.',
    email: '이메일 주소를 확인해 주세요.',
    password: '비밀번호는 6자 이상이어야 해요.',
  };

  $('btnLogin').addEventListener('click', async () => {
    const email = $('loginEmail').value.trim();
    const pw = $('loginPw').value;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !pw) { $('loginMsg').textContent = '이메일과 비밀번호를 확인해 주세요.'; return; }
    if (authMode === 'signup') {
      if (pw.length < 6) { $('loginMsg').textContent = SIGNUP_ERR.password; return; }
      if (pw !== $('signupPw2').value) { $('loginMsg').textContent = '비밀번호 두 개가 서로 달라요.'; return; }
      if (!$('signupCode').value.trim()) { $('loginMsg').textContent = '초대 코드를 입력해 주세요.'; return; }
    }
    $('btnLogin').disabled = true;
    try {
      if (authMode === 'signup') {
        try {
          await signupCall(email, pw, $('signupCode').value.trim());
        } catch (e) {
          $('loginMsg').textContent = SIGNUP_ERR[e.code] || '가입하지 못했어요. 잠시 후 다시 시도해 주세요.';
          return;
        }
      }
      setSession(await authCall('token?grant_type=password', { email, password: pw }));
      try { localStorage.setItem('en-notebook-seen', '1'); localStorage.setItem(LAST_EMAIL_KEY, email); } catch (e) { /* ignore */ }
      $('signupCode').value = '';
      $('signupPw2').value = '';
      $('loginPw').value = '';
      // 로그인 전에 이 기기에 만들어 둔 카드는 서버로 올린다
      const server = await rest('GET', '?select=id,expr');
      const have = new Set((server || []).map((r) => norm(r.expr)));
      for (const c of cards) if (!have.has(norm(c.expr))) queue({ op: 'upsert', card: c });
      $('dlgLogin').close();
      sync();
    } catch (e) {
      $('loginMsg').textContent = e.status === 429 ? '시도가 너무 많아요. 잠시 후 다시 해 주세요.' : '이메일 또는 비밀번호가 맞지 않아요.';
    } finally {
      $('btnLogin').disabled = false;
    }
  });
  $('loginPw').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('btnLogin').click(); });
  function logout(silent) {
    if (!silent && !confirm('로그아웃할까요? 이 기기에 저장된 사본도 지워요 (서버 데이터는 그대로).')) return;
    if (session && !silent) {
      fetch(`${API}/auth/v1/logout`, { method: 'POST', headers: { apikey: KEY, Authorization: `Bearer ${session.access_token}` } }).catch(() => {});
    }
    session = null;
    // 자동 로그아웃(토큰 만료)일 때는 아직 못 보낸 변경을 지키기 위해 사본을 남긴다
    const keys = silent ? [SESSION_KEY] : [SESSION_KEY, PENDING_KEY, STORE_KEY, 'en-notebook-notes'];
    if (!silent) { pending = []; cards = []; myNotes = []; }
    for (const k of keys) try { localStorage.removeItem(k); } catch (e) { /* ignore */ }
    renderList();
    setStatus('login');
    if ($('dlgMore').open) $('dlgMore').close();
  }
  $('btnLogout').addEventListener('click', () => logout(false));

  // ---------- 붙여넣기 파싱 ----------
  // 느슨한 파서: 칸이 빠져도, 영어 라벨이어도, "단어 - 뜻" 목록이어도 카드로 만든다.
  const EXTRA_ALIASES = {
    '단어': 'expr', '표현/단어': 'expr', '영어': 'expr', '영어 표현': 'expr',
    '한국어 뜻': 'meaning', '한글 뜻': 'meaning', '의미': 'meaning', '번역': 'natural', '해석': 'natural',
    '문장': 'sentence', '원문 문장(원문)': 'sentence', '예시': 'example', '예문(영어)': 'example', '격식': 'register',
    'expression': 'expr', 'phrase': 'expr', 'word': 'expr', 'term': 'expr', 'type': 'type', 'category': 'type',
    'source': 'source', 'sentence': 'sentence', 'original': 'sentence', 'context': 'sentence',
    'literal': 'literal', 'literal translation': 'literal', 'natural': 'natural', 'translation': 'natural',
    'meaning': 'meaning', 'nuance': 'meaning', 'register': 'register', 'formality': 'register',
    'my sentence': 'mine', 'original sentence (mine)': 'mine', 'example': 'example', 'examples': 'example',
    'note': 'note', 'notes': 'note', 'comparison': 'note', 'difference': 'note', 'vs': 'note',
  };
  const keyOf = (label) => {
    const k = label.trim().replace(/\s+/g, ' ');
    return KEY_ALIASES[k] || EXTRA_ALIASES[k] || EXTRA_ALIASES[k.toLowerCase()] || null;
  };
  const TYPE_WORDS = [
    [/직역|교정|correction|my mistake/i, '직역투 교정'], [/구동사|phrasal/i, '구동사'],
    [/숙어|관용|idiom/i, '숙어'], [/슬랭|줄임|속어|slang|abbrev/i, '슬랭·줄임말'], [/단어|어휘|word|vocab/i, '단어'],
  ];
  function normType(t) {
    if (!t) return '';
    if (TYPES.includes(t.trim())) return t.trim();
    const hit = TYPE_WORDS.find(([re]) => re.test(t));
    return hit ? hit[1] : '';
  }
  const SKIP_LINE = /^\s*(```|오늘의 한 줄|today'?s (line|tip))/i;
  function cleanLine(line) {
    return line.replace(/^\s*(?:[-*•▪︎◦]|\d+[.)])\s+/, '').replace(/\*\*|__|`/g, '').replace(/^#+\s*/, '').trim();
  }
  // "fall through - 무산되다", "ngl: 솔직히", "mid = 별로" 같은 한 줄
  function looseLine(line) {
    const m = line.match(/^(.+?)\s*(?:\s[-–—=→]\s|\t|[:：]\s)\s*(.+)$/);
    if (m && m[1].length <= 80) return { expr: m[1].trim(), meaning: m[2].trim() };
    if (line.length <= 80) return { expr: line };
    return null;
  }

  function parse(text) {
    const src = String(text).replace(/\r/g, '');
    if (!clean(src)) return [];
    // "오늘의 한 줄" 아래는 버린다
    const body = src.split(/^\s*\**\s*오늘의 한 줄/m)[0];
    const blocks = body.split(/^\s*(?:-{3,}|={3,}|_{3,})\s*$/m);
    const found = [];
    for (const block of blocks) {
      const lines = block.split('\n').filter((l) => !SKIP_LINE.test(l)).map(cleanLine).filter(Boolean);
      if (!lines.length) continue;
      const card = {};
      let lastKey = null;
      let keyed = 0;
      const free = [];
      for (const line of lines) {
        const m = line.match(/^([^:：]{1,24})\s*[:：]\s*(.*)$/);
        const key = m ? keyOf(m[1]) : null;
        if (key) {
          keyed++;
          if (m[2].trim()) card[key] = (card[key] ? card[key] + '\n' : '') + m[2].trim();
          lastKey = key;
        } else if (lastKey) {
          card[lastKey] = (card[lastKey] ? card[lastKey] + '\n' : '') + line;
        } else {
          free.push(line);
        }
      }
      if (!keyed) {
        // 라벨이 하나도 없는 블록: 한 줄 = 카드 한 장
        for (const line of free) {
          const c = looseLine(line);
          const s = c && sanitizeCard(c);
          if (s) found.push(s);
        }
        continue;
      }
      // 라벨은 있는데 "표현:"이 없으면 첫 줄(또는 원문)에서 가져온다
      if (!card.expr) {
        const first = free[0] ? looseLine(free[0]) : null;
        if (first) { card.expr = first.expr; if (!card.meaning && first.meaning) card.meaning = first.meaning; }
        else if (card.mine && card.natural) card.expr = card.natural;
        else if (card.sentence) card.expr = card.sentence.split('\n')[0].slice(0, 80);
      }
      card.type = normType(card.type);
      const s = sanitizeCard(card);
      if (s) found.push(s);
    }
    return found;
  }

  // ---------- 목록 ----------
  function renderTabs() {
    const tabs = $('tabs');
    tabs.replaceChildren();
    for (const t of ['전체', ...TYPES]) {
      const b = el('button', 'tab', t);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(t === filter));
      b.addEventListener('click', () => { filter = t; renderTabs(); renderList(); });
      tabs.append(b);
    }
  }

  // A-Z 정렬: 앞의 기호·물결(~)은 무시하고 알파벳 순, 같은 글자면 대소문자 무시
  const azKey = (s) => String(s || '').replace(/^[^a-z0-9가-힣]+/i, '').toLowerCase();
  const byAZ = (a, b) => azKey(a.expr).localeCompare(azKey(b.expr), 'en', { sensitivity: 'base', numeric: true });
  const SORT_KEY = 'en-notebook-sort';
  let sortMode = readJSON(SORT_KEY, 'new') === 'az' ? 'az' : 'new';
  $('btnSort').addEventListener('click', () => {
    sortMode = sortMode === 'az' ? 'new' : 'az';
    writeJSON(SORT_KEY, sortMode);
    renderList();
  });

  // 홈(출석 + 오늘 할 일) / 전체(목록) 화면 — 앱을 열면 항상 홈부터
  let view = 'home';
  function setView(v) {
    view = v === 'all' ? 'all' : 'home';
    document.body.dataset.view = view;
    for (const b of $('viewTabs').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.view === view));
    window.scrollTo(0, 0);
  }
  for (const b of $('viewTabs').querySelectorAll('button')) b.addEventListener('click', () => setView(b.dataset.view));
  setView('home');

  function renderList() {
    const list = $('list');
    list.replaceChildren();
    try { renderToday(); } catch (e) { /* 홈 카드 오류가 목록을 막지 않게 */ }
    const q = norm(query);
    const alive = live();
    const shown = alive
      .filter((c) => filter === '전체' || c.type === filter)
      .filter((c) => !q || norm([c.expr, c.meaning, c.natural, c.sentence, c.example, c.mine].join(' ')).includes(q))
      .sort(sortMode === 'az' ? byAZ : (a, b) => (a.created < b.created ? 1 : a.created > b.created ? -1 : 0));
    $('btnSort').textContent = sortMode === 'az' ? '↕ A-Z' : '↕ 최신순';

    $('count').textContent = `${alive.length}개`;
    $('allCount').textContent = alive.length ? String(alive.length) : '';
    const due = dueCards().length;
    $('dueCount').textContent = due ? String(due) : '';
    const chip = $('todayChip');
    chip.className = 'today-chip' + (alive.length && !due ? ' clear' : '');
    chip.textContent = !alive.length ? '' : due ? `🔥 오늘 복습 ${due}장 남았어요` : '🎉 오늘 복습 끝!';

    if (!shown.length) {
      let msg = '아직 표현이 없어요.\n위의 📖 사전에서 ⭐로 담거나, 아래 ＋ 넣기로 만들어 봐요!';
      if (alive.length) msg = '찾는 표현이 없어요.';
      else if (CLOUD && !session) msg = '반가워요! 위의 🔒 로그인 · 회원가입을 눌러 주세요.\n처음이면 초대 코드로 가입할 수 있어요.';
      const box = el('div', 'empty');
      box.append(mascot(), el('p', '', msg));
      list.append(box);
      return;
    }
    for (const c of shown) {
      const item = el('button', 'item');
      item.type = 'button';
      if (c.type) item.dataset.t = c.type;
      const top = el('div', 'item-top');
      top.append(el('span', 'expr', c.expr));
      if (c.type) top.append(badge(c.type));
      item.append(top);
      const m = c.meaning || c.natural;
      if (m) item.append(el('div', 'meaning', m.split('\n')[0]));
      const meta = el('div', 'meta');
      if (c.source) meta.append(el('span', '', `${SOURCE_EMOJI[c.source] || '📌'} ${c.source}`));
      meta.append(el('span', '', c.created.slice(5).replace('-', '/')));
      if (c.note) meta.append(el('span', 'used', '📝 비교·메모'));
      item.append(meta);
      item.addEventListener('click', () => openCard(c.id));
      list.append(item);
    }
  }

  // ---------- 🔊 발음 (폰에 들어 있는 음성 기능 — 토큰·비용 0) ----------
  const TTS = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  let enVoices = [];
  function loadVoices() {
    try {
      const all = speechSynthesis.getVoices();
      enVoices = all.filter((v) => /^en[-_]US/i.test(v.lang));
      if (!enVoices.length) enVoices = all.filter((v) => /^en/i.test(v.lang));
    } catch (e) { enVoices = []; }
  }
  if (TTS) { loadVoices(); try { speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch (e) { /* ignore */ } }
  function bestVoice() {
    for (const name of ['Samantha', 'Ava', 'Allison', 'Google US English', 'Aria', 'Jenny', 'Zira']) {
      const v = enVoices.find((x) => x.name.includes(name));
      if (v) return v;
    }
    return enVoices[0] || null;
  }
  const SLOW_KEY = 'en-notebook-slow';
  let slowSpeech = readJSON(SLOW_KEY, false) === true;
  // 괄호 안 한국어 설명은 빼고 영어만 읽는다
  const speakable = (t) => String(t || '').replace(/\([^)]*[가-힣][^)]*\)/g, ' ').replace(/[가-힣]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 400);
  // 소리가 나는 동안 누른 버튼에 "재생 중" 표시 (speaking 클래스)
  let speakingBtn = null;
  let speakTimer = null;
  function markSpeaking(btn, on) {
    if (on) {
      if (speakingBtn && speakingBtn !== btn) speakingBtn.classList.remove('speaking');
      speakingBtn = btn;
      if (btn) { btn.classList.remove('tap'); void btn.offsetWidth; btn.classList.add('speaking', 'tap'); }
    } else if (btn) {
      btn.classList.remove('speaking');
      if (speakingBtn === btn) speakingBtn = null;
    }
  }
  function speak(text, rate, btn) {
    const t = speakable(text);
    if (!TTS || !t) return false;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t);
      u.lang = 'en-US';
      const v = bestVoice();
      if (v) u.voice = v;
      u.rate = rate || (slowSpeech ? 0.7 : 1);
      markSpeaking(btn, true);
      const started = Date.now();
      // 아주 짧은 단어여도 눌렀다는 표시가 보이게 최소 0.6초는 유지
      const stop = () => {
        clearTimeout(speakTimer);
        setTimeout(() => markSpeaking(btn, false), Math.max(0, 600 - (Date.now() - started)));
      };
      u.onend = stop;
      u.onerror = stop;
      // 일부 폰은 끝 신호를 안 보내서, 글 길이만큼 지나면 표시를 끈다
      clearTimeout(speakTimer);
      speakTimer = setTimeout(stop, Math.min(15000, 1200 + t.length * 90 / (u.rate || 1)));
      if (navigator.vibrate) { try { navigator.vibrate(10); } catch (e) { /* ignore */ } }
      speechSynthesis.speak(u);
      return true;
    } catch (e) { markSpeaking(btn, false); return false; }
  }
  function speakBtn(text, label) {
    const b = el('button', 'speak-btn', label || '🔊');
    b.type = 'button';
    b.setAttribute('aria-label', '발음 듣기');
    b.hidden = !TTS || !speakable(text);
    b.addEventListener('click', (e) => { e.stopPropagation(); speak(text, 0, b); });
    return b;
  }
  // 발음기호: 처음 한 번만 서버(Gemini)에 물어보고 카드에 저장해 두고 재사용
  const ipaAsked = new Set();
  async function ensureIpa(list) {
    if (!(CLOUD && session)) return [];
    const need = list.filter((c) => c && !c.ipa && !ipaAsked.has(c.id) && !pending.some((p) => p.op === 'upsert' && p.card.id === c.id));
    if (!need.length) return [];
    need.forEach((c) => ipaAsked.add(c.id));
    try {
      const t = await token();
      const res = await fetch(`${API}/functions/v1/ipa`, {
        method: 'POST',
        headers: { apikey: KEY, Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: need.slice(0, 30).map((c) => c.id) }),
      });
      if (!res.ok) { need.forEach((c) => ipaAsked.delete(c.id)); return []; }
      const data = await res.json();
      const got = [];
      for (const it of Array.isArray(data.items) ? data.items : []) {
        const c = cards.find((x) => x.id === it.id);
        if (c && typeof it.ipa === 'string') { c.ipa = clean(it.ipa).slice(0, 300); got.push(c); }
      }
      if (got.length) saveLocal();
      return got;
    } catch (e) {
      need.forEach((c) => ipaAsked.delete(c.id));
      return [];
    }
  }
  function pronBlock(c) {
    const box = el('div', 'pron');
    const row = el('div', 'pron-row');
    const normal = el('button', 'pron-btn', '🔊 듣기');
    const slow = el('button', 'pron-btn slow', '🐢 천천히');
    normal.type = slow.type = 'button';
    normal.addEventListener('click', () => speak(c.expr, 1, normal));
    slow.addEventListener('click', () => speak(c.expr, 0.65, slow));
    if (TTS) row.append(normal, slow);
    const ipa = el('div', 'pron-ipa', c.ipa || (CLOUD && session ? '발음기호 불러오는 중…' : ''));
    if (!c.ipa) ipa.classList.add('muted');
    row.append(ipa);
    box.append(row);
    if (!TTS) box.append(el('p', 'note small', '이 브라우저는 소리 듣기를 지원하지 않아요.'));
    return box;
  }

  // ---------- 카드 상세 ----------
  let openId = null;
  function fieldsView(c, keys) {
    const box = el('div', 'fields');
    for (const [k, label] of FIELDS) {
      if (keys && !keys.includes(k)) continue;
      if (!c[k]) continue;
      const f = el('div', 'field' + (k === 'note' ? ' field-note' : ''));
      f.append(el('div', 'field-k', k === 'note' ? '📝 비교·메모' : label));
      const lines = c[k].split('\n').map((s) => s.trim()).filter(Boolean);
      if (k === 'example' || k === 'sentence') {
        // 예문·원문은 줄마다 🔊
        const ul = el('ul', 'ex-list' + (lines.length > 1 ? '' : ' single'));
        for (const l of lines) {
          const li = el('li');
          const txt = l.replace(/^[-•*]\s*|^\d+[.)]\s*/, '');
          li.append(el('span', '', txt), speakBtn(txt));
          ul.append(li);
        }
        f.append(ul);
      } else {
        f.append(el('div', 'field-v', c[k]));
      }
      box.append(f);
    }
    return box;
  }
  function openCard(id) {
    const c = cards.find((x) => x.id === id);
    if (!c) return;
    openId = id;
    showCardView(c);
    $('dlgCard').showModal();
  }
  function showCardView(c) {
    $('cardTitle').textContent = c.expr;
    const body = el('div', 'fields');
    if (c.type) { const b = el('div'); b.append(badge(c.type)); body.append(b); }
    body.append(pronBlock(c));
    body.append(fieldsView(c, FIELDS.map(([k]) => k).filter((k) => k !== 'type')));
    $('cardBody').replaceChildren(body);
    $('cardActions').hidden = false;
    $('editActions').hidden = true;
    if (!c.ipa) {
      ensureIpa([c]).then((got) => {
        // 아직 같은 카드를 보고 있고 수정 중이 아니면 다시 그린다
        if (!(openId === c.id && $('dlgCard').open && !$('cardActions').hidden)) return;
        if (got.length) showCardView(c);
        else { const p = $('cardBody').querySelector('.pron-ipa'); if (p) p.textContent = ''; }
      });
    }
  }
  function touch(c) {
    saveLocal();
    queue({ op: 'upsert', card: c });
    renderList();
  }
  // ----- 수정 -----
  const EDIT_FIELDS = [['expr', '표현', 'input'], ...FIELDS.map(([k, l]) => [k, l, k === 'type' ? 'select' : (['sentence', 'meaning', 'example', 'mine', 'note'].includes(k) ? 'textarea' : 'input')])];
  const EDIT_HINT = { example: '여러 개면 한 줄에 하나씩', note: '예) why는 이유·목적을 물을 때, what은 상대의 이상한 행동에 "뭐야?" 할 때' };
  $('btnEdit').addEventListener('click', () => {
    const c = cards.find((x) => x.id === openId);
    if (!c) return;
    $('cardTitle').textContent = '✏️ 카드 수정';
    const form = el('div', 'edit-form');
    for (const [k, label, kind] of EDIT_FIELDS) {
      const wrap = el('label', 'edit-field');
      wrap.append(el('span', 'field-k', label));
      let input;
      if (kind === 'select') {
        input = el('select', 'search');
        for (const t of ['', ...TYPES]) {
          const o = el('option', '', t || '(선택 안 함)');
          o.value = t;
          input.append(o);
        }
      } else {
        input = el(kind, 'search');
        if (kind === 'textarea') input.rows = k === 'note' || k === 'example' ? 3 : 2;
        if (EDIT_HINT[k]) input.placeholder = EDIT_HINT[k];
      }
      input.id = `edit_${k}`;
      input.value = c[k] || '';
      if (k === 'expr') input.required = true;
      wrap.append(input);
      form.append(wrap);
    }
    $('cardBody').replaceChildren(form);
    $('cardActions').hidden = true;
    $('editActions').hidden = false;
    $('edit_expr').focus();
  });
  $('btnEditCancel').addEventListener('click', () => {
    const c = cards.find((x) => x.id === openId);
    if (c) showCardView(c);
  });
  $('btnEditSave').addEventListener('click', () => {
    const c = cards.find((x) => x.id === openId);
    if (!c) return;
    const expr = clean($('edit_expr').value);
    if (!expr) { alert('표현은 비워 둘 수 없어요.'); return; }
    const clash = live().find((x) => x.id !== c.id && norm(x.expr) === norm(expr));
    if (clash && !confirm(`"${clash.expr}" 카드가 이미 있어요. 그래도 저장할까요?`)) return;
    c.expr = expr;
    for (const [k] of FIELDS) c[k] = clean($(`edit_${k}`).value);
    touch(c);
    showCardView(c);
  });

  // ----- 휴지통 -----
  $('btnDelete').addEventListener('click', () => {
    const c = cards.find((x) => x.id === openId);
    if (!c) return;
    c.deleted = new Date().toISOString();
    touch(c);
    $('dlgCard').close();
    toast(`🗑️ "${c.expr}"을(를) 휴지통에 넣었어요`, '되돌리기', () => { c.deleted = ''; touch(c); });
  });

  function purgeOldTrash() {
    const limit = Date.now() - TRASH_DAYS * 86400000;
    const old = trashed().filter((c) => Date.parse(c.deleted) < limit);
    if (!old.length) return;
    const ids = new Set(old.map((c) => c.id));
    cards = cards.filter((c) => !ids.has(c.id));
    saveLocal();
    for (const id of ids) queue({ op: 'delete', id });
  }
  function renderTrash() {
    const list = $('trashList');
    list.replaceChildren();
    const items = trashed().sort((a, b) => (a.deleted < b.deleted ? 1 : -1));
    $('btnEmptyTrash').hidden = !items.length;
    if (!items.length) {
      const box = el('div', 'empty');
      box.append(mascot('f-meong'), el('p', '', '휴지통이 비어 있어요.'));
      list.append(box);
      return;
    }
    for (const c of items) {
      const row = el('div', 'trash-item');
      const info = el('div', 'trash-info');
      const left = Math.max(0, TRASH_DAYS - Math.floor((Date.now() - Date.parse(c.deleted)) / 86400000));
      info.append(el('b', '', c.expr), el('span', 'meta-line', `${(c.meaning || c.natural || '').split('\n')[0]} · ${left}일 뒤 자동 삭제`));
      const restore = el('button', 'mini good', '복구');
      restore.type = 'button';
      restore.addEventListener('click', () => { c.deleted = ''; touch(c); renderTrash(); renderTrashCount(); });
      const kill = el('button', 'mini bad', '영구 삭제');
      kill.type = 'button';
      kill.addEventListener('click', () => {
        if (!confirm(`"${c.expr}"을(를) 영구 삭제할까요? 되돌릴 수 없어요.`)) return;
        cards = cards.filter((x) => x.id !== c.id);
        saveLocal();
        queue({ op: 'delete', id: c.id });
        renderTrash(); renderTrashCount();
      });
      row.append(info, restore, kill);
      list.append(row);
    }
  }
  function renderTrashCount() {
    const n = trashed().length;
    $('btnTrash').textContent = n ? `🗑️ 휴지통 (${n})` : '🗑️ 휴지통';
  }
  $('btnTrash').addEventListener('click', () => {
    $('dlgMore').close();
    renderTrash();
    $('dlgTrash').showModal();
  });
  $('btnEmptyTrash').addEventListener('click', () => {
    const items = trashed();
    if (!items.length || !confirm(`휴지통의 ${items.length}개를 모두 영구 삭제할까요? 되돌릴 수 없어요.`)) return;
    const ids = new Set(items.map((c) => c.id));
    cards = cards.filter((c) => !ids.has(c.id));
    saveLocal();
    for (const id of ids) queue({ op: 'delete', id });
    renderTrash(); renderTrashCount();
  });

  // 아래에 잠깐 뜨는 알림 (되돌리기 버튼 포함)
  let toastTimer = null;
  function toast(msg, actionLabel, action) {
    const t = $('toast');
    t.replaceChildren(el('span', '', msg));
    if (actionLabel) {
      const b = el('button', 'toast-btn', actionLabel);
      b.type = 'button';
      b.addEventListener('click', () => { action(); t.hidden = true; });
      t.append(b);
    }
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 5000);
  }

  // ---------- 붙여넣기 ----------
  let parsed = [];
  $('btnAdd').addEventListener('click', () => {
    $('pasteBox').value = '';
    $('preview').replaceChildren();
    parsed = [];
    $('dlgAdd').showModal();
  });
  // 붙여넣은 글 → 바로 저장. 이미 있는 표현은 빈 칸만 새 내용으로 채운다.
  function saveFromText(text) {
    const pv = $('preview');
    pv.replaceChildren();
    parsed = parse(text);
    if (!parsed.length) {
      pv.append(el('p', 'note', '카드로 만들 표현을 찾지 못했어요. 긴 글이나 메모는 📥 메모로 보관해 두면 Claude 선생님이 정리해 줘요.'));
      return;
    }
    // 살아 있는 카드를 먼저, 휴지통 카드는 그다음으로 찾는다 (휴지통에 있으면 꺼내서 채움)
    const byExpr = new Map(trashed().concat(live()).map((c) => [norm(c.expr), c]));
    const added = [];
    const filled = [];
    let restored = 0;
    for (const c of parsed) {
      const old = byExpr.get(norm(c.expr));
      if (!old) {
        if (cards.length + added.length >= MAX_CARDS) break;
        added.push(c);
        byExpr.set(norm(c.expr), c);
        continue;
      }
      let changed = false;
      if (old.deleted) { old.deleted = ''; changed = true; restored++; }
      for (const [k] of FIELDS) {
        if (!c[k]) continue;
        if (!old[k]) { old[k] = c[k]; changed = true; continue; }
        // 예문·비교 메모는 새 줄만 덧붙인다
        if (k === 'example' || k === 'note') {
          const have = new Set(old[k].split('\n').map((s) => norm(s)));
          const extra = c[k].split('\n').filter((s) => s.trim() && !have.has(norm(s)));
          if (extra.length) { old[k] = clean(old[k] + '\n' + extra.join('\n')); changed = true; }
        }
      }
      if (changed) { filled.push(old); queue({ op: 'upsert', card: old }); }
    }
    cards = cards.concat(added);
    saveLocal();
    for (const c of added) queue({ op: 'upsert', card: c });
    renderList();

    const head = [`✅ ${added.length}개 저장`];
    if (filled.length) head.push(`${filled.length}개는 이미 있어서 내용만 보탰어요`);
    if (restored) head.push(`그중 ${restored}개는 휴지통에서 꺼냈어요`);
    const skipped = parsed.length - added.length - filled.length;
    if (skipped > 0) head.push(`${skipped}개는 이미 있어요`);
    pv.append(el('p', 'note ok', head.join(' · ')));
    for (const c of added.concat(filled)) {
      const row = el('div', 'pv-item');
      row.append(el('span', 'pv-e', c.expr));
      if (c.type) row.append(badge(c.type));
      const missing = ['meaning', 'natural'].every((k) => !c[k]) ? '뜻 없음' : '';
      if (missing) row.append(el('span', 'pv-dup', missing));
      pv.append(row);
    }
    $('pasteBox').value = '';
  }

  $('btnParse').addEventListener('click', () => saveFromText($('pasteBox').value));

  // ---------- 복습 ----------
  function dueCards() { const t = today(); return live().filter((c) => c.due <= t); }
  let rq = [];
  let qi = 0;
  let reviewMode = 'see'; // 'see' 보기 복습 | 'speak' 말하기 복습
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  $('btnReview').addEventListener('click', () => startReview(10));
  // limit: 한 번에 복습할 최대 장 수 (오늘 할 일의 "5장만"은 5)
  function startReview(limit) {
    rq = dueCards().sort(() => Math.random() - 0.5).slice(0, limit || 10);
    qi = 0;
    $('dlgReview').showModal();
    ensureIpa(rq); // 정답 화면에 보일 발음기호를 미리 받아 둔다
    if (!rq.length || !SR) { reviewMode = 'see'; showQuestion(); return; }
    // 복습 방식 고르기
    const box = $('revCard');
    const act = $('revActions');
    box.replaceChildren();
    act.replaceChildren();
    $('revProgress').textContent = '';
    $('revBar').style.width = '0%';
    const pick = el('div', 'mode-pick');
    pick.append(el('p', 'rev-hint', `오늘 복습할 카드 ${rq.length}장`));
    const see = el('button', 'mode-btn', '👀 보기 복습');
    see.append(el('span', '', '뜻을 보고 머릿속으로 떠올리기'));
    const say = el('button', 'mode-btn speak', '🎙️ 말하기 복습');
    say.append(el('span', '', '뜻을 보고 소리 내 말하면 맞았는지 알려 줘요'));
    see.type = say.type = 'button';
    see.addEventListener('click', () => { reviewMode = 'see'; showQuestion(); });
    say.addEventListener('click', () => { reviewMode = 'speak'; showQuestion(); });
    pick.append(see, say);
    box.append(pick);
  }

  // 말하기 채점: 들린 문장과 정답 표현을 단어 단위로 비교
  const words = (s) => speakable(s).toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  function speechScore(heard, target) {
    const h = words(heard);
    const t = words(target);
    if (!t) return 0;
    if (h.includes(t)) return 1;
    const tw = t.split(' ');
    const hw = new Set(h.split(' '));
    return tw.filter((w) => hw.has(w)).length / tw.length;
  }
  function listen(onDone) {
    let rec;
    try { rec = new SR(); } catch (e) { onDone(null, 'unsupported'); return null; }
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    let done = false;
    rec.onresult = (e) => {
      done = true;
      const alts = [];
      for (let i = 0; i < e.results[0].length; i++) alts.push(e.results[0][i].transcript);
      onDone(alts, null);
    };
    rec.onerror = (e) => { if (!done) { done = true; onDone(null, e.error || 'error'); } };
    rec.onend = () => { if (!done) { done = true; onDone(null, 'no-speech'); } };
    try { rec.start(); } catch (e) { onDone(null, 'error'); return null; }
    return rec;
  }
  function showQuestion() {
    const box = $('revCard');
    const act = $('revActions');
    box.replaceChildren();
    act.replaceChildren();
    $('revBar').style.width = rq.length ? `${Math.round((qi / rq.length) * 100)}%` : '100%';
    if (qi >= rq.length) {
      $('revProgress').textContent = '';
      const done = el('div', 'rev-done pop');
      done.append(mascot(rq.length ? 'f-ppudeut' : 'f-saechim'), el('p', '', rq.length ? `${rq.length}장 끝.\n잘했네. 근데 내 덕분인 거 알지?` : '오늘은 복습할 카드가 없어.\n내일 와.'));
      box.append(done);
      renderList();
      renderToday();
      return;
    }
    const c = rq[qi];
    $('revProgress').textContent = `${qi + 1} / ${rq.length}`;
    const isFix = c.type === '직역투 교정';
    const speakMode = reviewMode === 'speak';
    box.append(el('div', 'rev-hint', isFix ? '🔧 내가 쓴 어색한 문장, 자연스럽게 바꾸면?' : (speakMode ? '🎙️ 이 뜻을 영어로 소리 내 말해 보세요' : '💭 이 뜻을 영어로 말해 보세요')));
    box.append(el('div', 'rev-q', (isFix && c.mine) || c.natural || c.meaning || c.literal || c.expr));
    if (c.type) { const h = el('div'); h.append(badge(c.type)); box.append(h); }
    const heardBox = el('div', 'heard');
    heardBox.hidden = true;
    box.append(heardBox);
    const show = el('button', 'btn' + (speakMode ? '' : ' primary'), '정답 보기');
    show.type = 'button';
    show.addEventListener('click', () => showAnswer(c, null));
    if (speakMode) {
      const mic = el('button', 'btn primary mic', '🎙️ 말하기');
      mic.type = 'button';
      mic.addEventListener('click', () => {
        mic.disabled = true;
        mic.textContent = '🎙️ 듣는 중… 말해 보세요';
        listen((alts, err) => {
          mic.disabled = false;
          mic.textContent = '🎙️ 다시 말하기';
          heardBox.hidden = false;
          if (!alts) {
            heardBox.textContent = err === 'not-allowed' || err === 'service-not-allowed'
              ? '마이크 사용이 막혀 있어요. 설정에서 마이크를 허용하거나 보기 복습을 써 주세요.'
              : '잘 안 들렸어요. 다시 말해 보세요.';
            return;
          }
          const best = alts.reduce((a, b) => (speechScore(b, c.expr) > speechScore(a, c.expr) ? b : a), alts[0]);
          const score = speechScore(best, c.expr);
          showAnswer(c, { heard: best, score });
        });
      });
      act.append(show, mic);
    } else {
      act.append(show);
    }
  }
  function showAnswer(c, said) {
    const box = $('revCard');
    const act = $('revActions');
    box.querySelectorAll('.heard').forEach((h) => h.remove());
    if (said) {
      const v = said.score >= 0.99 ? ['ok', '⭕ 맞았어요!'] : said.score >= 0.6 ? ['near', '🔸 거의 맞았어요!'] : ['bad', '❌ 조금 달라요'];
      const r = el('div', `heard ${v[0]}`);
      r.append(el('b', '', v[1]), el('span', '', `들린 말: "${said.heard}"`));
      box.append(r);
    }
    const a = el('div', 'rev-a pop');
    const ansBtn = speakBtn(c.expr);
    a.append(el('span', '', c.expr), ansBtn);
    box.append(a);
    if (c.ipa) box.append(el('div', 'pron-ipa rev-ipa', c.ipa));
    box.append(fieldsView(c, ['sentence', 'meaning', 'example', 'register']));
    speak(c.expr, 0, ansBtn); // 정답을 보면 바로 발음을 들려준다
    act.replaceChildren();
    const no = el('button', 'btn bad', '몰랐어요');
    const yes = el('button', 'btn good', '알았어요!');
    no.type = yes.type = 'button';
    if (said && said.score >= 0.99) yes.classList.add('suggest');
    if (said && said.score < 0.6) no.classList.add('suggest');
    no.addEventListener('click', () => grade(c, false));
    yes.addEventListener('click', () => grade(c, true));
    act.append(no, yes);
  }
  function grade(c, ok) {
    const real = cards.find((x) => x.id === c.id);
    if (real) {
      real.level = ok ? Math.min(real.level + 1, INTERVALS.length - 1) : 0;
      real.due = today(ok ? INTERVALS[real.level] : 1);
      saveLocal();
      queue({ op: 'upsert', card: real });
    }
    logReview(c.id, ok);
    bumpToday('rev');
    qi++;
    showQuestion();
  }
  // 복습 기록 (주간 리포트·잔디용). 오프라인이면 모아 뒀다가 보낸다.
  function logReview(cardId, ok) {
    if (!CLOUD) return;
    queue({ op: 'log', row: { id: crypto.randomUUID(), card_id: UUID_RE.test(cardId) ? cardId : null, ok: !!ok, mode: reviewMode, at: new Date().toISOString() } });
  }

  // ---------- 받은함 · 일기 · 작문 (entries 표) ----------
  // 검사 결과(feedback)는 PC의 Claude 선생님만 쓸 수 있다. 앱은 쓰기·읽기·삭제만.
  const KIND_INFO = {
    diary: { label: '영어 일기', ph: '오늘 있었던 일을 영어로 써 보세요.\n막히는 부분은 한국어로 써도 괜찮아요!', target: '오늘 써 볼 표현 (써 보면 좋아요)', n: 3 },
    writing: { label: '작문 연습', ph: '위 표현들을 넣어서 문장을 만들어 보세요.\n한 표현에 한 문장씩!', target: '이 표현들로 문장 만들기', n: 4 },
    inbox: { label: '받은함', ph: '', target: '', n: 0 },
  };
  const STAMPS = { '참 잘했어요': '💮', '잘했어요': '🌸', '조금만 더': '🌱' };
  let diaryKind = 'diary';
  let entries = [];
  let targets = [];

  function needLogin() {
    if (CLOUD && session) return false;
    alert('먼저 로그인해 주세요. 일기와 받은함은 서버에 저장돼요.');
    return true;
  }
  async function addEntry(kind, body, targetExprs) {
    const row = {
      id: crypto.randomUUID(), kind, body: clean(body).slice(0, 8000) || '',
      target_exprs: targetExprs ? clean(targetExprs).slice(0, 1000) : null,
    };
    if (!row.body) throw new Error('empty');
    await rest('POST', '', [row], { Prefer: 'return=minimal' }, 'entries');
    return row.id;
  }

  // 자동 채점·정리 (서버의 Gemini 무료 등급). 실패해도 글은 저장돼 있고 나중에 다시 할 수 있다.
  const GRADE_ERR = {
    limit: '오늘 자동 검사를 다 썼어요 (하루 200번). 내일 다시 눌러 주세요.',
    quota: 'AI 선생님이 지금 바빠요 (무료 한도). 잠시 후 다시 눌러 주세요.',
    not_configured: '자동 검사가 아직 준비되지 않았어요.',
    login: '로그인이 필요해요.',
    already: '이미 검사한 글이에요.',
  };
  async function gradeEntry(id, retried) {
    const t = await token();
    const res = await fetch(`${API}/functions/v1/grade`, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const code = data.error || 'ai';
      // 구글 AI가 잠깐 바쁜 경우: 2초 쉬고 한 번 더
      if (!retried && (code === 'ai' || code === 'quota') && res.status !== 429) {
        await new Promise((r) => setTimeout(r, 2000));
        return gradeEntry(id, true);
      }
      throw Object.assign(new Error(code), { code });
    }
    scheduleSync(); // 새로 생긴 카드 받아오기
    return data;
  }

  $('btnInbox').addEventListener('click', async () => {
    const text = $('pasteBox').value;
    if (!clean(text)) { alert('넣을 내용을 적어 주세요.'); return; }
    if (needLogin()) return;
    $('btnInbox').disabled = true;
    const pv = $('preview');
    try {
      const id = await addEntry('inbox', text);
      $('pasteBox').value = '';
      pv.replaceChildren(el('p', 'note', '✨ AI가 카드로 정리하는 중… (5초쯤)'));
      try {
        const r = await gradeEntry(id);
        pv.replaceChildren(el('p', 'note ok', r.added ? `✅ ${r.added}개 표현을 카드로 만들었어요!` : '받은함에 넣었어요. 새로 만들 카드는 없었어요.'));
        for (const ex of arr(r.feedback && r.feedback.cards)) {
          const row = el('div', 'pv-item');
          row.append(el('span', 'pv-e', str(ex)));
          pv.append(row);
        }
      } catch (err) {
        pv.replaceChildren(el('p', 'note', `📥 받은함에 넣었어요. ${GRADE_ERR[err.code] || '자동 정리는 실패했어요. 일기장 › 받은함에서 다시 시도할 수 있어요.'}`));
      }
    } catch (e) {
      $('preview').replaceChildren(el('p', 'note', '저장하지 못했어요. 인터넷 연결을 확인해 주세요.'));
    } finally {
      $('btnInbox').disabled = false;
    }
  });

  function pickTargets() {
    const n = KIND_INFO[diaryKind].n;
    const alive = live();
    const src = alive.slice().sort(() => Math.random() - 0.5);
    targets = src.slice(0, n).map((c) => c.expr);
    const box = $('targetChips');
    box.replaceChildren();
    if (!targets.length) { box.append(el('span', 'note', '카드가 생기면 여기에 써 볼 표현이 나와요.')); return; }
    for (const t of targets) {
      const c = cards.find((x) => x.expr === t);
      const chip = el('span', 'target-chip', t);
      if (c && c.type) chip.dataset.t = c.type;
      box.append(chip);
    }
  }
  $('btnShuffle').addEventListener('click', pickTargets);

  function setDiaryKind(kind) {
    diaryKind = kind;
    document.querySelectorAll('#dlgDiary .seg-btn').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.kind === kind)));
    const info = KIND_INFO[kind];
    $('composer').hidden = kind === 'inbox';
    $('targetLabel').textContent = info.target;
    $('entryBody').placeholder = info.ph;
    $('entryMsg').textContent = '';
    if (kind !== 'inbox') pickTargets();
    loadEntries();
  }
  document.querySelectorAll('#dlgDiary .seg-btn').forEach((b) => b.addEventListener('click', () => setDiaryKind(b.dataset.kind)));

  $('btnDiary').addEventListener('click', () => {
    if (needLogin()) return;
    $('dlgDiary').showModal();
    setDiaryKind(diaryKind);
  });

  async function loadEntries() {
    const list = $('entryList');
    list.replaceChildren(el('p', 'note', '불러오는 중…'));
    try {
      const rows = await rest('GET', `?select=*&kind=eq.${diaryKind}&order=created_at.desc&limit=100`, null, null, 'entries');
      entries = Array.isArray(rows) ? rows : [];
      renderEntries();
    } catch (e) {
      list.replaceChildren(el('p', 'note', '불러오지 못했어요. 인터넷 연결을 확인해 주세요.'));
    }
  }
  function fmtDate(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return '';
    return `${d.getMonth() + 1}월 ${d.getDate()}일`;
  }
  function renderEntries() {
    const list = $('entryList');
    list.replaceChildren();
    if (!entries.length) {
      const box = el('div', 'empty');
      box.append(mascot(), el('p', '', diaryKind === 'inbox' ? '받은함이 비어 있어요.\n＋ 넣기에서 아무거나 넣어 보세요.' : '아직 쓴 글이 없어요.\n위에서 첫 글을 써 볼까요?'));
      list.append(box);
      return;
    }
    for (const en of entries) {
      const item = el('button', 'entry-item');
      item.type = 'button';
      const top = el('div', 'entry-top');
      top.append(el('span', 'entry-date', fmtDate(en.created_at)));
      const checked = en.status === 'checked';
      const stamp = checked && en.feedback && typeof en.feedback.stamp === 'string' ? en.feedback.stamp : '';
      top.append(el('span', 'entry-status' + (checked ? ' done' : ''),
        checked ? `${STAMPS[stamp] || '💮'} ${diaryKind === 'inbox' ? '카드로 정리 완료' : '검사 완료'}` : (diaryKind === 'inbox' ? '⏳ 정리 기다리는 중' : '⏳ 검사 기다리는 중')));
      item.append(top, el('div', 'entry-body', String(en.body).split('\n').slice(0, 2).join(' ')));
      item.addEventListener('click', () => openEntry(en));
      list.append(item);
    }
  }

  $('btnSaveEntry').addEventListener('click', async () => {
    const body = $('entryBody').value;
    if (clean(body).length < 3) { $('entryMsg').textContent = '조금만 더 써 볼까요?'; return; }
    const btn = $('btnSaveEntry');
    btn.disabled = true;
    let id = null;
    try {
      id = await addEntry(diaryKind, body, targets.join(' | '));
      $('entryBody').value = '';
      pickTargets();
      bumpToday('diary');
    } catch (e) {
      $('entryMsg').textContent = '저장하지 못했어요. 인터넷 연결을 확인해 주세요.';
      btn.disabled = false;
      return;
    }
    btn.textContent = '✏️ 선생님이 검사하는 중… (5초쯤)';
    $('entryMsg').textContent = '';
    try {
      await gradeEntry(id);
      await loadEntries();
      const en = entries.find((x) => x.id === id);
      if (en) openEntry(en);
    } catch (e) {
      $('entryMsg').textContent = `저장했어요. ${GRADE_ERR[e.code] || '자동 검사는 실패했어요. 글을 눌러 다시 검사받을 수 있어요.'}`;
      loadEntries();
    } finally {
      btn.disabled = false;
      btn.textContent = '검사 맡기기 ✏️';
    }
  });

  let openEntryId = null;
  function section(title, ...children) {
    const s = el('div', 'fb-section');
    s.append(el('div', 'fb-title', title), ...children);
    return s;
  }
  const str = (v) => (typeof v === 'string' ? v.slice(0, 8000) : '');
  const arr = (v) => (Array.isArray(v) ? v.slice(0, 50) : []);

  function openEntry(en) {
    openEntryId = en.id;
    $('entryTitle').textContent = `${fmtDate(en.created_at)} ${KIND_INFO[en.kind] ? KIND_INFO[en.kind].label : ''}`;
    const view = $('entryView');
    view.replaceChildren();
    const fb = en.status === 'checked' && en.feedback && typeof en.feedback === 'object' ? en.feedback : null;

    if (fb && str(fb.stamp)) {
      const st = el('div', 'stamp pop');
      st.append(el('span', 'stamp-ico', STAMPS[fb.stamp] || '💮'), el('span', 'stamp-text', str(fb.stamp)));
      view.append(st);
    }
    if (en.target_exprs) view.append(section('써 보기로 한 표현', el('p', 'fb-text', en.target_exprs.split(' | ').join(', '))));
    view.append(section('내가 쓴 글', el('p', 'fb-text mine', en.body)));

    if (!fb) {
      view.append(el('p', 'note wait', en.kind === 'inbox' ? '⏳ 아직 정리 전이에요.' : '⏳ 아직 검사 전이에요.'));
      const again = el('button', 'btn primary', en.kind === 'inbox' ? '✨ 지금 카드로 정리하기' : '✏️ 지금 검사받기');
      again.type = 'button';
      again.addEventListener('click', async () => {
        again.disabled = true;
        again.textContent = '검사하는 중… (5초쯤)';
        try {
          await gradeEntry(en.id);
          await loadEntries();
          const fresh = entries.find((x) => x.id === en.id);
          if (fresh) openEntry(fresh);
        } catch (e) {
          again.disabled = false;
          again.textContent = en.kind === 'inbox' ? '✨ 지금 카드로 정리하기' : '✏️ 지금 검사받기';
          view.append(el('p', 'note', GRADE_ERR[e.code] || '검사에 실패했어요. 잠시 후 다시 눌러 주세요.'));
        }
      });
      view.append(again);
    } else {
      if (str(fb.corrected)) view.append(section('✏️ 고친 글', el('p', 'fb-text corrected', str(fb.corrected))));
      const notes = arr(fb.notes).filter((n) => n && typeof n === 'object');
      if (notes.length) {
        const ul = el('div', 'redpen');
        for (const n of notes) {
          const row = el('div', 'redpen-item');
          const line = el('div', 'redpen-line');
          if (str(n.from)) line.append(el('s', 'from', str(n.from)));
          if (str(n.from) && str(n.to)) line.append(el('span', 'arrow', '→'));
          if (str(n.to)) line.append(el('b', 'to', str(n.to)));
          row.append(line);
          if (str(n.why)) row.append(el('div', 'why', str(n.why)));
          ul.append(row);
        }
        view.append(section('🖍️ 빨간펜', ul));
      }
      const tips = arr(fb.tips).map(str).filter(Boolean);
      if (tips.length) {
        const ul = el('ul', 'tips');
        for (const t of tips) ul.append(el('li', '', t));
        view.append(section('💡 이렇게도 말해요', ul));
      }
      const used = arr(fb.used).map(str).filter(Boolean);
      if (used.length) view.append(section('✅ 잘 쓴 표현', el('p', 'fb-text', used.join(', '))));
      const made = arr(fb.cards).map(str).filter(Boolean);
      if (made.length) view.append(section('🗂️ 새로 만든 카드', el('p', 'fb-text', made.join(', '))));
      if (str(fb.praise)) {
        const bubble = el('div', 'teacher');
        bubble.append(mascot('f-ppudeut'), el('p', 'teacher-say', str(fb.praise)));
        view.append(bubble);
      }
    }
    if (!$('dlgEntry').open) $('dlgEntry').showModal();
  }
  $('btnDeleteEntry').addEventListener('click', async () => {
    if (!openEntryId || !UUID_RE.test(openEntryId) || !confirm('이 글을 삭제할까요?')) return;
    try {
      await rest('DELETE', `?id=eq.${openEntryId}`, null, null, 'entries');
      $('dlgEntry').close();
      loadEntries();
    } catch (e) {
      alert('삭제하지 못했어요. 인터넷 연결을 확인해 주세요.');
    }
  });

  // ---------- 기초 노트 ----------
  // 기본 노트(grammar/*.js)는 로그인 없이 누구나 본다. 내 노트는 grammar_notes 표(본인만).
  const NOTES_KEY = 'en-notebook-notes';
  const BASE_NOTES = (Array.isArray(window.GRAMMAR_BASE) ? window.GRAMMAR_BASE : [])
    .map((n, i) => ({ id: `base-${i}`, base: true, category: String(n.cat || '기타'), title: String(n.title || ''), body: String(n.body || ''), examples: String(n.ex || '') }));
  let myNotes = (readJSON(NOTES_KEY, []) || []).filter((n) => n && UUID_RE.test(n.id));
  let gCat = '전체';
  let gQuery = '';
  let editingNoteId = null;

  function allNotes() {
    return myNotes.map((n) => Object.assign({ base: false }, n)).concat(BASE_NOTES);
  }
  const CAT_META = new Map((Array.isArray(window.GRAMMAR_CATS) ? window.GRAMMAR_CATS : []).map((c) => [c.name, c]));
  function noteCats() {
    const cats = [...CAT_META.keys()];
    for (const n of BASE_NOTES.concat(myNotes)) if (!cats.includes(n.category)) cats.push(n.category);
    return cats.filter((c) => BASE_NOTES.some((n) => n.category === c) || myNotes.some((n) => n.category === c));
  }
  // 상단: 목차에서는 안내, 분류 안에서는 "← 목차" 버튼
  function renderGrammarCats() {
    const nav = $('gCats');
    nav.replaceChildren();
    if (gCat !== '전체') {
      const back = el('button', 'tab', '← 목차');
      back.type = 'button';
      back.addEventListener('click', () => { gCat = '전체'; renderGrammarCats(); renderGrammar(); });
      const meta = CAT_META.get(gCat);
      nav.append(back, el('span', 'g-crumb', `${meta ? meta.emoji + ' ' : ''}${gCat}`));
    } else {
      nav.append(el('span', 'g-crumb muted', `기본 노트 ${BASE_NOTES.length}개 · 분류를 눌러 보거나 위에서 검색하세요`));
    }
    const dl = $('nCatList');
    dl.replaceChildren();
    for (const c of noteCats()) { const o = el('option'); o.value = c; dl.append(o); }
  }
  function renderToc(list) {
    const grid = el('div', 'g-toc');
    const tile = (name, emoji, desc, count, mine) => {
      const b = el('button', 'g-tile' + (mine ? ' mine' : ''));
      b.type = 'button';
      b.append(el('span', 'g-tile-emoji', emoji), el('b', '', name), el('span', 'g-tile-desc', desc), el('span', 'g-tile-n', `${count}`));
      b.addEventListener('click', () => { gCat = name; renderGrammarCats(); renderGrammar(); $('gList').parentElement.scrollTop = 0; });
      grid.append(b);
    };
    if (myNotes.length) tile('⭐ 내 노트', '⭐', '내가 추가한 노트', myNotes.length, true);
    for (const c of noteCats()) {
      const meta = CAT_META.get(c) || { emoji: '📝', desc: '내가 만든 분류' };
      const count = BASE_NOTES.filter((n) => n.category === c).length + myNotes.filter((n) => n.category === c).length;
      tile(c, meta.emoji, meta.desc, count, false);
    }
    list.append(grid);
  }
  function renderGrammar() {
    const list = $('gList');
    list.replaceChildren();
    const q = norm(gQuery);
    if (gCat === '전체' && !q) { renderToc(list); return; }
    const items = allNotes()
      // 검색 중이면 분류와 상관없이 전체에서 찾는다
      .filter((n) => q || gCat === '전체' || (gCat === '⭐ 내 노트' ? !n.base : n.category === gCat))
      .filter((n) => !q || norm([n.category, n.title, n.body, n.examples].join(' ')).includes(q));
    if (!items.length) {
      const box = el('div', 'empty');
      box.append(mascot('f-meong'), el('p', '', q ? '찾는 노트가 없어요.' : '아직 노트가 없어요.'));
      list.append(box);
      return;
    }
    if (q) list.append(el('p', 'note', `"${gQuery.trim()}" 검색 결과 ${items.length}개`));
    let lastCat = null;
    for (const n of items) {
      if ((q || gCat === '⭐ 내 노트') && n.category !== lastCat) {
        list.append(el('h3', 'g-cat', n.category));
        lastCat = n.category;
      }
      // 제목만 보이고 누르면 펼쳐지는 노트 (검색 중이면 펼친 상태)
      const card = el('details', 'g-note' + (n.base ? '' : ' mine'));
      if (q || items.length <= 3) card.open = true;
      const head = el('summary', 'g-head');
      head.append(el('span', 'g-title', n.title));
      head.append(el('span', 'g-tag', n.base ? '기본' : '⭐ 내 노트'));
      card.append(head);
      if (n.body) card.append(el('p', 'g-body', n.body));
      const exs = String(n.examples || '').split('\n').map((s) => s.trim()).filter(Boolean);
      if (exs.length) {
        const ul = el('ul', 'g-ex');
        for (const e of exs) ul.append(el('li', '', e));
        card.append(ul);
      }
      if (!n.base) {
        const edit = el('button', 'mini', '✏️ 수정');
        edit.type = 'button';
        edit.addEventListener('click', () => openNoteEditor(n));
        card.append(edit);
      }
      list.append(card);
    }
  }
  async function loadMyNotes() {
    if (!CLOUD || !session) return;
    try {
      const rows = await rest('GET', '?select=id,category,title,body,examples,updated_at&order=updated_at.desc&limit=500', null, null, 'grammar_notes');
      if (Array.isArray(rows)) {
        myNotes = rows.map((r) => ({ id: r.id, category: clean(r.category) || '기타', title: clean(r.title), body: clean(r.body || ''), examples: clean(r.examples || '') }));
        writeJSON(NOTES_KEY, myNotes);
        renderGrammarCats();
        renderGrammar();
      }
    } catch (e) { /* 오프라인이면 저장된 사본으로 보여 준다 */ }
  }
  $('btnGrammar').addEventListener('click', () => {
    gQuery = '';
    $('gSearch').value = '';
    renderGrammarCats();
    renderGrammar();
    $('dlgGrammar').showModal();
    loadMyNotes();
  });
  $('gSearch').addEventListener('input', (e) => { gQuery = e.target.value; renderGrammar(); });
  // 다른 화면(주간 리포트 등)에서 특정 분류로 바로 열기
  function openGrammarAt(cat) {
    gQuery = '';
    $('gSearch').value = '';
    gCat = cat;
    renderGrammarCats();
    renderGrammar();
    if (!$('dlgGrammar').open) $('dlgGrammar').showModal();
  }

  function openNoteEditor(n) {
    editingNoteId = n ? n.id : null;
    $('noteTitle').textContent = n ? '✏️ 내 노트 수정' : '＋ 내 노트 추가';
    $('nCat').value = n ? n.category : (gCat !== '전체' && gCat !== '⭐ 내 노트' ? gCat : '');
    $('nTitle').value = n ? n.title : '';
    $('nBody').value = n ? n.body : '';
    $('nEx').value = n ? n.examples : '';
    $('btnNoteDelete').hidden = !n;
    $('noteMsg').textContent = '';
    $('dlgNote').showModal();
  }
  $('btnAddNote').addEventListener('click', () => {
    if (!(CLOUD && session)) {
      alert('내 노트는 로그인하면 추가할 수 있어요. 기본 노트는 로그인 없이 볼 수 있어요.');
      return;
    }
    openNoteEditor(null);
  });
  $('btnNoteSave').addEventListener('click', async () => {
    const row = {
      id: editingNoteId || crypto.randomUUID(),
      category: clean($('nCat').value).slice(0, 40) || '내 메모',
      title: clean($('nTitle').value).slice(0, 200),
      body: clean($('nBody').value).slice(0, 4000) || null,
      examples: clean($('nEx').value) || null,
      updated_at: new Date().toISOString(),
    };
    if (!row.title) { $('noteMsg').textContent = '제목을 적어 주세요.'; return; }
    $('btnNoteSave').disabled = true;
    try {
      await rest('POST', '?on_conflict=id', [row], { Prefer: 'resolution=merge-duplicates,return=minimal' }, 'grammar_notes');
      myNotes = [{ id: row.id, category: row.category, title: row.title, body: row.body || '', examples: row.examples || '' }]
        .concat(myNotes.filter((n) => n.id !== row.id));
      writeJSON(NOTES_KEY, myNotes);
      $('dlgNote').close();
      renderGrammarCats();
      renderGrammar();
    } catch (e) {
      $('noteMsg').textContent = '저장하지 못했어요. 인터넷 연결을 확인해 주세요.';
    } finally {
      $('btnNoteSave').disabled = false;
    }
  });
  $('btnNoteDelete').addEventListener('click', async () => {
    if (!editingNoteId || !UUID_RE.test(editingNoteId) || !confirm('이 노트를 삭제할까요?')) return;
    try {
      await rest('DELETE', `?id=eq.${editingNoteId}`, null, null, 'grammar_notes');
      myNotes = myNotes.filter((n) => n.id !== editingNoteId);
      writeJSON(NOTES_KEY, myNotes);
      $('dlgNote').close();
      renderGrammarCats();
      renderGrammar();
    } catch (e) {
      $('noteMsg').textContent = '삭제하지 못했어요. 인터넷 연결을 확인해 주세요.';
    }
  });

  // ---------- 📖 표현 사전 (공용, 누구나 봄) → ⭐ 담으면 내 카드 ----------
  const DICT = Array.isArray(window.DICT) ? window.DICT : [];
  // 목차 순서: 상황별 → 대화 → 표현 묶음 (목록에 없는 새 분류는 맨 뒤)
  const DICT_ORDER = ['카페·식당', '쇼핑', '여행', '병원·약국', '전화 영어', '회사', '데이트·친구', '스몰토크·날씨', '집·일상생활',
    '맞장구·감정', '채팅 슬랭', '관용구', '구동사', '기본 동사 활용', '콩글리시'];
  const DICT_META = new Map((Array.isArray(window.DICT_CATS) ? window.DICT_CATS : [])
    .slice()
    .sort((a, b) => {
      const ia = DICT_ORDER.indexOf(a.name);
      const ib = DICT_ORDER.indexOf(b.name);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    })
    .map((c) => [c.name, c]));
  let dCat = '전체';
  let dQuery = '';
  const myKey = () => new Set(live().map((c) => norm(c.expr)));

  // 사전 표현 하나를 내 카드로 복사 (이미 있으면 그대로, 휴지통에 있으면 꺼냄)
  function addFromDict(d) {
    const k = norm(d.expr);
    const old = cards.find((c) => norm(c.expr) === k);
    if (old && !old.deleted) return 'exists';
    if (old && old.deleted) { old.deleted = ''; touch(old); return 'restored'; }
    if (cards.length >= MAX_CARDS) return 'full';
    const c = sanitizeCard({ expr: d.expr, type: d.type, source: '사전', meaning: d.meaning, example: d.example, note: d.note, register: d.register, mine: d.mine });
    if (!c) return 'bad';
    cards.push(c);
    touch(c);
    return 'added';
  }

  function renderDictNav() {
    const nav = $('dCats');
    nav.replaceChildren();
    if (dCat !== '전체' && !dQuery.trim()) {
      const back = el('button', 'tab', '← 목차');
      back.type = 'button';
      back.addEventListener('click', () => { dCat = '전체'; renderDictNav(); renderDict(); });
      const meta = DICT_META.get(dCat);
      nav.append(back, el('span', 'g-crumb', `${meta ? meta.emoji + ' ' : ''}${dCat}`));
    } else {
      const total = DICT.length;
      const mine = myKey();
      const got = DICT.filter((d) => mine.has(norm(d.expr))).length;
      nav.append(el('span', 'g-crumb muted', `${total}개 표현 · 내 카드에 ${got}개 담음 · ⭐를 누르면 복습에 나와요`));
    }
  }
  function dictItem(d, mine) {
    const item = el('details', 'd-item');
    const has = mine.has(norm(d.expr));
    const sum = el('summary', 'd-head');
    const main = el('div', 'd-main');
    const top = el('div', 'd-top');
    top.append(el('b', 'd-expr', d.expr));
    if (d.type) top.append(badge(d.type));
    main.append(top, el('div', 'd-mean', d.meaning));
    if (d.mine) main.append(el('div', 'd-wrong', `✕ ${d.mine}`));
    const star = el('button', 'd-star' + (has ? ' on' : ''), has ? '✅' : '⭐');
    star.type = 'button';
    star.setAttribute('aria-label', has ? '내 카드에 있음' : '내 카드에 담기');
    star.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (star.classList.contains('on')) { toast('이미 내 카드에 있어요'); return; }
      const r = addFromDict(d);
      if (r === 'added' || r === 'restored') {
        bumpToday('dict');
        star.classList.add('on', 'tap');
        star.textContent = '✅';
        toast(`⭐ "${d.expr}" 담았어요! 복습에 나와요`);
        renderDictNav();
      } else if (r === 'exists') { star.classList.add('on'); star.textContent = '✅'; }
      else if (r === 'full') toast('카드가 너무 많아요');
    });
    const sp = speakBtn(d.expr.split(' / ')[0].replace(/~/g, ''));
    sp.addEventListener('click', (e) => e.preventDefault());
    const btns = el('div', 'd-btns');
    btns.append(sp, star);
    sum.append(main, btns);
    item.append(sum);
    // 펼치면: 예문 전체 (줄마다 🔊) + 비교·메모
    const body = el('div', 'd-body');
    const exs = (d.example || '').split('\n').map((s) => s.trim()).filter(Boolean);
    if (exs.length) {
      const ul = el('ul', 'ex-list');
      for (const x of exs) { const li = el('li'); li.append(el('span', '', x), speakBtn(x)); ul.append(li); }
      body.append(ul);
    }
    if (d.note) body.append(el('p', 'd-note', `📝 ${d.note}`));
    if (d.register && d.register !== '일상') body.append(el('p', 'd-reg', `격식도: ${d.register}`));
    item.append(body);
    if (!exs.length && !d.note) item.classList.add('no-body');
    return item;
  }
  function renderDict() {
    const list = $('dList');
    list.replaceChildren();
    const q = norm(dQuery);
    const mine = myKey();
    if (dCat === '전체' && !q) {
      // 목차
      const grid = el('div', 'g-toc');
      for (const [name, meta] of DICT_META) {
        const items = DICT.filter((d) => d.cat === name);
        if (!items.length) continue;
        const got = items.filter((d) => mine.has(norm(d.expr))).length;
        const b = el('button', 'g-tile');
        b.type = 'button';
        b.append(el('span', 'g-tile-emoji', meta.emoji), el('b', '', name), el('span', 'g-tile-desc', meta.desc), el('span', 'g-tile-n', got ? `${got}/${items.length}` : `${items.length}`));
        b.addEventListener('click', () => { dCat = name; renderDictNav(); renderDict(); list.scrollTop = 0; });
        grid.append(b);
      }
      list.append(grid);
      return;
    }
    // 분류 안에서는 A-Z, 검색 결과는 분류 순서 → 분류 안에서 A-Z
    const catIdx = (c) => [...DICT_META.keys()].indexOf(c);
    const items = DICT.filter((d) => (q ? norm([d.expr, d.meaning, d.mine, d.example, d.note].join(' ')).includes(q) : d.cat === dCat))
      .sort((a, b) => (q ? catIdx(a.cat) - catIdx(b.cat) : 0) || byAZ(a, b));
    if (!items.length) {
      const box = el('div', 'empty');
      box.append(mascot('f-meong'), el('p', '', '찾는 표현이 없어요.\n없는 표현은 ＋ 넣기로 직접 넣어 주세요.'));
      list.append(box);
      return;
    }
    if (q) list.append(el('p', 'note', `"${dQuery.trim()}" 검색 결과 ${items.length}개`));
    else {
      const left = items.filter((d) => !mine.has(norm(d.expr)));
      if (left.length) {
        const all = el('button', 'btn d-all', `⭐ 이 분류 전부 담기 (${left.length}개)`);
        all.type = 'button';
        all.addEventListener('click', () => {
          if (!confirm(`"${dCat}" 표현 ${left.length}개를 모두 내 카드에 담을까요?`)) return;
          let n = 0;
          for (const d of left) { const r = addFromDict(d); if (r === 'added' || r === 'restored') n++; }
          toast(`⭐ ${n}개 담았어요! 복습에 나와요`);
          renderDictNav();
          renderDict();
        });
        list.append(all);
      }
    }
    let last = null;
    for (const d of items) {
      if (q && d.cat !== last) { list.append(el('h3', 'g-cat', `${(DICT_META.get(d.cat) || {}).emoji || ''} ${d.cat}`)); last = d.cat; }
      list.append(dictItem(d, mine));
    }
  }
  function openDict(cat) {
    dQuery = '';
    $('dSearch').value = '';
    dCat = cat || '전체';
    renderDictNav();
    renderDict();
    if (!$('dlgDict').open) $('dlgDict').showModal();
  }
  $('btnDict').addEventListener('click', () => openDict());
  $('btnDictFromAdd').addEventListener('click', () => { $('dlgAdd').close(); openDict(); });
  $('dSearch').addEventListener('input', (e) => { dQuery = e.target.value; renderDictNav(); renderDict(); });

  // ---------- 📈 내 기록 · 주간 리포트 (토큰 0, 내 데이터만 계산) ----------
  const DAY = 86400000;
  const ymd = (d) => { const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
  function weekStart(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); const wd = (x.getDay() + 6) % 7; x.setDate(x.getDate() - wd); return x; } // 월요일

  async function loadStats() {
    const since = new Date(Date.now() - 84 * DAY);
    since.setHours(0, 0, 0, 0);
    let logs = [];
    let ents = [];
    if (CLOUD && session) {
      try {
        logs = await rest('GET', `?select=ok,mode,at&at=gte.${since.toISOString()}&order=at.desc&limit=5000`, null, null, 'review_log') || [];
        ents = await rest('GET', `?select=kind,created_at,status,feedback&created_at=gte.${since.toISOString()}&order=created_at.desc&limit=1000`, null, null, 'entries') || [];
      } catch (e) { /* 오프라인이면 있는 것만 */ }
    }
    // 아직 못 보낸 복습 기록도 포함
    for (const p of pending) if (p.op === 'log' && p.row) logs.push(p.row);
    const days = new Map(); // ymd → {rev, ok, add, ent}
    const bump = (key, f) => { const d = days.get(key) || { rev: 0, ok: 0, add: 0, ent: 0 }; f(d); days.set(key, d); };
    for (const l of logs) { const k = ymd(new Date(l.at)); bump(k, (d) => { d.rev++; if (l.ok) d.ok++; }); }
    for (const c of cards) if (c.created >= ymd(since)) bump(c.created, (d) => { d.add++; });
    for (const e of ents) if (e.kind !== 'inbox') bump(ymd(new Date(e.created_at)), (d) => { d.ent++; });
    // 이 기기에서 오늘 한 것(아직 서버에 안 간 것 포함)
    const st = todayState();
    if (st.rev || st.diary || st.dict) bump(ymd(new Date()), (d) => { d.rev = Math.max(d.rev, st.rev || 0); if (st.diary && !d.ent) d.ent = 1; if (st.dict && !d.add) d.add = 1; });
    return { days, ents };
  }

  // ---------- 🏠 오늘 할 일 (홈 카드) ----------
  const TODAY_KEY = 'en-notebook-today';
  function todayState() {
    const s = readJSON(TODAY_KEY, null);
    const t = ymd(new Date());
    return s && s.date === t ? s : { date: t, rev: 0, diary: false, dict: false };
  }
  function bumpToday(what) {
    const s = todayState();
    if (what === 'rev') s.rev = (s.rev || 0) + 1;
    else s[what] = true;
    writeJSON(TODAY_KEY, s);
    renderToday();
    refreshTodayStats();
  }
  let todayDays = null; // 서버 기록까지 합친 날짜별 활동 (주간 줄·연속 기록용)
  let todayStatsTimer = null;
  function refreshTodayStats() {
    clearTimeout(todayStatsTimer);
    todayStatsTimer = setTimeout(async () => {
      try { todayDays = (await loadStats()).days; } catch (e) { /* ignore */ }
      renderToday();
    }, 800);
  }
  // 오늘의 추천 표현: 날짜로 정해져서 하루 동안 같은 표현 (아직 안 담은 것 중)
  function todayPick() {
    const mine = myKey();
    const pool = DICT.filter((d) => !mine.has(norm(d.expr)));
    if (!pool.length) return null;
    const t = ymd(new Date());
    let h = 0;
    for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) % 100003;
    return pool[h % pool.length];
  }
  const TAP_LINES = [['f-praise', '나 귀엽지? …알아.'], ['f-saechim', '만지지 마. …아니, 더 해.'], ['f-ppijim', '공부는 안 하고 나만 누르네.'], ['f-praise', '칭찬해 줘. 지금.']];
  let tapIdx = 0;

  function renderToday() {
    const box = $('todayCard');
    if (!box) return;
    if (CLOUD && !session) {
      const lg = el('div', 'tc-login');
      lg.append(mascot('f-saechim'), el('p', '', '반가워요! 위의 🔒 로그인 · 회원가입을 눌러 주세요.\n처음이면 초대 코드로 가입할 수 있어요.'));
      box.replaceChildren(lg);
      return;
    }
    const st = todayState();
    const due = dueCards().length;
    const hasCards = live().length > 0;
    const revDone = st.rev >= 5 || (st.rev > 0 && due === 0);
    const tasks = [
      { key: 'rev', show: hasCards, done: revDone || (hasCards && due === 0 && st.rev === 0 ? null : false),
        title: due ? `카드 ${Math.min(5, due)}장만 복습해요` : '오늘 복습할 카드는 없어요', mini: '⚡ 5장 복습', time: '2분' },
      { key: 'diary', show: true, done: !!st.diary, title: '영어로 한 줄만 써요', mini: '📔 한 줄 일기', time: '3분' },
      { key: 'dict', show: true, done: !!st.dict, title: '사전에서 하나만 담아요', mini: '📖 1개 담기', time: '1분' },
    ].filter((x) => x.show);
    // 복습할 카드가 없으면 복습은 "할 일"에서 빼 준다
    let real = tasks.filter((x) => x.done !== null);
    // 카드가 하나도 없으면 "사전에서 담기"를 먼저
    if (!hasCards) real = real.slice().sort((a, b) => (a.key === 'dict' ? -1 : b.key === 'dict' ? 1 : 0));
    const doneN = real.filter((x) => x.done).length;
    const allDone = real.length > 0 && doneN === real.length;
    const main = real.find((x) => !x.done) || null;
    const alts = real.filter((x) => x !== main);

    // 이번 주 (월~일)
    const days = todayDays || new Map();
    const actToday = st.rev || st.diary || st.dict;
    const { n: streak, rest } = computeStreak(days);
    const wk = el('div', 'tc-week');
    wk.setAttribute('role', 'button');
    wk.setAttribute('aria-label', '내 기록 보기');
    const mon = weekStart(new Date());
    const todayKey = ymd(new Date());
    ['월', '화', '수', '목', '금', '토', '일'].forEach((name, i) => {
      const k = ymd(new Date(mon.getTime() + i * DAY + 12 * 3600000));
      const d = days.get(k);
      const on = (d && d.rev + d.add + d.ent > 0) || (k === todayKey && actToday);
      const s = el('span', [on ? 'on' : '', rest.has(k) ? 'rest' : '', k === todayKey ? 'today' : '', k > todayKey ? 'future' : ''].filter(Boolean).join(' '), name);
      s.append(el('i'));
      wk.append(s);
    });
    wk.addEventListener('click', () => openStats(false));
    const restThisWeek = [...rest].some((k) => k >= ymd(mon));
    const sl = el('div', 'tc-streak');
    const left = el('span');
    left.append(el('b', '', streak ? `${streak}일 연속` : '오늘부터 시작'), document.createTextNode(streak ? ' 공부 중' : ''));
    sl.append(left, el('span', '', restThisWeek ? '이번 주 쉬는 날 사용함' : '이번 주 쉬는 날 1번 남음'));

    // 원숭이 한마디
    let face = 'f-saechim';
    let line = due ? `왔네. 오늘은 ${Math.min(5, due)}장이면 돼.` : '왔네.';
    const lastActive = [...days.entries()].filter(([, d]) => d.rev + d.add + d.ent > 0).map(([k]) => k).sort().pop();
    const yest = ymd(new Date(Date.now() - DAY));
    if (allDone) { face = 'f-ppudeut'; line = '다 했어? …인정. 오늘은 네가 이겼어.'; }
    else if (doneN > 0) { face = 'f-ppudeut'; line = '잘했네. 근데 내 덕분인 거 알지?'; }
    else if (!hasCards) { face = 'f-praise'; line = '사전에서 하나 골라 와. 귀여운 걸로.'; }
    else if (lastActive && lastActive < yest) { face = 'f-ppijim'; line = '나 두고 어디 갔었어.'; }
    else if (rest.has(yest)) { line = '어제는 봐줬어. 오늘은 해.'; }
    else if (new Date().getHours() < 11) { line = '일어났어? 카드들이 기다려. …나도.'; }

    const focus = el('div', 'tc-focus');
    const say = el('div', 'tc-say', line);
    const monBtn = el('button', 'tc-mon');
    monBtn.type = 'button';
    monBtn.setAttribute('aria-label', '원숭이 누르기');
    const art = mascot(face);
    monBtn.append(art);
    monBtn.addEventListener('click', () => {
      const [f, t] = TAP_LINES[tapIdx++ % TAP_LINES.length];
      art.querySelector('use').setAttribute('href', `#${f}`);
      say.textContent = t;
    });
    const title = el('div', 'tc-title', allDone ? '오늘 공부 끝' : main ? main.title : '');
    const go = el('button', 'tc-go', allDone ? '📈 내 기록 보기' : '시작하기');
    go.type = 'button';
    go.addEventListener('click', () => (allDone ? openStats(false) : runToday(main.key)));
    focus.append(say, monBtn, el('small', '', allDone ? '셋 다 했어요' : `오늘의 한 가지 · ${main ? main.time : ''}`), title, go);

    const altRow = el('div', 'tc-alts');
    for (const a of alts) {
      const b = el('button', 'tc-alt' + (a.done ? ' done' : ''), a.mini);
      b.type = 'button';
      b.addEventListener('click', () => runToday(a.key));
      altRow.append(b);
    }
    box.replaceChildren(wk, sl, focus);
    if (alts.length) box.append(altRow);
  }
  function runToday(key) {
    if (key === 'rev') { startReview(5); return; }
    if (key === 'diary') {
      if (needLogin()) return;
      $('dlgDiary').showModal();
      setDiaryKind('diary');
      $('entryBody').placeholder = '한 줄만 써도 돼요. 예) I was so tired today, so I went to bed early.';
      setTimeout(() => $('entryBody').focus(), 200);
      return;
    }
    if (key === 'dict') {
      const p = todayPick();
      openDict(p ? p.cat : '전체');
      if (p) { dQuery = p.expr; $('dSearch').value = p.expr; renderDictNav(); renderDict(); }
    }
  }
  function sumRange(days, from, to) {
    const s = { rev: 0, ok: 0, add: 0, ent: 0, active: 0 };
    for (let t = from.getTime(); t < to.getTime(); t += DAY) {
      const d = days.get(ymd(new Date(t)));
      if (!d) continue;
      s.rev += d.rev; s.ok += d.ok; s.add += d.add; s.ent += d.ent;
      if (d.rev + d.add + d.ent > 0) s.active++;
    }
    return s;
  }
  // 연속 기록: 공부 안 한 날이 있어도 그 주(월~일)에 한 번은 🧊 쉬는 날로 봐 준다
  function computeStreak(days) {
    const act = (t) => { const d = days.get(ymd(new Date(t))); return !!d && d.rev + d.add + d.ent > 0; };
    const rest = new Set();
    const restWeeks = new Set();
    let t = new Date(); t.setHours(12, 0, 0, 0); t = t.getTime();
    if (!act(t)) t -= DAY; // 오늘 아직 안 했으면 어제부터 센다
    let n = 0;
    for (let guard = 0; guard < 500; guard++) {
      if (act(t)) { n++; t -= DAY; continue; }
      // 쉬는 날로 봐 주려면: 그 주에 아직 안 썼고, 바로 전날은 공부한 날이어야 한다
      const wk = ymd(weekStart(new Date(t)));
      if (n > 0 && !restWeeks.has(wk) && act(t - DAY)) { restWeeks.add(wk); rest.add(ymd(new Date(t))); t -= DAY; continue; }
      break;
    }
    return { n, rest };
  }
  function streakOf(days) { return computeStreak(days).n; }
  function weakTopics(ents, from, to) {
    const count = new Map();
    for (const e of ents) {
      const t = new Date(e.created_at);
      if (t < from || t >= to || !e.feedback || !Array.isArray(e.feedback.notes)) continue;
      for (const n of e.feedback.notes) if (n && n.topic) count.set(n.topic, (count.get(n.topic) || 0) + 1);
    }
    return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  }
  function statTile(label, value, sub) {
    const t = el('div', 'stat-tile');
    t.append(el('b', '', value), el('span', '', label));
    if (sub) t.append(el('small', '', sub));
    return t;
  }
  const diffText = (a, b) => (a === b ? '지난주와 같아요' : a > b ? `지난주보다 +${a - b} ⬆️` : `지난주보다 ${a - b} ⬇️`);

  async function openStats(reportMode) {
    const body = $('statsBody');
    body.replaceChildren(el('p', 'note', '기록을 모으는 중…'));
    $('statsTitle').textContent = reportMode ? '📬 지난주 리포트' : '📈 내 기록';
    if (!$('dlgStats').open) $('dlgStats').showModal();
    const { days, ents } = await loadStats();
    body.replaceChildren();
    const thisW = weekStart(new Date());
    const lastW = new Date(thisW.getTime() - 7 * DAY);
    const nextW = new Date(thisW.getTime() + 7 * DAY);
    const [curFrom, curTo, prevFrom, prevTo] = reportMode ? [lastW, thisW, new Date(lastW.getTime() - 7 * DAY), lastW] : [thisW, nextW, lastW, thisW];

    // 연속 기록
    const streak = streakOf(days);
    const hero = el('div', 'streak');
    hero.append(el('span', 'streak-fire', streak ? '🔥' : '🌱'), el('div', '', ''));
    hero.lastChild.append(el('b', '', streak ? `${streak}일 연속 공부 중!` : '오늘 첫 공부를 시작해 볼까요?'), el('span', '', '복습·카드 추가·일기 중 하나라도 하면 그날은 공부한 날이에요'));
    body.append(hero);

    // 잔디 (최근 12주, 월~일)
    const grass = el('div', 'grass');
    const start = new Date(thisW.getTime() - 11 * 7 * DAY);
    const todayKey = ymd(new Date());
    for (let w = 0; w < 12; w++) {
      const col = el('div', 'grass-col');
      for (let d = 0; d < 7; d++) {
        const day = new Date(start.getTime() + (w * 7 + d) * DAY);
        const key = ymd(day);
        const v = days.get(key);
        const n = v ? v.rev + v.add + v.ent : 0;
        const lv = n === 0 ? 0 : n < 5 ? 1 : n < 15 ? 2 : n < 30 ? 3 : 4;
        const cell = el('span', `g${lv}` + (key === todayKey ? ' today' : '') + (key > todayKey ? ' future' : ''));
        cell.title = `${key} · ${n}`;
        col.append(cell);
      }
      grass.append(col);
    }
    const gwrap = el('div', 'grass-wrap');
    gwrap.append(el('div', 'fb-title', '🌱 최근 12주'), grass);
    const legend = el('div', 'grass-legend');
    legend.append(el('span', '', '적게'), ...[0, 1, 2, 3, 4].map((i) => el('span', `g${i}`)), el('span', '', '많이'));
    gwrap.append(legend);
    body.append(gwrap);

    // 이번 주 / 지난주 요약
    const cur = sumRange(days, curFrom, curTo);
    const prev = sumRange(days, prevFrom, prevTo);
    const acc = cur.rev ? Math.round((cur.ok / cur.rev) * 100) : 0;
    const stamps = { '참 잘했어요': 0, '잘했어요': 0, '조금만 더': 0 };
    for (const e of ents) {
      const t = new Date(e.created_at);
      if (t >= curFrom && t < curTo && e.feedback && stamps[e.feedback.stamp] !== undefined && e.kind !== 'inbox') stamps[e.feedback.stamp]++;
    }
    const wk = el('div', 'stat-week');
    wk.append(el('div', 'fb-title', reportMode ? '📅 지난주 (월~일)' : '📅 이번 주'));
    const tiles = el('div', 'stat-tiles');
    tiles.append(
      statTile('새 카드', `${cur.add}장`, diffText(cur.add, prev.add)),
      statTile('복습', `${cur.rev}번`, cur.rev ? `정답 ${acc}%` : diffText(cur.rev, prev.rev)),
      statTile('일기·작문', `${cur.ent}편`, `💮${stamps['참 잘했어요']} 🌸${stamps['잘했어요']} 🌱${stamps['조금만 더']}`),
      statTile('공부한 날', `${cur.active}일`, diffText(cur.active, prev.active)),
    );
    wk.append(tiles);
    body.append(wk);

    // 자주 틀린 것 → 기초 노트
    const weak = weakTopics(ents, new Date(curFrom.getTime() - (reportMode ? 0 : 21 * DAY)), curTo);
    const wb = el('div', 'stat-weak');
    wb.append(el('div', 'fb-title', reportMode ? '🖍️ 지난주 자주 틀린 것' : '🖍️ 최근 4주 자주 틀린 것'));
    if (!weak.length) {
      wb.append(el('p', 'note', '아직 데이터가 없어요. 일기를 검사받으면 빨간펜이 쌓이면서 여기에 보여요.'));
    } else {
      weak.forEach(([topic, n], i) => {
        const row = el('div', 'weak-row');
        row.append(el('span', 'weak-rank', String(i + 1)), el('b', '', topic), el('span', 'weak-n', `${n}번`));
        if (CAT_META.has(topic)) {
          const go = el('button', 'mini', '📚 노트 보기');
          go.type = 'button';
          go.addEventListener('click', () => { $('dlgStats').close(); openGrammarAt(topic); });
          row.append(go);
        } else if (topic === '직역투' || topic === '한국어로 씀') {
          row.append(el('span', 'weak-tip', '🔧 직역투 카드 복습 추천'));
        }
        wb.append(row);
      });
    }
    body.append(wb);
  }
  $('todayChip').addEventListener('click', () => openStats(false));
  $('btnStats').addEventListener('click', () => { $('dlgMore').close(); openStats(false); });

  // 매주 월요일(이후 처음 열 때) 지난주 리포트를 한 번 보여 준다
  const REPORT_KEY = 'en-notebook-report-week';
  async function maybeWeeklyReport() {
    if (!(CLOUD && session)) return;
    const wk = ymd(weekStart(new Date()));
    if (readJSON(REPORT_KEY, '') === wk) return;
    writeJSON(REPORT_KEY, wk);
    const { days } = await loadStats();
    const thisW = weekStart(new Date());
    const last = sumRange(days, new Date(thisW.getTime() - 7 * DAY), thisW);
    if (last.active === 0) return; // 지난주에 한 게 없으면 생략
    if (document.querySelector('dialog[open]')) return; // 다른 창이 열려 있으면 방해하지 않기
    openStats(true);
  }

  // ---------- 도움말 (처음 온 사람에게 자동으로) ----------
  const GPT_GUIDE = `너는 내 영어 표현장 정리 도우미야.
내가 보내는 것: 캡처(외국인 채팅, 말해보카 오답, 영어 음성 대화), 문장, 단어, 메모.

[할 일]
1. 공부할 표현을 골라. 우선순위:
   - 내가 틀리거나 어색하게 쓴 영어 (유형 "직역투 교정")
   - 상대가 쓴 슬랭·줄임말·숙어·구동사
   - 모르는 단어
   I, good, thanks 같은 쉬운 단어는 빼.
2. 결과는 반드시 코드블록 하나 안에, 아래 형식 그대로 써. 표현 사이는 --- 한 줄.
   모든 칸을 빠짐없이 채워. 특히 "뜻·뉘앙스"와 "의역"은 반드시 한국어로.
   원문 문장이 없으면 자연스러운 예시 문장을 만들어 넣어.

표현:
발음기호: (미국식 IPA · 한글 발음, 예: /hɪt ðə sæk/ · 힡 더 쌕)
유형: 단어 / 숙어 / 구동사 / 슬랭·줄임말 / 직역투 교정 중 하나만
출처: 채팅 / 말해보카 / 음성 / 읽기 중 하나만
원문 문장:
직역: (한국어, 단어 그대로 옮긴 뜻)
의역: (한국어, 자연스러운 뜻)
뜻·뉘앙스: (한국어 한 줄 + 비슷한 한국어 표현)
격식도: 격식 / 일상 / 구어 / 슬랭 / 주의(비속어) 중 하나만
내 원래 문장: (직역투 교정일 때만. 아니면 이 줄을 빼)
예문:
- (영어 일상 대화 예문 1)
- (영어 일상 대화 예문 2)
- (영어 일상 대화 예문 3)
비교·메모: (헷갈리기 쉬운 비슷한 표현과의 차이를 한국어로. 예: why는 이유·목적을 물을 때, what은 상대의 이상한 행동에 의문을 표할 때. 비교할 게 없으면 이 줄을 빼)
---

3. 코드블록 밖에 "오늘의 한 줄": 다음 대화에서 써 볼 표현 1개와 상황.

[규칙]
- 라벨 이름(표현, 발음기호, 유형, 출처, 원문 문장, 직역, 의역, 뜻·뉘앙스, 격식도, 내 원래 문장, 예문, 비교·메모)은 절대 바꾸지 말고 한국어 그대로 써.
- 캡처 속 사람 이름, 프로필, 연락처는 적지 마.
- 글자가 안 보이면 추측하지 말고 "판독 불가".`;
  const HELP_KEY = 'en-notebook-helped';
  function openHelp() {
    $('guideText').value = GPT_GUIDE;
    $('copyMsg').hidden = true;
    $('dlgHelp').showModal();
    try { localStorage.setItem(HELP_KEY, '1'); } catch (e) { /* ignore */ }
  }
  $('btnHelp').addEventListener('click', openHelp);
  $('btnCopyGuide').addEventListener('click', async () => {
    const msg = $('copyMsg');
    try {
      await navigator.clipboard.writeText(GPT_GUIDE);
      msg.textContent = '✅ 복사했어요! ChatGPT 프로젝트 지침 칸에 붙여 넣으세요.';
    } catch (e) {
      // 복사가 막힌 브라우저: 지침을 펼치고 전체 선택해 둔다
      const box = $('guideText');
      box.closest('details').open = true;
      box.focus();
      box.select();
      msg.textContent = '자동 복사가 안 돼요. 아래 지침이 선택돼 있으니 길게 눌러 "복사"를 눌러 주세요.';
    }
    msg.hidden = false;
  });
  $('helpMascot').append(mascot());

  // ChatGPT 도우미 링크: 맞춤형 GPT가 있으면 그걸, 없으면 지침을 첫 메시지로 담은 새 대화
  const GPT_URL = /^https:\/\/chatgpt\.com\/g\/[\w-]+/.test(CFG.GPT_URL || '') ? CFG.GPT_URL : '';
  const gptLink = GPT_URL || ('https://chatgpt.com/?q=' + encodeURIComponent(
    GPT_GUIDE + '\n\n이제부터 이 대화에서 내가 캡처나 문장을 보낼 거야. 위 규칙대로 정리해 줘. 지금은 "준비됐어요! 캡처나 문장을 보내 주세요."라고만 답해.'));
  document.querySelectorAll('.js-gpt').forEach((a) => { a.href = gptLink; });

  // ---------- 백업 ----------
  $('btnMore').addEventListener('click', () => {
    $('moreMsg').textContent = '';
    $('accountInfo').textContent = !CLOUD ? '클라우드 미설정 · 이 기기에만 저장 중' : session ? `로그인: ${session.email}` : '로그인 안 됨';
    $('btnLogout').hidden = !(CLOUD && session);
    renderTrashCount();
    $('dlgMore').showModal();
  });
  $('btnExport').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ app: 'en-notebook', version: 1, cards }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `표현장-백업-${today()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    $('moreMsg').textContent = '백업 파일을 저장했어요.';
  });
  $('fileImport').addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { $('moreMsg').textContent = '파일이 너무 커요 (5MB 초과).'; return; }
    try {
      const data = JSON.parse(await f.text());
      if (!data || data.app !== 'en-notebook' || !Array.isArray(data.cards)) throw new Error('format');
      const incoming = data.cards.map(sanitizeCard).filter(Boolean).slice(0, MAX_CARDS);
      const have = new Set(cards.map((c) => norm(c.expr)));
      const add = incoming.filter((c) => !have.has(norm(c.expr))).map((c) => Object.assign(c, { deleted: '' }));
      cards = cards.concat(add);
      saveLocal();
      for (const c of add) queue({ op: 'upsert', card: c });
      renderList();
      $('moreMsg').textContent = `${add.length}개를 불러왔어요 (중복 ${incoming.length - add.length}개 제외).`;
    } catch (err) {
      $('moreMsg').textContent = '표현장 백업 파일이 아니거나 손상됐어요.';
    }
  });

  // ---------- ⌨️ 키보드가 올라와도 입력 칸이 안 잘리게 ----------
  // 창(dialog)마다 data-kb 로 방식 지정: lift(키보드 위로 올리기, 기본) | fill(남은 화면 꽉 채우기) | none(그대로)
  const vv = window.visualViewport;
  function updateKeyboard() {
    if (!vv) return;
    // 키보드 등으로 가려진 아래쪽 높이 = 전체 높이 - (보이는 영역의 위치 + 높이)
    const covered = Math.max(0, Math.round(window.innerHeight - (vv.offsetTop + vv.height)));
    const open = covered > 80 || (vv.height < window.innerHeight - 80 && document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName));
    const root = document.documentElement;
    root.style.setProperty('--kb', `${open ? covered : 0}px`);
    root.style.setProperty('--vvh', `${Math.round(vv.height)}px`);
    root.classList.toggle('kb-open', !!open);
  }
  if (vv) {
    vv.addEventListener('resize', updateKeyboard);
    vv.addEventListener('scroll', updateKeyboard);
    updateKeyboard();
  }
  // 입력 칸을 누르면 키보드가 다 올라온 뒤 그 칸을 창 가운데로
  document.addEventListener('focusin', (e) => {
    const t = e.target;
    if (!t || !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    const dlg = t.closest('dialog');
    if (dlg && dlg.dataset.kb === 'none') return;
    setTimeout(() => { updateKeyboard(); try { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (err) { /* ignore */ } }, 350);
  });
  document.addEventListener('focusout', () => setTimeout(updateKeyboard, 150));
  // 글이 길어지면 입력 칸이 내용만큼 늘어난다 (화면 절반까지, 그 이상은 칸 안에서 스크롤)
  function autoGrow(ta) {
    ta.style.height = 'auto';
    const max = Math.round((vv ? vv.height : window.innerHeight) * 0.5);
    ta.style.height = `${Math.min(ta.scrollHeight + 2, Math.max(max, 120))}px`;
  }
  document.addEventListener('input', (e) => { if (e.target && e.target.tagName === 'TEXTAREA' && !e.target.readOnly) autoGrow(e.target); });

  // ---------- 공통 ----------
  document.querySelectorAll('[data-close]').forEach((b) =>
    b.addEventListener('click', () => b.closest('dialog').close()));
  // 팝업 바깥(어두운 배경)을 눌렀을 때만 닫는다. 팝업 안의 빈 여백을 눌러도 닫히지 않게.
  document.querySelectorAll('dialog').forEach((d) =>
    d.addEventListener('click', (e) => {
      if (e.target !== d) return;
      const r = d.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) d.close();
    }));
  $('search').addEventListener('input', (e) => { query = e.target.value; renderList(); });
  window.addEventListener('online', scheduleSync);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') scheduleSync(); });

  $('headMascot').append(mascot());
  handleRecoveryLink();
  window.addEventListener('hashchange', handleRecoveryLink);
  // 처음 온 사람(로그인 기록·카드 없음)에게 도움말을 한 번 자동으로 보여 준다
  if (!readJSON(HELP_KEY, null) && !session && !cards.length) setTimeout(openHelp, 400);
  purgeOldTrash();
  renderTabs();
  renderList();
  refreshTodayStats();
  sync();
  setTimeout(() => { maybeWeeklyReport().catch(() => {}); }, 3000);

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    // 새 버전이 설치되면 한 번 자동 새로고침해서 화면과 코드가 섞이지 않게 한다
    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      location.reload();
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
      .then((reg) => {
        reg.update().catch(() => {});
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
      })
      .catch(() => {});
  }
})();
