const $ = id => document.getElementById(id), PAGE = document.body.dataset.page;
const read = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v } catch (e) { return v } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch (e) { return false } };
let D = window.LOJA;
const idb = (mode, fn) => new Promise(ok => { try { const o = indexedDB.open('loja', 1); o.onupgradeneeded = () => o.result.createObjectStore('d'); o.onerror = () => ok(null); o.onsuccess = () => { const t = o.result.transaction('d', mode), r = fn(t.objectStore('d')); t.oncomplete = () => ok(r.result ?? true); t.onerror = t.onabort = () => ok(null) } } catch (e) { ok(null) } });
/* limpa valores de exemplo de rascunhos antigos */
function clean(d) { d.items.forEach(p => { if (p.promo === 'Oferta de teste') { p.promo = ''; p.old = '' } ['tt', 'sh', 'ml'].forEach(k => { if (['https://www.tiktok.com/', 'https://shopee.com.br/', 'https://www.mercadolivre.com.br/'].includes(p[k])) p[k] = '' }) }); return d }
const ready = PAGE === 'admin' || !D.pub ? idb('readonly', s => s.get('loja')).then(d => { D = clean(d && d.items ? d : read('loja2', D)) }) : Promise.resolve();
let cart = read('cart', []), favs = read('favs', []);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const brl = v => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const slug = v => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\W+/g, '-');
const find = id => D.items.find(p => p.id == id);
const off = p => +p.old > +p.price ? Math.round((1 - p.price / p.old) * 100) : 0;
const sold = p => String(p.stock ?? '') !== '' && +p.stock === 0;
const bi = n => `<i class="bi bi-${n}" aria-hidden="true"></i>`;
const catIcon = c => bi({ fones: 'headphones', capinhas: 'phone', carregadores: 'lightning-charge', cabos: 'usb-symbol', 'caixas-de-som': 'speaker' }[slug(c)] || 'bag');
const photos = p => (p.imgs?.length ? p.imgs : p.img ? [p.img] : []).slice(0, 4);
const pic = p => photos(p)[0] ? `<img src="${esc(photos(p)[0])}" alt="${esc(p.name)}">` : catIcon(p.cat);
const gallery = p => {
    const l = photos(p);
    if (!l.length) return `<div class="gallery"><div class="pic">${catIcon(p.cat)}</div></div>`;
    return `<div class="gallery"><div class="shots">${l.map((u, i) => `<div class="pic"><img src="${esc(u)}" alt="${esc(p.name)}, foto ${i + 1}"></div>`).join('')}</div>${l.length > 1 ? `<div class="nav"><button data-slide="-1" aria-label="Foto anterior">${bi('chevron-left')}</button><button data-slide="1" aria-label="Próxima foto">${bi('chevron-right')}</button></div>` : ''}</div>`
};
const favLabel = id => favs.includes(id) ? bi('heart-fill') + ' Favorito' : bi('heart') + ' Favoritar';
const stores = [['tt', 'TikTok Shop'], ['sh', 'Shopee'], ['ml', 'Mercado Livre']];
const links = p => sold(p) ? '' : stores.filter(([k]) => /^https:\/\//.test(p[k])).map(([k, n]) => `<a class="btn ${k}" data-store="${n}" href="${esc(p[k])}" target="_blank" rel="noopener">Comprar: ${n}</a>`).join('');
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e.t); e.t = setTimeout(() => e.classList.remove('on'), 2000) }

function track(ev, ga) { window.fbq?.('track', ev); window.ttq?.track(ev); window.gtag?.('event', ga) }
if (PAGE !== 'admin' && window.IDS && (IDS.meta || IDS.tiktok || IDS.ga)) {
    const ok = read('consent', null);
    if (ok) pixels();
    else if (ok === null) { document.body.insertAdjacentHTML('beforeend', '<div class="panel" id="consent" style="position:fixed;bottom:0;left:0;right:0;z-index:9;margin:0">Usamos cookies para medir anúncios.<button data-consent="1">Aceitar</button><button data-consent="">Recusar</button></div>') }
}

