/* Browsing, the order list, and handing the order to WhatsApp.
   No build step and no server: settings.js, products.js and this file run straight in the browser. */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rs = n => '₹' + n.toLocaleString('en-IN');
const count = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const digits = s => s.replace(/\D/g,'').slice(-10);
const spaced = s => digits(s).replace(/(\d{5})(\d{5})/, '$1 $2');

/* what the page remembers while it is open */
const S = {shelf:'all', q:'', shown:30, order:{}, form:{}, no:''};
const saved = {
  get(){ try { return JSON.parse(localStorage.getItem('store-order')) || {}; } catch { return {}; } },
  set(v){ try { localStorage.setItem('store-order', JSON.stringify(v)); } catch {} }
};

/* ---------- products ---------- */
const BY_ID = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
const NOT_SURE = 'Not sure';
const photo = p => `<img src="img/${p.photo || p.id}.webp" alt="" loading="lazy"${p.wide !== undefined ? ` style="object-position:${p.wide}% 50%"` : ''}>`;
const prices = p => p.kinds ? p.kinds.of.map(k => k[1]) : [p.mrp];
const priceTag = p => { const a = prices(p), low = Math.min(...a); return `<small>${low < Math.max(...a) ? 'MRP from' : 'MRP'}</small> ${rs(low)}`; };

/* "17.2 to 19.6 in (44 to 50 cm)" from a row of the size chart */
const label = f => !f ? '' : typeof f[0] === 'string' ? f[0] : `${f[0]}–${f[1]} in`;
const wording = f => typeof f[0] === 'string' ? f[1] : `${f[0]} to ${f[1]} in (${f[2]} to ${f[3]} cm)`;

/* every choice a shopper has to make for a product, in the order they are asked */
const choices = p => p.asks ||= [
  p.kinds && {title:p.kinds.title, of:p.kinds.of.map(([v,mrp]) => ({v, small:new Set(prices(p)).size > 1 ? rs(mrp) : ''})), ask:p.kinds.ask},
  p.sizes && {title:'Size', how:FITS[p.fit]?.how, fits:FITS[p.fit], of:p.sizes.map(v => ({v, small:label(FITS[p.fit]?.[v])})), ask:1},
  p.length && {title:'Length', how:FITS.length.how, fits:FITS.length, of:['Short','Long'].map(v => ({v, small:label(FITS.length[v])})), ask:1},
  p.side && {title:`Which ${p.side}?`, of:[{v:`Left ${p.side}`}, {v:`Right ${p.side}`}]}
].filter(Boolean).map(c => c.ask ? {...c, of:[...c.of, {v:NOT_SURE, small:c.title==='Size' ? "we'll help" : ''}]} : c);

const say = (c, v) => v === NOT_SURE ? `${c.title} not sure` : c.title === 'Size' ? `Size ${v}` : c.title === 'Length' ? `${v} length` : v;

/* An order line is kept as "id|choice|choice". Returns nothing if the product or a choice no longer exists. */
const line = key => {
  const [id, ...picks] = key.split('|'), p = BY_ID[id], asks = p && choices(p);
  if (!p || asks.length !== picks.length || !asks.every((c,i) => c.of.some(o => o.v === picks[i]))) return;
  const kind = p.kinds && (p.kinds.of.find(k => k[0] === picks[0]) || p.kinds.of[0]);
  return {key, p, name:p.name, code:kind ? kind[2] : p.code, price:kind ? kind[1] : p.mrp, detail:asks.map((c,i) => say(c, picks[i])).join(', ')};
};
const lines = () => Object.entries(S.order).map(([k,qty]) => ({...line(k), qty}));
const pieces = () => Object.values(S.order).reduce((a,b) => a+b, 0);
const goodsTotal = () => lines().reduce((a,l) => a + l.price*l.qty, 0);
const inOrder = id => Object.entries(S.order).reduce((a,[k,q]) => a + (k.split('|')[0] === id ? q : 0), 0);

