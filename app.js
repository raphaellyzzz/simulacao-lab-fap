// consome a micro-api express (POST /login, GET /relatorios)

const state = {
  token: null,
};

const els = {
  roleInput: document.getElementById('roleInput'),
  apiBaseInput: document.getElementById('apiBaseInput'),
  btnLogin: document.getElementById('btnLogin'),
  btnRelatorios: document.getElementById('btnRelatorios'),
  btnLogout: document.getElementById('btnLogout'),
  tokenBox: document.getElementById('tokenBox'),
  statusPill: document.getElementById('statusPill'),
  logList: document.getElementById('logList'),
  btnClearLog: document.getElementById('btnClearLog'),
  badgeDot: document.getElementById('badgeDot'),
  badgeText: document.getElementById('badgeText'),
  clock: document.getElementById('clock'),
};

function timestamp() {
  return new Date().toTimeString().split(' ')[0];
}

function log(tag, msg) {
  const item = document.createElement('div');
  item.className = 'log-item';
  item.innerHTML = `
    <span class="log-time">${timestamp()}</span>
    <span class="log-tag log-tag-${tag}">${tag.toUpperCase()}</span>
    <span class="log-msg"></span>
  `;
  item.querySelector('.log-msg').textContent = msg;
  els.logList.appendChild(item);
  els.logList.scrollTop = els.logList.scrollHeight;
}

function clearLog() {
  els.logList.innerHTML = '';
  log('sys', 'registro limpo. aguardando novas requisições.');
}

function setBadge(mode) {
  els.badgeDot.className = 'badge-dot';
  if (mode === 'live') {
    els.badgeDot.classList.add('live');
    els.badgeText.textContent = 'Sessão ativa';
  } else if (mode === 'warn') {
    els.badgeDot.classList.add('warn');
    els.badgeText.textContent = 'Falha de acesso';
  } else {
    els.badgeText.textContent = 'Sem sessão ativa';
  }
}

function renderToken() {
  if (!state.token) {
    els.tokenBox.innerHTML = '<span class="token-empty">Nenhum token gerado ainda.</span>';
    els.btnRelatorios.disabled = true;
    els.btnLogout.disabled = true;
    setBadge('idle');
    return;
  }
  els.tokenBox.textContent = state.token;
  els.btnRelatorios.disabled = false;
  els.btnLogout.disabled = false;
  setBadge('live');
}

function setStatusPill(text, kind) {
  els.statusPill.textContent = text;
  els.statusPill.classList.remove('ok', 'err');
  if (kind) els.statusPill.classList.add(kind);
}

function apiBase() {
  return els.apiBaseInput.value.trim().replace(/\/+$/, '');
}

async function handleLogin() {
  const role = els.roleInput.value;
  els.btnLogin.disabled = true;
  log('req', `POST ${apiBase()}/login  payload={"role":"${role}"}`);

  try {
    const res = await fetch(`${apiBase()}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok && data.token) {
      state.token = data.token;
      log('ok', `${res.status} — token emitido com sucesso (expira em 1h)`);
      renderToken();
    } else {
      log('err', `${res.status} — resposta inesperada: ${JSON.stringify(data)}`);
      setBadge('warn');
    }
  } catch (err) {
    log('err', `falha de conexão com ${apiBase()} — ${err.message}`);
    setBadge('warn');
  } finally {
    els.btnLogin.disabled = false;
  }
}

async function handleRelatorios() {
  if (!state.token) return;
  els.btnRelatorios.disabled = true;
  log('req', `GET ${apiBase()}/relatorios  header=Authorization: Bearer ${state.token.slice(0, 18)}...`);

  try {
    const res = await fetch(`${apiBase()}/relatorios`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${state.token}` },
    });

    const data = await res.json().catch(() => ({}));

    if (res.status === 200) {
      log('ok', `200 — ${data.message || 'acesso liberado'}`);
      setStatusPill('200 OK', 'ok');
    } else if (res.status === 401) {
      log('err', `401 — ${data.error || 'token inválido ou expirado'}`);
      setStatusPill('401 Unauthorized', 'err');
    } else if (res.status === 403) {
      log('err', `403 — ${data.error || 'acesso negado'}`);
      setStatusPill('403 Forbidden', 'err');
    } else {
      log('warn', `${res.status} — ${JSON.stringify(data)}`);
      setStatusPill(`${res.status}`, 'err');
    }
  } catch (err) {
    log('err', `falha de conexão com ${apiBase()} — ${err.message}`);
    setStatusPill('Erro de conexão', 'err');
    setBadge('warn');
  } finally {
    els.btnRelatorios.disabled = !state.token;
  }
}

function handleLogout() {
  log('sys', 'token descartado do cache local. sessão encerrada.');
  state.token = null;
  setStatusPill('—', null);
  renderToken();
}

function tickClock() {
  els.clock.textContent = timestamp();
}
setInterval(tickClock, 1000);
tickClock();

els.btnLogin.addEventListener('click', handleLogin);
els.btnRelatorios.addEventListener('click', handleRelatorios);
els.btnLogout.addEventListener('click', handleLogout);
els.btnClearLog.addEventListener('click', clearLog);

renderToken();
log('sys', 'painel inicializado.');
log('sys', `endpoint configurado: ${apiBase()}`);
log('sys', 'aguardando autenticação (passo 01).');