const max = p => String(p.stock ?? '') !== '' ? +p.stock : 99;
const opts = p => (p.ops || '').split(',').map(x => x.trim()).filter(Boolean);
let qty = 1;
function open_(html) { const s = $('sheet'); s.innerHTML = html + '<button class="ghost" data-close>Fechar</button>'; if (!s.open) s.showModal() }
function product(id) {
    const p = find(id), v = $('view'); if (!p) { location.hash = ''; return } qty = 1; const o = opts(p);
    v.innerHTML = `<a href="#">‹ Voltar aos produtos</a><div class="detail">${gallery(p)}<div><h1>${esc(p.name)}</h1>${off(p) ? `<s>${brl(p.old)}</s> <b>${off(p)}% OFF</b>` : ''}<p class="price">${brl(p.price)}</p><div class="meta">${stats(p)}${actions(p)}</div>${free(p) ? `<p class="ship">${bi('truck')} ${free(p)}</p>` : ''}<p class="low">${esc(p.promo)}</p>
 ${o.length ? `<label>Opção<select id="op">${o.map(x => `<option>${esc(x)}</option>`).join('')}</select></label>` : ''}
 ${sold(p) ? `<p class="low">Esgotado</p><button class="spec" data-spec="${+p.id}">${bi('list-ul')} Especificações do produto ${bi('chevron-right')}</button>` : `<p>Quantidade</p><div class="qty"><button data-step="-1" aria-label="Menos">${bi('dash')}</button><b id="q">1</b><button data-step="1" aria-label="Mais">${bi('plus')}</button></div>${String(p.stock ?? '') !== '' ? `<p class="${max(p) <= 10 ? 'low' : 'instock'}">${max(p)} unidades em estoque</p>` : ''}<button class="spec" data-spec="${+p.id}">${bi('list-ul')} Especificações do produto ${bi('chevron-right')}</button><div class="buy"><button class="ghost" data-add="${+p.id}">${bi('cart-plus')} Adicionar ao carrinho</button><button data-add="${+p.id}" data-now="1">${bi('bag-check')} Comprar</button></div>`}</div></div>${more([p.id], 'Você também pode gostar')}`;
    track('ViewContent', 'view_item')
}
function showCart() {
    const l = cart.filter(c => find(c.id));
    const sum = f => l.reduce((t, c) => t + c.q * f(find(c.id)), 0), total = sum(p => +p.price), full = sum(p => off(p) ? +p.old : +p.price), n = l.filter(c => free(find(c.id))).length;
    $('view').innerHTML = '<a href="#">‹ Continuar comprando</a><h1>Seu carrinho</h1>' + (l.length ? l.map(c => { const p = find(c.id), i = cart.indexOf(c); return `<article class="item"><div class="thumb">${pic(p)}</div><div><div class="title"><b>${esc(p.name)}</b><button class="edit" data-edit-item="${i}">${bi('pencil')} Editar</button></div>${c.op ? `<div>Opção: ${esc(c.op)}</div>` : ''}<div>${off(p) ? `<s>${brl(c.q * p.old)}</s>` : ''}<span class="price">${brl(c.q * p.price)}</span></div>${free(p) ? `<div class="ship">${bi('truck')} ${free(p)}</div>` : ''}<div class="qty">Quantidade: <button data-qty="${i},-1" aria-label="Menos">${bi('dash')}</button><b>${c.q}</b><button data-qty="${i},1" aria-label="Mais">${bi('plus')}</button></div></div><button class="buyone" data-buy="${+p.id}">Comprar</button></article>` }).join('') + `<div class="total">${full > total ? `<p><span>Valor sem desconto</span><span>${brl(full)}</span></p><p class="save"><span>Desconto acumulado</span><span>- ${brl(full - total)}</span></p>` : ''}<p class="price"><span>Total</span><span>${brl(total)}</span></p>${n ? `<p class="ship">${bi('truck')} Frete grátis em ${n} de ${l.length} produto(s)</p>` : ''}<small>Frete e preço final são confirmados em cada plataforma.</small></div>` : '<p>Seu carrinho está vazio.</p>') + more(l.map(c => c.id), 'Leve também')
}
function count() { write('cart', cart); $('count').textContent = cart.reduce((t, c) => t + c.q, 0) }
const stats = p => { const n = +p.sales, r = +p.rating; return `<span class="stats">${r ? `<em>★</em> ${r.toFixed(1)}` : ''}${r && n ? ' | ' : ''}${n ? n + ' vendidos' : ''}</span>` };
function reviews() {
    const l = (D.reviews || '').split('\n').map(x => x.split('|')).filter(x => x[2]);
    $('reviews').innerHTML = l.length ? `<h2>Quem comprou, avaliou</h2><div class="revs">${l.map(([n, s, t]) => `<blockquote><div class="stars">${'★'.repeat(Math.min(5, Math.max(1, Math.round(s) || 5)))}</div><p>${esc(t)}</p><b>${esc(n)}</b></blockquote>`).join('')}</div>` : ''
}
const free = p => p.frete ? 'Frete grátis' : '';
const actions = p => `<span class="acts"><button data-fav="${+p.id}" aria-label="Favoritar">${bi(favs.includes(p.id) ? 'heart-fill' : 'heart')}</button><button data-share="${+p.id}" aria-label="Compartilhar">${bi('share')}</button></span>`;
const card = (p, i = 0) => `<article class="card" style="--i:${i % 6}"><a class="pic" href="#p-${+p.id}">${pic(p)}${off(p) ? `<span class="off">${off(p)}% OFF</span>` : ''}${sold(p) ? '<span class="see">Esgotado</span>' : ''}</a><a class="info" href="#p-${+p.id}"><b>${esc(p.name)}</b><span class="price">${brl(p.price)}</span>${free(p) ? `<span class="ship">${bi('truck')} ${free(p)}</span>` : ''}</a><div class="meta">${stats(p)}${actions(p)}</div></article>`;
function more(ids, title) {
    const cats = ids.map(i => find(i)?.cat); const l = D.items.filter(p => !ids.includes(p.id) && !sold(p)).sort((a, b) => cats.includes(b.cat) - cats.includes(a.cat)).slice(0, 10);
    return l.length ? `<section class="more"><h2>${title}</h2><div class="grid masonry">${l.map(card).join('')}</div></section>` : ''
}
function share(id) {
    const p = find(id), url = location.href.split('#')[0] + '#p-' + id, text = `${p.name} por ${brl(p.price)}`, e = encodeURIComponent;
    const op = [['whatsapp', 'WhatsApp', `https://wa.me/?text=${e(text + ' ' + url)}`], ['telegram', 'Telegram', `https://t.me/share/url?url=${e(url)}&text=${e(text)}`], ['facebook', 'Facebook', `https://www.facebook.com/sharer/sharer.php?u=${e(url)}`], ['twitter-x', 'X', `https://twitter.com/intent/tweet?url=${e(url)}&text=${e(text)}`], ['envelope', 'E-mail', `mailto:?subject=${e(p.name)}&body=${e(text + ' ' + url)}`]];
    open_(`<h2>Compartilhar produto</h2><p>${esc(p.name)}</p><div class="shares">${op.map(([i, n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener" data-sent>${bi(i)}<span>${n}</span></a>`).join('')}<button id="copy">${bi('link-45deg')}<span>Copiar link</span></button>${navigator.share ? `<button id="other">${bi('three-dots')}<span>Mais opções</span></button>` : ''}</div><input id="link" readonly value="${esc(url)}" aria-label="Link do produto">`);
    $('copy').onclick = async () => {
        let ok = true; try { await navigator.clipboard.writeText(url) } catch (x) { $('link').select(); ok = document.execCommand('copy') }
        if (ok) { $('sheet').close(); toast('Link do produto copiado') } else $('link').select()
    };
    if ($('other')) $('other').onclick = () => navigator.share({ title: p.name, text, url }).then(() => $('sheet').close()).catch(() => { })
}
function specs(id) {
    const p = find(id), l = photos(p);
    open_(`<h2>Especificações do produto</h2><h3>${esc(p.name)}</h3><p class="desc">${esc(p.desc) || 'Sem descrição.'}</p><dl><dt>Categoria</dt><dd>${esc(p.cat)}</dd>${p.ops ? `<dt>Opções</dt><dd>${esc(p.ops)}</dd>` : ''}<dt>Preço</dt><dd>${brl(p.price)}</dd>${free(p) ? `<dt>Envio</dt><dd>${free(p)}</dd>` : ''}</dl><div class="specimgs">${l.length ? l.map(u => `<img src="${esc(u)}" alt="${esc(p.name)}">`).join('') : ''}</div>`)
}
function edit(i) {
    const p = find(cart[i].id);
    open_(`<h2>Editar produto</h2><div class="thumb">${pic(p)}</div><p><b>${esc(p.name)}</b></p><div class="buy"><button data-similar="${+p.id}">${bi('grid')} Ver similares</button><button class="ghost" data-ask="${i}">${bi('trash')} Remover produto</button></div>`)
}
function askRemove(i) {
    const p = find(cart[i].id);
    open_(`<h2>Remover produto?</h2><div class="thumb">${pic(p)}</div><p><b>${esc(p.name)}</b> será removido do carrinho.</p><div class="buy"><button data-remove="${i}">${bi('trash')} Confirmar remoção</button></div>`)
}
function similar(id) {
    const p = find(id); if (!p) { location.hash = ''; return }
    $('view').innerHTML = `<a href="#carrinho">‹ Voltar ao carrinho</a>` + (more([p.id], 'Produtos similares') || '<p>Não há outros produtos no momento.</p>')
}
function shop() {
    const cats = [...new Set(D.items.map(p => p.cat))], x = location.hash.slice(1), h = PAGE === 'index' && x !== 'todos' && x !== 'carrinho' && !PAGES[x] && !x.startsWith('p-') && !x.startsWith('sim-') ? x : '';
    const all = [['', 'Todos'], ['promocoes', 'Promoções'], ...cats.map(c => ['cat-' + slug(c), c]), ['favoritos', 'Favoritos']];
    if ($('filters')) $('filters').innerHTML = all.map(([k, n]) => `<a href="#${k}" ${PAGE === 'index' && h === k ? 'aria-current="page"' : ''}>${esc(n)}</a>`).join('');
    if ($('menu')) $('menu').innerHTML = [...all, ['carrinho', 'Carrinho']].map(([k, n], i) => `<a style="--i:${i}" href="#${k}">${esc(n)}</a>`).join('');
    if (!$('grid')) return;
    $('icons').innerHTML = all.slice(1, -1).map(([k, n]) => `<a href="#${k}"><span class="ic">${k === 'promocoes' ? bi('fire') : catIcon(n)}</span>${esc(n)}</a>`).join('');
    reviews();
    const q = ($('search')?.value || '').toLowerCase();
    if ($('heading')) $('heading').textContent = (all.find(a => a[0] === h) || all[0])[1];
    $('grid').innerHTML = D.items.filter(p => (!h || (h === 'promocoes' ? off(p) || p.promo : h === 'favoritos' ? favs.includes(p.id) : h === 'cat-' + slug(p.cat))) && p.name.toLowerCase().includes(q)).map(card).join('') || '<p class="empty">Nenhum produto aqui ainda.</p>';
}
function route() {
    $('sheet').close(); const h = location.hash.slice(1), d = h.startsWith('p-'), c = h === 'carrinho', pl = !!PAGES[h], sim = h.startsWith('sim-');
    document.body.classList.toggle('inproduct', d);
    $('view').hidden = !(d || c || pl || sim); $('catalog').hidden = d || c || pl || sim;
    if (d) product(h.slice(2)); else if (c) showCart(); else if (pl) policy(h); else if (sim) similar(h.slice(4)); else shop(); if (!d && !c && !pl && !sim && h && h !== 'todos') $('heading').scrollIntoView(); else scrollTo({ top: 0, behavior: 'instant' })
}

document.addEventListener('click', e => {
    const b = e.target.closest('button,a'); if (!b) return; const d = b.dataset;
    if (d.store) { track('ClickButton', 'begin_checkout'); $('sheet').close(); toast('Abrindo ' + d.store + ' para finalizar a compra') }
    if (d.buy && !links(find(d.buy))) toast('O link de compra deste produto ainda não foi cadastrado');
    else if (d.buy) { const p = find(d.buy); open_(`<div class="thumb">${pic(p)}</div><h2>${esc(p.name)}</h2><p>Onde você quer comprar? Toque na loja para finalizar.</p><div class="buy">${links(p)}</div>`) }
    if ('close' in d) $('sheet').close();
    if ('sent' in d) setTimeout(() => $('sheet').close(), 100);
    if (d.step) { qty = Math.min(max(find(location.hash.slice(3))), Math.max(1, qty + +d.step)); $('q').textContent = qty }
    if (d.add) {
        const p = find(d.add), op = $('op')?.value || ''; let c = cart.find(c => c.id == d.add && c.op === op);
        const used = cart.filter(c => c.id == d.add).reduce((t, c) => t + c.q, 0), n = Math.max(0, Math.min(qty, max(p) - used));
        if (n) { c ? c.q += n : cart.push({ id: p.id, op, q: n }); count(); track('AddToCart', 'add_to_cart') }
        if (d.now) location.hash = 'carrinho';
        toast(!n ? 'Limite do estoque atingido' : d.now ? 'Pronto! Agora toque em Comprar no carrinho' : n + ' un. de ' + p.name + ' no carrinho')
    }
    if (d.qty) {
        const [i, n] = d.qty.split(',').map(Number), c = cart[i], used = cart.filter(x => x.id === c.id).reduce((t, x) => t + x.q, 0);
        if (n > 0 && used >= max(find(c.id))) return toast('Limite do estoque atingido');
        if (c.q + n < 1) return toast('Para tirar o item, toque em Editar');
        c.q += n; count(); showCart(); toast('Quantidade atualizada: ' + c.q)
    }
    if (d.editItem) edit(+d.editItem);
    if (d.ask) askRemove(+d.ask);
    if (d.similar) { $('sheet').close(); location.hash = 'sim-' + d.similar }
    if (d.remove) { const name = find(cart[+d.remove].id).name; cart.splice(+d.remove, 1); count(); $('sheet').close(); showCart(); toast(name + ' removido do carrinho') }
    if (d.share) share(+d.share);
    if (d.soon) toast(d.soon + ': em breve');
    if (d.spec) specs(+d.spec);
    if (d.slide) { const s = b.closest('.gallery').querySelector('.shots'); s.scrollBy({ left: d.slide * s.clientWidth, behavior: 'smooth' }) }
    if (d.fav) { const id = +d.fav; favs = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id]; write('favs', favs); b.innerHTML = bi(favs.includes(id) ? 'heart-fill' : 'heart'); if (location.hash === '#favoritos') shop(); toast(favs.includes(id) ? 'Salvo nos favoritos' : 'Removido dos favoritos') }
    if ('consent' in d) { write('consent', !!d.consent); $('consent').remove(); if (d.consent) pixels() }
});
$('cartBtn').onclick = () => location.href = PAGE === 'index' ? '#carrinho' : 'index.html#carrinho';
const PAGES = {
    privacidade: ['Política de Privacidade', [['Quais dados usamos', 'Nome e e-mail informados no cadastro, favoritos e carrinho, guardados neste navegador. A senha é guardada apenas de forma codificada.'], ['Cookies e anúncios', 'Ferramentas de medição de anúncios só são ativadas se você aceitar o aviso de cookies.'], ['Compras', 'Pagamento e entrega acontecem no TikTok Shop, Shopee ou Mercado Livre, que tratam os dados conforme as próprias políticas.'], ['Seus direitos', 'Pela LGPD (Lei 13.709/2018), você pode pedir acesso, correção ou exclusão dos seus dados pelos nossos canais de contato.']]],
    termos: ['Termos de Uso', [['A loja', 'Esta vitrine apresenta produtos e direciona a compra para plataformas parceiras.'], ['Preços e estoque', 'O preço, o frete e a disponibilidade válidos são os exibidos na plataforma no momento da compra.'], ['Conta', 'Você é responsável por manter sua senha em sigilo.']]],
    trocas: ['Trocas e Devoluções', [['Arrependimento', 'Em compras pela internet, o Código de Defesa do Consumidor (art. 49) garante 7 dias após o recebimento para desistir.'], ['Defeito', 'Produtos duráveis têm garantia legal de 90 dias.'], ['Como pedir', 'Abra a solicitação na plataforma em que comprou ou fale conosco.']]],
    entrega: ['Envio e Entrega', [['Prazos e frete', 'São calculados pela plataforma a partir do seu CEP.'], ['Rastreio', 'Acompanhe o pedido na área de compras da plataforma.']]],
    licenca: ['Licença e Créditos', [['Conteúdo', 'A marca, os textos e as imagens desta loja não podem ser copiados sem autorização.'], ['Terceiros', 'Ícones Bootstrap Icons (licença MIT) e fontes Unbounded e Figtree (SIL Open Font License). Nomes das plataformas pertencem aos seus donos.']]]
};
function policy(k) { const [t, l] = PAGES[k]; $('view').innerHTML = `<a href="#">‹ Voltar à loja</a><article class="policy"><h1>${t}</h1>${l.map(([h, x]) => `<h2>${h}</h2><p>${x}</p>`).join('')}${D.contato ? `<h2>Contato</h2><p>${esc(D.contato)}</p>` : ''}</article>` }
function footer(author) {
    const soc = [['instagram', D.instagram, 'Instagram'], ['tiktok', D.tiktokurl, 'TikTok'], ['facebook', D.facebook, 'Facebook'], ['whatsapp', D.whatsapp, 'WhatsApp']];
    $('foot').innerHTML = `<div class="foot"><div><h3>${esc(D.name)}</h3><p>Acessórios de tecnologia para o seu dia a dia.</p><div class="social">${soc.map(([i, u, n]) => /^https:\/\//.test(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener" aria-label="${n}">${bi(i)}</a>` : `<button data-soon="${n}" aria-label="${n}">${bi(i)}</button>`).join('')}</div></div><nav><h3>Ajuda</h3>${Object.entries(PAGES).map(([k, [t]]) => `<a href="${PAGE === 'index' ? '' : 'index.html'}#${k}">${t}</a>`).join('')}</nav><div><h3>Onde comprar</h3><p>TikTok Shop<br>Shopee<br>Mercado Livre</p></div></div><p class="copy2">© ${new Date().getFullYear()} ${esc(D.name)}${author ? ' · ' + esc(author) : ''}. Todos os direitos reservados.</p>`
}
ready.then(() => {
    /* TESTE VISUAL: só no computador (arquivo local, localhost ou prévia). No site publicado nada disto aparece. */
    const LOCAL = window.PREVIA || location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname);
    if (LOCAL && PAGE === 'index') D = { ...D, end: D.end || '2026-12-31T23:59', items: D.items.map(p => ({ ...p, sales: p.sales || 500 + p.id * 137 % 501, rating: p.rating || 4.5 + p.id % 5 / 10, stock: String(p.stock ?? '') !== '' ? p.stock : String(6 + p.id * 7 % 40), old: p.old || (p.id % 3 === 1 ? (p.price * 1.4).toFixed(2) : '') })) };
    const theme = t => document.documentElement.dataset.theme = t; theme(read('theme', 'light'));
    $('theme').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; theme(t); write('theme', t) };
    const author = document.querySelector('meta[name=author]')?.content; $('logo').textContent = D.name; footer(author);
    count();
    if ($('timer')) { const tick = () => { const s = Math.floor((new Date(D.end) - Date.now()) / 1000); $('timer').hidden = !(s > 0); if (s > 0) $('timer').textContent = `Promoção acaba em ${Math.floor(s / 86400)}d ${Math.floor(s / 3600) % 24}h ${Math.floor(s / 60) % 60}min ${s % 60}s` }; tick(); setInterval(tick, 1000) }

    if (PAGE === 'index') {
        shop(); const t = $('track'), n = t.children.length; let i = 0, pause = 0;
        const go = x => t.clientWidth && t.scrollTo({ left: (x + n) % n * t.clientWidth, behavior: 'smooth' });
        $('dots').innerHTML = [...t.children].map((_, k) => `<button aria-label="Slide ${k + 1}"></button>`).join('');
        const mark = () => { i = Math.round(t.scrollLeft / t.clientWidth);[...$('dots').children].forEach((d, k) => d.toggleAttribute('aria-current', k === i)) };
        t.onscroll = mark; mark();[...$('dots').children].forEach((d, k) => d.onclick = () => go(k));
        document.querySelector('.prev').onclick = () => go(i - 1); document.querySelector('.next').onclick = () => go(i + 1);
        t.ontouchstart = () => pause = Date.now();
        if (!matchMedia('(prefers-reduced-motion:reduce)').matches) setInterval(() => { if (Date.now() - pause > 8000) go(i + 1) }, 4500);
    }
    if (PAGE === 'index') { $('search').oninput = shop; onhashchange = route; route(); const size = () => document.documentElement.style.setProperty('--hh', document.querySelector('header').offsetHeight + ($('timer')?.offsetHeight || 0) + 'px'); size(); addEventListener('resize', size); $('search').addEventListener('input', () => { if (location.hash === '#carrinho' || location.hash.startsWith('#p-')) location.hash = 'todos' }) }
    if (PAGE === 'admin') {
        const F = $('form'), C = $('cfg'); let editing = null, img = [];
        const keys = ['name', 'cat', 'price', 'old', 'stock', 'sales', 'rating', 'desc', 'promo', 'ops', 'tt', 'sh', 'ml'];
        const list = () => $('list').innerHTML = D.items.map(p => `<div class="row"><span><b>${esc(p.name)}</b><br>${brl(p.price)}</span><button data-edit="${+p.id}">Editar</button><button class="ghost" data-del="${+p.id}">Remover</button></div>`).join('');
        const keep = () => { list(); idb('readwrite', s => s.put(D, 'loja')).then(ok => toast(ok ? 'Salvo' : 'Não foi possível salvar. Baixe o produtos.js.')) };
        const reset = () => { F.reset(); editing = null; img = []; $('save').textContent = 'Adicionar produto' };
        for (const el of C.elements) el.value = D[el.name] || '';
        C.onchange = e => { D[e.target.name] = e.target.value.trim(); keep() }; C.onsubmit = e => e.preventDefault();
        F.onsubmit = e => {
            e.preventDefault(); const v = Object.fromEntries(new FormData(F)), o = find(editing), cat = v.cat.trim();
            const p = { ...v, cat, id: editing || Date.now(), icon: { fones: '🎧', capinhas: '📱', carregadores: '⚡' }[slug(cat)] || '🔌', img: '', imgs: img.length ? img : o ? photos(o) : [], frete: v.frete ? 1 : '' };
            o ? Object.assign(o, p) : D.items.unshift(p); reset(); keep(); if (o) tab('gerenciar')
        };
        $('list').onclick = e => {
            const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
            if (d.edit) { reset(); const p = find(d.edit); editing = p.id; keys.forEach(k => F.elements[k].value = p[k] || ''); F.elements.frete.checked = !!p.frete; $('save').textContent = 'Salvar alterações'; tab('criar') }
            if (d.del) { if (!d.sure) { d.sure = 1; b.textContent = 'Confirmar remoção'; return } D.items = D.items.filter(p => p.id != d.del); reset(); keep() }
        };
        const shrink = async f => {
            let src = await createImageBitmap(f, { imageOrientation: 'from-image' });
            const k = Math.min(1, 1200 / Math.max(src.width, src.height)), w = Math.round(src.width * k), h = Math.round(src.height * k);
            const canvas = (a, b, s) => { const c = document.createElement('canvas'); c.width = a; c.height = b; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, a, b); x.drawImage(s, 0, 0, a, b); return c };
            while (src.width > w * 2) src = canvas(src.width >> 1, src.height >> 1, src);
            const c = canvas(w, h, src), u = c.toDataURL('image/webp', .85); return u.startsWith('data:image/webp') ? u : c.toDataURL('image/jpeg', .9)
        };
        $('file').onchange = async e => { const l = [...e.target.files].slice(0, 4); $('save').disabled = true; try { img = await Promise.all(l.map(shrink)); toast(img.length + ' foto(s) prontas. Salve o produto.') } catch (x) { toast('Não consegui ler uma das fotos') } $('save').disabled = false };
        $('export').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['window.LOJA=' + JSON.stringify({ ...D, pub: true }) + ';\n'], { type: 'text/javascript' })); a.download = 'produtos.js'; a.click() };
        list();
        const tab = t => document.querySelectorAll('[data-pane]').forEach(x => { x.hidden = x.dataset.pane !== t; document.querySelector(`[data-tab="${x.dataset.pane}"]`).setAttribute('aria-selected', !x.hidden) });
        document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => tab(b.dataset.tab)); tab('criar');
    }

    /* arrastar imagens com o mouse */
    let drag = null, dragged = false;
    document.addEventListener('pointerdown', e => { dragged = false; const el = e.target.closest('.track,.shots,#menu,#icons'); if (el && e.pointerType === 'mouse' && e.button === 0) drag = { el, x: e.clientX, s: el.scrollLeft } });
    document.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 5) { dragged = true; drag.el.style.scrollSnapType = 'none'; drag.el.scrollLeft = drag.s - dx } });
    document.addEventListener('pointerup', e => {
        if (!drag) return; const { el, x, s } = drag, dx = e.clientX - x, w = el.clientWidth; drag = null; if (!dragged) return;
        if (el.id === 'menu' || el.id === 'icons') { el.style.scrollSnapType = ''; return }
        el.scrollTo({ left: (Math.round(s / w) + (Math.abs(dx) > 40 ? -Math.sign(dx) : 0)) * w, behavior: 'smooth' }); setTimeout(() => el.style.scrollSnapType = '', 500)
    });
    document.addEventListener('dragstart', e => { if (e.target.closest('.track,.shots,#menu,#icons')) e.preventDefault() });
    document.addEventListener('click', e => { if (dragged && e.target.closest('.track,.shots,#menu,#icons')) { e.preventDefault(); e.stopPropagation(); dragged = false } }, true);

});
