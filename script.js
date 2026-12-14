/* ================= EDIT ME ================= */
const CONFIG = {
  whatsapp: '94776377648',          // digits only, with country code
  whatsappDisplay: '+94 77 637 7648',
  price: null,                      // nightly price as a number, e.g. 120. null = "Rates on request"
  currency: 'USD',
  maxGuests: 4,
  // Dates already booked / unavailable. Each is [first night, check-out day]. Update this list when you get bookings.
  blocked: [
    // ['2027-01-10', '2027-01-15'],
  ]
};
// Leave distance/time empty until verified on Google Maps, e.g. distance:'3 km', time:'10 min'
const EXPERIENCES = [
  ['Hikkaduwa Beach', 'The town’s main beach, known for its lively coast and surf.', '', '', 'Hikkaduwa Beach'],
  ['Patuwatha Beach', 'A quieter stretch of coast near Hikkaduwa.', '', '', 'Patuwatha Beach Hikkaduwa'],
  ['Snorkelling', 'Reef snorkelling off the Hikkaduwa coast.', '', '', 'Hikkaduwa snorkelling'],
  ['Local Food Experiences', 'Eat where Hikkaduwa eats.', '', '', 'restaurants Hikkaduwa'],
  ['Traditional Markets', 'Fresh produce, spices and everyday local life.', '', '', 'Hikkaduwa market'],
  ['Galle Fort', 'A historic fortified old town on the southern coast.', '', '', 'Galle Fort'],
  ['Southern Coast Day Trips', 'Beaches, temples and towns along the southern coast.', '', '', 'Southern Province Sri Lanka']
];
const FOOD = [
  ['Rice & Curry', 'A spread of home-style Sri Lankan curries with fragrant rice and sambols.'],
  ['Sri Lankan Breakfast', 'A traditional morning table to start the day slowly.'],
  ['Hoppers', 'Crisp-edged bowl-shaped pancakes, with or without egg.'],
  ['String Hoppers', 'Delicate steamed rice-flour nests served with curry and sambol.'],
  ['Kottu', 'Chopped roti stir-fried on the griddle with vegetables and spices.'],
  ['Fresh Seafood', 'Catch of the day from the southern coast, prepared to your taste.'],
  ['Tropical Fruit Platter', 'Seasonal Sri Lankan fruit, freshly cut.'],
  ['Sri Lankan Tea', 'Traditional Ceylon tea, served the local way.']
];
const GALLERY = [
  ['exterior', 'Exterior & Garden', 'Covered veranda with timber roof, set in a shaded mango-tree garden'],
  ['side-path', 'Exterior & Garden', 'Tiled garden path lined with planters'],
  ['living', 'Interior', 'Living room with vaulted timber ceiling and wooden sofas'],
  ['dining', 'Interior', 'Dining area with a six-seat wooden table'],
  ['bedroom-1', 'Bedrooms', 'Air-conditioned bedroom with double bed and timber ceiling'],
  ['bedroom-2', 'Bedrooms', 'Second bedroom with double bed, air conditioning and ceiling fan'],
  ['kitchen-1', 'Kitchen', 'Kitchen with fridge, gas hob, kettle and blender'],
  ['kitchen-2', 'Kitchen', 'Kitchen counter, sink and crockery cabinet'],
  ['courtyard-bath', 'Outdoor Courtyard', 'Private walled courtyard with sunken concrete bath'],
  ['courtyard', 'Outdoor Courtyard', 'Courtyard surrounded by banana and coconut trees'],
  ['courtyard-bbq', 'Outdoor Courtyard', 'Courtyard with built-in barbecue under the eaves'],
  ['bbq', 'Outdoor Courtyard', 'Built-in outdoor barbecue'],
  ['outdoor-shower', 'Outdoor Courtyard', 'Open-air shower'],
  ['outdoor-sink', 'Outdoor Courtyard', 'Outdoor wash basin'],
  ['bath-vanity', 'Bathroom', 'Bathroom with glass vessel basin and polished-concrete finish'],
  ['bath-shower', 'Bathroom', 'Rain shower with polished-concrete walls'],
  ['bath-toilet', 'Bathroom', 'Bathroom toilet area']
];
/* ============== END OF EDIT AREA ============== */