/* ---------- search ---------- */
const squash = s => s.toLowerCase().replace(/[^\p{L}\p{N}\p{M}]/gu, '');
const HAY = PRODUCTS.map(p => {
  const shelf = SHELVES.filter(s => p.in.split(' ').includes(s.id)).map(s => s.name+' '+s.words).join(' ');
  const name = [p.code, p.name, ...(p.kinds?.of.map(k => k[2]+' '+k[0]) || [])].join(' ');
  return {p, name:' '+name.toLowerCase()+' '+squash(name), all:`tynor ${name} ${p.about} ${p.words||''} ${shelf}`.toLowerCase()+' '+squash(name+(p.words||''))};
});
const search = q => {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean), whole = squash(q);
  const has = (hay, w) => hay.includes(w) || (w.length > 3 && w.endsWith('s') && hay.includes(w.slice(0,-1))) || (squash(w).length > 1 && hay.includes(squash(w)));
  return HAY.map((h,i) => ({p:h.p, i, score:words.every(w => has(h.name,w)) || h.name.includes(whole) ? 2 : words.every(w => has(h.all,w)) ? 1 : 0}))
    .filter(r => r.score).sort((a,b) => b.score-a.score || a.i-b.i).map(r => r.p);
};

/* ---------- same-day clock, always in Kota time ---------- */
const clockHour = h => (h%12||12) + (h<12 ? ' am' : ' pm');
const minutesLeft = () => {
  const parts = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Kolkata', hour:'2-digit', minute:'2-digit', hourCycle:'h23'}).formatToParts(new Date());
  const get = t => +parts.find(x => x.type === t).value;
  return SHOP.cutoff*60 - get('hour')*60 - get('minute');
};
const day = () => minutesLeft() > 0 ? 'today' : 'tomorrow';
const dated = () => new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Kolkata', weekday:'short', day:'numeric', month:'short'}).format(Date.now() + (day() === 'today' ? 0 : 864e5));
const clock = () => {
  const m = minutesLeft(), h = Math.floor(m/60), r = m%60;
  $('#when').textContent = m <= 0 ? 'Order now to get it tomorrow in Kota'
    : m <= 300 ? `${h ? h+' h ' : ''}${r} min left to get it today in Kota`
    : `Order by ${clockHour(SHOP.cutoff)} to get it today in Kota`;
};

