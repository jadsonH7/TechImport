/* Cadastro e login de DEMONSTRAÇÃO: os dados ficam só neste aparelho.
   Na produção, troque as funções register/login pelo Supabase Auth. */
const DAYS=90,KEY='sessao';
const hash=async(pw,salt)=>{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);
 const b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:100000,hash:'SHA-256'},k,256);return btoa(String.fromCharCode(...new Uint8Array(b)))};
const session=()=>{const s=read(KEY,null);return s&&s.exp>Date.now()?s:null};
const start=u=>write(KEY,{name:u.name,email:u.email,exp:Date.now()+DAYS*864e5});
async function register(name,email,pw){const users=read('usuarios',{});if(users[email])throw Error('Este e-mail já tem cadastro. Faça login.');
 const salt=crypto.randomUUID();users[email]={name,email,salt,hash:await hash(pw,salt)};if(!write('usuarios',users))throw Error('Não foi possível salvar neste navegador.');start(users[email])}
async function login(email,pw){const u=read('usuarios',{})[email];if(!u||u.hash!==await hash(pw,u.salt))throw Error('E-mail ou senha incorretos.');start(u)}
function account(novo){const s=session();
 if(s)return open_(`<h2>Olá, ${esc(s.name)}</h2><p>Sessão ativa até ${new Date(s.exp).toLocaleDateString('pt-BR')}.</p><button id="logout">${bi('box-arrow-right')} Sair da conta</button>`),$('logout').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}$('sheet').close();label();toast('Você saiu da conta')};
 open_(`<h2>${novo?'Criar conta':'Entrar'}</h2><form id="auth">${novo?'<input name="name" placeholder="Seu nome" autocomplete="name" required>':''}<input name="email" type="email" placeholder="E-mail" autocomplete="email" required><input name="pw" type="password" placeholder="Senha (mín. 8)" minlength="8" autocomplete="${novo?'new':'current'}-password" required><button>${bi('person-check')} ${novo?'Cadastrar':'Entrar'}</button><p id="err" class="low" role="alert"></p></form><button class="ghost" id="swap">${novo?'Já tenho conta':'Quero me cadastrar'}</button>`);
 $('swap').onclick=e=>{e.stopPropagation();account(!novo)};
 $('auth').onsubmit=async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target)),m=v.email.trim().toLowerCase();
  try{novo?await register(v.name.trim(),m,v.pw):await login(m,v.pw);$('sheet').close();label();toast(novo?'Cadastro feito! Você está conectado.':'Login feito. Boas compras!')}catch(x){$('err').textContent=x.message}}}
function label(){const s=session();$('user').innerHTML=bi(s?'person-check-fill':'person')}
$('user').onclick=()=>account(false);label();