const $ = (s, r = document) => r.querySelector(s);
const MS = 864e5, pad = (n) => String(n).padStart(2, '0');
const fmt = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addDays = (s, n) => fmt(new Date(parse(s).getTime() + n * MS));
const nights = (a, b) => Math.round((parse(b) - parse(a)) / MS);
const today = fmt(new Date());
const wa = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
const money = (n) => `${CONFIG.currency} ${n}`;

// header / menu / footer bits
const hd = $('#hd'); const onScroll = () => hd.classList.toggle('solid', scrollY > 40); onScroll(); addEventListener('scroll', onScroll, { passive: true });
$('#burger').onclick = () => $('#menu').classList.toggle('open'); $('#burger').setAttribute('aria-expanded', $('#menu').classList.contains('open'));
$('#menu').onclick = (e) => { if (e.target.tagName === 'A') $('#menu').classList.remove('open'); };
$('#yr').textContent = new Date().getFullYear();
$('#waFloat').href = wa('Hello Mango Tree House! I have a question.');
$('#waText').href = wa('Hello Mango Tree House!'); $('#waText').textContent = CONFIG.whatsappDisplay;
$('#rate').textContent = CONFIG.price != null ? `${money(CONFIG.price)} / night` : 'Rates on request';

// ---------- availability ----------
const booked = new Set();
CONFIG.blocked.forEach(([a, b]) => { for (let d = a; d < b; d = addDays(d, 1)) booked.add(d); });
const rangeFree = (a, b) => { for (let d = a; d < b; d = addDays(d, 1)) if (booked.has(d)) return false; return true; };
let cin = '', cout = '', cur = new Date(); cur = new Date(cur.getFullYear(), cur.getMonth(), 1);
const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function monthHtml(y, m) {
  const lead = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
  let h = `<div><div class="mn">${MN[m]} ${y}</div><div class="dg">${'MTWTFSS'.split('').map((c) => `<span>${c}</span>`).join('')}`;
  for (let i = 0; i < lead; i++) h += '<i></i>';
  for (let d = 1; d <= days; d++) {
    const s = `${y}-${pad(m + 1)}-${pad(d)}`, bk = booked.has(s), past = s < today;
    const picking = cin && !cout;
    const dis = past || (picking ? (s <= cin && bk) : bk);
    const cls = [bk && !past ? 'bk' : '', s === cin || s === cout ? 'sel' : '', cin && cout && s > cin && s < cout ? 'rng' : ''].join(' ');
    h += `<button type="button" data-d="${s}" class="${cls}" ${dis ? 'disabled' : ''} aria-label="${s}">${d}</button>`;
  }
  return h + '</div></div>';
}
function renderCal() {
  const n = new Date(cur.getFullYear(), cur.getMonth() + 1, 1);
  $('#months').innerHTML = monthHtml(cur.getFullYear(), cur.getMonth()) + monthHtml(n.getFullYear(), n.getMonth());
  const t = new Date(); $('#prev').disabled = cur.getFullYear() === t.getFullYear() && cur.getMonth() === t.getMonth();
  $('#b-in').value = cin; $('#b-out').value = cout; summary();
}
$('#months').onclick = (e) => {
  const d = e.target.dataset && e.target.dataset.d; if (!d) return;
  if (!cin || cout || d <= cin || !rangeFree(cin, d)) { cin = d; cout = ''; } else cout = d;
  renderCal();
};
$('#prev').onclick = () => { cur = new Date(cur.getFullYear(), cur.getMonth() - 1, 1); renderCal(); };
$('#next').onclick = () => { cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1); renderCal(); };
const guests = () => +$('#b-ad').value + +$('#b-ch').value;
function summary() {
  const el = $('#sum');
  if (!cin || !cout) { el.textContent = 'Choose your dates to see your summary.'; return; }
  const n = nights(cin, cout);
  el.innerHTML = `${n} night${n > 1 ? 's' : ''} · ${guests()} guest${guests() > 1 ? 's' : ''}<br>` +
    (CONFIG.price != null ? `<span style="opacity:.7">${money(CONFIG.price)} × ${n} nights</span><strong>${money(CONFIG.price * n)}</strong>` : '<span style="opacity:.7">Rate confirmed by the host after your request.</span>');
}
['b-ad', 'b-ch'].forEach((id) => $('#' + id).onchange = summary);

