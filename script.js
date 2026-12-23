const $=id=>document.getElementById(id),PAGE=document.body.dataset.page;
const read=(k,v)=>{try{return JSON.parse(localStorage.getItem(k))??v}catch(e){return v}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
let D=window.LOJA;if(PAGE==='admin'||!D.pub)D=read('loja2',D);
let cart=read('cart',[]),favs=read('favs',[]);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const brl=v=>Number(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const slug=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\W+/g,'-');
const find=id=>D.items.find(p=>p.id==id);
const off=p=>+p.old>+p.price?Math.round((1-p.price/p.old)*100):0;
const sold=p=>String(p.stock??'')!==''&&+p.stock===0;
const bi=n=>`<i class="bi bi-${n}" aria-hidden="true"></i>`;
const catIcon=c=>bi({fones:'headphones',capinhas:'phone',carregadores:'lightning-charge',cabos:'usb-symbol','caixas-de-som':'speaker'}[slug(c)]||'bag');
const photos=p=>(p.imgs?.length?p.imgs:p.img?[p.img]:[]).slice(0,4);
const pic=p=>photos(p)[0]?`<img src="${esc(photos(p)[0])}" alt="${esc(p.name)}">`:catIcon(p.cat);
const gallery=p=>{const l=photos(p),s=l.length?l.map((u,i)=>`<div class="pic"><img src="${esc(u)}" alt="${esc(p.name)}, foto ${i+1}"></div>`):[1,2,3,4].map(i=>`<div class="pic ph">${catIcon(p.cat)}<small>Espaço para sua foto ${i}</small></div>`);
 return `<div class="gallery"><div class="shots">${s.join('')}</div><p>${bi('arrow-left-right')} Deslize para ver ${s.length} foto(s)</p></div>`};
const favLabel=id=>favs.includes(id)?bi('heart-fill')+' Favorito':bi('heart')+' Favoritar';
const stores=[['tt','TikTok Shop'],['sh','Shopee'],['ml','Mercado Livre']];
const links=p=>sold(p)?'':stores.filter(([k])=>/^https:\/\//.test(p[k])).map(([k,n])=>`<a class="btn ${k}" data-store="${n}" href="${esc(p[k])}" target="_blank" rel="noopener">Comprar: ${n}</a>`).join('');
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(e.t);e.t=setTimeout(()=>e.classList.remove('on'),2000)}

function track(ev,ga){window.fbq?.('track',ev);window.ttq?.track(ev);window.gtag?.('event',ga)}
if(PAGE!=='admin'&&window.IDS&&(IDS.meta||IDS.tiktok||IDS.ga)){
 const ok=read('consent',null);
 if(ok)pixels();
 else if(ok===null){document.body.insertAdjacentHTML('beforeend','<div class="panel" id="consent" style="position:fixed;bottom:0;left:0;right:0;z-index:9;margin:0">Usamos cookies para medir anúncios.<button data-consent="1">Aceitar</button><button data-consent="">Recusar</button></div>')}
}

const max=p=>String(p.stock??'')!==''?+p.stock:99;
const opts=p=>(p.ops||'').split(',').map(x=>x.trim()).filter(Boolean);
let qty=1;
function open_(html){const s=$('sheet');s.innerHTML=html+'<button class="ghost" data-close>Fechar</button>';if(!s.open)s.showModal()}
function product(id){const p=find(id),v=$('view');if(!p){location.hash='';return}qty=1;const o=opts(p);
 v.innerHTML=`<a href="#">‹ Voltar aos produtos</a><div class="detail">${gallery(p)}<div><h1>${esc(p.name)}</h1>${off(p)?`<s>${brl(p.old)}</s> <b>${off(p)}% OFF</b>`:''}<p class="price">${brl(p.price)}</p><p>${stats(p)}</p><p class="low">${esc(p.promo)}</p><p>${esc(p.desc)}</p>
 ${o.length?`<label>Opção<select id="op">${o.map(x=>`<option>${esc(x)}</option>`).join('')}</select></label>`:''}
 ${sold(p)?'<p class="low">Esgotado</p>':`<p>Quantidade</p><div class="qty"><button data-step="-1" aria-label="Menos">${bi('dash')}</button><b id="q">1</b><button data-step="1" aria-label="Mais">${bi('plus')}</button></div>${max(p)<=10?`<p class="low">Restam ${max(p)}</p>`:''}<div class="buy"><button class="ghost" data-add="${+p.id}">${bi('cart-plus')} Adicionar ao carrinho</button><button data-add="${+p.id}" data-now="1">${bi('bag-check')} Comprar</button></div>`}
 <button class="ghost" data-fav="${+p.id}">${favLabel(p.id)}</button></div></div>`;
 track('ViewContent','view_item')}
function showCart(){const l=cart.filter(c=>find(c.id));
 $('view').innerHTML='<a href="#">‹ Continuar comprando</a><h1>Seu carrinho</h1>'+(l.length?l.map(c=>{const p=find(c.id),i=cart.indexOf(c);return `<article class="item"><div class="thumb">${pic(p)}</div><div><b>${esc(p.name)}</b>${c.op?`<div>Opção: ${esc(c.op)}</div>`:''}<div class="price">${brl(c.q*p.price)}</div><div class="qty">Quantidade: <button data-qty="${i},-1" aria-label="Menos">${bi('dash')}</button><b>${c.q}</b><button data-qty="${i},1" aria-label="Mais">${bi('plus')}</button></div></div><button class="remove ghost" data-qty="${i},-999">${bi('trash')} Remover</button><button class="buyone" data-buy="${+p.id}" ${links(p)?'':'disabled'}>Comprar</button></article>`}).join('')+`<p class="price">Total estimado: ${brl(l.reduce((t,c)=>t+c.q*find(c.id).price,0))}</p><p>Toque em comprar em cada item. Na loja escolhida, confirme a opção e a quantidade; o preço final e o frete aparecem lá.</p>`:'<p>Seu carrinho está vazio.</p>')}
function count(){write('cart',cart);$('count').textContent=cart.reduce((t,c)=>t+c.q,0)}
/* prova social: dados reais; exemplos só na loja de teste */
const stats=p=>{const demo=!D.pub&&!p.sales&&!p.rating,n=demo?500+p.id*137%501:+p.sales,r=demo?4.5+p.id%5/10:+p.rating;
 return `<span class="stats">${r?`<em>★</em> ${r.toFixed(1)}`:''}${r&&n?' | ':''}${n?n+' vendidos':''}${demo?' <small>exemplo</small>':''}</span>`};
function reviews(){
 let l=(D.reviews||'').split('\n').map(x=>x.split('|')).filter(x=>x[2]);const demo=!l.length&&!D.pub;
 if(demo)l=[['Cliente exemplo 1','5','Chegou bem embalado e funcionou como no anúncio.'],['Cliente exemplo 2','5','Capinha encaixou certinho no meu celular.'],['Cliente exemplo 3','4','Bom fone pelo preço.']];
 $('reviews').innerHTML=l.length?`<h2>Quem comprou, avaliou</h2>${demo?'<p><small>Depoimentos de exemplo, apenas para teste.</small></p>':''}`+l.map(([n,s,t])=>`<blockquote><b>${esc(n)}</b><div class="stars">${'★'.repeat(Math.min(5,Math.max(1,Math.round(s)||5)))}</div>${esc(t)}</blockquote>`).join(''):''}
function shop(){
 const cats=[...new Set(D.items.map(p=>p.cat))],x=location.hash.slice(1),h=PAGE==='index'&&x!=='todos'&&x!=='carrinho'&&!x.startsWith('p-')?x:'';
 const all=[['','Todos'],['promocoes','Promoções'],...cats.map(c=>['cat-'+slug(c),c]),['favoritos','Favoritos']];
 if($('filters'))$('filters').innerHTML=all.map(([k,n])=>`<a href="#${k}" ${PAGE==='index'&&h===k?'aria-current="page"':''}>${esc(n)}</a>`).join('');
 if($('menu'))$('menu').innerHTML=[...all,['carrinho','Carrinho']].map(([k,n],i)=>`<a style="--i:${i}" href="#${k}">${esc(n)}</a>`).join('');
 if(!$('grid'))return;
 $('icons').innerHTML=all.slice(1,-1).map(([k,n])=>`<a href="#${k}"><span class="ic">${k==='promocoes'?bi('fire'):catIcon(n)}</span>${esc(n)}</a>`).join('');
 reviews();
 const q=($('search')?.value||'').toLowerCase();
 if($('heading'))$('heading').textContent=(all.find(a=>a[0]===h)||all[0])[1];
 $('grid').innerHTML=D.items.filter(p=>(!h||(h==='promocoes'?off(p)||p.promo:h==='favoritos'?favs.includes(p.id):h==='cat-'+slug(p.cat)))&&p.name.toLowerCase().includes(q)).map((p,i)=>`<a class="card" style="--i:${i%6}" href="#p-${+p.id}"><span class="pic">${pic(p)}${off(p)?`<span class="off">${off(p)}% OFF</span>`:''}</span><b>${esc(p.name)}</b><span class="price">${brl(p.price)}</span>${stats(p)}<span class="btn">${sold(p)?'Esgotado':'Comprar'}</span></a>`).join('')||'<p class="empty">Nenhum produto aqui ainda.</p>';
}
function route(){const h=location.hash.slice(1),d=h.startsWith('p-'),c=h==='carrinho';
 document.body.classList.toggle('inproduct',d);
 $('view').hidden=!(d||c);$('catalog').hidden=d||c;
 if(d)product(h.slice(2));else if(c)showCart();else shop();if(!d&&!c&&h&&h!=='todos')$('heading').scrollIntoView();else scrollTo({top:0,behavior:'instant'})}

document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;
 if(d.store){track('ClickButton','begin_checkout');$('sheet').close();toast('Abrindo '+d.store+' para finalizar a compra')}
 if(d.buy){const p=find(d.buy);open_(`<div class="thumb">${pic(p)}</div><h2>${esc(p.name)}</h2><p>Onde você quer comprar? Toque na loja para finalizar.</p><div class="buy">${links(p)}</div>`)}
 if('close' in d)$('sheet').close();
 if(d.step){qty=Math.min(max(find(location.hash.slice(3))),Math.max(1,qty+ +d.step));$('q').textContent=qty}
 if(d.add){const p=find(d.add),op=$('op')?.value||'';let c=cart.find(c=>c.id==d.add&&c.op===op);
  const used=cart.filter(c=>c.id==d.add).reduce((t,c)=>t+c.q,0),n=Math.max(0,Math.min(qty,max(p)-used));
  if(n){c?c.q+=n:cart.push({id:p.id,op,q:n});count();track('AddToCart','add_to_cart')}
  if(d.now)location.hash='carrinho';
  toast(!n?'Limite do estoque atingido':d.now?'Pronto! Agora toque em Comprar no carrinho':n+' un. de '+p.name+' no carrinho')}
 if(d.qty){const [i,n]=d.qty.split(',').map(Number),c=cart[i],used=cart.filter(x=>x.id===c.id).reduce((t,x)=>t+x.q,0);
  if(n>0&&used>=max(find(c.id)))return toast('Limite do estoque atingido');
  if(n<-1&&!d.sure){d.sure=1;b.innerHTML=bi('trash')+' Toque de novo para remover';return toast('Confirme a remoção')}
  if(c.q+n<1&&n===-1)return toast('Para tirar o item, use Remover');
  c.q+=n;const name=find(c.id).name;if(c.q<1)cart.splice(i,1);count();showCart();toast(n<-1?name+' removido do carrinho':'Quantidade atualizada: '+c.q)}
 if(d.fav){const id=+d.fav;favs=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];write('favs',favs);b.innerHTML=favLabel(id);toast(favs.includes(id)?'Salvo nos favoritos':'Removido dos favoritos')}
 if('consent' in d){write('consent',!!d.consent);$('consent').remove();if(d.consent)pixels()}
});
$('cartBtn').onclick=()=>location.href=PAGE==='index'?'#carrinho':'index.html#carrinho';
const theme=t=>document.documentElement.dataset.theme=t;theme(read('theme','light'));
$('theme').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';theme(t);write('theme',t)};
const author=document.querySelector('meta[name=author]')?.content;$('logo').textContent=D.name;$('foot').textContent=`© ${new Date().getFullYear()} ${D.name} ${author&&author!=='SEU NOME'?'· por '+author:''}`;
count();
if($('timer')){const tick=()=>{const s=Math.floor((new Date(D.end)-Date.now())/1000);$('timer').hidden=!(s>0);if(s>0)$('timer').textContent=`Promoção acaba em ${Math.floor(s/86400)}d ${Math.floor(s/3600)%24}h ${Math.floor(s/60)%60}min ${s%60}s`};tick();setInterval(tick,1000)}

