/* Cadastro e login neste navegador. Para várias pessoas e proteção real, usar Supabase Auth. */
const DAYS = 90, KEY = 'sessao';
const hash = async (pw, salt) => {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 100000, hash: 'SHA-256' }, k, 256); return btoa(String.fromCharCode(...new Uint8Array(b)))
};
const session = () => { const s = read(KEY, null); return s && s.exp > Date.now() ? s : null };
const start = u => write(KEY, { name: u.name, email: u.email, exp: Date.now() + DAYS * 864e5 });
async function register(name, email, pw) {
  const users = read('usuarios', {}); if (users[email]) throw Error('Este e-mail já tem cadastro. Faça login.');
  const salt = crypto.randomUUID(); users[email] = { name, email, salt, hash: await hash(pw, salt) }; if (!write('usuarios', users)) throw Error('Não foi possível salvar neste navegador.'); start(users[email])
}
async function login(email, pw) { const u = read('usuarios', {})[email]; if (!u || u.hash !== await hash(pw, u.salt)) throw Error('E-mail ou senha incorretos.'); start(u) }
const ADMIN = '08d89d37148aa295064522d3cc7d92d33c1adcaf22e2480e1815d0101f469699';
const isAdmin = async () => { const s = session(); if (!s) return false; const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s.email)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('') === ADMIN };
const field = (icon, attrs) => `<label class="inp">${bi(icon)}<input ${attrs} required></label>`;
async function account(novo) {
  const s = session();
  if (s) {
    const adm = await isAdmin();
    open_(`<div class="profile"><div class="avatar">${esc(s.name[0].toUpperCase())}</div><h2>${esc(s.name)}</h2><p>${esc(s.email)}</p><a href="${PAGE === 'index' ? '' : 'index.html'}#favoritos">${bi('heart')} Meus favoritos</a><a href="${PAGE === 'index' ? '' : 'index.html'}#carrinho">${bi('cart3')} Meu carrinho</a><a href="${PAGE === 'index' ? '' : 'index.html'}#privacidade">${bi('shield-check')} Privacidade</a>${adm ? `<a class="adm" href="admin.html">${bi('gear')} Administrador</a>` : ''}<button id="logout">${bi('box-arrow-right')} Sair da conta</button></div>`);
    $('sheet').querySelectorAll('.profile a').forEach(l => l.addEventListener('click', () => $('sheet').close()));
    $('logout').onclick = () => { try { localStorage.removeItem(KEY) } catch (e) { } $('sheet').close(); label(); toast('Você saiu da conta'); if (PAGE === 'admin') location.href = 'index.html' }; return
  }
  open_(`<div class="profile"><div class="avatar">${bi('person')}</div><h2>${novo ? 'Criar conta' : 'Bem-vindo de volta'}</h2></div><form id="auth">${novo ? field('person', 'name="name" placeholder="Seu nome" autocomplete="name"') : ''}${field('envelope', 'name="email" type="email" placeholder="E-mail" autocomplete="email"')}${field('lock', 'name="pw" type="password" placeholder="Senha (mín. 8)" minlength="8" autocomplete="' + (novo ? 'new' : 'current') + '-password"')}<button>${novo ? 'Cadastrar' : 'Entrar'}</button><p id="err" class="low" role="alert"></p></form><button class="link" id="swap">${novo ? 'Já tenho conta' : 'Quero me cadastrar'}</button>`);
  $('swap').onclick = e => { e.stopPropagation(); account(!novo) };
  $('auth').onsubmit = async e => {
    e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)), m = v.email.trim().toLowerCase();
    try { novo ? await register(v.name.trim(), m, v.pw) : await login(m, v.pw); $('sheet').close(); label(); toast(novo ? 'Cadastro feito!' : 'Login feito. Boas compras!') } catch (x) { $('err').textContent = x.message }
  }
}
async function label() {
  const s = session(), adm = await isAdmin(); if ($('user')) $('user').innerHTML = bi(s ? 'person-check-fill' : 'person'); if ($('adminBtn')) $('adminBtn').hidden = !adm;
  if (PAGE === 'admin') { $('panel').hidden = !adm; $('denied').hidden = adm }
}
if ($('user')) $('user').onclick = () => account(false); label();