// hero search -> booking calendar
$('#heroForm').onsubmit = (e) => {
  e.preventDefault();
  const a = $('#h-in').value, b = $('#h-out').value;
  if (a < today || b <= a) { alert('Please choose a check-in date from today and a later check-out date.'); return; }
  if (!rangeFree(a, b)) { alert('Sorry, some of those nights are unavailable. Please try other dates.'); return; }
  cin = a; cout = b; const d = parse(a); cur = new Date(d.getFullYear(), d.getMonth(), 1);
  const g = +$('#h-g').value; $('#b-ad').value = g; renderCal(); location.hash = '#book';
};
$('#h-in').min = $('#h-out').min = today;

$('#bookForm').onsubmit = (e) => {
  e.preventDefault(); const err = $('#berr'); err.textContent = '';
  if (!cin || !cout) { err.textContent = 'Please choose your arrival and departure dates on the calendar.'; return; }
  if (!rangeFree(cin, cout)) { err.textContent = 'Those dates include unavailable nights.'; return; }
  if (guests() > CONFIG.maxGuests) { err.textContent = `The house sleeps up to ${CONFIG.maxGuests} guests.`; return; }
  const n = nights(cin, cout), ref = 'MTH-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  const msg = [`Booking request ${ref} – Mango Tree House`, `Dates: ${cin} to ${cout} (${n} night${n > 1 ? 's' : ''})`,
    `Guests: ${$('#b-ad').value} adults, ${$('#b-ch').value} children`, CONFIG.price != null ? `Estimated total: ${money(CONFIG.price * n)}` : 'Price: to be confirmed',
    `Name: ${$('#b-name').value}`, `Email: ${$('#b-email').value}`, `WhatsApp: ${$('#b-wa').value}`, `Requests: ${$('#b-req').value || '-'}`].join('\n');
  window.open(wa(msg), '_blank', 'noopener');
};
renderCal();

// ---------- experiences & food ----------
$('#exp').innerHTML = EXPERIENCES.map(([t, d, dist, time, q]) => `<a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin=6.1327653,80.1199745&destination=${encodeURIComponent(q)}"><h3>${t}</h3><p>${d}</p><span class="m">${dist ? `${dist} · ${time}` : 'Distance and time: ask us'}</span><span class="go">View route</span></a>`).join('');
$('#foodList').innerHTML = FOOD.map(([t, d]) => `<div><h3>${t}</h3><p>${d}</p></div>`).join('');