if(PAGE==='index'){
 shop();const t=$('track'),n=t.children.length;let i=0,pause=0;
 const go=x=>t.clientWidth&&t.scrollTo({left:(x+n)%n*t.clientWidth,behavior:'smooth'});
 $('dots').innerHTML=[...t.children].map((_,k)=>`<button aria-label="Slide ${k+1}"></button>`).join('');
 const mark=()=>{i=Math.round(t.scrollLeft/t.clientWidth);[...$('dots').children].forEach((d,k)=>d.toggleAttribute('aria-current',k===i))};
 t.onscroll=mark;mark();[...$('dots').children].forEach((d,k)=>d.onclick=()=>go(k));
 document.querySelector('.prev').onclick=()=>go(i-1);document.querySelector('.next').onclick=()=>go(i+1);
 t.ontouchstart=()=>pause=Date.now();
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)setInterval(()=>{if(Date.now()-pause>8000)go(i+1)},4500);
}
if(PAGE==='index'){$('search').oninput=shop;onhashchange=route;route();const size=()=>document.documentElement.style.setProperty('--hh',document.querySelector('header').offsetHeight+($('timer')?.offsetHeight||0)+'px');size();addEventListener('resize',size);$('search').addEventListener('input',()=>{if(location.hash==='#carrinho'||location.hash.startsWith('#p-'))location.hash='todos'})}
if(PAGE==='admin'){
 const F=$('form'),C=$('cfg');let editing=null,img=[];
 const keys=['name','cat','price','old','stock','sales','rating','desc','promo','ops','tt','sh','ml'];
 const list=()=>$('list').innerHTML=D.items.map(p=>`<div class="row"><span><b>${esc(p.name)}</b><br>${brl(p.price)}</span><button data-edit="${+p.id}">Editar</button><button class="ghost" data-del="${+p.id}">Remover</button></div>`).join('');
 const keep=()=>{toast(write('loja2',D)?'Rascunho salvo':'Baixe o arquivo antes de sair');list()};
 const reset=()=>{F.reset();editing=null;img=[];$('save').textContent='Adicionar produto'};
 for(const el of C.elements)el.value=D[el.name]||'';
 C.onchange=e=>{D[e.target.name]=e.target.value.trim();keep()};C.onsubmit=e=>e.preventDefault();
 F.onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(F)),o=find(editing),cat=v.cat.trim();
  const p={...v,cat,id:editing||Date.now(),icon:{fones:'🎧',capinhas:'📱',carregadores:'⚡'}[slug(cat)]||'🔌',img:'',imgs:img.length?img:o?photos(o):[]};
  o?Object.assign(o,p):D.items.unshift(p);reset();keep()};
 $('list').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.edit){reset();const p=find(d.edit);editing=p.id;keys.forEach(k=>F.elements[k].value=p[k]||'');$('save').textContent='Salvar alterações';F.scrollIntoView()}
  if(d.del){if(!d.sure){d.sure=1;b.textContent='Confirmar remoção';return}D.items=D.items.filter(p=>p.id!=d.del);reset();keep()}};
  const shrink=f=>new Promise((ok,no)=>{const m=new Image();m.onload=()=>{const c=document.createElement('canvas'),k=Math.min(1,600/Math.max(m.width,m.height));c.width=m.width*k;c.height=m.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(m,0,0,c.width,c.height);URL.revokeObjectURL(m.src);ok(c.toDataURL('image/jpeg',.75))};m.onerror=no;m.src=URL.createObjectURL(f)});
 $('file').onchange=async e=>{const l=[...e.target.files].slice(0,4);$('save').disabled=true;try{img=await Promise.all(l.map(shrink));toast(img.length+' foto(s) prontas. Salve o produto.')}catch(x){toast('Não consegui ler uma das fotos')}$('save').disabled=false};
 $('export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['window.LOJA='+JSON.stringify({...D,pub:true})+';\n'],{type:'text/javascript'}));a.download='produtos.js';a.click()};
 list();
}
