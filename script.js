// ----- Auth -----
function formatLoginTime() {
  const now = new Date();
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const d = String(now.getDate()).padStart(2,'0');
  const m = months[now.getMonth()];
  return `${d}-${m}-${now.getFullYear()} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`;
}

function doLogin(username) {
  sessionStorage.setItem('67bank_auth', JSON.stringify({username, loginTime: formatLoginTime()}));
}

function checkLogin() {
  const raw = sessionStorage.getItem('67bank_auth');
  if (!raw) {
    location.href = 'login.html';
    return false;
  }
  const auth = JSON.parse(raw);
  const el = document.getElementById('login-username');
  if (el) el.innerText = auth.username;
  const tEl = document.getElementById('login-time');
  if (tEl) tEl.innerText = auth.loginTime;
  return true;
}

function doLogout() {
  sessionStorage.removeItem('67bank_auth');
  sessionStorage.removeItem('67bank');
  location.href = 'login.html';
}

// ----- State Management (sessionStorage) -----
const _defaultInbox = [
  {id:1,read:false,from:'Support',subj:'Welcome to 67 Bank!',body:'We are delighted to have you. Please do not try to deposit real money.',date:'2026-05-02'},
  {id:2,read:false,from:'System',subj:'Stoks High Volatility Warning',body:'Stok prices have been recalibrated for maximum randomness. Invest accordingly!',date:'2026-05-03'},
  {id:3,read:true,from:'Security',subj:'Your password expires in 41 years',body:"That's plenty of time.",date:'2025-09-09'}
];

function getState() {
  const s = sessionStorage.getItem('67bank');
  if (!s) {
    const state = {
      checking: 67.00,
      savings: 67.67,
      holdings: {CAT:0, GLP:0, PRK:0},
      theme: 'modern',
      sillyNotify: true,
      soundNotify: false,
      arcadeSecret: Math.floor(Math.random()*67)+1,
      inbox: JSON.parse(JSON.stringify(_defaultInbox))
    };
    saveState(state);
    return state;
  }
  return JSON.parse(s);
}

function saveState(state) {
  sessionStorage.setItem('67bank', JSON.stringify(state));
}

// ----- UI Helpers -----
function updateBalancesUI() {
  const state = getState();
  let el;
  el = document.getElementById('acc-checking-balance');
  if (el) el.innerText = '$'+state.checking.toFixed(2);
  el = document.getElementById('acc-savings-balance');
  if (el) el.innerText = '$'+state.savings.toFixed(2);
  el = document.getElementById('savings-balance-invest');
  if (el) el.innerText = '$'+state.savings.toFixed(2);
}

function escHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function notify(msg) {
  const state = getState();
  if (!state.sillyNotify) return;
  const b = document.getElementById('notification-bar');
  if (!b) return;
  b.textContent = msg;
  b.style.background = "#fff7ca";
  setTimeout(() => {
    const s = getState();
    const unread = s.inbox.filter(m => !m.read).length;
    b.innerHTML = "Welcome! Today's lucky number is <b>67</b>." +
      (unread ? " You have "+unread+" unread message"+(unread>1?"s":"")+".":"");
    b.style.background = "#fff7ca";
  }, 3400);
}

function beep() {
  try {
    const ctx = new(window.AudioContext||window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = 987;
    o.connect(g); g.connect(ctx.destination);
    g.gain.value = 0.1;
    o.start(); o.stop(ctx.currentTime+0.14);
    setTimeout(() => ctx.close(), 180);
  } catch(e) {}
}

function applyTheme(themeVal) {
  const style = document.getElementById('theme-style');
  if (!style) return;
  if (themeVal === 'classic') {
    style.innerHTML = `
      body {font-family: Tahoma, Geneva, Verdana, Arial, sans-serif; background: #b8c9d5; color:#112233;}
      .navbar{background:#1e326d;color:#fff;border-bottom:3px solid #7396c5;}
      .login-bar{background:#e2effb; color: #183356;}
      .sidebar{background: #e2eaf2; border-right:2px solid #bbcbdb;}
      .main-content{background:#f3f3ef;}
      .legacy-table th, .legacy-table td, .bill-table th, .bill-table td{border:1px solid #b7c0ca;color:#193357;}
      .legacy-table th, .bill-table th{background:#dde2e8;color:#255194;}
      .stoks-table th{background:#ccd6e9;color:#255194;}
      .navmenu button{background:#2667c2;color:#fff;}
      .navmenu button.active, .navmenu button:hover{background:#f7ea46;color:#252534}
      .success-msg{background:#e8fbe4;color:#175918;}
      .error-msg{background:#fbe8e8;color:#c80000;}
      .footer{color:#37456a;}
    `;
  } else {
    style.innerHTML = '';
  }
}

function markActiveNav(page) {
  const menuItem = document.getElementById('menu-'+page);
  if (menuItem) menuItem.classList.add('active');
  const tabItem = document.getElementById('tab-'+page);
  if (tabItem) tabItem.classList.add('active');
  applyTheme(getState().theme);
  const state = getState();
  const unread = state.inbox.filter(m => !m.read).length;
  const b = document.getElementById('notification-bar');
  if (b) {
    b.innerHTML = "Welcome! Today's lucky number is <b>67</b>." +
      (unread ? " You have "+unread+" unread message"+(unread>1?"s":"")+".":"");
  }
}