// ---------- WhatsApp request forms ----------
function build(id, fields, title, hint) {
  const f = $(id), box = $(id + 'Fields') || $(id.replace('Form', 'Fields'));
  box.innerHTML = fields.map(([k, label, type, opts, full]) => {
    const fid = `${id.slice(1)}-${k}`;
    const inp = type === 'textarea' ? `<textarea id="${fid}" rows="3"></textarea>`
      : type === 'select' ? `<select id="${fid}">${opts.map((o) => `<option>${o}</option>`).join('')}</select>`
      : `<input id="${fid}" type="${type || 'text'}" ${type === 'date' ? `min="${today}"` : ''} ${type === 'number' ? 'min="1"' : ''}>`;
    return `<div class="${full ? 'full' : ''}"><label for="${fid}">${label}</label>${inp}</div>`;
  }).join('') + `<div class="full"><button class="btn primary">${hint}</button></div>`;
  f.onsubmit = (e) => {
    e.preventDefault();
    const lines = fields.map(([k, label]) => [label, $(`#${id.slice(1)}-${k}`).value.trim()]);
    const missing = fields.filter(([k, , type, , full], i) => k === 'name' || k === 'contact' || k === 'message').find(([k]) => !$(`#${id.slice(1)}-${k}`).value.trim());
    if (missing) { $('.err', f).textContent = 'Please fill in the required fields.'; return; }
    $('.err', f).textContent = '';
    window.open(wa(`${title}\n` + lines.filter(([, v]) => v).map(([l, v]) => `${l}: ${v}`).join('\n')), '_blank', 'noopener');
  };
}
build('#foodForm', [['name', 'Your name'], ['contact', 'WhatsApp or email'], ['food', 'Food selection', 'select', FOOD.map((x) => x[0])],
  ['date', 'Date', 'date'], ['guests', 'Number of guests', 'number'], ['diet', 'Dietary preferences'], ['notes', 'Special requests', 'textarea', null, 1]], 'Food request – Mango Tree House', 'Send Food Request');
build('#trForm', [['name', 'Your name'], ['contact', 'WhatsApp or email'], ['pickup', 'Pickup location'], ['dest', 'Destination'],
  ['date', 'Travel date', 'date'], ['time', 'Pickup time', 'time'], ['pax', 'Passengers', 'number'],
  ['veh', 'Vehicle preference', 'select', ['No preference', 'Private car', 'Private van', 'Tuk-tuk', 'Scooter']], ['notes', 'Special requests', 'textarea', null, 1]], 'Transport request – Mango Tree House', 'Send Transport Request');
build('#ctForm', [['name', 'Your name', 'text', null, 1], ['contact', 'WhatsApp or email', 'text', null, 1], ['message', 'Message', 'textarea', null, 1]], 'Message – Mango Tree House', 'Send Message');

// ---------- gallery + lightbox ----------
let cat = 'All', shown = GALLERY, li = 0;
const cats = ['All', ...new Set(GALLERY.map((g) => g[1]))];
function renderGal() {
  $('#filters').innerHTML = cats.map((c) => `<button class="${c === cat ? 'on' : ''}">${c}</button>`).join('');
  shown = cat === 'All' ? GALLERY : GALLERY.filter((g) => g[1] === cat);
  $('#gal').innerHTML = shown.map((g, i) => `<button data-i="${i}" aria-label="Open photo: ${g[2]}"><img src="images/${g[0]}.jpg" alt="${g[2]}" loading="lazy"></button>`).join('');
}
$('#filters').onclick = (e) => { if (e.target.tagName === 'BUTTON') { cat = e.target.textContent; renderGal(); } };
const lb = $('#lb');
function show(i) { li = (i + shown.length) % shown.length; $('img', lb).src = `images/${shown[li][0]}.jpg`; $('img', lb).alt = shown[li][2]; $('p', lb).textContent = shown[li][2]; }
$('#gal').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; show(+b.dataset.i); lb.classList.add('on'); document.body.style.overflow = 'hidden'; };
const closeLb = () => { lb.classList.remove('on'); document.body.style.overflow = ''; };
lb.onclick = (e) => { if (e.target === lb || e.target.classList.contains('x')) closeLb(); else if (e.target.classList.contains('pv')) show(li - 1); else if (e.target.classList.contains('nx')) show(li + 1); };
addEventListener('keydown', (e) => { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') closeLb(); if (e.key === 'ArrowRight') show(li + 1); if (e.key === 'ArrowLeft') show(li - 1); });
renderGal();