/* ---------- the shelf ---------- */
const stepper = (key, n, name) => `<span class="step"><button type="button" data-less="${esc(key)}" aria-label="One less ${esc(name)}">−</button><b>${n}</b><button type="button" data-add="${esc(key)}" aria-label="One more ${esc(name)}">+</button></span>`;
const buy = p => {
  const n = inOrder(p.id), asks = choices(p);
  if (asks.length) return `<button class="btn" type="button" data-open="${p.id}">${n ? n+' added' : asks[0].title.startsWith('Which') ? 'Choose side' : 'Choose '+asks[0].title.toLowerCase()}<span class="vh">, ${esc(p.name)}</span></button>`;
  if (n) return stepper(p.id, n, p.name);
  return READ_FIRST.includes(p.care) ? `<button class="btn" type="button" data-open="${p.id}">View details<span class="vh">, ${esc(p.name)}</span></button>`
    : `<button class="btn" type="button" data-add="${p.id}">Add<span class="vh"> ${esc(p.name)}</span></button>`;
};
const points = p => {
  const a = [...(p.more || [])];
  if (p.fits) a.push(`One size. ${/^(heights|a neck|fingers|UK)/.test(p.fits) ? 'Suits' : 'Fits'} ${p.fits}.`);
  return a.length ? `<ul class="pts">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
};
const card = p => `<li class="good${p.wide !== undefined ? ' wide' : ''}"><button class="pic" type="button" data-open="${p.id}" tabindex="-1" aria-hidden="true">${photo(p)}</button><div class="t"><p class="code">Tynor ${esc(p.code)}</p><h3><button type="button" data-open="${p.id}">${esc(p.name)}</button></h3><p class="d">${esc(p.about)}</p>${points(p)}<div class="buy"><span class="price">${priceTag(p)}</span><span data-buy="${p.id}">${buy(p)}</span></div></div></li>`;
/* a shelf's own products first, then the ones it shares with another shelf */
const onShelf = id => { const all = PRODUCTS.filter(p => p.in.split(' ').includes(id)), own = p => p.in.split(' ')[0] === id; return [...all.filter(own), ...all.filter(p => !own(p))]; };
const drawShelf = () => {
  const q = S.q.trim(), shelf = SHELVES.find(s => s.id === S.shelf);
  const list = q ? search(q) : shelf ? onShelf(shelf.id) : PRODUCTS;
  const some = list.length > 30 ? list.slice(0, S.shown) : list;
  $('#ttl').textContent = q ? `Results for "${q}"` : shelf ? shelf.name : 'All products';
  $('#note').textContent = list.length ? `${count(list.length, 'product')}. Every price is the MRP, with all taxes included.`
    : 'Nothing matches that. Try a body part, such as knee, or the code on the box.';
  $('#goods').classList.toggle('few', list.length < 5);
  $('#goods').innerHTML = some.map(card).join('');
  $('#more').hidden = some.length === list.length;
  $$('#chips button').forEach(b => b.setAttribute('aria-pressed', !q && b.dataset.shelf === S.shelf));
  const on = $('#chips [aria-pressed=true]'), row = $('#chips');
  if (on) row.scrollTo({left:on.offsetLeft - row.offsetLeft - 60, behavior:'smooth'});
};
const toShelf = () => $('#shelf').scrollIntoView();
const goShelf = (id, scroll) => {
  Object.assign(S, {shelf:id, q:'', shown:30}); $('#q').value = ''; drawShelf();
  try { if (location.hash.slice(1) !== id) history.replaceState(null, '', '#'+id); } catch {}
  if (scroll) toShelf();
};

/* ---------- one product ---------- */
const CLOSE = '<button class="shut" type="button" data-shut aria-label="Close"><svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" aria-hidden="true"><path d="M3 3l14 14M17 3L3 17"/></svg></button>';
const show = d => { if (!d.open) d.showModal(); d.scrollTop = 0; };
const openItem = p => {
  $('#item').innerHTML = `${CLOSE}<form class="${p.wide !== undefined ? 'wide' : ''}" data-item="${p.id}">
    <div class="pic">${photo(p)}</div>
    <div class="is"><p class="code">Tynor <span id="icode">${esc(p.code)}</span></p><h2 id="iname">${esc(p.name)}</h2></div>
    <div class="rest"><p>${esc(p.about)}</p>${points(p)}
    ${choices(p).map((c,i) => `<fieldset class="sizes"><legend>${esc(c.title)}</legend>${c.how ? `<p>${esc(c.how)}</p>` : ''}<div${c.of.length < 3 ? ' class="two"' : ''}>${c.of.map(o => `<label><input type="radio" name="c${i}" value="${esc(o.v)}" required><span>${esc(o.v)}${o.small ? `<small>${esc(o.small)}</small>` : ''}</span></label>`).join('')}</div><p class="fit" id="fit${i}" aria-live="polite"></p></fieldset>`).join('')}
    ${p.care ? `<p class="note">${esc(CARE[p.care])}</p>` : ''}
    <p>Reaches you ${day()} in Kota. Pay by cash or UPI at your door.${SHOP.whatsapp ? `<br><a class="ask" target="_blank" rel="noopener" href="${esc(chat(`Hello ${SHOP.name}, I have a question about ${p.name} (${p.code}).`))}">Ask about this on WhatsApp</a>` : ''}</p></div>
    <div class="pay"><span class="price"><span id="iprice">${priceTag(p)}</span><small>All taxes included</small></span><button class="btn" type="submit">Add to order</button></div></form>`;
  show($('#item'));
};
const picked = form => { const d = new FormData(form), p = BY_ID[form.dataset.item]; return choices(p).map((c,i) => d.get('c'+i)); };
const itemChanged = form => {
  const p = BY_ID[form.dataset.item], picks = picked(form);
  choices(p).forEach((c,i) => {
    const f = c.fits?.[picks[i]];
    $('#fit'+i).textContent = picks[i] === NOT_SURE ? (c.title === 'Size' ? "We'll help you measure when we call." : "We'll check this with you when we call.") : f ? `${picks[i]} fits ${wording(f)}.` : '';
  });
  const kind = p.kinds?.of.find(k => k[0] === picks[0]);
  if (kind) { $('#icode').textContent = kind[2]; $('#iprice').innerHTML = `<small>MRP</small> ${rs(kind[1])}`; }
};

/* ---------- the order ---------- */
const FIELDS = {
  'f-name':  v => v.length > 1,
  'f-phone': v => /^[6-9]\d{9}$/.test(v.replace(/\D/g,'').replace(/^(91|0)(?=\d{10}$)/, '')),
  'f-area':  v => !!v,
  'f-addr':  v => v.length > 4
};
const val = id => $('#'+id).value.trim();
const check = id => { const ok = FIELDS[id](val(id)); $('#'+id).setAttribute('aria-invalid', !ok); $('#e-'+id.slice(2)).hidden = ok; return ok; };
const toPay = () => goodsTotal() + SHOP.delivery;

const chat = text => `https://wa.me/91${digits(SHOP.whatsapp)}?text=${encodeURIComponent(text)}`;
const orderNo = () => S.no ||= 'MS-' + new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Kolkata', day:'2-digit', month:'2-digit'}).format(new Date()).replace('/','') + '-' + (100 + Math.floor(Math.random()*900));
/* the message the customer sends; *stars* are bold in WhatsApp */
const orderText = () => [
  `*New order ${orderNo()}*`, '',
  ...lines().flatMap((l,i) => [`${i+1}. *${l.name}* (${l.code})`, `${l.detail ? l.detail+', ' : ''}${l.qty} x ${rs(l.price)} = ${rs(l.qty*l.price)}`, '']),
  ...(SHOP.delivery ? [`Delivery ${rs(SHOP.delivery)}`] : []),
  `*Total ${rs(toPay())}*, to pay at the door`,
  `Delivery ${day()}, ${dated()}`, '',
  '*Deliver to*', val('f-name'), '+91 '+spaced(val('f-phone')), `${val('f-addr')}, ${val('f-area') === OTHER ? '' : val('f-area')+', '}Kota`,
  ...(val('f-note') ? [`Note: ${val('f-note')}`] : [])
].join('\n');
const OTHER = 'Another area';

/* The order button is a plain link to WhatsApp. It gets its address only once the form is complete,
   so it also works where scripts may not open new windows. */
const setLink = () => {
  const a = $('#place'), ready = pieces() && Object.keys(FIELDS).every(id => FIELDS[id](val(id)));
  if (ready) { a.href = chat(orderText()); a.removeAttribute('role'); a.removeAttribute('tabindex'); }
  else { a.removeAttribute('href'); a.setAttribute('role','button'); a.tabIndex = 0; }
};
const drawOrder = () => {
  const n = pieces(), ls = lines();
  saved.set(S.order);
  $('#count').textContent = n; $('#count').classList.toggle('on', n > 0); $('#count').setAttribute('aria-label', count(n,'item')+' in your order');
  $('#dock').hidden = !n; document.body.classList.toggle('has-order', n > 0);
  $('#dockSum').textContent = `${count(n,'item')}, ${rs(goodsTotal())}`;
  $$('[data-buy]').forEach(el => el.innerHTML = buy(BY_ID[el.dataset.buy]));
  $('#empty').hidden = n > 0; $('#order').hidden = !n;
  $('#lines').innerHTML = ls.map(l => `<li><span class="pic">${photo(l.p)}</span><p>${esc(l.name)}<small>${l.detail ? esc(l.detail)+'<br>' : ''}${rs(l.price*l.qty)}</small></p>${stepper(l.key, l.qty, l.name)}</li>`).join('');
  $('#sum').innerHTML = `<div><span>Delivery in Kota, ${day()}</span><span>${SHOP.delivery ? rs(SHOP.delivery) : 'Free'}</span></div><div><span>Pay at your door</span><span>${rs(toPay())}</span></div>`;
  setLink();
};
const openBag = () => { $('#bagMain').hidden = false; $('#thanks').hidden = true; drawOrder(); show($('#bag')); };
const slip = () => `<div class="slip">${lines().map(l => `<div><span>${l.qty} × ${esc(l.name)}${l.detail ? ` (${esc(l.detail)})` : ''}</span><span>${rs(l.qty*l.price)}</span></div>`).join('')}<div><span>Pay at your door</span><span>${rs(toPay())}</span></div></div>`;
const swap = html => { $('#thanks').innerHTML = html; $('#bagMain').hidden = true; $('#thanks').hidden = false; $('#bag').scrollTop = 0; $('#thanks').focus(); };

/* WhatsApp is open with the order typed out. We can't see whether it was sent, so the shopper tells us. */
const askSent = () => swap(`<h2>Now press Send in WhatsApp</h2><p>Your order is typed out there. It reaches us only when you press Send.</p>${slip()}
  <button class="btn go" type="button" data-sent>I've sent it</button><a class="btn line" target="_blank" rel="noopener" href="${esc($('#place').href)}">Open WhatsApp again</a>
  ${SHOP.phone ? `<p class="tiny">WhatsApp didn't open? Call <a href="tel:+91${digits(SHOP.phone)}">${spaced(SHOP.phone)}</a> and we'll take the order by phone.</p>` : ''}`);
const thank = () => {
  const area = val('f-area');
  swap(`<h2>Thank you, ${esc(val('f-name').split(' ')[0])}</h2><p>We'll call ${esc(spaced(val('f-phone')))} to confirm, then bring it to ${area === OTHER ? 'you' : esc(area)} ${day()}.</p><p>Your order number is ${esc(orderNo())}.</p>${slip()}<button class="btn" type="button" data-browse>Done</button>`);
  S.order = {}; S.no = ''; drawOrder();
};

/* ---------- taps, typing and links ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-shelf],[data-open],[data-add],[data-less],[data-bag],[data-shut],[data-browse],[data-find],[data-sent],[data-talk],[data-copy],#more button,#place');
  if (!t) { if (e.target.tagName === 'DIALOG') e.target.close(); return; }
  const d = t.dataset;
  if (d.shelf) goShelf(d.shelf, true);
  else if (d.open) openItem(BY_ID[d.open]);
  else if (d.add) { S.order[d.add] = (S.order[d.add]||0)+1; drawOrder(); }
  else if (d.less) { if (--S.order[d.less] < 1) delete S.order[d.less]; drawOrder(); }
  else if ('bag' in d) openBag();
  else if ('browse' in d) { $('#bag').close(); toShelf(); }
  else if ('find' in d) { toShelf(); $('#q').focus({preventScroll:true}); }
  else if ('sent' in d) thank();
  else if ('talk' in d) show($('#talk'));
  else if ('copy' in d) navigator.clipboard?.writeText(digits(SHOP.phone)).then(() => t.textContent = 'Number copied', () => {});
  else if ('shut' in d) t.closest('dialog').close();
  else if (t.id === 'place') {
    if (t.hasAttribute('href')) { setTimeout(askSent, 300); return; }
    const bad = Object.keys(FIELDS).filter(id => !check(id));
    if (bad.length) $('#'+bad[0]).focus();
  }
  else { S.shown += 30; const first = $('#goods').children.length; drawShelf(); $('#goods').children[first]?.querySelector('h3 button').focus({preventScroll:true}); }
});
document.addEventListener('keydown', e => { if (e.target.id === 'place' && !e.target.hasAttribute('href') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.target.click(); } });
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'order') { $('#place').click(); return; }
  const key = [e.target.dataset.item, ...picked(e.target)].join('|');
  S.order[key] = (S.order[key]||0)+1; $('#item').close(); drawOrder();
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'q') { S.q = el.value; S.shown = 30; drawShelf(); }
  else if (el.id.startsWith('f-')) { S.form[el.id] = el.value; if (el.getAttribute('aria-invalid') === 'true') check(el.id); setLink(); }
  else if (el.form?.dataset.item) itemChanged(el.form);
});

/* #knee opens a shelf and #d07 opens a product, so a QR code can point straight at either */
const follow = () => {
  const h = location.hash.slice(1);
  if (h === 'all' || SHELVES.some(s => s.id === h)) { if (h !== S.shelf) goShelf(h, true); return true; }
  if (BY_ID[h]) openItem(BY_ID[h]);
};
addEventListener('hashchange', follow);

const start = data => {
  Object.assign(S, {order:saved.get()}, data);
  for (const k of Object.keys(S.order)) if (!line(k)) delete S.order[k];
  $$('[data-if]').forEach(el => el.hidden = !SHOP[el.dataset.if]);
  $$('[data-phone]').forEach(el => el.textContent = spaced(SHOP.phone));
  $$('[data-tel]').forEach(el => el.href = 'tel:+91'+digits(SHOP.phone));
  $$('[data-chat]').forEach(el => el.href = chat(`Hello ${SHOP.name}, `));
  const legal = [['Shop',SHOP.address],['Licence',SHOP.licence],['GSTIN',SHOP.gstin],['Complaints',SHOP.complaints]].filter(r => r[1]);
  $('#legal').hidden = !legal.length; $('#legal').innerHTML = legal.map(([a,b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  $$('[data-price]').forEach(el => el.textContent = 'MRP '+rs(BY_ID[el.dataset.price].mrp));
  $$('[data-cut]').forEach(el => el.textContent = clockHour(SHOP.cutoff));
  $('#areas').textContent = `All of Kota, including ${SHOP.areas.slice(0,-1).join(', ')} and ${SHOP.areas.at(-1)}. Just outside the city? Choose "${OTHER}" when you order, and we'll tell you on the call if we can reach you.`;
  $('#f-area').insertAdjacentHTML('beforeend', [...SHOP.areas, OTHER].map(a => `<option>${esc(a)}</option>`).join(''));
  for (const [k,v] of Object.entries(S.form)) { const el = document.getElementById(k); if (el) el.value = v; }
  $('#tiles').innerHTML = SHELVES.map(s => `<button type="button" data-shelf="${s.id}"><span class="im"><img src="img/t-${s.id}.webp" width="420" height="420" alt="" loading="lazy"></span><b>${esc(s.name)}</b></button>`).join('');
  $('#chips').innerHTML = [{id:'all',name:'All'}, ...SHELVES].map(s => `<button type="button" data-shelf="${s.id}">${esc(s.name)}</button>`).join('');
  $('#q').value = S.q;
  const h = location.hash.slice(1), linked = SHELVES.some(s => s.id === h);
  if (linked) S.shelf = h;
  drawShelf(); drawOrder(); clock(); setInterval(clock, 20000);
  if (linked) toShelf(); else if (BY_ID[h]) openItem(BY_ID[h]);
};
/* on claude.ai the page keeps its place when a new version arrives; anywhere else this is skipped */
const hot = window.claude?.hot;
hot?.snapshot?.(() => S);
hot?.ready ? hot.ready(d => start(d || {})) : start(hot?.data || {});
}
