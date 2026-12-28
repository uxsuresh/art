/* Layout Connect prototype. Both views share one sample store in this browser; there is no server. */
'use strict';

const KEY = 'nere-demo-2';
const TOTAL = 300;
const FEE = 0.05; // commission the seller pays the manager
const PROP_FEE = { rent: 0.5, buy: 0.01 }; // half of one month's rent, 1% of a sale: sample rates
const HOUR = 3600e3;

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* A home id is a unit: 45 is the ground floor of house 45, 45.1 its first floor. A negative id is a household that moved out (db.past). */
const houseOf = u => Math.floor(u), floorOf = u => Math.round(u * 10) % 10, unitAt = (house, floor) => (house * 10 + floor) / 10;
const pad = u => { u = +u; if (u < 0) { if (db.past[u].area) return '↗'; u = db.past[u].unit; } return String(houseOf(u)).padStart(3, '0') + (floorOf(u) ? '/' + floorOf(u) : ''); };
const plate = n => `<span class="plate">${pad(n)}</span>`;
const rupee = n => '₹' + Number(n).toLocaleString('en-IN');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const PATHS = {
  home: '<path d="M4 11l8-7 8 7v9h-5.5v-6h-5v6H4z"/>',
  wifi: '<path d="M2.5 9.5a14 14 0 0 1 19 0M5.8 13a9 9 0 0 1 12.4 0M9 16.4a4.4 4.4 0 0 1 6 0"/><circle cx="12" cy="19.5" r=".8"/>',
  bag: '<path d="M5 8h14l1 12.5H4zM8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5"/>',
  help: '<path d="M4 5h16v11h-8l-5 4v-4H4z"/><path d="M12 13.2s-3-1.7-3-3.6a1.5 1.5 0 0 1 3-.5 1.5 1.5 0 0 1 3 .5c0 1.900-3 3.600-3 3.600z"/>',
  bell: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 21h4"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  phone: '<path d="M5 4h4l1.500 5-2.300 1.500a12 12 0 0 0 5.300 5.300L15 13.500l5 1.500v4a1.500 1.500 0 0 1-1.500 1.500C10.500 20.500 3.500 13.500 3.500 5.500A1.500 1.500 0 0 1 5 4z"/>',
  fault: '<path d="M12 4l9 16H3zM12 10v4.500M12 17.300v.1"/>',
  off: '<path d="M12 3.500v8M7 6.500a7.500 7.500 0 1 0 10 0"/>',
  move: '<path d="M4 8h14l-3.500-3.500M20 16H6l3.500 3.500"/>',
  camera: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13.200" r="3.200"/>',
  shield: '<path d="M12 3.500l7.500 3v5c0 4.500-3 7.500-7.500 9-4.500-1.500-7.500-4.500-7.500-9v-5zM9 12l2.200 2.200L15 10.500"/>',
  grid: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
  rupee: '<path d="M7 5h10M7 9h10M7 5h3.500a4 4 0 0 1 0 8H7l7 6.500"/>',
  tool: '<path d="M14.500 6.500a4 4 0 0 1 5-1l-2.700 2.700 1.500 1.500L21 7a4 4 0 0 1-5.500 5L8 19.500a2 2 0 0 1-3-3L12.500 9a4 4 0 0 1 2-2.500z"/>',
  book: '<path d="M12 6.500C9.500 5 6.500 4.500 3.500 5v13.500c3-.5 6 0 8.500 1.500 2.500-1.500 5.500-2 8.500-1.500V5c-3-.5-6 0-8.500 1.500zM12 6.500V20"/>',
  music: '<circle cx="7" cy="17.500" r="2.800"/><circle cx="17" cy="15.500" r="2.800"/><path d="M9.800 17.500V6.500l10-2v11"/>',
  art: '<path d="M12 3.500a8.500 8.500 0 1 0 0 17c1.500 0 2-1 1.500-2.200-.6-1.500.3-2.800 2-2.800H18a2.500 2.500 0 0 0 2.500-2.500c0-5-3.800-9.500-8.500-9.500z"/><path d="M8 11v.1M11 7.800v.1M15.500 8.500v.1"/>',
  star: '<path d="M12 4l2.400 5 5.600.7-4.100 3.800 1.100 5.500-5-2.700L7 19l1.100-5.500L4 9.700 9.600 9z"/>',
  link: '<circle cx="6.500" cy="7" r="3"/><circle cx="17.500" cy="7" r="3"/><path d="M6.500 10v3.500a3 3 0 0 0 3 3h5a3 3 0 0 0 3-3V10M12 16.500V20"/>',
  tv: '<path d="M3.500 6.500h17v11h-17zM8 20.500h8M9 3l3 3.500L15 3"/>',
  qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.500v2.500H14zM17.500 17.500H20V20h-2.500zM20 14v.1M14 20v.1"/>',
  chat: '<path d="M4 5h16v11h-8l-5 4v-4H4zM8.500 9h7M8.500 12h4.500"/>',
  hall: '<path d="M3 9.500l9-5.500 9 5.500zM5 9.500V19M9.700 9.500V19M14.300 9.500V19M19 9.500V19M3 19.500h18"/>',
  down: '<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>'
};
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${PATHS[n]}</svg>`;

const ART = {
  cycle: '<circle cx="28" cy="60" r="18"/><circle cx="92" cy="60" r="18"/><path d="M28 60l16-32h32l16 32M44 28l14 32h-30M58 60l18-32M38 28h12M76 28l-3-10h11"/>',
  table: '<path d="M12 34h96v8H12zM20 42v38M100 42v38M64 42v20h36M82 50v3M30 34V20h22v14M36 27h10"/>',
  books: '<path d="M22 14h16v64H22zM38 22h14v56H38zM54 78l-2-60 16-1 3 61zM74 24l14-4 13 55-14 4zM22 26h16M38 64h14M14 80h92"/>',
  chair: '<path d="M40 10h40v34H40zM34 44h52v10H34zM40 54l-6 28M80 54l6 28M50 10v34M60 10v34M70 10v34M38 68h44"/>',
  fan: '<circle cx="60" cy="34" r="27"/><circle cx="60" cy="34" r="5"/><path d="M60 29c-4-9 1-16 9-16 3 7-2 13-9 16M64 37c10-1 14 6 11 13-8 1-12-5-11-13M56 37c-5 8-13 9-18 2 4-7 11-7 18-2M60 61v17M42 80h36"/>',
  crib: '<path d="M18 16v64M102 16v64M18 28h84M18 66h84M32 28v38M46 28v38M60 28v38M74 28v38M88 28v38"/>'
};
const picture = l => l.photo
  ? `<img src="${esc(l.photo)}" alt="">`
  : l.prop ? `<svg viewBox="-12 -9 48 42" style="stroke-width:1.300" aria-hidden="true">${PATHS.home}</svg>`
  : ART[l.art] ? `<svg viewBox="0 0 120 90" aria-hidden="true">${ART[l.art]}</svg>` : `<svg viewBox="-12 -9 48 42" style="stroke-width:1.300" aria-hidden="true">${PATHS.bag}</svg>`;

/* A notice disappears by itself at "until"; null means the manager removes it. */
const dayAt = (from, days, hour) => { const d = new Date(from); d.setDate(d.getDate() + days); d.setHours(hour, 0, 0, 0); return d.getTime(); };

/* Sample text is stored as [Kannada, English]; anything typed stays as typed. */
function seed() {
  const t = Date.now();
  return {
    rev: 0,
    me: { home: null, name: '', state: 'new' },
    offHomes: [9, 38, 61, 77, 104, 139, 158, 191, 206, 233, 262, 288],
    joins: [{ id: 'j1', home: 212, name: ['ಶ್ವೇತಾ L', 'Shwetha L'], at: t - 2 * HOUR }],
    requests: [
      { id: 'r1', home: 87, kind: 'fault', note: ['ಬೆಳಿಗ್ಗೆಯಿಂದ net ಬರ್ತಿಲ್ಲ, router‌ನಲ್ಲಿ ಕೆಂಪು light', 'No internet since morning, red light on the router'], step: 0, at: t - HOUR },
      { id: 'r2', home: 24, kind: 'fault', note: ['ಸಂಜೆ ಹೊತ್ತು net ತುಂಬಾ ನಿಧಾನ', 'Internet is very slow in the evenings'], step: 1, at: t - 5 * HOUR },
      { id: 'r3', home: 191, kind: 'new', note: ['ಹೊಸದಾಗಿ ಬಂದಿದ್ದೀವಿ', 'We have just moved in'], step: 0, at: t - 20 * HOUR },
      { id: 'r4', home: 250, kind: 'off', note: ['ತಿಂಗಳ ಕೊನೆಗೆ ಮನೆ ಖಾಲಿ', 'Moving out at the end of the month'], step: 0, at: t - 26 * HOUR }
    ],
    listings: [
      { id: 'l1', home: 56, title: ['ಮಕ್ಕಳ cycle', 'Kids’ bicycle'], price: 1800, art: 'cycle', status: 'live', at: t - 4 * HOUR },
      { id: 'l2', home: 118, title: ['10ನೇ ತರಗತಿ ಪುಸ್ತಕಗಳು', 'Class 10 books'], price: 0, art: 'books', status: 'live', at: t - 9 * HOUR },
      { id: 'l3', home: 203, title: ['Study table', 'Study table'], price: 2500, art: 'table', status: 'live', at: t - 27 * HOUR },
      { id: 'l4', home: 31, title: ['Table fan', 'Table fan'], price: 600, art: 'fan', status: 'live', at: t - 50 * HOUR },
      { id: 'l5', home: 174, title: ['ಮರದ ಕುರ್ಚಿ', 'Wooden chair'], price: 900, art: 'chair', status: 'pending', at: t - 3 * HOUR },
      { id: 'l6', home: 12, title: ['ಮಗುವಿನ ತೊಟ್ಟಿಲು', 'Baby crib'], price: 0, art: 'crib', status: 'pending', at: t - 6 * HOUR }
    ],
    skills: [
      { id: 's1', home: 118, name: ['ಲಕ್ಷ್ಮಿ', 'Lakshmi'], title: ['English tuition, 5 ರಿಂದ 10ನೇ ತರಗತಿ', 'English tuition, class 5 to 10'], cat: 'study', price: 1200, unit: 'month', status: 'live', at: t - 7 * HOUR },
      { id: 's2', home: 73, name: ['ಅನನ್ಯ', 'Ananya'], title: ['ಮಕ್ಕಳಿಗೆ ಭರತನಾಟ್ಯ', 'Bharatanatyam for children'], cat: 'music', price: 1500, unit: 'month', status: 'live', at: t - 22 * HOUR },
      { id: 's3', home: 209, name: ['ರವಿ', 'Ravi'], title: ['ನಿಮ್ಮ photo ನೋಡಿ pencil portrait', 'Pencil portraits from your photo'], cat: 'art', price: 800, unit: 'once', status: 'live', at: t - 30 * HOUR },
      { id: 's4', home: 40, name: ['ಸುಧಾ', 'Sudha'], title: ['Blouse ಮತ್ತು dress stitching', 'Blouse and dress stitching'], cat: 'other', price: 350, unit: 'once', status: 'live', at: t - 55 * HOUR },
      { id: 's5', home: 266, name: ['ಕಿರಣ್', 'Kiran'], title: ['Guitar class, ಶುರು ಮಾಡುವವರಿಗೆ', 'Guitar class for beginners'], cat: 'music', price: 1000, unit: 'month', status: 'pending', at: t - 2 * HOUR }
    ],
    leads: [
      { id: 'd1', type: 'skill', ref: 's1', from: 45, step: 0, at: t - HOUR },
      { id: 'd2', type: 'item', ref: 'l3', from: 97, step: 1, at: t - 6 * HOUR }
    ],
    asks: [
      { id: 'a1', home: 145, text: ['Drill machine ಒಂದು ಗಂಟೆಗೆ ಬೇಕಿತ್ತು', 'Need a drill machine for an hour'], offers: [66], at: t - 2 * HOUR },
      { id: 'a2', home: 9, text: ['ಒಳ್ಳೆ plumber ಗೊತ್ತಿದ್ರೆ ಹೇಳಿ', 'Can anyone suggest a good plumber?'], offers: [40, 187, 222], at: t - 8 * HOUR },
      { id: 'a3', home: 230, text: ['ಶನಿವಾರ park cleaning, ಯಾರು ಬರ್ತೀರಾ?', 'Park cleaning on Saturday, who is joining?'], offers: [15, 73, 101, 164, 209], at: t - 24 * HOUR }
    ],
    notices: [
      { id: 'n1', text: ['ಮಧ್ಯಾಹ್ನ 2 ರಿಂದ 4 ರವರೆಗೆ internet ಇರಲ್ಲ', 'No internet from 2 to 4 pm'], urgent: true, until: dayAt(t, 1, 16), at: t - 3 * HOUR },
      { id: 'n2', text: ['ಭಾನುವಾರ ಸಂಜೆ 5ಕ್ಕೆ community meeting', 'Community meeting on Sunday at 5 pm'], urgent: false, until: dayAt(t, 7 - new Date(t).getDay(), 19), at: t - 30 * HOUR }
    ],
    ledger: [
      { id: 'g1', title: ['Washing machine', 'Washing machine'], home: 95, price: 6000, paid: true },
      { id: 'g2', title: ['Sofa', 'Sofa'], home: 162, price: 4500, paid: true },
      { id: 'g3', title: ['Mixer grinder', 'Mixer grinder'], home: 48, price: 1200, paid: false }
    ]
  };
}

let db;
try { db = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { db = seed(); }
db.requests = db.requests.filter(q => q.line !== 'phone');
db.notices.forEach(n => { if (n.until === undefined) n.until = null; });
const local = ts => new Date(ts - new Date(ts).getTimezoneOffset() * 60e3).toISOString().slice(0, 16); // value for a datetime-local field
const liveNotices = () => newest(db.notices.filter(n => !n.until || n.until > Date.now()));
/* Residents see names only; house numbers are for the manager. Names of the sample homes: */
const NAMES = {
  56: ['ದೀಪಾ R', 'Deepa R'], 118: ['ಲಕ್ಷ್ಮಿ N', 'Lakshmi N'], 203: ['ಸುರೇಶ್ K', 'Suresh K'], 31: ['ಫಾತಿಮಾ S', 'Fatima S'], 174: ['ಜೋಸೆಫ್ D', 'Joseph D'], 12: ['ಸ್ನೇಹಾ P', 'Sneha P'],
  145: ['ಪ್ರಕಾಶ್ H', 'Prakash H'], 9: ['ವನಜಾ T', 'Vanaja T'], 230: ['ಗಿರೀಶ್ B', 'Girish B'], 66: ['ಸುರೇಶ್ M', 'Suresh M'], 40: ['ಸುಧಾ V', 'Sudha V'], 73: ['ಅನನ್ಯ G', 'Ananya G'],
  87: ['ನಾಗೇಶ್ A', 'Nagesh A'], 24: ['ರೇಖಾ S', 'Rekha S'], 191: ['ವಿಕ್ರಮ್ T', 'Vikram T'], 250: ['ಮೇರಿ F', 'Mary F'], 45: ['ಆಶಾ K', 'Asha K'], 97: ['ಸಲೀಂ B', 'Saleem B'],
  95: ['ಗೀತಾ M', 'Geetha M'], 162: ['ಹರೀಶ್ N', 'Harish N'], 48: ['ಪದ್ಮಾ L', 'Padma L'], 187: ['ಅರುಣ್ P', 'Arun P'], 222: ['ಜಯಾ R', 'Jaya R'], 15: ['ಮೋಹನ್ V', 'Mohan V'], 101: ['ಕವಿತಾ D', 'Kavitha D'], 164: ['ಸಂಜಯ್ G', 'Sanjay G'],
  212: ['ಶ್ವೇತಾ L', 'Shwetha L'], 209: ['ರವಿ C', 'Ravi C'], 266: ['ಕಿರಣ್ J', 'Kiran J'],
  45.1: ['ಮಂಜು S', 'Manju S'], 45.2: ['ಇಮ್ರಾನ್ K', 'Imran K'], 73.1: ['ದಿವ್ಯಾ R', 'Divya R'], 9.1: ['ನವೀನ್ H', 'Naveen H'], 97.1: ['ತೆರೇಸಾ J', 'Teresa J'], 145.1: ['ಅಮಿತ್ B', 'Amit B']
};
/* Names must be unique, since residents have nothing else to tell two people apart. */
const plain = n => n.normalize('NFC').replace(/[\u200b-\u200d.]/g, '').trim().replace(/\s+/g, ' ').toLowerCase();
db.names ||= {}; // people registered later, or null for an empty unit; overrides the samples
db.past ||= {};
const nameAt = u => u < 0 ? db.past[u]?.name : u in db.names ? db.names[u] : NAMES[u];
const nameTaken = name => [...[...new Set([...Object.keys(NAMES), ...Object.keys(db.names)])].map(u => nameAt(u)).filter(Boolean), ...db.joins.filter(j => !j.mine).map(j => j.name)].flat().map(plain).includes(plain(name));
const TALK = {
  a1: [{ home: 66, text: ['ನನ್ನ ಹತ್ರ ಇದೆ, ಸಂಜೆ ಕೊಡ್ತೀನಿ', 'I have one, I can lend it this evening'] }],
  a3: [{ home: 73, text: ['ಎಷ್ಟು ಗಂಟೆಗೆ?', 'What time?'] }, { home: 230, text: ['ಬೆಳಿಗ್ಗೆ 7ಕ್ಕೆ, gate ಹತ್ರ ಸೇರೋಣ', '7 am, let us meet near the gate'] }]
};
db.news ||= [];
const tell = (home, kn, en, tab) => { if (home === db.me.home && db.me.state === 'in') db.news.push({ id: uid(), text: [kn, en], tab, at: Date.now() }); };
const find = (list, id) => list.find(x => x.id === id);
const both = (v, i) => Array.isArray(v) ? v[i] : v;
db.asks.forEach(a => { a.talk ||= TALK[a.id] || []; });
/* What each home has: service, plan, monthly price and the next payment date. Sample plans and prices. */
db.plans ||= { net: [['50 Mbps', 499], ['100 Mbps', 699], ['200 Mbps', 999]], tv: [['Basic', 250], ['Family', 400]] }; // the manager edits these
const nextMonth = ts => { const d = new Date(ts), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + 1); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return d.getTime(); };
if (db.servicesSample !== 2) {
  db.servicesSample = 2;
  db.services = {};
  const today = dayAt(Date.now(), 0, 0);
  for (let n = 1; n <= TOTAL; n++) {
    const d = new Date(today); d.setDate(1 + n * 5 % 28);
    const due = d.getTime() < today && n % 23 ? nextMonth(d.getTime()) : d.getTime();
    const make = type => { const [plan, price] = db.plans[type][n % db.plans[type].length]; return { type, plan, price, due }; };
    db.services[n] = [...(db.offHomes.includes(n) ? [] : [make('net')]), ...(n % 4 ? [] : [make('tv')])];
  }
}
if (db.services[69][0] && db.sampleClaim === undefined) { db.sampleClaim = true; db.services[69][0].claim = { at: Date.now() - 2 * HOUR }; }
db.pay ||= { qr: null, upi: '' }; // the manager's own UPI QR picture and ID
const daysLeft = v => Math.round((dayAt(v.due, 0, 0) - dayAt(Date.now(), 0, 0)) / (24 * HOUR));
const payState = v => daysLeft(v) < 0 ? 'late' : daysLeft(v) <= 5 ? 'soon' : 'paid';
const onPlan = (type, name) => Object.values(db.services).flat().filter(v => v.type === type && v.plan === name);
const chosen = (type, name) => [...Object.values(db.services).flat().filter(v => v.type === type && v.claim).map(v => v.claim), ...db.requests.filter(q => q.step < 2 && (q.svc || 'net') === type)].filter(x => x.plan === name); // picked by a resident, not yet active
const bill = id => { const [n, type] = id.split('-'); return db.services[n].find(v => v.type === type); };
const claims = () => Object.entries(db.services).flatMap(([n, list]) => list.filter(v => v.claim).map(v => ({ n: +n, v })));
/* Floors above the ground floor, who lives there (owner, tenant or empty) and owners who live elsewhere. */
db.roles ||= { 209: 'tenant' };
db.owners ||= { 209: ['ಶಂಕರ್ B', 'Shankar B'] };
db.oldDues ||= []; // unpaid bills that stay with a household after it leaves
if (!db.floors) {
  db.floors = {};
  for (let n = 1; n <= TOTAL; n += 4) {
    db.floors[n] = n % 20 === 5 ? [1, 2] : [1];
    for (const f of db.floors[n]) { const [plan, price] = db.plans.net[(n + f) % db.plans.net.length]; db.services[unitAt(n, f)] = [{ type: 'net', plan, price, due: dayAt(Date.now(), 2 + (n * 7 + f) % 26, 0) }]; }
  }
  db.services[73.1][0].due = dayAt(Date.now(), -6, 0);
  db.joins.push({ id: 'j2', home: 73.1, name: ['ಪೂಜಾ M', 'Pooja M'], role: 'tenant', at: Date.now() - HOUR });
}
const unitsOf = house => [house, ...(db.floors[house] || []).map(f => unitAt(house, f))];
const roleOf = u => db.roles[u] || (floorOf(u) ? 'tenant' : 'owner');
const meIn = u => db.me.state === 'in' && db.me.home === u;
const personAt = u => meIn(u) ? db.me.name : nameAt(u);
/* Someone leaves: what they owe and their history go with them, their open posts close, and the unit is empty. */
const moveOut = (u, keep) => {
  const ghost = -(Object.keys(db.past).length + 1), mine = meIn(u), today = dayAt(Date.now(), 0, 0);
  db.past[ghost] = { unit: u, name: personAt(u) || ['ಹಿಂದೆ ಇದ್ದವರು', 'Previous resident'] };
  db.oldDues.push(...owed(u).map(v => ({ id: uid(), who: ghost, type: v.type, price: v.claim?.price ?? v.price, due: v.due, claimed: !!v.claim })));
  db.services[u] = keep ? db.services[u].map(({ type, plan, price }) => ({ type, plan, price: db.plans[type].find(p => p[0] === plan)?.[1] ?? price, due: today })) : [];
  const closed = [...db.listings, ...db.skills].filter(p => p.home === u && ['live', 'pending'].includes(p.status));
  closed.forEach(p => { p.status = 'removed'; });
  db.leads = db.leads.filter(d => d.from !== u && !closed.some(p => p.id === d.ref));
  db.requests = db.requests.filter(q => q.home !== u || q.step === 2);
  db.requests.forEach(q => { if (q.unit === u) q.step = 2; });
  db.asks = db.asks.filter(a => a.home !== u);
  db.bookings = db.bookings.filter(b => b.home !== u || b.state === 'booked');
  db.asks.forEach(a => { a.offers = a.offers.filter(h => h !== u); a.talk.forEach(m => { if (m.home === u) m.home = ghost; }); });
  db.bookings.forEach(b => { b.going = b.going.filter(h => h !== u); });
  for (const x of [...db.requests, ...db.listings, ...db.skills, ...db.ledger, ...db.bookings]) { if (x.home === u) x.home = ghost; if (x.buyer === u) x.buyer = ghost; }
  db.names[u] = null; db.roles[u] = 'empty'; emptied(u);
  if (!mine && ownerUnit(u) !== undefined) tell(ownerUnit(u), `${pad(u)} ಖಾಲಿ ಆಗಿದೆ. ಬಾಡಿಗೆಗೆ ಹಾಕಬಹುದು`, `${pad(u)} is empty. You can put it up for rent`, 'service');
  if (mine) { db.me = { home: null, name: '', state: 'moved' }; db.news = []; }
};
/* Homes to let or for sale. An owner who lives elsewhere is kept like a past household, so listings can carry a name. */
const propOf = u => db.listings.find(l => l.unit === u && ['live', 'pending'].includes(l.status));
const ownerUnit = u => unitsOf(houseOf(u)).find(x => roleOf(x) === 'owner' && personAt(x));
const ownerId = u => {
  const at = ownerUnit(u), h = houseOf(u);
  if (at !== undefined) return at;
  const name = db.owners[h] || ['ಮನೆ owner', 'The owner'], known = Object.keys(db.past).find(k => db.past[k].owner === h && both(db.past[k].name, 1) === both(name, 1));
  if (known) return +known;
  const ghost = -(Object.keys(db.past).length + 1);
  db.past[ghost] = { unit: h, name, owner: h };
  return ghost;
};
/* New tenants wait for the owner; the manager can record an OK given by phone. */
const needsOwner = j => j.role === 'tenant' && j.owner !== 'yes';
const ownerAsks = () => db.me.state !== 'in' || roleOf(db.me.home) !== 'owner' ? [] : db.joins.filter(j => !j.mine && j.role === 'tenant' && !j.owner && j.home !== db.me.home && houseOf(j.home) === houseOf(db.me.home));
if (!db.propSample) {
  db.propSample = true;
  if (!db.joins.some(j => j.id === 'j3')) db.joins.push({ id: 'j3', home: 45.2, name: ['ರಾಜು N', 'Raju N'], role: 'tenant', at: Date.now() - 2 * HOUR });
  if (db.me.home !== 145.1) {
    db.names[145.1] = null; db.roles[145.1] = 'empty'; db.services[145.1] = [];
    db.listings.push({ id: 'p1', prop: 'rent', unit: 145.1, home: 145, title: ['2BHK, 1ನೇ floor ಬಾಡಿಗೆಗೆ', '2BHK, floor 1, for rent'], price: 14000, deposit: 100000, status: 'live', at: Date.now() - 3 * HOUR });
  }
}
const owed = u => db.services[u].filter(v => v.claim || payState(v) === 'late');
/* The manager lets someone in: a new household, or one more person of the household already there. */
const admit = j => {
  const u = j.home, house = houseOf(u), f = floorOf(u);
  if (f && !(db.floors[house] ||= []).includes(f)) db.floors[house] = [...db.floors[house], f].sort();
  db.services[u] ||= [];
  if (!nameAt(u)) { filled(u, j.role); db.names[u] = j.name; if (j.role) db.roles[u] = j.role; }
  const ad = propOf(u);
  if (ad) { ad.status = 'removed'; db.leads = db.leads.filter(d => d.ref !== ad.id); }
  if (j.mine) db.me.state = 'in';
  drop(db.joins, j.id);
};
const isLate = n => (db.services[n] || []).some(v => payState(v) === 'late');
/* Super admin: several communities. Only the first is the live demo; the others are samples with totals only. */
db.areas ||= [
  { id: 'x1', live: true, name: ['ನಮ್ಮ ಬಡಾವಣೆ', 'Our layout'], manager: ['ಮ್ಯಾನೇಜರ್', 'Manager'], fee: 3000, paid: false },
  { id: 'x2', name: ['ಬಡಾವಣೆ 2 (ಮಾದರಿ)', 'Layout 2 (sample)'], manager: ['ರಮೇಶ್ T', 'Ramesh T'], homes: 220, open: 1, oldest: 5, fee: 2200, paid: true },
  { id: 'x3', name: ['ಬಡಾವಣೆ 3 (ಮಾದರಿ)', 'Layout 3 (sample)'], manager: ['ಶೋಭಾ N', 'Shobha N'], homes: 260, open: 9, oldest: 52, fee: 2600, paid: false }
];
/* Community hall: three slots a day. asked -> pay (approved, rent due) -> booked. Rent goes to the hall's upkeep fund,
   apart from deal commission. Residents never see who booked a private function. home 0 = booked by the manager. */
db.hallRent ||= { class: 300, show: 500, meet: 0, private: 2000 }; // the manager edits these
db.bookings ||= [
  { id: 'h1', home: 73, kind: 'show', title: ['ಮಕ್ಕಳ dance ಕಾರ್ಯಕ್ರಮ', 'Children’s dance show'], date: dayAt(Date.now(), 2, 0), slot: 'eve', rent: 500, state: 'booked', going: [118, 12, 203, 66] },
  { id: 'h2', home: 209, kind: 'show', title: ['ಕೈಯಿಂದ ಮಾಡಿದ ಚಿತ್ರಗಳ ಮಾರಾಟ', 'Handmade art sale'], date: dayAt(Date.now(), 4, 0), slot: 'am', rent: 500, state: 'booked', going: [31, 24] },
  { id: 'h3', home: 97, kind: 'private', title: ['ನಾಮಕರಣ', 'Naming ceremony'], date: dayAt(Date.now(), 6, 0), slot: 'am', rent: 2000, state: 'booked', going: [] },
  { id: 'h4', home: 40, kind: 'class', title: ['Blouse ಹೊಲಿಗೆ class', 'Blouse stitching class'], date: dayAt(Date.now(), 3, 0), slot: 'pm', rent: 300, state: 'asked', going: [] }
];
const SLOTS = { am: [9, 13], pm: [14, 17], eve: [18, 22] };
const HALL_DAYS = 14;
const slotStart = b => dayAt(b.date, 0, SLOTS[b.slot][0]);
const ahead = () => db.bookings.filter(b => dayAt(b.date, 0, SLOTS[b.slot][1]) > Date.now()).sort((a, b) => slotStart(a) - slotStart(b));
const slotTaken = (date, slot) => db.bookings.find(b => b.date === date && b.slot === slot);
const myHall = () => ahead().filter(b => b.home === db.me.home);
const hallTodo = () => ahead().filter(b => b.state === 'asked' || b.claim);
db.inbox ||= []; // messages from the super admin to the manager
const NO_DEALS = { posted: 0, sold: 0, skills: 0, skillDeals: 0, help: 0, value: 0, commission: 0 };
const SAMPLE_DEALS = {
  x2: { posted: 34, sold: 19, skills: 8, skillDeals: 5, help: 22, value: 41200, commission: 2060 },
  x3: { posted: 21, sold: 8, skills: 6, skillDeals: 3, help: 17, value: 18600, commission: 930 }
};
db.areas.forEach(a => { a.share ??= 50; if (!a.live && a.posted === undefined) Object.assign(a, SAMPLE_DEALS[a.id] || NO_DEALS); });
const feeOf = g => Math.round(g.price * (PROP_FEE[g.prop] || FEE));
const toPay = () => db.ledger.filter(g => g.buyer === db.me.home && !g.paid); // deals this resident has to pay for
const part = (amount, a) => Math.round(amount * a.share / 100);
/* The super admin's share is on deals made in the app, never on the manager's own service payments.
   It becomes due once the manager has collected the commission; g.shared keeps the amount handed over. */
const stats = a => {
  if (!a.live) return { ...a, received: a.value, got: a.shareGot || 0, due: a.shareGot === undefined ? part(a.commission, a) : 0, later: 0 };
  const open = db.requests.filter(q => q.step < 2), skill = db.ledger.filter(g => g.ref && post(g.ref).cat), old = db.ledger.filter(g => !g.ref);
  const sum = (list, fn) => list.reduce((n, g) => n + fn(g), 0);
  return {
    homes: TOTAL, open: open.length, oldest: Math.floor(Math.max(0, ...open.map(q => Date.now() - q.at)) / HOUR),
    posted: db.listings.filter(l => !l.area).length + old.length, sold: db.listings.filter(l => l.status === 'sold').length + old.length,
    skills: db.skills.length, skillDeals: skill.length, help: db.asks.length,
    value: sum(db.ledger, g => g.price), received: sum(db.ledger.filter(g => g.paid), g => g.price), commission: sum(db.ledger, feeOf),
    got: sum(db.ledger, g => g.shared || 0),
    due: sum(db.ledger.filter(g => g.paid && g.shared === undefined), g => part(feeOf(g), a)),
    later: sum(db.ledger.filter(g => !g.paid), g => part(feeOf(g), a))
  };
};
const emptied = u => db.turns.push({ id: uid(), unit: u, at: Date.now() });
const vacancy = u => db.turns.find(t => t.unit === u && !t.filled);
const dealFor = u => db.listings.find(l => l.unit === u && l.status === 'sold' && !l.used);
const filled = (u, role) => {
  const t = vacancy(u), deal = dealFor(u);
  if (t) Object.assign(t, { filled: Date.now(), deal: deal?.id, ok: !!deal || role !== 'tenant', asked: false });
  if (deal) deal.used = true;
};
const outside = (area, name) => { const g = -(Object.keys(db.past).length + 1); db.past[g] = { unit: 0, name, area }; return g; };
if (!db.turns) {
  db.turns = [];
  const free = u => db.me.home !== u && !db.joins.some(j => j.home === u);
  if (free(185.1)) { db.names[185.1] = null; db.roles[185.1] = 'empty'; db.services[185.1] = []; db.turns.push({ id: 't1', unit: 185.1, at: Date.now() - 6 * 24 * HOUR }); }
  if (free(97.1) && roleOf(97.1) === 'tenant') db.turns.push({ id: 't2', unit: 97.1, at: Date.now() - 12 * 24 * HOUR, filled: Date.now() - 2 * 24 * HOUR });
  Object.keys(db.services).map(Number).filter(u => roleOf(u) === 'empty' && !vacancy(u)).forEach(emptied);
  const p1 = find(db.listings, 'p1'), x2 = find(db.areas, 'x2');
  if (p1) p1.open = true;
  if (x2) db.listings.push({ id: 'p2', prop: 'rent', area: 'x2', open: true, wide: true, home: outside('x2', x2.manager), title: ['3BHK, parking ಇದೆ, ಬಾಡಿಗೆಗೆ', '3BHK with parking, for rent'], price: 22000, deposit: 150000, status: 'live', at: Date.now() - 20 * HOUR });
}
const vacants = () => db.turns.filter(t => !t.filled);
const noDeal = () => db.turns.filter(t => t.filled && !t.ok);
const unlisted = t => !propOf(t.unit) && !dealFor(t.unit);
const slow = a => { const x = stats(a); return x.open > 0 && x.oldest >= 24; };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { console.warn('Demo data not saved', e); } };
const drop = (list, id) => list.splice(list.findIndex(x => x.id === id), 1);
const newest = list => [...list].sort((a, b) => b.at - a.at);
const post = id => find(db.skills, id) || find(db.listings, id);
const myLead = id => db.leads.find(d => d.ref === id && d.from === db.me.home);
const CATS = { study: 'book', music: 'music', art: 'art', other: 'star' };
const houseState = n => { const all = unitsOf(n).map(homeState); return ['fault', 'on', 'off'].find(x => all.includes(x)); };
const homeState = n => db.requests.some(r => r.home === n && r.kind === 'fault' && r.step < 2) ? 'fault' : db.services[n].some(v => v.type === 'net') ? 'on' : 'off';

/* Brand colour, chosen by the super admin for the whole app. Kept apart from the demo data so a reset leaves it alone. */
const THEMES = { plum: ['#5f214b', 'ನೇರಳೆ', 'Plum'], peacock: ['#0b5260', 'ನವಿಲು', 'Peacock'], coffee: ['#5b3522', 'ಕಾಫಿ', 'Coffee'], blue: ['#17389b', 'ನೀಲಿ', 'Blue'] };
const HEX = /^#[0-9a-f]{6}$/i;
const rgbOf = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const light = rgb => { const [a, b, c] = rgb.map(x => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * a + .7152 * b + .0722 * c; };
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const blend = (rgb, to, k) => rgb.map(x => Math.round(x + (to - x) * k));
const hexOf = rgb => '#' + rgb.map(x => x.toString(16).padStart(2, '0')).join('');
/* The picked colour is shown exactly as picked. What adapts is the text on it (white or near-black) and, where the pick is too
   pale to read as text or as an icon on white, that text or icon turns neutral. Only a nearly white or black pick is nudged so buttons stay visible. */
const WHITE = [255, 255, 255], INK = [28, 22, 20], NIGHT = [25, 25, 29];
const shades = hex => {
  const pick = rgbOf(hex), nudge = (from, back, min, to) => { let c = from, k = 0; while (contrast(c, back) < min) c = blend(from, to, k += .02); return c; };
  const base = nudge(pick, WHITE, 1.3, 0), lift = nudge(pick, NIGHT, 1.5, 255);
  const on = c => contrast(c, WHITE) >= 4.5 ? '#ffffff' : contrast(c, INK) >= contrast(c, WHITE) ? hexOf(INK) : '#ffffff';
  const vars = { base: hexOf(base), lift: hexOf(lift), on: on(base), 'on-lift': on(lift) };
  if (contrast(base, blend(base, 255, .88)) < 4.5) vars['link-l'] = 'var(--ink)';
  if (contrast(base, WHITE) < 2.2) vars['accent-l'] = 'var(--ink)';
  if (contrast(lift, NIGHT) >= 3) vars['accent-d'] = 'var(--lift)';
  return vars;
};
const OWN_VARS = ['base', 'lift', 'on', 'on-lift', 'link-l', 'accent-l', 'accent-d'];
let theme = 'plum'; // a THEMES key, or the super admin's own colour as #rrggbb
const setTheme = name => {
  const own = HEX.test(name || ''), root = document.documentElement, vars = own ? shades(name) : {};
  theme = own ? name.toLowerCase() : THEMES[name] ? name : 'plum';
  root.dataset.theme = own ? 'own' : theme;
  OWN_VARS.forEach(v => { if (vars[v]) root.style.setProperty('--' + v, vars[v]); else root.style.removeProperty('--' + v); });
  document.querySelector('meta[name=theme-color]').content = vars.base || THEMES[theme][0];
  try { localStorage.setItem('nere-theme', theme); } catch { /* still applies for this visit */ }
};
const BRAND = '#ff6905'; // the colour chosen for this app; the icons and manifest match it
try { setTheme(localStorage.getItem('nere-theme') || BRAND); } catch { setTheme(BRAND); }

const phones = [];
const renderAll = () => {
  phones.forEach(p => { p.render(); p.followSheet(); });
  const n = ['work', 'approve', 'links', 'homes', 'money'].reduce((a, t) => a + phones[1].count(t), 0);
  document.getElementById('demo-count').textContent = n || '';
};

let installEvent = null;
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);

class Phone {
  constructor(role, el) {
    Object.assign(this, { role, el, lang: 'kn', tab: { resident: 'home', manager: 'work', owner: 'areas' }[role], filter: 'all', skillFilter: 'all', homeFilter: 'all', sheet: null });
    el.innerHTML = '<div class="shell"></div><div class="over"></div><div class="toasts" role="status"></div>';
    [this.shell, this.over, this.toasts] = el.children;
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (b) this.act(b.dataset.act, b.dataset.id, b);
    });
    el.addEventListener('submit', e => { e.preventDefault(); this.submit(e.target); });
    el.addEventListener('input', e => this.input(e.target));
    el.addEventListener('keydown', e => { if (e.key === 'Escape' && this.sheet) this.close(); });
  }

  L(kn, en) { return this.lang === 'kn' ? kn : en; }
  tx(v) { return esc(Array.isArray(v) ? this.L(...v) : v); }
  ago(at) {
    const h = Math.floor((Date.now() - at) / HOUR);
    if (h < 1) return this.L('ಈಗಷ್ಟೇ', 'Just now');
    if (h < 24) return this.L(`${h} ಗಂಟೆ ಹಿಂದೆ`, `${h} h ago`);
    const d = Math.floor(h / 24);
    return this.L(`${d} ದಿನ ಹಿಂದೆ`, `${d} d ago`);
  }
  when(ts, bare) {
    const d = new Date(ts), h = d.getHours(), days = Math.round((dayAt(ts, 0, 0) - dayAt(Date.now(), 0, 0)) / (24 * HOUR));
    const clock = `${h % 12 || 12}${d.getMinutes() ? ':' + String(d.getMinutes()).padStart(2, '0') : ''}`;
    const day = days === 0 ? this.L('ಇವತ್ತು', 'today') : days === 1 ? this.L('ನಾಳೆ', 'tomorrow') : d.toLocaleDateString(this.L('kn-IN', 'en-IN'), { weekday: 'long', day: 'numeric', month: 'long' });
    const part = h < 4 || h >= 20 ? 'ರಾತ್ರಿ' : h < 12 ? 'ಬೆಳಿಗ್ಗೆ' : h < 16 ? 'ಮಧ್ಯಾಹ್ನ' : 'ಸಂಜೆ';
    return this.L(`${day} ${part} ${clock} ${bare ? 'ಗಂಟೆ' : 'ಗಂಟೆಗೆ'}`, `${day} at ${clock} ${h < 12 ? 'am' : 'pm'}`);
  }
  price(p) { return p ? rupee(p) : `<span class="free">${this.L('ಉಚಿತ', 'Free')}</span>`; }
  kind(k) {
    return { vacate: this.L('ಬಾಡಿಗೆಯವರು ಹೊರಟ್ರು', 'Tenant moved out'), fault: this.L('Internet ಸಮಸ್ಯೆ', 'Internet problem'), new: this.L('ಹೊಸ connection', 'New connection'), off: this.L('Disconnect ಮಾಡಿ', 'Disconnect'), move: this.L('ಬೇರೆ ಮನೆಗೆ ಬದಲಿ', 'Move to another home') }[k];
  }
  count(tab) {
    if (tab === 'work') return db.requests.filter(r => r.step === 0).length + db.inbox.length;
    if (tab === 'approve') return db.joins.length + hallTodo().length + [...db.listings, ...db.skills].filter(l => l.status === 'pending').length;
    if (tab === 'home') return db.news.length + toPay().filter(g => !g.claim).length + myHall().filter(b => b.state === 'pay' && !b.claim).length + ownerAsks().length;
    if (tab === 'money') return db.ledger.filter(g => g.buyer && (g.claim || g.paid && !g.settled)).length;
    if (tab === 'homes') return claims().length;
    if (tab === 'vacant') return [...vacants().filter(unlisted), ...noDeal()].filter(t => !t.asked).length;
    if (tab === 'areas') return db.areas.filter(slow).length;
    if (tab === 'links') return db.leads.filter(d => d.step === 0).length;
    return 0;
  }

  cat(c) { return { study: this.L('ಪಾಠ', 'Tuition'), music: this.L('ಸಂಗೀತ, ನೃತ್ಯ', 'Music, dance'), art: this.L('ಕಲೆ', 'Art'), other: this.L('ಇತರೆ', 'Other') }[c]; }
  rate(k) { return k.price ? `${rupee(k.price)}${k.unit === 'month' ? this.L(' / ತಿಂಗಳು', ' / month') : this.L(' ರಿಂದ', ' onwards')}` : this.price(0); }
  tile(k) { return `<span class="pic thumb">${k.photo ? `<img src="${esc(k.photo)}" alt="">` : `<i class="cat">${icon(CATS[k.cat])}</i>`}</span>`; }

  nameOf(x) { return meIn(x.home) ? x.name || db.me.name : nameAt(x.home) || x.name || this.L('ನೆರೆಯವರು', 'Neighbour'); }
  who(x) { return this.tx(this.nameOf(x)); }
  face(x) {
    const name = this.nameOf(x);
    const [first] = new Intl.Segmenter('kn').segment(Array.isArray(name) ? this.L(...name) : name);
    return `<span class="face" aria-hidden="true">${esc(first ? first.segment.toUpperCase() : '')}</span>`;
  }

  /* Change the store, redraw both views, offer undo until something else changes. */
  commit(fn, message, undo) {
    const before = JSON.stringify(db);
    fn();
    db.rev++;
    save();
    renderAll();
    if (message) this.toast(message, undo && { before, rev: db.rev });
  }
  toast(message, undo) {
    clearTimeout(this.timer);
    this.undo = undo;
    this.toasts.innerHTML = `<div class="toast"><span>${message}</span>${undo ? `<button type="button" data-act="undo">${this.L('ಹಿಂದಕ್ಕೆ', 'Undo')}</button>` : ''}</div>`;
    this.timer = setTimeout(() => { this.toasts.innerHTML = ''; }, undo ? 7000 : 3500);
  }

  /* ---------- drawing ---------- */
  render() {
    this.el.lang = this.lang;
    const old = this.shell.querySelector('.view');
    const scroll = old && this.drawn === this.tab ? old.scrollTop : 0;
    const typed = this.shell.querySelector('form[data-form="join"]');
    const keep = typed && Object.fromEntries(new FormData(typed));
    const hadFocus = this.shell.contains(document.activeElement);

    if (this.role === 'resident' && db.me.state !== 'in') {
      this.shell.innerHTML = `<div class="view" tabindex="-1">${this.join()}</div>`;
      const form = this.shell.querySelector('form');
      if (form && keep) { form.house.value = keep.house; form.elements.name.value = keep.name; form.elements.initial.value = keep.initial; this.input(form.house); }
    } else {
      const tabs = this.role === 'owner'
        ? [['areas', 'grid', this.L('ಬಡಾವಣೆಗಳು', 'Communities')], ['vacant', 'home', this.L('ಖಾಲಿ ಮನೆ', 'Empty homes')], ['income', 'rupee', this.L('ನಿಮ್ಮ ಆದಾಯ', 'Your income')]]
        : this.role === 'resident'
        ? [['home', 'home', this.L('ಮನೆ', 'Home')], ['service', 'wifi', this.L('ಸೇವೆ', 'Service')], ['market', 'bag', this.L('ಕೊಡು-ಕೊಳ್ಳು', 'Market')], ['skills', 'art', this.L('ಕಲಿಕೆ', 'Skills')], ['help', 'help', this.L('ಸಹಾಯ', 'Help')]]
        : [['work', 'tool', this.L('ಕೆಲಸ', 'Work')], ['approve', 'check', this.L('ಒಪ್ಪಿಗೆ', 'Approve')], ['links', 'link', this.L('ಸೇರಿಸಿ', 'Connect')], ['homes', 'grid', this.L('ಮನೆಗಳು', 'Homes')], ['money', 'rupee', this.L('ಆದಾಯ', 'Earnings')]];
      this.shell.innerHTML = `<div class="view" tabindex="-1">${this[this.tab]()}</div><nav class="tabs" aria-label="${this.L('ಮುಖ್ಯ ಮೆನು', 'Main menu')}">${tabs.map(([id, ic, label]) => {
        const n = this.count(id);
        return `<button type="button" data-act="tab" data-id="${id}" ${this.tab === id ? 'aria-current="page"' : ''}>${icon(ic)}${label}${n ? `<b>${n}</b>` : ''}</button>`;
      }).join('')}</nav>`;
    }
    const view = this.shell.querySelector('.view');
    view.scrollTop = scroll;
    if (hadFocus) view.focus({ preventScroll: true });
    this.drawn = this.tab;
  }
  langBtn() { return `<button type="button" class="lang" data-act="lang" aria-label="${this.L('Switch to English', 'ಕನ್ನಡಕ್ಕೆ ಬದಲಿಸಿ')}">${this.L('EN', 'ಕ')}</button>`; }
  top(title) { return `<header class="top"><h1>${title}</h1>${this.role === 'owner' ? `<button type="button" class="lang" data-act="open" data-id="theme" title="${this.L('App ಬಣ್ಣ', 'App colour')}" aria-label="${this.L('App ಬಣ್ಣ', 'App colour')}">${icon('art')}</button>` : ''}${this.langBtn()}</header>`; }
  sheet_theme() {
    return [this.L('App ಬಣ್ಣ', 'App colour'), `<fieldset><legend>${this.L('ಒತ್ತಿದ ತಕ್ಷಣ ಎಲ್ಲರ app‌ನಲ್ಲೂ ಬದಲಾಗುತ್ತೆ', 'Changes for everyone as soon as you tap')}</legend>${this.radios('theme', Object.entries(THEMES).map(([k, [c, kn, en]]) => [k, `<i class="swatch" style="--c:${c}"></i>${this.L(kn, en)}`]), theme)}</fieldset>
      <div style="margin-top:18px"><span class="lab">${this.L('ನಿಮ್ಮದೇ ಬಣ್ಣ', 'Your own colour')}</span>
      <div class="own"><input type="color" name="own" value="${HEX.test(theme) ? theme : THEMES[theme][0]}" aria-label="${this.L('ಬಣ್ಣ ಆರಿಸಿ', 'Pick a colour')}"><input class="in" name="hex" maxlength="7" autocomplete="off" spellcheck="false" aria-label="${this.L('ಬಣ್ಣದ code', 'Colour code')}" value="${HEX.test(theme) ? theme : THEMES[theme][0]}"></div>
      <p class="hint" style="margin-top:8px" data-own>${this.ownHint()}</p></div>`];
  }
  ownHint() {
    return HEX.test(theme) && shades(theme).base !== theme ? this.L('ತುಂಬಾ ಬಿಳಿ ಬಣ್ಣ. Button ಕಾಣ್ಲಿ ಅಂತ ಸ್ವಲ್ಪ ಗಾಢ ಮಾಡಿದೆ.', 'Almost white, so it was darkened a little to keep buttons visible.')
      : this.L('ಬಣ್ಣದ ಚೌಕ ಒತ್ತಿ, ಅಥವಾ code ಹಾಕಿ. ಉದಾ: #5f214b', 'Tap the square, or type a code such as #5f214b');
  }
  empty(ic, title, text, button = '') { return `<div class="empty">${icon(ic)}<h3>${title}</h3><p class="sub">${text}</p>${button}</div>`; }

  join() {
    const waiting = db.me.state === 'waiting';
    const n = db.me.home;
    return `<div class="join"><div class="hero"><div class="hero-in">
      <div class="hero-row"><p>Layout Connect</p>${this.langBtn()}</div>
      <div class="big ${waiting ? '' : 'blank'}" id="live-plate" aria-hidden="true">${waiting ? pad(n) : '000'}</div>
    </div></div><div class="join-body">${waiting ? `
      <div><h1>${this.L('ಮ್ಯಾನೇಜರ್ ಒಪ್ಪಿಗೆಗೆ ಕಾಯ್ತಿದೆ', 'Waiting for the manager')}</h1>
      <p class="sub">${this.L('ನೀವು ಈ ಮನೆಯವರು ಅಂತ ಅವರು ಖಚಿತ ಮಾಡಿದ ತಕ್ಷಣ app ತೆರೆಯುತ್ತೆ.', 'The app opens as soon as they confirm you live here.')}</p></div>
      <button type="button" class="btn" data-act="demo-in">${this.L('Demo: ಈಗಲೇ ಒಪ್ಪಿಗೆ ಕೊಡಿ', 'Demo: approve now')}</button>
      <button type="button" class="text-btn" data-act="join-cancel">${this.L('ಮನೆ ನಂಬರ್ ಬದಲಿಸಿ', 'Change house number')}</button>` : `
      <div><h1>${this.L('ನಿಮ್ಮ ಮನೆ ನಂಬರ್ ಏನು?', 'What is your house number?')}</h1>
      <p class="sub">${this.L('ನೀವು ಇಲ್ಲಿಯವರು ಅಂತ ಮ್ಯಾನೇಜರ್ ಖಚಿತ ಮಾಡೋಕೆ ಮಾತ್ರ.', 'Only so the manager can confirm you live here.')}</p></div>
      ${db.me.state === 'moved' ? `<p class="note due">${this.L('ನೀವು ಹಳೆ ಮನೆಯಿಂದ ಹೊರಟಿದ್ದೀರಿ ಅಂತ ಮ್ಯಾನೇಜರ್ ಗುರುತಿಸಿದ್ದಾರೆ. ಇಲ್ಲೇ ಬೇರೆ ಮನೆಗೆ ಬಂದಿದ್ರೆ ಮತ್ತೆ ಸೇರಿಕೊಳ್ಳಿ.', 'The manager has marked you as moved out. If you moved to another home here, join again.')}</p>` : ''}
      ${db.me.state === 'refused' ? `<p class="err" role="alert">${this.L('ಮ್ಯಾನೇಜರ್ ಒಪ್ಪಲಿಲ್ಲ. ನಂಬರ್ ಸರಿ ಇದೆಯಾ ನೋಡಿ.', 'The manager did not approve this. Check the number.')}</p>` : ''}
      <form data-form="join" novalidate>
        <label><span class="lab">${this.L('ಮನೆ ನಂಬರ್', 'House number')}</span><input class="in" name="house" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="1 – ${TOTAL}"></label>
        <fieldset><legend>${this.L('ಯಾವ floor?', 'Which floor?')}</legend><div class="floors">${this.radios('floor', [0, 1, 2, 3].map(f => [f, f || 'Ground']), 0)}</div></fieldset>
        <fieldset><legend>${this.L('ನೀವು ಯಾರು?', 'You are')}</legend>${this.radios('role', [['owner', this.L('ಮನೆ owner', 'The owner')], ['tenant', this.L('ಬಾಡಿಗೆಗೆ ಇದ್ದೀನಿ', 'A tenant')]], 'owner')}</fieldset>
        <div class="name-row"><label><span class="lab">${this.L('ಹೆಸರು', 'Name')}</span><input class="in" name="name" autocomplete="given-name" maxlength="40"></label>
        <label><span class="lab">Initial</span><input class="in" name="initial" autocomplete="off" autocapitalize="characters" maxlength="5" placeholder="K"></label></div>
        <p class="hint">${this.L('ಇಬ್ಬರು ಸುರೇಶ್ ಇದ್ರೆ ಗೊತ್ತಾಗಲಿ ಅಂತ: ಸುರೇಶ್ K, ಸುರೇಶ್ M', 'So two people named Suresh can be told apart: Suresh K, Suresh M')}</p>
        <p class="err" role="alert"></p>
        <button class="btn">${this.L('ಸೇರಿಕೊಳ್ಳಿ', 'Join')}</button>
      </form>
      <p class="safe">${icon('shield')}<span>${this.L('ಬೇರೆ ನಿವಾಸಿಗಳಿಗೆ ನಿಮ್ಮ ಹೆಸರು ಮಾತ್ರ ಕಾಣುತ್ತೆ. ಮನೆ ನಂಬರ್, phone number ಕಾಣಲ್ಲ.', 'Other residents see only your name, never your house or phone number.')}</span></p>`}
    </div></div>`;
  }

  floorName(u) { const f = floorOf(u < 0 ? db.past[u].unit : u); return f ? this.L(`${f}ನೇ floor`, `Floor ${f}`) : this.L('Ground floor', 'Ground floor'); }
  roleName(k) { return { owner: 'Owner', tenant: this.L('ಬಾಡಿಗೆ', 'Tenant'), empty: this.L('ಖಾಲಿ', 'Empty') }[k]; }
  /* Resident */
  home() {
    const n = db.me.home, state = homeState(n);
    const status = {
      on: ['', this.L('Connection ಚಾಲೂ ಇದೆ', 'Connection is active')],
      fault: ['warn', this.L('Complaint ಕೊಟ್ಟಿದ್ದೀರಿ, ಕೆಲಸ ನಡೀತಿದೆ', 'Complaint sent, being looked at')],
      off: ['off', this.L('Connection ಇಲ್ಲ', 'No connection')]
    }[state];
    const q = (act, id, ic, label) => `<button type="button" data-act="${act}" data-id="${id}"><i>${icon(ic)}</i>${label}</button>`;
    const live = newest(db.listings.filter(l => l.status === 'live')).slice(0, 5);
    const install = standalone ? '' : installEvent
      ? `<div class="notice calm" style="margin-top:16px">${icon('down')}<div style="flex:1"><p>${this.L('Phone‌ನಲ್ಲಿ app ಆಗಿ ಇಟ್ಟುಕೊಳ್ಳಿ', 'Keep this as an app on your phone')}</p><button type="button" class="btn alt full" style="margin-top:8px" data-act="install">${this.L('Install ಮಾಡಿ', 'Install')}</button></div></div>`
      : isIOS ? `<div class="notice calm" style="margin-top:16px">${icon('down')}<p>${this.L('Install ಮಾಡಲು: Safari‌ನಲ್ಲಿ Share ಒತ್ತಿ, ನಂತರ “Add to Home Screen”.', 'To install: tap Share in Safari, then “Add to Home Screen”.')}</p></div>` : '';
    return `<div class="hero"><div class="hero-in">
        <div class="hero-row"><p>${this.L('ನಮಸ್ಕಾರ', 'Hello')}, ${esc(db.me.name)}</p>${this.langBtn()}</div>
        <h1 class="big" aria-label="${this.L('ಮನೆ', 'House')} ${n}">${pad(n)}</h1>
        ${unitsOf(houseOf(n)).length > 1 || roleOf(n) === 'tenant' ? `<p class="line-state" style="font-weight:400">${this.floorName(n)} · ${this.roleName(roleOf(n))}</p>` : ''}
        <p class="line-state"><span class="dot ${status[0]}"></span>${status[1]}</p>
      </div></div>
      <div class="pad">
        <div class="quick">
          ${q('open', 'req', 'fault', this.L('Internet ದೂರು', 'Internet problem'))}
                    ${q('open', 'sell', 'camera', this.L('ಮಾರಿ / ಕೊಡಿ', 'Sell or give'))}
          ${q('open', 'teach', 'art', this.L('ಕಲಿಸಿ / ಕಲೆ', 'Teach or create'))}
          ${q('open', 'ask', 'help', this.L('ಸಹಾಯ ಕೇಳಿ', 'Ask for help'))}
        </div>${install}
        ${ownerAsks().length ? `<div class="sec"><h2>${this.L('ನಿಮ್ಮ ಮನೆಗೆ ಹೊಸ ಬಾಡಿಗೆಯವರಾ?', 'New tenants in your house?')}</h2></div><div class="list">${ownerAsks().map(j => `<article class="card"><h3>${this.tx(j.name)}</h3><p class="sub">${this.floorName(j.home)} · ${this.ago(j.at)}</p><div class="acts"><button type="button" class="btn no" data-act="owner-no" data-id="${j.id}">${this.L('ಅಲ್ಲ', 'No')}</button><button type="button" class="btn" data-act="owner-yes" data-id="${j.id}">${icon('check')}${this.L('ಹೌದು, ನಮ್ಮವರು', 'Yes, they are mine')}</button></div></article>`).join('')}</div>` : ''}
        ${toPay().length ? `<div class="sec"><h2>${this.L('Deal ಆಯ್ತು, ಹಣ ಕಟ್ಟಿ', 'Deal agreed, please pay')}</h2></div><div class="list">${toPay().map(g => `<article class="card"><h3>${this.tx(g.title)} · ${rupee(g.price)}</h3><p class="sub">${this.who({ home: g.home })}</p>${g.claim ? `<p class="note sub">${this.L('Screenshot ಮ್ಯಾನೇಜರ್ ನೋಡ್ತಿದ್ದಾರೆ.', 'The manager is checking your screenshot.')}</p>` : `<div class="acts"><button type="button" class="btn" data-act="open" data-id="dealpay:${g.id}">${icon('qr')}${rupee(g.price)} ${this.L('ಕಟ್ಟಿ', 'pay now')}</button></div>`}</article>`).join('')}</div>` : ''}
        ${db.news.length ? `<div class="sec"><h2>${this.L('ನಿಮಗೆ ಹೊಸ ಸುದ್ದಿ', 'News for you')}</h2></div><div class="list">${newest(db.news).slice(0, 3).map(x => `<button type="button" class="card who news" data-act="news" data-id="${x.id}"><span class="face">${icon('bell')}</span><div><h3>${this.tx(x.text)}</h3><p class="sub">${this.ago(x.at)}</p></div><span class="tag">${this.L('ನೋಡಿ', 'View')}</span></button>`).join('')}</div>` : ''}
        ${liveNotices().length ? `<div class="sec"><h2>${this.L('ಸೂಚನೆಗಳು', 'Notices')}</h2></div>
        <div class="list">${liveNotices().map(x => this.notice(x)).join('')}</div>` : ''}
        <div class="sec"><h2>Community hall</h2></div><div class="list">${myHall().filter(b => b.state === 'pay').map(b => this.myBooking(b)).join('')}${this.events().slice(0, 2).map(b => this.event(b)).join('')}
        <button type="button" class="btn alt full" data-act="open" data-id="hall">${icon('hall')}${this.L('ಖಾಲಿ ದಿನ ನೋಡಿ, book ಮಾಡಿ', 'See free days and book')}</button></div>
        <div class="sec"><h2>${this.L('ಹೊಸದಾಗಿ ಬಂದಿದ್ದು', 'Just listed')}</h2><button type="button" data-act="tab" data-id="market">${this.L('ಎಲ್ಲ ನೋಡಿ', 'See all')}</button></div>
      </div><div class="rail">${live.map(l => this.item(l)).join('')}</div>`;
  }
  slotName(k) { return { am: this.L('ಬೆಳಿಗ್ಗೆ', 'Morning'), pm: this.L('ಮಧ್ಯಾಹ್ನ', 'Afternoon'), eve: this.L('ಸಂಜೆ', 'Evening') }[k]; }
  hallKind(k) { return { class: this.L('Class, ತರಬೇತಿ', 'Class'), show: this.L('ಕಾರ್ಯಕ್ರಮ, ಮಾರಾಟ', 'Show or sale'), meet: this.L('ಎಲ್ಲರ ಸಭೆ', 'Community meeting'), private: this.L('ಮನೆ function', 'Private function') }[k]; }
  hallWhen(b) { const [from, to] = SLOTS[b.slot].map(h => h % 12 || 12); return `${new Date(b.date).toLocaleDateString(this.L('kn-IN', 'en-IN'), { weekday: 'long', day: 'numeric', month: 'long' })} · ${this.slotName(b.slot)} ${from}–${to}`; }
  hallBy(b) { return b.home ? this.who({ home: b.home }) : this.L('ಮ್ಯಾನೇಜರ್', 'Manager'); }
  hallTag(b) {
    const [c, t] = b.claim ? ['wait', this.L('ಖಚಿತ ಆಗಬೇಕು', 'To be confirmed')] : { asked: ['wait', this.L('ಒಪ್ಪಿಗೆಗೆ ಕಾಯ್ತಿದೆ', 'Waiting for approval')], pay: ['wait', this.L('ಬಾಡಿಗೆ ಬಾಕಿ', 'Rent due')], booked: ['ok', this.L('Book ಆಗಿದೆ', 'Booked')] }[b.state];
    return `<span class="tag ${c}">${t}</span>`;
  }
  events() { return ahead().filter(b => b.state === 'booked' && b.kind !== 'private'); }
  event(b) {
    const on = b.going.includes(db.me.home), mine = b.home === db.me.home;
    return `<article class="card"><div class="who"><span class="face">${icon(b.kind === 'class' ? 'book' : b.kind === 'meet' ? 'chat' : 'music')}</span><div><h3>${this.tx(b.title)}</h3><p class="sub">${this.hallWhen(b)}</p><p class="sub">${this.hallBy(b)}${b.going.length ? ` · ${this.L(`${b.going.length} ಜನ ಬರ್ತಾರೆ`, `${b.going.length} going`)}` : ''}</p></div></div>
      ${mine || this.role !== 'resident' ? '' : `<div class="acts"><button type="button" class="btn alt" data-act="hall-go" data-id="${b.id}" aria-pressed="${on}">${on ? icon('check') + this.L('ನೀವು ಬರ್ತೀರಾ', 'You are going') : this.L('ನಾನು ಬರ್ತೀನಿ', 'I will come')}</button></div>`}</article>`;
  }
  myBooking(b) {
    return `<article class="card"><div class="who"><div><h3>${this.tx(b.title)}</h3><p class="sub">${this.hallWhen(b)}</p></div>${this.hallTag(b)}</div>
      ${b.claim ? `<p class="note sub">${this.L('Screenshot ಮ್ಯಾನೇಜರ್ ನೋಡ್ತಿದ್ದಾರೆ.', 'The manager is checking your screenshot.')}</p>` : b.state === 'booked' ? '' : `<div class="acts"><button type="button" class="btn no" data-act="hall-drop" data-id="${b.id}">${this.L('ರದ್ದು ಮಾಡಿ', 'Cancel')}</button>${b.state === 'pay' ? `<button type="button" class="btn" data-act="open" data-id="hallpay:${b.id}">${icon('qr')}${rupee(b.rent)} ${this.L('ಕಟ್ಟಿ', 'pay now')}</button>` : ''}</div>`}</article>`;
  }
  hallGrid() {
    const boss = this.role === 'manager', today = dayAt(Date.now(), 0, 0);
    const cell = (date, slot) => {
      const b = slotTaken(date, slot), day = this.hallWhen({ date, slot });
      if (b) {
        const mine = b.home === db.me.home, word = boss ? (b.home ? pad(b.home) : this.L('ನೀವು', 'You')) : mine ? this.L('ನಿಮ್ಮದು', 'Yours') : b.state === 'booked' ? this.L('ಖಾಲಿ ಇಲ್ಲ', 'Booked') : this.L('ಕೇಳಿದ್ದಾರೆ', 'Asked');
        return boss ? `<button type="button" class="slot-c ${b.state === 'booked' ? 'full' : 'half'}" data-act="open" data-id="hallview:${b.id}" aria-label="${day}, ${word}">${word}</button>` : `<span class="slot-c ${b.state === 'booked' ? 'full' : 'half'}">${word}</span>`;
      }
      if (slotStart({ date, slot }) < Date.now()) return '<span class="slot-c gone">–</span>';
      return `<button type="button" class="slot-c" data-act="open" data-id="hallbook:${date}-${slot}" aria-label="${day}, ${this.L('ಖಾಲಿ', 'Free')}">${this.L('ಖಾಲಿ', 'Free')}</button>`;
    };
    return `<div class="hall-grid"><span></span>${Object.keys(SLOTS).map(k => `<strong>${this.slotName(k)}</strong>`).join('')}
      ${Array.from({ length: HALL_DAYS }, (_, i) => dayAt(today, i, 0)).map(d => `<span class="day">${new Date(d).toLocaleDateString(this.L('kn-IN', 'en-IN'), { weekday: 'short' })} <b>${new Date(d).getDate()}</b></span>${Object.keys(SLOTS).map(k => cell(d, k)).join('')}`).join('')}</div>`;
  }
  sheet_hall() {
    const boss = this.role === 'manager', mine = boss ? [] : myHall(), events = this.events();
    const fund = db.bookings.filter(b => b.state === 'booked').reduce((n, b) => n + b.rent, 0);
    const sec = (title, body) => `<div class="sec"><h2>${title}</h2></div>${body}`;
    return ['Community hall', `${boss ? `<div class="money"><p>${this.L('Hall ನಿರ್ವಹಣೆಗೆ ಬಂದ ಬಾಡಿಗೆ', 'Rent received for hall upkeep')}</p><strong>${rupee(fund)}</strong><p>${this.L('ಇದು commission‌ನಲ್ಲಿ ಸೇರಲ್ಲ', 'Kept apart from commission')}</p></div>
        <button type="button" class="btn alt full" style="margin-top:10px" data-act="open" data-id="hallrent">${icon('rupee')}${this.L('ಬಾಡಿಗೆ ಬದಲಿಸಿ', 'Change the rent')}</button>` : ''}
      ${mine.length ? sec(this.L('ನಿಮ್ಮ booking', 'Your bookings'), `<div class="list lined">${mine.map(b => this.myBooking(b)).join('')}</div>`) : ''}
      ${sec(boss ? this.L('ಎರಡು ವಾರದ booking', 'Next two weeks') : this.L('ಖಾಲಿ ಇರೋದನ್ನು ಒತ್ತಿ book ಮಾಡಿ', 'Tap a free slot to book'), this.hallGrid())}
      ${events.length ? sec(this.L('ಬರೋ ಕಾರ್ಯಕ್ರಮಗಳು', 'Coming up'), `<div class="list lined">${events.map(b => this.event(b)).join('')}</div>`) : ''}`];
  }
  sheet_hallbook(id) {
    const [date, slot] = id.split('-'), boss = this.role === 'manager';
    return [boss ? this.L('Hall ಇಟ್ಟುಕೊಳ್ಳಿ', 'Reserve the hall') : this.L('Hall book ಮಾಡಿ', 'Book the hall'), `<form data-form="hallbook" data-id="${id}" novalidate><p><strong>${this.hallWhen({ date: +date, slot })}</strong></p>
      <fieldset><legend>${this.L('ಯಾವುದಕ್ಕೆ?', 'What for?')}</legend>${this.radios('kind', Object.keys(db.hallRent).map(k => [k, `<span class="stack">${boss && k === 'private' ? this.L('ಇತರೆ, ನಿವಾಸಿಗಳಿಗೆ ತೋರಿಸಬೇಡಿ', 'Other, hide from residents') : this.hallKind(k)}${boss ? '' : `<br>${this.price(db.hallRent[k])}`}</span>`]), 'class')}</fieldset>
      <label><span class="lab">${this.L('ಏನು ನಡೆಯುತ್ತೆ?', 'What is happening?')}</span><input class="in" name="title" maxlength="60" autocomplete="off" placeholder="${this.L('ಉದಾ: ಮಕ್ಕಳಿಗೆ dance class', 'e.g. dance class for children')}"></label>
      <p class="hint">${this.L('Class, ಕಾರ್ಯಕ್ರಮ, ಸಭೆ ಎಲ್ಲ ನಿವಾಸಿಗಳಿಗೂ ಕಾಣುತ್ತೆ. ಮನೆ function ವಿವರ ಮ್ಯಾನೇಜರ್‌ಗೆ ಮಾತ್ರ.', 'Classes, shows and meetings are shown to all residents. Details of a private function go only to the manager.')}</p>
      <p class="err" role="alert"></p><button class="btn">${boss ? this.L('ಉಳಿಸಿ', 'Save') : this.L('ಮ್ಯಾನೇಜರ್‌ಗೆ ಕೇಳಿ', 'Ask the manager')}</button></form>`];
  }
  sheet_hallpay(id) {
    const b = find(db.bookings, id);
    return [`${this.L('Hall ಬಾಡಿಗೆ', 'Hall rent')} · ${rupee(b.rent)}`, `<form data-form="hallpay" data-id="${id}" novalidate><p class="sub">${this.tx(b.title)} · ${this.hallWhen(b)}</p>
      ${this.payBox(b.rent)}
      <p class="err" role="alert"></p><button class="btn">${this.L('ಮ್ಯಾನೇಜರ್‌ಗೆ ಕಳಿಸಿ', 'Send to manager')}</button></form>`];
  }
  sheet_hallview(id) {
    const b = find(db.bookings, id), btn = (c, act, label, ic = '') => `<button type="button" class="btn ${c}" data-act="${act}" data-id="${id}">${ic}${label}</button>`;
    return [this.tx(b.title), `<div class="who">${b.home ? plate(b.home) : ''}<div><h3>${this.hallBy(b)}</h3><p class="sub">${this.hallKind(b.kind)} · ${this.price(b.rent)}</p></div>${this.hallTag(b)}</div><p class="note">${this.hallWhen(b)}</p>
      ${b.claim ? `<div class="qr proof"><img src="${esc(b.claim.photo)}" alt="${this.L('ಪಾವತಿ screenshot', 'Payment screenshot')}"></div><p class="safe" style="margin-top:12px">${icon('shield')}<span>${this.L('ನಿಮ್ಮ UPI ಅಥವಾ bank app‌ನಲ್ಲಿ ಹಣ ಬಂದಿದೆಯಾ ನೋಡಿ.', 'Check that the money is in your UPI or bank app.')}</span></p>` : ''}
      <div class="acts">${b.state === 'asked' ? btn('no', 'hall-no', this.L('ಬೇಡ', 'Reject')) + btn('', 'hall-yes', this.L('ಒಪ್ಪಿಗೆ', 'Approve'), icon('check'))
        : b.claim ? btn('no', 'hall-unpaid', this.L('ಹಣ ಬಂದಿಲ್ಲ', 'Not received')) + btn('', 'hall-paid', this.L('ಹಣ ಬಂದಿದೆ', 'Received'), icon('check'))
          : btn('no', 'hall-no', this.L('Booking ರದ್ದು', 'Cancel booking')) + (b.state === 'pay' ? btn('', 'hall-paid', `${rupee(b.rent)} ${this.L('ಬಂತು', 'received')}`) : '')}</div>`];
  }
  sheet_hallrent() {
    return [this.L('Hall ಬಾಡಿಗೆ', 'Hall rent'), `<form data-form="hallrent" novalidate><p class="hint">${this.L('ಒಂದು ಹೊತ್ತಿಗೆ. ಉಚಿತ ಆದ್ರೆ 0. ಈಗಾಗಲೇ ಕೇಳಿರೋ booking‌ಗೆ ಹಳೆ ಬಾಡಿಗೆಯೇ.', 'Per slot, 0 for free. Bookings already asked for keep their old rent.')}</p>
      ${Object.entries(db.hallRent).map(([k, p]) => `<label><span class="lab">${this.hallKind(k)} (₹)</span><input class="in" name="${k}" data-num inputmode="numeric" maxlength="6" autocomplete="off" value="${p}"></label>`).join('')}
      <p class="err" role="alert"></p><button class="btn">${this.L('ಉಳಿಸಿ', 'Save')}</button></form>`];
  }
  notice(x) { return `<div class="notice ${x.urgent ? '' : 'calm'}">${icon(x.urgent ? 'fault' : 'bell')}<div><p>${this.tx(x.text)}</p><p class="sub">${this.L('ಹಾಕಿದ್ದು', 'Posted')} ${this.ago(x.at)}${x.until ? ` · ${this.L(`${this.when(x.until, true)}ವರೆಗೆ`, `until ${this.when(x.until)}`)}` : ''}</p></div></div>`; }
  areaName(id) { const a = find(db.areas, id); return a ? this.tx(a.name) : this.L('ಬೇರೆ ಬಡಾವಣೆ', 'another community'); }
  amt(l) { return l.prop === 'rent' ? `${rupee(l.price)}${this.L(' / ತಿಂಗಳು', ' / month')}` : this.price(l.price); }
  item(l) {
    return `<button type="button" class="item" data-act="open" data-id="item:${l.id}"><span class="pic">${picture(l)}</span><strong>${this.amt(l)}</strong><span class="t">${this.tx(l.title)}</span><span class="sub">${l.area ? this.areaName(l.area) : this.who(l)}</span></button>`;
  }
  steps(step) {
    return `<ol class="steps">${[this.L('ತಲುಪಿದೆ', 'Received'), this.L('ಕೆಲಸ ನಡೀತಿದೆ', 'In progress'), this.L('ಮುಗೀತು', 'Done')].map((s, i) =>
      `<li class="${i < step || step === 2 ? 'past' : i === step ? 'now' : ''}" ${i === step ? 'aria-current="step"' : ''}>${s}</li>`).join('')}</ol>`;
  }
  service() {
    const mine = newest(db.requests.filter(r => r.home === db.me.home));
    const add = `<button type="button" class="btn full" data-act="open" data-id="req">${icon('plus')}${this.L('ಹೊಸ request', 'New request')}</button>`;
    return this.top(this.L('ನಿಮ್ಮ ಸೇವೆಗಳು', 'Your services')) + `<div class="pad list">${db.services[db.me.home].length ? `<section class="card">${db.services[db.me.home].map(v => this.service_(v, v.claim ? `<p class="note sub">${this.L('Screenshot ಮ್ಯಾನೇಜರ್ ನೋಡ್ತಿದ್ದಾರೆ.', 'The manager is checking your screenshot.')}</p>` : `<div class="acts"><button type="button" class="btn ${payState(v) === 'paid' ? 'alt' : ''}" data-act="open" data-id="payfor:${db.me.home}-${v.type}">${icon('qr')}${rupee(v.price)} ${payState(v) === 'paid' ? this.L('ಕಟ್ಟಿ ಅಥವಾ plan ಬದಲಿಸಿ', 'pay or change plan') : this.L('ಕಟ್ಟಿ', 'pay now')}</button></div>`)).join('')}</section>` : ''}${mine.length ? add + mine.map(r => `
      <article class="card"><h3>${this.kind(r.kind)}</h3>${r.plan ? `<p>${this.serviceName(r.svc)} · ${esc(r.plan)}</p>` : ''}<p class="sub">${this.ago(r.at)}</p>${r.note ? `<p class="note">${this.tx(r.note)}</p>` : ''}${this.steps(r.step)}</article>`).join('')
      : this.empty('wifi', this.L('ಯಾವ request ಇಲ್ಲ', 'No requests yet'), this.L('ದೂರು, ಹೊಸ line, disconnect: ಎಲ್ಲ ಇಲ್ಲಿಂದ ಕೇಳಿ. ಎಲ್ಲಿಗೆ ಬಂತು ಅಂತ ಇಲ್ಲೇ ಕಾಣುತ್ತೆ.', 'Report a fault, ask for a line or disconnect, and follow it here.'), add)}${this.myHouse()}</div>`;
  }
  myHouse() {
    const me = db.me.home, others = roleOf(me) === 'owner' ? unitsOf(houseOf(me)).filter(u => u !== me && roleOf(u) !== 'owner') : [];
    return others.length ? `<section class="card sent"><h2>${this.L('ನಿಮ್ಮ ಮನೆಯ ಬಾಡಿಗೆ floor‌ಗಳು', 'Floors you rent out')}</h2>${others.map(u => `<div class="sent-row"><div><p>${this.floorName(u)}</p><p class="sub">${roleOf(u) === 'empty' ? this.L('ಖಾಲಿ ಇದೆ', 'Empty') : personAt(u) ? this.tx(personAt(u)) : this.L('ಬಾಡಿಗೆಯವರು', 'Tenant')}</p></div>${roleOf(u) === 'empty' ? this.toLet(u) : db.requests.some(q => q.unit === u && q.step < 2) ? `<span class="tag wait">${this.L('ತಿಳಿಸಿದ್ದೀರಿ', 'Reported')}</span>` : `<button type="button" class="btn alt" style="flex:none" data-act="vacate" data-id="${u}">${this.L('ಹೊರಟ್ರು', 'They left')}</button>`}</div>`).join('')}</section>` : '';
  }
  market() {
    const f = this.filter;
    const mine = f === 'mine';
    const items = newest(db.listings.filter(l => mine ? l.home === db.me.home && l.status !== 'removed' : l.status === 'live' && (!l.area || l.wide) && (f === 'all' || (f === 'prop' ? l.prop : !l.prop && (f === 'free') === !l.price))));
    const tags = { pending: ['wait', this.L('ಒಪ್ಪಿಗೆಗೆ ಕಾಯ್ತಿದೆ', 'Waiting for approval')], live: ['ok', this.L('ಎಲ್ಲರಿಗೂ ಕಾಣ್ತಿದೆ', 'Visible to all')], rejected: ['bad', this.L('ಒಪ್ಪಲಿಲ್ಲ', 'Not approved')], sold: ['', this.L('ಮುಗೀತು', 'Done')] };
    const add = `<button type="button" class="btn full" data-act="open" data-id="sell">${icon('camera')}${this.L('ನಿಮ್ಮ ವಸ್ತು ಹಾಕಿ', 'Post an item')}</button>`;
    return this.top(this.L('ಕೊಡು-ಕೊಳ್ಳು', 'Market')) + `<div class="chips">${[['all', this.L('ಎಲ್ಲ', 'All')], ['free', this.L('ಉಚಿತ', 'Free')], ['sale', this.L('ಮಾರಾಟಕ್ಕೆ', 'For sale')], ['prop', this.L('ಮನೆ', 'Homes')], ['mine', this.L('ನನ್ನದು', 'Mine')]].map(([id, t]) =>
      `<button type="button" data-act="filter" data-id="${id}" aria-pressed="${f === id}">${t}</button>`).join('')}</div>
      <div class="pad">${add}<div style="height:16px"></div>${!items.length && !(mine && this.asked('item'))
        ? this.empty('bag', this.L('ಇಲ್ಲಿ ಇನ್ನೂ ಏನೂ ಇಲ್ಲ', 'Nothing here yet'), this.L('ಮನೆಯಲ್ಲಿ ಬಳಸದ ವಸ್ತು ಇದ್ರೆ photo ತೆಗೆದು ಹಾಕಿ.', 'Take a photo of something you no longer use.'))
        : mine ? `<div class="list">${items.map(l => `<article class="card"><div class="who"><span class="pic thumb">${picture(l)}</span><div><h3>${this.tx(l.title)}</h3><p>${this.amt(l)}</p><span class="tag ${tags[l.status][0]}">${tags[l.status][1]}</span></div></div>${this.due(l.id)}
          ${l.status === 'sold' ? '' : `<div class="acts"><button type="button" class="btn no" data-act="post-del" data-id="${l.id}">${this.L('ತೆಗೀರಿ', 'Remove')}</button>${l.status === 'live' ? `<button type="button" class="btn alt" data-act="sold" data-id="${l.id}">${l.prop === 'rent' ? this.L('ಬಾಡಿಗೆ ಆಯ್ತು', 'Mark as rented') : l.price ? this.L('ಮಾರಾಟ ಆಯ್ತು', 'Mark as sold') : this.L('ಕೊಟ್ಟಾಯ್ತು', 'Mark as given')}</button>` : ''}</div>`}</article>`).join('')}</div>${this.asked('item')}`
        : `<div class="grid">${items.map(l => this.item(l)).join('')}</div>`}</div>`;
  }
  serviceName(t) { return t === 'net' ? 'Internet' : 'TV'; }
  date(ts) { return new Date(ts).toLocaleDateString(this.L('kn-IN', 'en-IN'), { day: 'numeric', month: 'long' }); }
  payTag(v) {
    const n = daysLeft(v), st = payState(v);
    if (v.claim) return `<span class="tag wait">${this.L('ಖಚಿತ ಆಗಬೇಕು', 'To be confirmed')}</span>`;
    return st === 'late' ? `<span class="tag bad">${this.L(`ಬಾಕಿ, ${-n} ದಿನ ತಡ`, `Unpaid, ${-n} d late`)}</span>`
      : st === 'soon' ? `<span class="tag wait">${n ? this.L(`${n} ದಿನದಲ್ಲಿ ಕೊಡಬೇಕು`, `Due in ${n} d`) : this.L('ಇವತ್ತು ಕೊಡಬೇಕು', 'Due today')}</span>`
      : `<span class="tag ok">${this.L('ಪಾವತಿ ಆಗಿದೆ', 'Paid')}</span>`;
  }
  service_(v, acts = '') {
    return `<div class="svc"><div class="who"><span class="face">${icon(v.type === 'net' ? 'wifi' : 'tv')}</span><div><h3>${this.serviceName(v.type)} · ${esc(v.plan)}</h3><p>${rupee(v.price)} ${this.L('/ ತಿಂಗಳು', '/ month')}</p></div>${this.payTag(v)}</div>
      <p class="sub">${payState(v) === 'late' ? this.L('ಕೊಡಬೇಕಿದ್ದ ದಿನ', 'Was due') : this.L('ಮುಂದಿನ ಪಾವತಿ', 'Next payment')}: <strong>${this.date(v.due)}</strong></p>${acts}</div>`;
  }
  planChange(v) { return v.claim?.plan && v.claim.plan !== v.plan ? `<p class="note due">${this.L('Plan ಬದಲು', 'Plan change')}: ${esc(v.plan)} → ${esc(v.claim.plan)}</p>` : ''; }
  payActs(n, v) {
    const id = `${n}-${v.type}`;
    if (v.claim) return `<button type="button" class="btn" data-act="open" data-id="proof:${id}">${this.L('Screenshot ನೋಡಿ', 'See screenshot')}</button>`;
    return payState(v) === 'paid' ? '' : `<button type="button" class="btn alt" data-act="remind" data-id="${id}" ${v.reminded ? 'disabled' : ''}>${v.reminded ? icon('check') + this.L('ನೆನಪಿಸಿದೆ', 'Reminded') : this.L('ನೆನಪಿಸಿ', 'Remind')}</button><button type="button" class="btn" data-act="pay" data-id="${id}">${rupee(v.price)} ${this.L('ಬಂತು', 'received')}</button>`;
  }
  leadTag(d) { return `<span class="tag ${d.step ? 'ok' : 'wait'}">${d.step ? this.L('ಮ್ಯಾನೇಜರ್ ಸೇರಿಸಿದ್ದಾರೆ', 'Connected by the manager') : this.L('ಮ್ಯಾನೇಜರ್ phone‌ಗೆ ಕಾಯಿರಿ', 'The manager will call you')}</span>`; }
  asked(type) {
    const mine = newest(db.leads.filter(d => d.from === db.me.home && d.type === type));
    return mine.length ? `<div class="sec"><h2>${this.L('ನೀವು ಕೇಳಿದ್ದು', 'You asked for')}</h2></div><div class="list">${mine.map(d => { const p = post(d.ref); return `<button type="button" class="card who" data-act="open" data-id="${type}:${p.id}">${p.cat ? this.tile(p) : `<span class="pic thumb">${picture(p)}</span>`}<div><h3>${this.tx(p.title)}</h3><p class="sub">${this.who(p)}</p>${this.leadTag(d)}</div></button>`; }).join('')}</div>` : '';
  }
  due(id) {
    return db.ledger.filter(g => g.ref === id).map(g => {
      const fee = feeOf(g), rest = rupee(g.price - fee);
      if (g.buyer) return `<p class="note ${g.settled ? 'sub' : 'due'}">${!g.paid ? this.L(`ಕೊಳ್ಳೋರು ${rupee(g.price)} ಮ್ಯಾನೇಜರ್ QR‌ಗೆ ಕಟ್ಟಬೇಕು`, `Waiting for the buyer to pay ${rupee(g.price)} to the manager’s QR`)
        : g.settled ? this.L(`${rest} ನಿಮಗೆ ತಲುಪಿದೆ (commission ${rupee(fee)})`, `${rest} paid to you (commission ${rupee(fee)})`)
          : this.L(`${rest} ಮ್ಯಾನೇಜರ್ ನಿಮಗೆ ಕೊಡ್ತಾರೆ (commission ${rupee(fee)} ಕಳೆದು)`, `The manager will pay you ${rest} (after ${rupee(fee)} commission)`)}</p>`;
      return g.paid ? '' : `<p class="note due">${this.L(`ಮ್ಯಾನೇಜರ್‌ಗೆ ${rupee(fee)} commission ಕೊಡಬೇಕು`, `${rupee(fee)} commission due to the manager`)}</p>`;
    }).join('');
  }
  skills() {
    const f = this.skillFilter, mine = f === 'mine';
    const tags = { pending: ['wait', this.L('ಒಪ್ಪಿಗೆಗೆ ಕಾಯ್ತಿದೆ', 'Waiting for approval')], live: ['ok', this.L('ಎಲ್ಲರಿಗೂ ಕಾಣ್ತಿದೆ', 'Visible to all')], rejected: ['bad', this.L('ಒಪ್ಪಲಿಲ್ಲ', 'Not approved')] };
    const items = newest(db.skills.filter(k => mine ? k.home === db.me.home && k.status !== 'removed' : k.status === 'live' && (f === 'all' || k.cat === f)));
    return this.top(this.L('ಕಲೆ-ಕಲಿಕೆ', 'Skills')) + `<div class="chips">${[['all', this.L('ಎಲ್ಲ', 'All')], ...Object.keys(CATS).map(c => [c, this.cat(c)]), ['mine', this.L('ನನ್ನದು', 'Mine')]].map(([id, t]) => `<button type="button" data-act="skill-filter" data-id="${id}" aria-pressed="${f === id}">${t}</button>`).join('')}</div>
      <div class="pad list"><button type="button" class="btn full" data-act="open" data-id="teach">${icon('plus')}${this.L('ನಿಮ್ಮ ಕಲೆ ಅಥವಾ class ಹಾಕಿ', 'Publish your skill')}</button>
      ${items.length || (mine && this.asked('skill')) ? items.map(k => `<button type="button" class="card who" data-act="open" data-id="skill:${k.id}">${this.tile(k)}<div><h3>${this.tx(k.title)}</h3><p class="sub">${this.who(k)} · ${this.cat(k.cat)}</p><strong>${this.rate(k)}</strong>${mine ? ` <span class="tag ${tags[k.status][0]}">${tags[k.status][1]}</span>${this.due(k.id)}` : ''}</div></button>`).join('') + (mine ? this.asked('skill') : '')
        : this.empty('art', this.L('ಇಲ್ಲಿ ಇನ್ನೂ ಯಾರೂ ಇಲ್ಲ', 'Nobody here yet'), this.L('ನಿಮಗೆ ಗೊತ್ತಿರೋದನ್ನು ನೆರೆಯವರಿಗೆ ಕಲಿಸಿ ಅಥವಾ ಮಾಡಿಕೊಡಿ.', 'Teach or make something for your neighbours.'))}</div>`;
  }
  help() {
    const me = db.me.home;
    return this.top(this.L('ನೆರೆಹೊರೆ ಸಹಾಯ', 'Neighbour help')) + `<div class="pad list">
      <button type="button" class="btn full" data-act="open" data-id="ask">${icon('plus')}${this.L('ಸಹಾಯ ಕೇಳಿ', 'Ask for help')}</button>
      ${newest(db.asks).map(a => { const mine = a.home === me, on = a.offers.includes(me); return `<article class="card">
        <div class="who">${this.face(a)}<div><p class="sub">${this.who(a)} · ${this.ago(a.at)}</p><h3>${this.tx(a.text)}</h3>${a.offers.length ? `<p class="sub">${this.L(`${a.offers.length} ಜನ ಸಿದ್ಧ`, `${a.offers.length} offered`)}</p>` : ''}</div></div>
        <div class="acts"><button type="button" class="btn alt" data-act="open" data-id="talk:${a.id}">${icon('chat')}${this.L('ಮಾತುಕತೆ', 'Discuss')}${a.talk.length ? ` ${a.talk.length}` : ''}</button>${mine ? `<button type="button" class="btn alt" data-act="ask-done" data-id="${a.id}">${this.L('ಸಹಾಯ ಸಿಕ್ತು, ತೆಗೀರಿ', 'Got help, remove')}</button>`
          : `<button type="button" class="btn alt" data-act="offer" data-id="${a.id}" aria-pressed="${on}">${on ? icon('check') + this.L('ನೀವು ಸಿದ್ಧ ಅಂದಿದ್ದೀರಿ', 'You offered') : this.L('ನಾನು ಸಹಾಯ ಮಾಡ್ತೀನಿ', 'I can help')}</button>`}</div></article>`; }).join('')}</div>`;
  }

  /* Super admin */
  areas() {
    const all = db.areas.map(a => [a, stats(a)]), sum = k => all.reduce((n, [, x]) => n + x[k], 0);
    const stat = (n, label) => `<div><strong>${n}</strong><span>${label}</span></div>`;
    return this.top('Super admin') + `<div class="pad"><div class="money"><p>${this.L('Deals‌ನಿಂದ ನಿಮ್ಮ ಪಾಲು', 'Your share from deals')}</p><strong>${rupee(sum('got') + sum('due') + sum('later'))}</strong><p>${this.L(`${all.length} ಬಡಾವಣೆಗಳು · ${sum('homes')} ಮನೆಗಳು`, `${all.length} communities · ${sum('homes')} homes`)}</p></div>
      <button type="button" class="btn alt full" style="margin:10px 0" data-act="open" data-id="area:new">${icon('plus')}${this.L('ಹೊಸ ಬಡಾವಣೆ ಸೇರಿಸಿ', 'Add a community')}</button>
      <div class="list">${all.map(([a, x]) => `<button type="button" class="card area" data-act="open" data-id="areaview:${a.id}">
        <div class="who"><div><h3>${this.tx(a.name)}</h3><p class="sub">${this.tx(a.manager)} · ${x.homes} ${this.L('ಮನೆಗಳು', 'homes')}</p></div>${slow(a) ? `<span class="tag wait">${this.L('ದೂರು ಕಾಯ್ತಿದೆ', 'Requests waiting')}</span>` : ''}</div>
        <div class="stats">${stat(x.posted + x.skills, this.L('ಹಾಕಿದ್ದು', 'Posted'))}${stat(x.sold + x.skillDeals, this.L('Deal ಆಗಿದ್ದು', 'Deals done'))}${stat(rupee(x.got + x.due + x.later), this.L('ನಿಮ್ಮ ಪಾಲು', 'Your share'))}</div></button>`).join('')}</div></div>`;
  }
  vacant() {
    const list = vacants().sort((a, b) => unlisted(b) - unlisted(a) || a.at - b.at), odd = noDeal(), others = db.listings.filter(l => l.area && l.status === 'live');
    const stat = (n, label) => `<div><strong>${n}</strong><span>${label}</span></div>`;
    const ask = t => t.asked ? `<p class="note"><span class="tag wait">${this.L('ಮ್ಯಾನೇಜರ್‌ನ ಕೇಳಿದ್ದೀರಿ', 'You asked the manager')}</span></p>` : '';
    const askBtn = t => t.asked ? '' : `<button type="button" class="btn alt" data-act="turn-ask" data-id="${t.id}">${this.L('ಮ್ಯಾನೇಜರ್‌ನ ಕೇಳಿ', 'Ask the manager')}</button>`;
    const wide = (l, on, off) => `<div class="acts"><button type="button" class="btn ${l.wide ? 'no' : ''}" style="flex:1" data-act="wide" data-id="${l.id}">${l.wide ? off : icon('link') + on}</button></div>`;
    const card = t => {
      const l = propOf(t.unit), sold = dealFor(t.unit);
      const tag = sold ? ['ok', this.L('Deal ಆಯ್ತು, ಬರೋದು ಬಾಕಿ', 'Deal done, not moved in')] : !l ? ['bad', this.L('ಯಾರೂ ಹಾಕಿಲ್ಲ', 'Not listed')] : l.status === 'pending' ? ['wait', this.L('ಮ್ಯಾನೇಜರ್ ಒಪ್ಪಿಲ್ಲ', 'Not approved yet')] : ['ok', l.prop === 'rent' ? this.L('ಬಾಡಿಗೆಗೆ', 'For rent') : this.L('ಮಾರಾಟಕ್ಕೆ', 'For sale')];
      return `<article class="card"><div class="who">${plate(t.unit)}<div><h3>${l ? this.amt(l) : this.floorName(t.unit)}</h3><p class="sub">${l ? `${this.floorName(t.unit)} · ` : ''}${this.L('ಖಾಲಿ ಆಗಿದ್ದು', 'Empty since')} ${this.ago(t.at)}</p></div><span class="tag ${tag[0]}">${tag[1]}</span></div>${
        l?.status === 'live' ? l.open ? wide(l, this.L('ಬೇರೆ ಬಡಾವಣೆಗೂ ತೋರಿಸಿ', 'Show in other communities'), this.L('ಬೇರೆ ಬಡಾವಣೆಯಿಂದ ತೆಗೀರಿ', 'Stop showing elsewhere')) : `<p class="note sub">${this.L('ಇಲ್ಲಿ ಮಾತ್ರ ತೋರಿಸಿ ಅಂತ owner ಹೇಳಿದ್ದಾರೆ', 'The owner wants it shown only here')}</p>`
        : unlisted(t) ? ask(t) + (t.asked ? '' : `<div class="acts">${askBtn(t)}</div>`) : ''}</article>`;
    };
    return this.top(this.L('ಖಾಲಿ ಮನೆಗಳು', 'Empty homes')) + `<div class="pad"><div class="card"><div class="stats" style="margin-top:0;padding-top:0;border-top:0">${stat(list.length, this.L('ಖಾಲಿ', 'Empty'))}${stat(list.filter(unlisted).length, this.L('ಹಾಕಿಲ್ಲ', 'Not listed'))}${stat(odd.length, this.L('Deal ಇಲ್ಲದೆ ತುಂಬಿದ್ದು', 'Filled, no deal'))}</div></div>
      ${odd.length ? `<div class="sec"><h2>${this.L('Cross-check ಮಾಡಿ', 'Cross-check')}</h2></div><div class="list">${odd.map(t => `<article class="card"><div class="who">${plate(t.unit)}<div><h3>${this.L('ಹೊಸ ಬಾಡಿಗೆಯವರು ಬಂದಿದ್ದಾರೆ', 'New tenants moved in')}</h3><p class="sub">${this.ago(t.filled)} · ${this.L('ಯಾವ deal‌ ಕೂಡ ದಾಖಲಾಗಿಲ್ಲ', 'no deal was recorded')}</p></div></div>${ask(t)}<div class="acts"><button type="button" class="btn no" data-act="turn-ok" data-id="${t.id}">${this.L('ಸರಿ ಇದೆ', 'It is fine')}</button>${askBtn(t)}</div></article>`).join('')}</div>` : ''}
      <div class="sec"><h2>${this.tx(db.areas[0].name)}</h2></div>${list.length ? `<div class="list">${list.map(card).join('')}</div>` : this.empty('home', this.L('ಯಾವ ಮನೆಯೂ ಖಾಲಿ ಇಲ್ಲ', 'No empty homes'), this.L('ಬಾಡಿಗೆಯವರು ಹೊರಟ್ರೆ ಇಲ್ಲಿ ಕಾಣುತ್ತೆ.', 'When tenants leave, the home shows up here.'))}
      ${others.map(l => `<div class="sec"><h2>${this.tx(find(db.areas, l.area).name)}</h2></div><article class="card"><h3>${this.amt(l)}</h3><p class="sub">${this.tx(l.title)}</p>${wide(l, this.L('ನಮ್ಮ ಬಡಾವಣೆಗೂ ತೋರಿಸಿ', 'Show in our layout'), this.L('ನಮ್ಮ ಬಡಾವಣೆಯಿಂದ ತೆಗೀರಿ', 'Stop showing in our layout'))}</article>`).join('')}</div>`;
  }
  income() {
    const all = db.areas.map(a => [a, stats(a)]);
    const got = all.reduce((n, [a, x]) => n + x.got + (a.paid ? a.fee : 0), 0), due = all.reduce((n, [a, x]) => n + x.due + (a.paid ? 0 : a.fee), 0);
    const row = (label, sub, done, amount, act, id) => `<div class="sent-row"><div><p>${label}: ${rupee(amount)}</p>${sub ? `<p class="sub">${sub}</p>` : ''}</div>${done ? `<span class="tag ok">${this.L('ಬಂತು', 'Received')}</span>` : amount ? `<button type="button" class="btn alt" style="flex:none" data-act="${act}" data-id="${id}">${this.L('ಬಂತು', 'Received')}</button>` : ''}</div>`;
    return this.top(this.L('ನಿಮ್ಮ ಆದಾಯ', 'Your income')) + `<div class="pad"><div class="money"><p>${this.L('ನಿಮಗೆ ಬಂದಿದ್ದು', 'Received')}</p><strong>${rupee(got)}</strong><p>${this.L(`ಮ್ಯಾನೇಜರ್‌ಗಳಿಂದ ಬರಬೇಕಾದ್ದು ${rupee(due)}`, `${rupee(due)} due from managers`)}</p></div>
      <p class="hint" style="margin:12px 0">${this.L('App‌ನಲ್ಲಿ ಆದ deals‌ನ commission‌ನಲ್ಲಿ ನಿಮ್ಮ ಪಾಲು. ಮ್ಯಾನೇಜರ್‌ನ internet ಮತ್ತು TV ಹಣ ಇದರಲ್ಲಿ ಸೇರಲ್ಲ.', 'Your part of the commission on deals made in the app. The manager’s internet and TV payments are not included.')}</p>
      <div class="list">${all.map(([a, x]) => `<article class="card"><h3>${this.tx(a.name)}</h3><p class="sub">${this.tx(a.manager)}</p>
        ${row(`${this.L('Deals ಪಾಲು', 'Share of deals')} ${a.share}%`, x.later ? this.L(`ಇನ್ನೂ ${rupee(x.later)} ಮ್ಯಾನೇಜರ್‌ಗೇ ಬಂದಿಲ್ಲ`, `${rupee(x.later)} more once the manager collects it`) : '', !x.due && x.got > 0, x.due || x.got, 'share-paid', a.id)}
        ${a.fee ? row(this.L('ತಿಂಗಳ app ಶುಲ್ಕ', 'Monthly app fee'), '', a.paid, a.fee, 'fee-paid', a.id) : ''}</article>`).join('')}</div></div>`;
  }
  sheet_areaview(id) {
    const a = find(db.areas, id), x = stats(a), row = (k, v) => `<div class="fact"><span>${k}</span><strong>${v}</strong></div>`;
    return [this.tx(a.name), `<p class="sub">${this.tx(a.manager)} · ${x.homes} ${this.L('ಮನೆಗಳು', 'homes')}</p>
      ${a.live ? row(this.L('ಕುಟುಂಬಗಳು (floor ಸೇರಿ)', 'Households, with floors'), Object.keys(db.services).filter(u => roleOf(+u) !== 'empty').length) : ''}${row(this.L('ವಸ್ತು ಹಾಕಿದ್ದು', 'Items posted'), x.posted)}${row(this.L('ಮಾರಿದ್ದು ಅಥವಾ ಕೊಟ್ಟಿದ್ದು', 'Sold or given'), x.sold)}${a.live ? row(this.L('ಮನೆ ಬಾಡಿಗೆ, ಮಾರಾಟ deals', 'Homes let or sold'), db.ledger.filter(g => g.prop).length) : ''}${row(this.L('ಕಲೆ-ಕಲಿಕೆ ಹಾಕಿದ್ದು', 'Skills published'), x.skills)}${row(this.L('ಕಲೆ-ಕಲಿಕೆ deals', 'Skill deals'), x.skillDeals)}${row(this.L('ಸಹಾಯ ಕೇಳಿದ್ದು (ಉಚಿತ)', 'Help requests (free)'), x.help)}${row(this.L('Hall booking', 'Hall bookings'), a.live ? db.bookings.filter(b => b.state === 'booked').length : { x2: 6, x3: 4 }[a.id] || 0)}
      ${row(this.L('Deals ಒಟ್ಟು ಮೊತ್ತ', 'Total value of deals'), rupee(x.value))}${row(this.L('ಇದರಲ್ಲಿ ಹಣ ಬಂದಿದ್ದು', 'Paid so far'), rupee(x.received))}${row('Commission', rupee(x.commission))}${row(`${this.L('ಇದರಲ್ಲಿ ನಿಮ್ಮ ಪಾಲು', 'Your share of it')}, ${a.share}%`, rupee(x.got + x.due + x.later))}${a.fee ? row(this.L('ತಿಂಗಳ app ಶುಲ್ಕ', 'Monthly app fee'), rupee(a.fee)) : ''}${row(this.L('ಬಾಕಿ ಇರೋ ದೂರು, request', 'Open requests'), x.open)}
      <p class="safe" style="margin:14px 0">${icon('shield')}<span>${this.L('ಇಲ್ಲಿ ಲೆಕ್ಕ ಮಾತ್ರ. ನಿವಾಸಿಗಳ ಹೆಸರು ಮತ್ತು ವಿವರ ಮ್ಯಾನೇಜರ್‌ಗೆ ಮಾತ್ರ ಕಾಣುತ್ತೆ.', 'Totals only. Residents’ names and details stay with the manager.')}</span></p>
      <button type="button" class="btn full" data-act="open" data-id="area:${id}">${this.L('ಪಾಲು, ಶುಲ್ಕ, ಮ್ಯಾನೇಜರ್ ಬದಲಿಸಿ', 'Edit share, fee or manager')}</button>
      <form data-form="tomanager" data-id="${id}" novalidate style="margin-top:20px"><label><span class="lab">${this.L('ಮ್ಯಾನೇಜರ್‌ಗೆ ಸಂದೇಶ', 'Message to the manager')}</span><textarea class="in" name="text" maxlength="200" placeholder="${this.L('ಉದಾ: ಹಳೆ ದೂರುಗಳನ್ನು ಇವತ್ತು ಮುಗಿಸಿ', 'e.g. please finish the old requests today')}"></textarea></label><p class="err" role="alert"></p><button class="btn alt">${this.L('ಕಳಿಸಿ', 'Send')}</button></form>`];
  }
  sheet_area(id) {
    const a = find(db.areas, id), field = (label, name, value, extra = '') => `<label><span class="lab">${label}</span><input class="in" name="${name}" maxlength="40" autocomplete="off" value="${value}" ${extra}></label>`;
    return [a ? this.L('ಬಡಾವಣೆ ಬದಲಿಸಿ', 'Edit community') : this.L('ಹೊಸ ಬಡಾವಣೆ', 'New community'), `<form data-form="area" data-id="${id}" novalidate>
      ${field(this.L('ಬಡಾವಣೆ ಹೆಸರು', 'Community name'), 'title', a ? this.tx(a.name) : '')}${field(this.L('ಮ್ಯಾನೇಜರ್ ಹೆಸರು', 'Manager’s name'), 'manager', a ? this.tx(a.manager) : '')}
      ${a?.live ? '' : field(this.L('ಎಷ್ಟು ಮನೆಗಳು?', 'How many homes?'), 'count', a ? a.homes : '', 'inputmode="numeric"')}${field(this.L('Deals commission‌ನಲ್ಲಿ ನಿಮ್ಮ ಪಾಲು (%)', 'Your share of deal commission (%)'), 'share', a ? a.share : 50, 'inputmode="numeric"')}
      ${field(this.L('ತಿಂಗಳ app ಶುಲ್ಕ (₹), ಬೇಡ ಅಂದ್ರೆ 0', 'Monthly app fee (₹), 0 for none'), 'price', a ? a.fee : 0, 'inputmode="numeric"')}
      <p class="err" role="alert"></p><button class="btn">${this.L('ಉಳಿಸಿ', 'Save')}</button></form>`];
  }

  /* Manager */
  work() {
    const open = db.requests.filter(r => r.step < 2).sort((a, b) => a.step - b.step || (b.kind === 'fault') - (a.kind === 'fault') || a.at - b.at);
    const done = newest(db.requests.filter(r => r.step === 2));
    const icons = { fault: 'fault', new: 'wifi', off: 'off', move: 'move', vacate: 'home' };
    return this.top(this.L('ಇವತ್ತಿನ ಕೆಲಸ', 'Today’s work')) + `<div class="pad list">
      ${db.inbox.map(m => `<article class="card news"><p class="sub">${this.L('Super admin ಸಂದೇಶ', 'Message from super admin')} · ${this.ago(m.at)}</p><h3>${this.tx(m.text)}</h3><div class="acts"><button type="button" class="btn alt" data-act="inbox-ok" data-id="${m.id}">${icon('check')}${this.L('ನೋಡಿದೆ', 'Seen')}</button></div></article>`).join('')}
      <button type="button" class="btn alt full" data-act="open" data-id="notice">${icon('bell')}${this.L('300 ಮನೆಗೂ ಸೂಚನೆ ಕಳಿಸಿ', 'Send a notice to all homes')}</button>
      ${liveNotices().length ? `<section class="card sent"><h2>${this.L('ಈಗ ನಿವಾಸಿಗಳಿಗೆ ಕಾಣ್ತಿರೋ ಸೂಚನೆ', 'Notices residents see now')}</h2>${liveNotices().map(x => `<div class="sent-row"><div><p>${this.tx(x.text)}</p><p class="sub">${x.until ? this.L(`${this.when(x.until)} ತಾನಾಗೇ ಹೋಗುತ್ತೆ`, `Goes away ${this.when(x.until)}`) : this.L('ನೀವು ತೆಗೆಯೋವರೆಗೂ ಇರುತ್ತೆ', 'Stays until you remove it')}</p></div><button type="button" class="btn no" data-act="notice-no" data-id="${x.id}">${this.L('ತೆಗೀರಿ', 'Remove')}</button></div>`).join('')}</section>` : ''}
      ${open.length ? open.map(r => `<article class="card"><div class="who">${plate(r.home)}<div><h3>${this.kind(r.kind)}</h3>${r.plan ? `<p>${this.serviceName(r.svc)} · ${esc(r.plan)}</p>` : ''}<p class="sub">${this.who({ home: r.home })} · ${this.ago(r.at)}</p></div>${icon(icons[r.kind])}</div>
        ${r.note ? `<p class="note">${this.tx(r.note)}</p>` : ''}${isLate(r.home) ? `<p class="note due">${this.L('ಈ ಮನೆಯ ಪಾವತಿ ಬಾಕಿ ಇದೆ', 'This home has an overdue payment')}</p>` : ''}
        <div class="acts">${r.kind === 'vacate' ? `<button type="button" class="btn alt" data-act="open" data-id="moveout:${r.unit}">${this.L('ನೋಡಿ, ಮನೆ ಖಾಲಿ ಮಾಡಿ', 'Check and mark empty')}</button>` : `<button type="button" class="btn ${r.step ? '' : 'alt'}" data-act="step" data-id="${r.id}">${r.step ? icon('check') + this.L('ಮುಗೀತು', 'Mark done') : this.L('ಕೆಲಸ ಶುರು ಮಾಡಿ', 'Start work')}</button>`}</div></article>`).join('')
        : this.empty('check', this.L('ಎಲ್ಲ ಕೆಲಸ ಮುಗೀತು', 'All done'), this.L('ಹೊಸ request ಬಂದ್ರೆ ಇಲ್ಲಿ ಕಾಣುತ್ತೆ.', 'New requests will show up here.'))}
      ${done.length ? `<div class="sec"><h2>${this.L('ಮುಗಿದಿದ್ದು', 'Finished')}</h2></div>${done.map(r => `<div class="card who">${plate(r.home)}<div><h3>${this.kind(r.kind)}</h3>${r.plan ? `<p>${this.serviceName(r.svc)} · ${esc(r.plan)}</p>` : ''}<p class="sub">${this.who({ home: r.home })} · ${this.ago(r.at)}</p></div><span class="tag ok">${this.L('ಮುಗೀತು', 'Done')}</span></div>`).join('')}` : ''}</div>`;
  }
  approve() {
    const posts = newest([...db.listings, ...db.skills].filter(l => l.status === 'pending'));
    const acts = (type, id) => `<div class="acts"><button type="button" class="btn no" data-act="${type}-no" data-id="${id}">${this.L('ಬೇಡ', 'Reject')}</button><button type="button" class="btn" data-act="${type}-yes" data-id="${id}">${icon('check')}${this.L('ಒಪ್ಪಿಗೆ', 'Approve')}</button></div>`;
    const joins = newest(db.joins);
    return this.top(this.L('ಒಪ್ಪಿಗೆ ಕೊಡಿ', 'Approvals')) + `<div class="pad">
      <button type="button" class="btn alt full" style="margin-bottom:10px" data-act="open" data-id="watch">${icon('chat')}${this.L('ನಿವಾಸಿಗಳ ಮಾತುಕತೆ ನೋಡಿ', 'See residents’ discussions')}</button>
      <button type="button" class="btn alt full" style="margin-bottom:10px" data-act="open" data-id="hall">${icon('hall')}${this.L('Community hall ನೋಡಿ', 'Manage the community hall')}</button>
      ${hallTodo().length ? `<div class="sec" style="margin-top:4px"><h2>Hall booking</h2></div><div class="list">${hallTodo().map(b => `<article class="card"><div class="who">${plate(b.home)}<div><h3>${this.tx(b.title)}</h3><p class="sub">${this.who({ home: b.home })} · ${this.price(b.rent)}</p><p class="sub">${this.hallWhen(b)}</p></div></div>${b.claim ? `<div class="acts"><button type="button" class="btn" data-act="open" data-id="hallview:${b.id}">${this.L('Screenshot ನೋಡಿ', 'See screenshot')}</button></div>` : acts('hall', b.id)}</article>`).join('')}</div>` : ''}
      ${!posts.length && !joins.length && !hallTodo().length ? this.empty('check', this.L('ಯಾವುದೂ ಬಾಕಿ ಇಲ್ಲ', 'Nothing waiting'), this.L('ಹೊಸ ವಸ್ತು ಅಥವಾ ಹೊಸ ನಿವಾಸಿ ಬಂದ್ರೆ ಇಲ್ಲಿ ಕಾಣುತ್ತೆ.', 'New items and new residents will show up here.')) : ''}
      ${joins.length ? `<div class="sec"><h2>${this.L('ಸೇರಲು ಕೇಳಿದವರು', 'Wants to join')}</h2></div><div class="list">${joins.map(j => { const now = personAt(j.home), other = now && plain(both(now, 0)) !== plain(both(j.name, 0)); return `<article class="card"><div class="who">${plate(j.home)}<div><h3>${this.tx(j.name)}</h3><p class="sub">${this.floorName(j.home)}${j.role ? ` · ${this.roleName(j.role)}` : ''} · ${this.ago(j.at)}</p></div></div>${needsOwner(j) ? `<p class="note due">${j.owner === 'no' ? this.L('ಇವರು ನಮ್ಮ ಬಾಡಿಗೆಯವರಲ್ಲ ಅಂತ owner ಹೇಳಿದ್ದಾರೆ', 'The owner says they are not a tenant') : `${this.L('Owner ಒಪ್ಪಿಗೆಗೆ ಕಾಯ್ತಿದೆ', 'Waiting for the owner’s OK')}: ${this.ownerOf(j.home)}`}</p><div class="acts"><button type="button" class="btn no" data-act="join-no" data-id="${j.id}">${this.L('ಬೇಡ', 'Reject')}</button>${j.owner === 'no' ? '' : `<button type="button" class="btn alt" data-act="owner-yes" data-id="${j.id}">${icon('phone')}${this.L('Owner phone‌ನಲ್ಲಿ ಒಪ್ಪಿದ್ರು', 'Owner agreed by phone')}</button>`}</div></article>` : `${j.owner === 'yes' ? `<p class="note"><span class="tag ok">${this.L('Owner ಒಪ್ಪಿದ್ದಾರೆ', 'Owner agreed')}</span></p>` : ''}${other ? `<p class="note due">${this.L('ಈಗ ಇಲ್ಲಿ ಇರೋರು', 'Living here now')}: ${this.tx(now)}</p><div class="acts"><button type="button" class="btn alt" data-act="join-yes" data-id="${j.id}">${this.L('ಅದೇ ಮನೆಯವರು', 'Same family')}</button><button type="button" class="btn" data-act="open" data-id="moveout:${j.home}_${j.id}">${this.L('ಹೊಸಬರು ಬಂದ್ರು', 'New people')}</button></div><div class="acts"><button type="button" class="btn no" style="flex:1" data-act="join-no" data-id="${j.id}">${this.L('ಬೇಡ', 'Reject')}</button></div>` : acts('join', j.id)}</article>`}`; }).join('')}</div>` : ''}
      ${posts.length ? `<div class="sec"><h2>${this.L('ಹೊಸ post‌ಗಳು', 'New posts')}</h2></div><div class="list">${posts.map(l => `<article class="card"><div class="who">${l.cat ? this.tile(l) : `<span class="pic thumb">${picture(l)}</span>`}<div><h3>${this.tx(l.title)}</h3><p>${l.cat ? this.rate(l) : this.amt(l)}</p><p class="sub">${this.who(l)}</p></div>${plate(l.home)}</div>${acts('post', l.id)}</article>`).join('')}</div>` : ''}</div>`;
  }
  links() {
    const list = [...db.leads].sort((a, b) => a.step - b.step || a.at - b.at);
    return this.top(this.L('ಇಬ್ಬರನ್ನು ಸೇರಿಸಿ', 'Connect people')) + `<div class="pad list">${list.length ? list.map(d => { const p = post(d.ref); return `<article class="card">
        <h3>${this.tx(p.title)}</h3><p class="sub">${d.type === 'skill' ? this.rate(p) : this.amt(p)} · ${this.ago(d.at)}</p>${p.area || db.past[d.from]?.area ? `<p class="note"><span class="tag wait">${p.area ? `${this.L('ಮನೆ ಇರೋದು', 'Home is in')} ${this.areaName(p.area)}` : `${this.L('ಕೇಳಿದವರು', 'Asked from')} ${this.areaName(db.past[d.from].area)}`}</span></p>` : ''}
        <div class="pair"><button type="button" data-act="call" data-id="${d.from}">${plate(d.from)}<strong>${this.who({ home: d.from })}</strong><span>${icon('phone')}${this.L('ಬೇಕಾದವರು', 'Wants it')}</span></button><i></i><button type="button" data-act="call" data-id="${p.home}">${plate(p.home)}<strong>${this.who(p)}</strong><span>${icon('phone')}${p.area ? this.L('ಅಲ್ಲಿನ ಮ್ಯಾನೇಜರ್', 'Their manager') : this.L('ಕೊಡೋರು', 'Offers it')}</span></button></div>
        <div class="acts">${p.area ? `<button type="button" class="btn alt" data-act="${d.step ? 'lead-done' : 'lead-pass'}" data-id="${d.id}">${d.step ? this.L('ಮುಗೀತು, ತೆಗೀರಿ', 'Done, remove') : this.L('ಅವರ ಮ್ಯಾನೇಜರ್‌ಗೆ ಕಳಿಸಿ', 'Pass to their manager')}</button>` : d.step ? `<button type="button" class="btn no" data-act="lead-no" data-id="${d.id}">${this.L('ಆಗಲಿಲ್ಲ', 'No deal')}</button><button type="button" class="btn" data-act="open" data-id="deal:${d.id}">${icon('check')}${this.L('Deal ಆಯ್ತು', 'Deal done')}</button>`
          : `<button type="button" class="btn alt" data-act="lead-link" data-id="${d.id}">${this.L('ಮಾತಾಡಿ ಸೇರಿಸಿದೆ', 'I have connected them')}</button>`}</div></article>`; }).join('')
      : this.empty('link', this.L('ಯಾರೂ ಕಾಯ್ತಿಲ್ಲ', 'Nobody is waiting'), this.L('ಯಾರಾದ್ರೂ “ನನಗೆ ಬೇಕು” ಅಂದ್ರೆ ಇಲ್ಲಿ ಕಾಣುತ್ತೆ.', 'When someone says “I want it”, it shows up here.'))}</div>`;
  }
  homes() {
    const all = Array.from({ length: TOTAL }, (_, i) => [i + 1, houseState(i + 1)]);
    const names = { on: this.L('ಚಾಲೂ', 'Active'), fault: this.L('ದೂರು', 'Fault'), off: this.L('Internet ಇಲ್ಲ', 'No internet') };
    const f = this.homeFilter;
    const bills = all.flatMap(([n]) => unitsOf(n)).flatMap(n => db.services[n].map(v => ({ n, v }))).sort((a, b) => a.v.due - b.v.due);
    const late = bills.filter(b => payState(b.v) === 'late' && !b.v.claim), soon = bills.filter(b => payState(b.v) === 'soon' && !b.v.claim), check = bills.filter(b => b.v.claim);
    const total = list => rupee(list.reduce((a, b) => a + b.v.price, 0));
    const rows = list => list.map(({ n, v }) => `<article class="card"><button type="button" class="who row-btn" data-act="open" data-id="unit:${n}">${plate(n)}<div><h3>${this.serviceName(v.type)} · ${esc(v.plan)}</h3><p class="sub">${personAt(n) ? this.who({ home: n }) + ' · ' : ''}${this.date(v.due)}</p></div>${this.payTag(v)}</button>${this.planChange(v)}<div class="acts">${this.payActs(n, v)}</div></article>`).join('');
    const chips = `<div class="chips"><button type="button" data-act="home-filter" data-id="due" aria-pressed="${f === 'due'}">${icon('rupee')}${this.L('ಪಾವತಿ', 'Payments')} ${late.length + check.length}</button>${['on', 'fault', 'off'].map(x => `<button type="button" data-act="home-filter" data-id="${x}" aria-pressed="${f === x}"><span class="key ${x}"></span>${names[x]} ${all.filter(h => h[1] === x).length}</button>`).join('')}</div>`;
    if (f === 'due') return this.top(this.L('ಪಾವತಿಗಳು', 'Payments')) + chips + `<div class="pad">
      <div class="money"><p>${this.L('ತಡ ಆಗಿರೋ ಮೊತ್ತ', 'Overdue')}</p><strong>${total(late)}</strong><p>${this.L(`ಮುಂದಿನ 5 ದಿನದಲ್ಲಿ ${total(soon)} ಬರಬೇಕು`, `${total(soon)} due in the next 5 days`)}</p></div>
      <button type="button" class="btn alt full" style="margin-top:10px" data-act="open" data-id="qr">${icon('qr')}${db.pay.qr || db.pay.upi ? this.L('ನಿಮ್ಮ UPI QR ಬದಲಿಸಿ', 'Change your UPI QR') : this.L('ನಿಮ್ಮ UPI QR ಹಾಕಿ', 'Add your UPI QR')}</button>
      ${check.length ? `<div class="sec"><h2>${this.L('Screenshot ಬಂದಿದೆ, ಖಚಿತ ಮಾಡಿ', 'Screenshots to confirm')}</h2></div><div class="list">${rows(check)}</div>` : ''}
      ${late.length ? `<div class="sec"><h2>${this.L('ತಡ ಆಗಿದೆ', 'Overdue')}</h2></div><div class="list">${rows(late)}</div>` : ''}
      ${soon.length ? `<div class="sec"><h2>${this.L('ಹತ್ತಿರ ಬಂದಿದೆ', 'Due soon')}</h2></div><div class="list">${rows(soon)}</div>` : ''}
      ${db.oldDues.length ? `<div class="sec"><h2>${this.L('ಮನೆ ಬಿಟ್ಟು ಹೋದವರ ಬಾಕಿ', 'Owed by people who left')}</h2></div><div class="list">${db.oldDues.map(o => `<article class="card"><div class="who">${plate(o.who)}<div><h3>${this.who({ home: o.who })} · ${rupee(o.price)}</h3><p class="sub">${this.serviceName(o.type)} · ${this.date(o.due)}${o.claimed ? ` · ${this.L('screenshot ಕಳಿಸಿದ್ರು', 'had sent a screenshot')}` : ''}</p></div></div><div class="acts"><button type="button" class="btn no" data-act="old-drop" data-id="${o.id}">${this.L('ಬರಲ್ಲ, ಬಿಡಿ', 'Write off')}</button><button type="button" class="btn alt" data-act="old-paid" data-id="${o.id}">${rupee(o.price)} ${this.L('ಬಂತು', 'received')}</button></div></article>`).join('')}</div>` : ''}
      ${late.length || soon.length || check.length || db.oldDues.length ? '' : this.empty('check', this.L('ಎಲ್ಲರೂ ಕೊಟ್ಟಿದ್ದಾರೆ', 'Everyone has paid'), '')}</div>`;
    return this.top(this.L('300 ಮನೆಗಳು', '300 homes')) + chips + `<div class="pad"><p class="hint" style="margin-bottom:10px"><span class="late-key"></span>${this.L('ಕೆಂಪು ಚುಕ್ಕಿ: ಪಾವತಿ ತಡ. ಕೆಳಗಿನ ಗೆರೆಗಳು: ಎಷ್ಟು floor. ವಿವರಕ್ಕೆ ಮನೆ ಒತ್ತಿ.', 'Red dot: payment overdue. Small bars: number of floors. Tap a home for details.')}</p>
      <button type="button" class="btn alt full" style="margin-bottom:12px" data-act="open" data-id="plans">${icon('wifi')}${this.L('ನಿಮ್ಮ plan‌ಗಳು ಮತ್ತು ಬೆಲೆ', 'Your plans and prices')}</button>
      <div class="homes">${all.map(([n, x]) => `<button type="button" class="${x} ${unitsOf(n).some(isLate) ? 'late' : ''} ${f !== 'all' && f !== x ? 'dim' : ''}" data-act="open" data-id="house:${n}" aria-label="${this.L('ಮನೆ', 'House')} ${n}, ${names[x]}${unitsOf(n).length > 1 ? `, ${unitsOf(n).length} floors` : ''}${unitsOf(n).some(isLate) ? ', ' + this.L('ಪಾವತಿ ತಡ', 'payment overdue') : ''}">${n}${unitsOf(n).length > 1 ? `<i>${'<b></b>'.repeat(unitsOf(n).length)}</i>` : ''}</button>`).join('')}</div></div>`;
  }
  money() {
    const fee = feeOf;
    const sum = paid => db.ledger.filter(g => g.paid === paid).reduce((a, g) => a + fee(g), 0);
    return this.top(this.L('ಆದಾಯ', 'Earnings')) + `<div class="pad"><div class="money"><p>${this.L('ಬಂದ commission', 'Commission received')}</p><strong>${rupee(sum(true))}</strong><p>${this.L(`ಬರಬೇಕಾದ್ದು ${rupee(sum(false))}`, `${rupee(sum(false))} still due`)}</p></div>
      ${(x => x.got + x.due ? `<div class="card" style="margin-top:10px"><div class="fact"><span>${this.L('Super admin ಪಾಲು', 'Super admin’s share')}, ${db.areas[0].share}%</span><strong>${rupee(x.got + x.due)}</strong></div><div class="fact"><span>${this.L('ನಿಮಗೆ ಉಳಿಯೋದು', 'You keep')}</span><strong>${rupee(sum(true) - x.got - x.due)}</strong></div>${x.due ? `<p class="note due">${this.L(`${rupee(x.due)} super admin‌ಗೆ ಕೊಡಬೇಕು`, `${rupee(x.due)} to hand over to the super admin`)}</p>` : ''}</div>` : '')(stats(db.areas[0]))}
      <p class="hint" style="margin-top:12px">${this.L(`Deal ಹಣ ನಿಮ್ಮ QR‌ಗೆ ಬರುತ್ತೆ. ಬಂದ ಮೊತ್ತದಲ್ಲಿ ${FEE * 100}% commission ಇಟ್ಟುಕೊಂಡು ಉಳಿದದ್ದು ಕೊಡೋರಿಗೆ ಕೊಡಿ.`, `Deal money comes to your QR. Keep ${FEE * 100}% of what arrives and pass the rest to the seller.`)} ${this.L('ಮನೆ ಬಾಡಿಗೆ, ಮಾರಾಟಕ್ಕೆ owner ನಿಮಗೆ commission ಮಾತ್ರ ಕೊಡ್ತಾರೆ.', 'For homes, the owner pays you only the commission.')}</p>
      <div class="sec"><h2>${this.L('Deals', 'Deals')}</h2></div><div class="list">${[...db.ledger].reverse().map(g => `<article class="card"><div class="who">${plate(g.home)}<div><h3>${this.tx(g.title)}</h3><p class="sub">${this.who({ home: g.home })} · ${rupee(g.price)} · commission ${rupee(fee(g))}</p>${g.buyer ? `<p class="sub">${this.L('ಕೊಳ್ಳೋರು', 'Buyer')}: ${this.who({ home: g.buyer })}</p>` : ''}</div>${g.buyer && !g.paid ? `<span class="tag wait">${g.claim ? this.L('ಖಚಿತ ಆಗಬೇಕು', 'To be confirmed') : this.L('ಹಣ ಬರಬೇಕು', 'Awaiting payment')}</span>` : g.paid ? `<span class="tag ok">${this.L('ಬಂತು', 'Received')}</span>` : ''}</div>
        ${g.buyer ? g.settled ? '' : `<div class="acts">${g.paid ? `<button type="button" class="btn" data-act="deal-settle" data-id="${g.id}">${this.L(`ಕೊಡೋರಿಗೆ ${rupee(g.price - fee(g))} ಕೊಟ್ಟೆ`, `I paid the seller ${rupee(g.price - fee(g))}`)}</button>`
          : `${g.claim ? '' : `<button type="button" class="btn no" data-act="deal-off" data-id="${g.id}">${this.L('Deal ರದ್ದು', 'Cancel deal')}</button>`}<button type="button" class="btn ${g.claim ? '' : 'alt'}" data-act="open" data-id="dealgot:${g.id}">${g.claim ? this.L('Screenshot ನೋಡಿ', 'See screenshot') : this.L('ಹಣ ಬಂತು', 'Money arrived')}</button>`}</div>`
          : g.paid ? '' : `<div class="acts"><button type="button" class="btn alt" data-act="paid" data-id="${g.id}">${rupee(fee(g))} ${this.L('ಬಂತು', 'received')}</button></div>`}</article>`).join('')}</div></div>`;
  }

  /* ---------- sheets ---------- */
  open(key, from) {
    this.sheet = key;
    this.toasts.innerHTML = '';
    this.from = from && { act: from.dataset.act, id: from.dataset.id };
    this.photo = null;
    this.drawSheet();
    this.over.querySelector('.sheet').classList.add('rise');
    this.over.querySelector('h2').focus();
  }
  drawSheet() {
    const [type, id] = this.sheet.split(':');
    const [title, body] = this[`sheet_${type}`](id);
    this.over.innerHTML = `<div class="scrim" data-act="close"></div><section class="sheet" role="dialog" aria-modal="true" aria-label="${title}"><div class="sheet-head"><h2 tabindex="-1">${title}</h2><button type="button" class="close" data-act="close" aria-label="${this.L('ಮುಚ್ಚಿ', 'Close')}">${icon('x')}</button></div>${body}</section>`;
    this.shell.inert = true;
  }
  followSheet() {
    if (!this.sheet) return;
    const [type, id] = this.sheet.split(':');
    if (this.role === 'resident' && db.me.state !== 'in' || ['unit', 'person', 'moveout', 'tolet'].includes(type) && !db.services[id.split('_')[0]]) return this.close();
    if (type === 'talk' && !find(db.asks, id) || type === 'deal' && !find(db.leads, id) || type === 'hallview' && !find(db.bookings, id) || type === 'hallpay' && !(find(db.bookings, id)?.state === 'pay' && !find(db.bookings, id).claim) || type === 'proof' && !bill(id)?.claim || type === 'dealpay' && !toPay().some(g => g.id === id && !g.claim) || type === 'dealgot' && find(db.ledger, id)?.paid !== false) return this.close();
    if (!['talk', 'watch', 'item', 'skill', 'house', 'unit', 'plans', 'hall', 'hallview'].includes(type)) return;
    const typed = this.over.querySelector('[name=text]')?.value, top = this.over.querySelector('.sheet').scrollTop, focus = this.over.contains(document.activeElement);
    this.drawSheet();
    if (typed) this.over.querySelector('[name=text]').value = typed;
    this.over.querySelector('.sheet').scrollTop = top;
    if (focus) this.over.querySelector('h2').focus({ preventScroll: true });
  }
  backToPlans() { this.open('plans'); this.from = { act: 'open', id: 'plans' }; }
  backToHouse(n) { this.open('unit:' + n); this.from = { act: 'open', id: 'house:' + houseOf(n) }; }
  close() {
    this.sheet = null;
    this.over.innerHTML = '';
    this.shell.inert = false;
    const f = this.from;
    if (f) [...this.shell.querySelectorAll('[data-act]')].find(b => b.dataset.act === f.act && b.dataset.id === f.id)?.focus({ preventScroll: true });
  }
  radios(name, options, picked) {
    return `<div class="opts">${options.map(([v, label, ic]) => `<label><input type="radio" name="${name}" value="${v}" ${v === picked ? 'checked' : ''}><span>${ic ? icon(ic) : ''}${label}</span></label>`).join('')}</div>`;
  }
  sheet_req() {
    const have = db.services[db.me.home].map(v => v.type), options = Object.entries(db.plans).filter(([t]) => !have.includes(t)).flatMap(([t, list]) => list.map(([p, c], i) => [`${t}-${i}`, `${this.serviceName(t)} · ${esc(p)}<br>${rupee(c)}`]));
    const kinds = [...(have.includes('net') ? [['fault', 'fault']] : []), ...(options.length ? [['new', 'wifi']] : []), ...(have.includes('net') ? [['off', 'off'], ['move', 'move']] : [])].map(([k, ic]) => [k, this.kind(k), ic]);
    return [this.L('ಏನಾಗಬೇಕು?', 'What do you need?'), `<form data-form="req">
      <fieldset><legend>${this.L('ವಿಷಯ', 'Request')}</legend>${this.radios('kind', kinds, kinds[0][0])}</fieldset>
      <fieldset data-plans ${kinds[0][0] === 'new' ? '' : 'hidden'}><legend>${this.L('Plan ಆರಿಸಿ', 'Choose a plan')}</legend>${options.length ? this.radios('want', options, options[0][0]) : ''}<p class="hint" style="margin-top:8px">${this.L('Connection ಕೊಟ್ಟ ಮೇಲೆ ಪಾವತಿ ಮಾಡಿ.', 'You pay after the connection is set up.')}</p></fieldset>
      <label><span class="lab">${this.L('ಇನ್ನೇನಾದ್ರೂ ಹೇಳಬೇಕಾ? (ಬೇಕಿದ್ರೆ)', 'Anything to add? (optional)')}</span><textarea class="in" name="note" maxlength="240" placeholder="${this.L('ಉದಾ: ಸಂಜೆ 6ರ ನಂತರ ಬನ್ನಿ', 'e.g. please come after 6 pm')}"></textarea></label>
      <button class="btn">${this.L('ಮ್ಯಾನೇಜರ್‌ಗೆ ಕಳಿಸಿ', 'Send to manager')}</button></form>`];
  }
  sheet_sell() {
    return [this.L('ನಿಮ್ಮ ವಸ್ತು ಹಾಕಿ', 'Post an item'), `<form data-form="sell" novalidate>
      <div class="photo"><span data-photo>${icon('camera')}</span><span>${this.L('Photo ಸೇರಿಸಿ', 'Add a photo')}</span><input type="file" name="photo" accept="image/*" aria-label="${this.L('Photo ಸೇರಿಸಿ', 'Add a photo')}"></div>
      <label><span class="lab">${this.L('ಏನು ವಸ್ತು?', 'What is it?')}</span><input class="in" name="title" maxlength="60" placeholder="${this.L('ಉದಾ: ಮಕ್ಕಳ cycle', 'e.g. kids’ bicycle')}"></label>
      <fieldset><legend>${this.L('ಹೇಗೆ ಕೊಡ್ತೀರಾ?', 'How are you offering it?')}</legend>${this.radios('mode', [['sale', this.L('ಬೆಲೆಗೆ', 'For a price')], ['free', this.L('ಉಚಿತವಾಗಿ', 'For free')]], 'sale')}</fieldset>
      <label data-price><span class="lab">${this.L('ಬೆಲೆ (₹)', 'Price (₹)')}</span><input class="in" name="price" inputmode="numeric" maxlength="6" autocomplete="off"><span class="hint" data-fee>${this.fee(0)}</span></label>
      <p class="err" role="alert"></p>
      <button class="btn">${this.L('ಒಪ್ಪಿಗೆಗೆ ಕಳಿಸಿ', 'Send for approval')}</button></form>`];
  }
  fee(p) {
    return p ? this.L(`ಮಾರಾಟ ಆದ್ರೆ commission ${rupee(Math.round(p * FEE))}, ನಿಮಗೆ ಉಳಿಯೋದು ${rupee(p - Math.round(p * FEE))}`, `If it sells: commission ${rupee(Math.round(p * FEE))}, you keep ${rupee(p - Math.round(p * FEE))}`)
      : this.L(`ಮಾರಾಟ ಆದ್ರೆ ಮಾತ್ರ ${FEE * 100}% commission`, `${FEE * 100}% commission, only if it sells`);
  }
  sheet_ask() {
    return [this.L('ಯಾವ ಸಹಾಯ ಬೇಕು?', 'What do you need?'), `<form data-form="ask" novalidate><label><span class="lab">${this.L('ನೆರೆಯವರಿಗೆ ಬರೀರಿ', 'Write to your neighbours')}</span><textarea class="in" name="text" maxlength="200" placeholder="${this.L('ಉದಾ: ಏಣಿ ಒಂದು ದಿನಕ್ಕೆ ಬೇಕಿತ್ತು', 'e.g. need a ladder for a day')}"></textarea></label><p class="err" role="alert"></p><button class="btn">${this.L('ಎಲ್ಲರಿಗೂ ಕೇಳಿ', 'Ask everyone')}</button></form>`];
  }
  sheet_talk(id) {
    const a = find(db.asks, id);
    return [this.L('ಮಾತುಕತೆ', 'Discussion'), `<p class="sub">${this.who(a)}</p><h3>${this.tx(a.text)}</h3>
      ${a.offers.length ? `<p class="note"><strong>${this.L('ಸಿದ್ಧ ಇರೋರು', 'Offered to help')}:</strong> ${a.offers.map(h => this.who({ home: h })).join(', ')}</p>` : ''}
      <div class="talk">${a.talk.length ? a.talk.map(m => `<div class="msg ${m.home === db.me.home ? 'mine' : ''}">${this.face(m)}<p><strong>${this.who(m)}</strong>${this.tx(m.text)}</p></div>`).join('') : `<p class="sub">${this.L('ಇನ್ನೂ ಯಾರೂ ಬರೆದಿಲ್ಲ.', 'No messages yet.')}</p>`}</div>
      <form data-form="talk" data-id="${id}" novalidate><label><span class="lab">${this.L('ನಿಮ್ಮ ಮಾತು', 'Your message')}</span><input class="in" name="text" maxlength="200" autocomplete="off"></label>
      <p class="hint">${this.L('ಇದು ಎಲ್ಲ ನಿವಾಸಿಗಳಿಗೂ ಕಾಣುತ್ತೆ. Phone ಅಥವಾ ಮನೆ ನಂಬರ್ ಬರೀಬೇಡಿ.', 'All residents can see this. Do not write phone or house numbers.')}</p><p class="err" role="alert"></p><button class="btn">${this.L('ಕಳಿಸಿ', 'Send')}</button></form>`];
  }
  sheet_watch() {
    const row = (x, act, id) => `<div class="sent-row"><div><p class="sub">${pad(x.home)} · ${this.who(x)}</p><p style="font-weight:600">${this.tx(x.text)}</p></div><button type="button" class="btn no" data-act="${act}" data-id="${id}">${this.L('ತೆಗೀರಿ', 'Remove')}</button></div>`;
    return [this.L('ನಿವಾಸಿಗಳ ಮಾತುಕತೆ', 'Residents’ discussions'), db.asks.length ? newest(db.asks).map(a => `<div class="watch">${row(a, 'ask-off', a.id)}${a.talk.length ? `<div class="replies">${a.talk.map((m, i) => row(m, 'msg-off', a.id + ':' + i)).join('')}</div>` : ''}</div>`).join('') : `<p class="sub">${this.L('ಈಗ ಯಾವ ಮಾತುಕತೆ ಇಲ್ಲ.', 'No discussions right now.')}</p>`];
  }
  sheet_notice() {
    return [this.L('300 ಮನೆಗೂ ಸೂಚನೆ', 'Notice to all homes'), `<form data-form="notice" novalidate><label><span class="lab">${this.L('ಸೂಚನೆ', 'Notice')}</span><textarea class="in" name="text" maxlength="200" placeholder="${this.L('ಉದಾ: ಮಂಗಳವಾರ 2 ರಿಂದ 4 internet ಇರಲ್ಲ', 'e.g. no internet on Tuesday, 2 to 4 pm')}"></textarea><span class="hint">${this.L('“ನಾಳೆ” ಬದಲು ವಾರ ಅಥವಾ ದಿನಾಂಕ ಬರೀರಿ, ಮರುದಿನ ಓದೋರಿಗೂ ಸರಿ ಇರುತ್ತೆ.', 'Write the day or date, not “tomorrow”, so it is still right the next day.')}</span></label>
      <fieldset><legend>${this.L('ಎಷ್ಟು ಮುಖ್ಯ?', 'How important?')}</legend>${this.radios('level', [['normal', this.L('ಸಾಮಾನ್ಯ', 'Normal'), 'bell'], ['urgent', this.L('ತುರ್ತು', 'Urgent'), 'fault']], 'normal')}</fieldset>
      <fieldset><legend>${this.L('ಯಾವಾಗ ತಾನಾಗೇ ಹೋಗಬೇಕು?', 'When should it go away?')}</legend>${this.radios('until', [['today', this.L('ಇವತ್ತು ರಾತ್ರಿ', 'Tonight')], ['tomorrow', this.L('ನಾಳೆ ರಾತ್ರಿ', 'Tomorrow night')], ['pick', this.L('ಸಮಯ ಆರಿಸಿ', 'Pick a time')], ['never', this.L('ನಾನೇ ತೆಗೀತೀನಿ', 'I will remove it')]], 'tomorrow')}</fieldset>
      <label data-pick hidden><span class="lab">${this.L('ದಿನ ಮತ್ತು ಸಮಯ', 'Day and time')}</span><input class="in" type="datetime-local" name="time" value="${local(dayAt(Date.now(), 1, 16))}"></label><p class="err" role="alert"></p><button class="btn">${this.L('ಎಲ್ಲರಿಗೂ ಕಳಿಸಿ', 'Send to all')}</button></form>`];
  }
  /* Interest always goes to the manager, who phones both homes. No number is shown. */
  want(p) {
    const lead = myLead(p.id);
    if (p.home === db.me.home) return `<p class="sub">${this.L('ಇದು ನೀವು ಹಾಕಿದ್ದು.', 'You posted this.')}</p>${this.due(p.id)}<div class="acts"><button type="button" class="btn no" data-act="post-del" data-id="${p.id}">${this.L('ತೆಗೀರಿ', 'Remove')}</button></div>`;
    if (p.status !== 'live') return `<p class="sub">${this.L('ಇದು ಈಗ ಲಭ್ಯ ಇಲ್ಲ.', 'This is no longer available.')}</p>`;
    return `<p class="safe" style="margin-bottom:14px">${icon('shield')}<span>${this.L('ಮ್ಯಾನೇಜರ್ phone ಮಾಡಿ ಇಬ್ಬರನ್ನೂ ಸೇರಿಸ್ತಾರೆ. ಯಾರ phone ಅಥವಾ ಮನೆ ನಂಬರೂ ಇಲ್ಲಿ ಕಾಣಲ್ಲ.', 'The manager calls and connects you both. No phone or house number is shown here.')}</span></p>
      ${lead ? `<p class="note" style="margin-bottom:12px">${this.leadTag(lead)}</p>` : ''}
      <button type="button" class="btn full ${lead ? 'alt' : ''}" data-act="want" data-id="${p.id}">${lead ? this.L('ಬೇಡ, ವಾಪಸ್ ತಗೊಳ್ಳಿ', 'Withdraw interest') : this.L('ನನಗೆ ಬೇಕು, ಸೇರಿಸಿ', 'I want it, connect me')}</button>`;
  }
  sheet_item(id) {
    const l = post(id);
    return [this.tx(l.title), `<span class="pic">${picture(l)}</span>
      <div class="who" style="margin:14px 0"><div><h3 style="font-size:28px">${this.amt(l)}</h3>${l.deposit ? `<p>${this.L('Advance', 'Deposit')} ${rupee(l.deposit)}</p>` : ''}<p class="sub">${l.area ? this.areaName(l.area) : this.who(l)} · ${this.ago(l.at)}</p></div></div>${this.want(l)}`];
  }
  sheet_skill(id) {
    const k = post(id);
    return [this.tx(k.title), `${k.photo ? `<span class="pic"><img src="${esc(k.photo)}" alt=""></span>` : ''}
      <div class="who" style="margin:14px 0">${k.photo ? '' : this.tile(k)}<div><h3 style="font-size:22px">${this.rate(k)}</h3><p class="sub">${this.tx(k.name)} · ${this.cat(k.cat)}</p></div></div>${this.want(k)}`];
  }
  sheet_teach() {
    return [this.L('ನಿಮ್ಮ ಕಲೆ ಅಥವಾ class', 'Your skill or class'), `<form data-form="teach" novalidate>
      <fieldset><legend>${this.L('ಯಾವ ತರಹದ್ದು?', 'What kind?')}</legend>${this.radios('cat', Object.entries(CATS).map(([c, ic]) => [c, this.cat(c), ic]), 'study')}</fieldset>
      <label><span class="lab">${this.L('ಏನು ಕಲಿಸ್ತೀರಾ ಅಥವಾ ಮಾಡ್ತೀರಾ?', 'What do you teach or make?')}</span><input class="in" name="title" maxlength="80" placeholder="${this.L('ಉದಾ: ಸಂಜೆ ಮಕ್ಕಳಿಗೆ ಸಂಗೀತ', 'e.g. evening music class for children')}"></label>
      <fieldset><legend>${this.L('ಶುಲ್ಕ ಹೇಗೆ?', 'How do you charge?')}</legend>${this.radios('unit', [['month', this.L('ತಿಂಗಳಿಗೆ', 'Per month')], ['once', this.L('ಒಂದು ಕೆಲಸಕ್ಕೆ', 'Per job')]], 'month')}</fieldset>
      <label><span class="lab">${this.L('ಎಷ್ಟು (₹)', 'Amount (₹)')}</span><input class="in" name="price" inputmode="numeric" maxlength="6" autocomplete="off"><span class="hint">${this.L(`ಮ್ಯಾನೇಜರ್ ಮೂಲಕ deal ಆದ್ರೆ ${FEE * 100}% commission`, `${FEE * 100}% commission when the manager brings a deal`)}</span></label>
      <div class="photo"><span data-photo>${icon('camera')}</span><span>${this.L('Photo ಸೇರಿಸಿ (ಬೇಕಿದ್ರೆ)', 'Add a photo (optional)')}</span><input type="file" name="photo" accept="image/*" aria-label="${this.L('Photo ಸೇರಿಸಿ', 'Add a photo')}"></div>
      <p class="err" role="alert"></p><button class="btn">${this.L('ಒಪ್ಪಿಗೆಗೆ ಕಳಿಸಿ', 'Send for approval')}</button></form>`];
  }
  sheet_deal(id) {
    const d = find(db.leads, id), p = post(d.ref);
    return [this.L('Deal ಆಯ್ತು', 'Deal done'), `<form data-form="deal" data-id="${id}" novalidate><p>${this.tx(p.title)}</p>
      <label><span class="lab">${this.L('ಎಷ್ಟಕ್ಕೆ ಆಯ್ತು? (₹)', 'Agreed amount (₹)')}</span><input class="in" name="price" inputmode="numeric" maxlength="${p.prop ? 9 : 6}" value="${p.price}"><span class="hint">${p.prop ? this.L(`ಬಾಡಿಗೆ, advance, ಬೆಲೆ ನೇರ owner‌ಗೆ. ನಿಮಗೆ owner‌ನಿಂದ commission ${rupee(feeOf(p))}.`, `Rent, deposit or price go straight to the owner. The owner owes you ${rupee(feeOf(p))} commission.`) : this.L(`ಕೊಳ್ಳೋರು ಇದನ್ನು ನಿಮ್ಮ QR‌ಗೆ ಕಟ್ತಾರೆ, ${FEE * 100}% ನಿಮ್ಮ commission. ಉಚಿತ ಆದ್ರೆ 0 ಹಾಕಿ.`, `The buyer pays this to your QR and ${FEE * 100}% is your commission. Enter 0 if it was free.`)}</span></label>
      <p class="err" role="alert"></p><button class="btn">${this.L('ಉಳಿಸಿ', 'Save')}</button></form>`];
  }
  roleTag(u) { const k = roleOf(u); return `<span class="tag ${k === 'empty' ? 'wait' : ''}">${this.roleName(k)}</span>`; }
  sheet_house(id) {
    const n = +id, units = unitsOf(n);
    if (units.length === 1) return this.sheet_unit(id);
    return [`${this.L('ಮನೆ', 'House')} ${pad(n)}`, `<div class="list lined">${units.map(u => `<button type="button" class="card who" data-act="open" data-id="unit:${u}">${plate(u)}<div><h3>${this.floorName(u)}</h3><p class="sub">${roleOf(u) === 'empty' ? this.L('ಯಾರೂ ಇಲ್ಲ', 'Nobody') : personAt(u) ? this.tx(personAt(u)) : this.L('ಹೆಸರು ಹಾಕಿಲ್ಲ', 'No name yet')}${isLate(u) ? ` · <strong style="color:var(--brick)">${this.L('ಪಾವತಿ ತಡ', 'overdue')}</strong>` : ''}</p></div>${this.roleTag(u)}</button>`).join('')}</div>${this.addFloor(n)}`];
  }
  toLet(u) {
    const ad = propOf(u);
    return ad ? `<span class="tag ${ad.status === 'live' ? 'ok' : 'wait'}">${ad.status === 'live' ? (ad.prop === 'rent' ? this.L('ಬಾಡಿಗೆಗೆ ಹಾಕಿದೆ', 'Up for rent') : this.L('ಮಾರಾಟಕ್ಕೆ ಹಾಕಿದೆ', 'Up for sale')) : this.L('ಒಪ್ಪಿಗೆಗೆ ಕಾಯ್ತಿದೆ', 'Waiting for approval')}</span>`
      : `<button type="button" class="btn" style="flex:none" data-act="open" data-id="tolet:${u}">${this.L('ಬಾಡಿಗೆಗೆ ಹಾಕಿ', 'Put up for rent')}</button>`;
  }
  propHint(kind, p) {
    const fee = feeOf({ prop: kind, price: p });
    return p ? this.L(`ಮನೆ ಹೋದ್ರೆ commission ${rupee(fee)}`, `Commission if it goes: ${rupee(fee)}`) : kind === 'rent' ? this.L('Commission: ಅರ್ಧ ತಿಂಗಳ ಬಾಡಿಗೆ, ಒಂದೇ ಸಲ', 'Commission: half a month’s rent, once') : this.L('Commission: ಮಾರಾಟ ಬೆಲೆಯ 1%', 'Commission: 1% of the sale price');
  }
  sheet_tolet(id) {
    const boss = this.role === 'manager';
    return [this.L('ಖಾಲಿ ಮನೆ ಹಾಕಿ', 'List an empty home'), `<form data-form="tolet" data-id="${id}" novalidate><p class="sub">${boss ? `${pad(id)} · Owner: ${this.ownerOf(+id)}` : this.floorName(+id)}</p>
      <fieldset><legend>${this.L('ಯಾವುದಕ್ಕೆ?', 'What for?')}</legend>${this.radios('prop', [['rent', this.L('ಬಾಡಿಗೆಗೆ', 'For rent')], ['buy', this.L('ಮಾರಾಟಕ್ಕೆ', 'For sale')]], 'rent')}</fieldset>
      <label><span class="lab">${this.L('ಮನೆ ಹೇಗಿದೆ?', 'What is it like?')}</span><input class="in" name="title" maxlength="50" autocomplete="off" placeholder="${this.L('ಉದಾ: 2BHK, parking ಇದೆ', 'e.g. 2BHK with parking')}"></label>
      <label><span class="lab"><span data-rent>${this.L('ತಿಂಗಳ ಬಾಡಿಗೆ (₹)', 'Monthly rent (₹)')}</span><span data-buy hidden>${this.L('ಬೆಲೆ (₹)', 'Price (₹)')}</span></span><input class="in" name="price" inputmode="numeric" maxlength="9" autocomplete="off"><span class="hint" data-prop>${this.propHint('rent', 0)}</span></label>
      <label data-rent><span class="lab">${this.L('Advance (₹), ಬೇಕಿದ್ರೆ', 'Deposit (₹), optional')}</span><input class="in" name="deposit" data-num inputmode="numeric" maxlength="8" autocomplete="off"></label>
      <fieldset><legend>${this.L('ಯಾರಿಗೆ ತೋರಿಸ್ಲಿ?', 'Who can see it?')}</legend>${this.radios('open', [['no', this.L('ಈ ಬಡಾವಣೆಗೆ ಮಾತ್ರ', 'Only this community')], ['yes', this.L('ಬೇರೆ ಬಡಾವಣೆಗೂ', 'Other communities too')]], 'no')}</fieldset>
      <div class="photo"><span data-photo>${icon('camera')}</span><span>${this.L('Photo ಸೇರಿಸಿ (ಬೇಕಿದ್ರೆ)', 'Add a photo (optional)')}</span><input type="file" name="photo" accept="image/*" aria-label="${this.L('Photo ಸೇರಿಸಿ', 'Add a photo')}"></div>
      <p class="safe">${icon('shield')}<span>${this.L('ಮನೆ ನಂಬರ್, phone number ಕಾಣಲ್ಲ. ಬೇಕಾದವರನ್ನು ಮ್ಯಾನೇಜರ್ ಸೇರಿಸ್ತಾರೆ.', 'No house or phone number is shown. The manager connects interested people.')}</span></p>
      <p class="err" role="alert"></p><button class="btn">${boss ? this.L('ಎಲ್ಲರಿಗೂ ತೋರಿಸಿ', 'Publish') : this.L('ಒಪ್ಪಿಗೆಗೆ ಕಳಿಸಿ', 'Send for approval')}</button></form>`];
  }
  addFloor(n) { return unitsOf(n).length < 4 ? `<button type="button" class="btn alt full" style="margin-top:14px" data-act="floor-add" data-id="${n}">${icon('plus')}${this.L('Floor ಸೇರಿಸಿ', 'Add a floor')}</button>` : ''; }
  ownerOf(u) { const h = houseOf(u), own = unitsOf(h).find(x => roleOf(x) === 'owner' && personAt(x)); return own ? this.tx(personAt(own)) : db.owners[h] ? this.tx(db.owners[h]) : this.L('ಹೆಸರು ಹಾಕಿಲ್ಲ', 'not entered'); }
  sheet_person(id) {
    const u = +id, k = roleOf(u), own = db.owners[houseOf(u)];
    return [`${pad(u)} · ${this.L('ಇಲ್ಲಿ ಇರೋರು', 'Who lives here')}`, `<form data-form="person" data-id="${id}" novalidate>
      <label><span class="lab">${this.L('ಹೆಸರು, initial ಜೊತೆ', 'Name with initial')}</span><input class="in" name="title" maxlength="46" autocomplete="off" value="${personAt(u) ? this.tx(personAt(u)) : ''}"></label>
      <fieldset><legend>${this.L('ಯಾರು?', 'They are')}</legend>${this.radios('role', [['owner', this.L('ಮನೆ owner', 'The owner')], ['tenant', this.L('ಬಾಡಿಗೆಯವರು', 'A tenant')]], k === 'empty' ? 'tenant' : k)}</fieldset>
      <label><span class="lab">${this.L('Owner ಬೇರೆ ಕಡೆ ಇದ್ರೆ ಅವರ ಹೆಸರು', 'Owner’s name, if they live elsewhere')}</span><input class="in" name="manager" maxlength="46" autocomplete="off" value="${own ? this.tx(own) : ''}"></label>
      ${k === 'empty' ? '' : `<p class="hint">${this.L('ಇದು ಹೆಸರು ತಿದ್ದೋಕೆ ಮಾತ್ರ. ಬೇರೆಯವರು ಬಂದಿದ್ರೆ ಮೊದಲು “ಹೊರಟ್ರು” ಒತ್ತಿ.', 'This only corrects the name. If new people have come, use “Moved out” first.')}</p>`}
      <p class="err" role="alert"></p><button class="btn">${this.L('ಉಳಿಸಿ', 'Save')}</button></form>`];
  }
  sheet_moveout(id) {
    const [unit, join] = id.split('_'), u = +unit, j = join && find(db.joins, join), due = owed(u), who = personAt(u) ? this.tx(personAt(u)) : this.L('ಈಗ ಇರೋರು', 'The current household');
    return [`${who}: ${this.L('ಹೊರಟ್ರಾ?', 'moved out?')}`, `<form data-form="moveout" data-id="${id}" novalidate><p class="sub">${this.L('ಮನೆ', 'House')} ${pad(u)} · ${this.floorName(u)}</p>
      ${due.length ? `<p class="due">${due.map(v => `${this.serviceName(v.type)} ${rupee(v.claim?.price ?? v.price)}`).join(', ')} ${this.L('ಬಾಕಿ. ಇದು ಇವರ ಹೆಸರಲ್ಲೇ ಉಳಿಯುತ್ತೆ, ಹೊಸಬರಿಗೆ ಹೋಗಲ್ಲ.', 'unpaid. It stays under their name and is not passed on.')}</p>` : `<p class="safe">${icon('check')}<span>${this.L('ಇವರಿಂದ ಯಾವ ಬಾಕಿಯೂ ಇಲ್ಲ.', 'They owe nothing.')}</span></p>`}
      ${db.services[u].length ? `<fieldset><legend>${this.L('Connection ಏನು ಮಾಡ್ಲಿ?', 'What about the connection?')}</legend>${this.radios('keep', [['yes', this.L('ಮುಂದಿನವರಿಗೆ ಇರಲಿ', 'Keep it for the next people')], ['no', this.L('ನಿಲ್ಲಿಸಿ', 'Stop it')]], j ? 'yes' : 'no')}</fieldset>` : ''}
      <p class="hint">${this.L('ಇವರು ಹಾಕಿದ ವಸ್ತು, ಕಲೆ, request ಎಲ್ಲ ಮುಚ್ಚುತ್ತೆ. App‌ನಿಂದಲೂ ಹೊರಗೆ ಹೋಗ್ತಾರೆ.', 'Their items, skills and requests are closed and they leave the app.')}</p>
      <p class="err" role="alert"></p><button class="btn">${j ? this.L(`ಹೌದು, ${this.tx(j.name)} ಸೇರಿಸಿ`, `Yes, add ${this.tx(j.name)}`) : this.L('ಹೌದು, ಹೊರಟ್ರು', 'Yes, they moved out')}</button></form>`];
  }
  sheet_unit(id) {
    const n = +id, x = homeState(n), open = db.requests.filter(q => q.home === n && q.step < 2), list = db.services[n];
    const label = { on: ['ok', this.L('Internet ಚಾಲೂ ಇದೆ', 'Internet is active')], fault: ['wait', this.L('Internet ದೂರು ಬಾಕಿ ಇದೆ', 'Internet problem open')], off: ['', this.L('Internet ಇಲ್ಲ', 'No internet')] }[x];
    const role = roleOf(n), many = unitsOf(houseOf(n)).length > 1;
    const missing = Object.keys(db.plans).filter(t => !list.some(v => v.type === t));
    return [`${this.L('ಮನೆ', 'House')} ${pad(n)}`, `<div class="who"><div><h3>${role === 'empty' ? this.L('ಯಾರೂ ಇಲ್ಲ', 'Nobody lives here') : personAt(n) ? this.tx(personAt(n)) : this.L('ಹೆಸರು ಹಾಕಿಲ್ಲ', 'No name yet')}</h3><p class="sub">${this.floorName(n)}${role === 'tenant' ? ` · Owner: ${this.ownerOf(n)}` : ''}</p></div>${this.roleTag(n)}</div>
      <div class="acts">${role === 'empty' ? `<button type="button" class="btn" data-act="open" data-id="person:${n}">${icon('plus')}${this.L('ಹೊಸಬರನ್ನು ಸೇರಿಸಿ', 'Add new people')}</button>${propOf(n) ? '' : this.toLet(n)}` : `<button type="button" class="btn no" data-act="open" data-id="moveout:${n}">${this.L('ಹೊರಟ್ರು', 'Moved out')}</button><button type="button" class="btn alt" data-act="open" data-id="person:${n}">${this.L('ಹೆಸರು, owner ಬದಲಿಸಿ', 'Edit name or owner')}</button>`}</div>
      <p class="note"><span class="tag ${label[0]}">${label[1]}</span>${propOf(n) ? ` ${this.toLet(n)}` : ''}</p>
      ${list.map(v => this.service_(v, `<div class="acts"><button type="button" class="btn alt" data-act="open" data-id="plan:${n}-${v.type}">${this.L('Plan ಬದಲಿಸಿ', 'Change plan')}</button>${this.payActs(n, v)}</div>`)).join('')}
      ${missing.map(t => `<button type="button" class="btn alt full" style="margin-top:14px" data-act="open" data-id="plan:${n}-${t}">${icon('plus')}${this.L(`${this.serviceName(t)} ಸೇರಿಸಿ`, `Add ${this.serviceName(t)}`)}</button>`).join('')}
      ${open.length ? `<div class="svc"><h3>${this.L('ಬಾಕಿ ಇರೋ request', 'Open requests')}</h3>${open.map(q => `<p class="note">${this.kind(q.kind)} · ${this.ago(q.at)}${q.note ? `<br><span class="sub">${this.tx(q.note)}</span>` : ''}</p>`).join('')}<div class="acts"><button type="button" class="btn alt" data-act="goto-work">${this.L('ಕೆಲಸದ ಪಟ್ಟಿಗೆ ಹೋಗಿ', 'Go to work list')}</button></div></div>` : ''}
      ${many ? `<button type="button" class="btn alt full" style="margin-top:14px" data-act="open" data-id="house:${houseOf(n)}">${icon('grid')}${this.L('ಈ ಮನೆಯ ಎಲ್ಲ floor', 'All floors of this house')}</button>` : this.addFloor(n)}`];
  }
  payBox(amount) {
    const { qr, upi } = db.pay;
    return `<div><h3>${this.L('QR scan ಮಾಡಿ', 'Scan the QR and pay')} <span data-amount>${rupee(amount)}</span> ${this.L('ಕಟ್ಟಿ', '')}</h3>
      <div class="qr">${qr ? `<img src="${esc(qr)}" alt="${this.L('ಮ್ಯಾನೇಜರ್ UPI QR', 'Manager’s UPI QR')}">` : `${icon('qr')}<p>${this.L('ಮಾದರಿ QR, scan ಆಗಲ್ಲ', 'Sample QR, cannot be scanned')}</p>`}</div>
      ${qr || upi ? `<div class="acts">${qr ? `<a class="btn alt" href="${esc(qr)}" download="upi-qr.jpg">${icon('down')}${this.L('QR ಉಳಿಸಿ', 'Save QR')}</a>` : ''}${upi ? `<button type="button" class="btn alt" data-act="copy-upi">${this.L('UPI ID copy ಮಾಡಿ', 'Copy UPI ID')}</button>` : ''}</div>` : ''}
      ${upi ? `<p class="hint" style="margin-top:8px">UPI ID: ${esc(upi)}</p>` : ''}
      <p class="hint" style="margin-top:8px">${this.L('ಇದೇ phone‌ನಲ್ಲಿ ಕಟ್ಟೋದಾದ್ರೆ QR ಉಳಿಸಿ, UPI app‌ನಲ್ಲಿ gallery‌ಯಿಂದ ಆರಿಸಿ. ಹಣ ನೇರ ಮ್ಯಾನೇಜರ್‌ಗೆ ಹೋಗುತ್ತೆ.', 'Paying on this same phone? Save the QR and pick it from the gallery in your UPI app. The money goes straight to the manager.')}</p></div>
      <div><h3 style="margin-bottom:8px">${this.L('ಪಾವತಿ ಆದ ಮೇಲೆ screenshot ಹಾಕಿ', 'After paying, add the screenshot')}</h3>
      <div class="photo tall"><span data-photo>${icon('camera')}</span><span>${this.L('ಪಾವತಿ ಆದ screenshot', 'Payment screenshot')}</span><input type="file" name="photo" accept="image/*" aria-label="${this.L('ಪಾವತಿ ಆದ screenshot', 'Payment screenshot')}"></div></div>`;
  }
  split(price) { const fee = feeOf({ price }); return this.L(`Commission ${rupee(fee)} ನಿಮಗೆ, ${rupee(price - fee)} ಕೊಡೋರಿಗೆ`, `${rupee(fee)} commission for you, ${rupee(price - fee)} for the seller`); }
  sheet_dealpay(id) {
    const g = find(db.ledger, id);
    return [`${this.tx(g.title)} · ${rupee(g.price)}`, `<form data-form="dealpay" data-id="${id}" novalidate>
      ${this.payBox(g.price)}
      <p class="err" role="alert"></p><button class="btn">${this.L('ಮ್ಯಾನೇಜರ್‌ಗೆ ಕಳಿಸಿ', 'Send to manager')}</button></form>`];
  }
  sheet_dealgot(id) {
    const g = find(db.ledger, id);
    return [this.L('Deal ಹಣ ಬಂತಾ?', 'Has the deal money arrived?'), `<p>${this.tx(g.title)}</p><p class="sub">${this.who({ home: g.buyer })} → ${this.who({ home: g.home })} · ${this.L('ಒಪ್ಪಿದ್ದು', 'agreed')} ${rupee(g.price)}</p>
      ${g.claim ? `<div class="qr proof"><img src="${esc(g.claim.photo)}" alt="${this.L('ಪಾವತಿ screenshot', 'Payment screenshot')}"></div>` : ''}
      <p class="safe" style="margin:12px 0">${icon('shield')}<span>${this.L('ನಿಮ್ಮ UPI ಅಥವಾ bank app‌ನಲ್ಲಿ ಎಷ್ಟು ಬಂದಿದೆ ನೋಡಿ, ಅದನ್ನೇ ಹಾಕಿ.', 'Check your UPI or bank app and enter the amount that actually arrived.')}</span></p>
      <form data-form="dealgot" data-id="${id}" novalidate><label><span class="lab">${this.L('QR‌ಗೆ ಬಂದ ಮೊತ್ತ (₹)', 'Amount received on the QR (₹)')}</span><input class="in" name="price" inputmode="numeric" maxlength="6" autocomplete="off" value="${g.price}"><span class="hint" data-split>${this.split(g.price)}</span></label>
      <p class="err" role="alert"></p><div class="acts">${g.claim ? `<button type="button" class="btn no" data-act="deal-no" data-id="${id}">${this.L('ಹಣ ಬಂದಿಲ್ಲ', 'Not received')}</button>` : ''}<button class="btn">${icon('check')}${this.L('ಹಣ ಬಂದಿದೆ', 'Received')}</button></div></form>`];
  }
  sheet_payfor(id) {
    const v = bill(id);
    const late = payState(v) === 'late', plans = db.plans[v.type], now = plans.find(p => p[0] === v.plan);
    const amount = late || !now ? v.price : now[1];
    return [`${this.serviceName(v.type)} · ${rupee(amount)}`, `<form data-form="payfor" data-id="${id}" novalidate>
      ${late ? `<p class="hint">${this.L(`ತಡ ಆಗಿರೋ ಪಾವತಿ ಈಗಿನ plan‌ದು: ${esc(v.plan)}. ಇದನ್ನು ಕಟ್ಟಿದ ಮೇಲೆ ಬೇರೆ plan ಆರಿಸಬಹುದು.`, `This overdue payment is for your current plan, ${esc(v.plan)}. You can pick another plan once it is paid.`)}</p>`
        : `<fieldset><legend>${this.L('Plan ಆರಿಸಿ', 'Choose a plan')}</legend>${this.radios('plan', plans.map(([p, c]) => [esc(p), `${esc(p)}<br>${rupee(c)}`]), esc(now ? v.plan : plans[0][0]))}</fieldset>`}
      ${this.payBox(amount)}
      <p class="err" role="alert"></p><button class="btn">${this.L('ಮ್ಯಾನೇಜರ್‌ಗೆ ಕಳಿಸಿ', 'Send to manager')}</button></form>`];
  }
  sheet_proof(id) {
    const v = bill(id), n = +id.split('-')[0];
    return [`${this.L('ಮನೆ', 'House')} ${pad(n)} · ${rupee(v.claim.price ?? v.price)}`, `<p class="sub">${this.serviceName(v.type)} · ${esc(v.claim.plan || v.plan)} · ${this.ago(v.claim.at)}</p>${this.planChange(v)}
      <div class="qr proof">${v.claim.photo ? `<img src="${esc(v.claim.photo)}" alt="${this.L('ಪಾವತಿ screenshot', 'Payment screenshot')}">` : `${icon('rupee')}<p>${this.L('ಮಾದರಿ screenshot', 'Sample screenshot')}</p>`}</div>
      <p class="safe" style="margin-top:12px">${icon('shield')}<span>${this.L('Screenshot ಮಾತ್ರ ನಂಬಬೇಡಿ. ನಿಮ್ಮ UPI ಅಥವಾ bank app‌ನಲ್ಲಿ ಹಣ ಬಂದಿದೆಯಾ ನೋಡಿ.', 'Do not rely on the screenshot alone. Check that the money is in your UPI or bank app.')}</span></p>
      <div class="acts"><button type="button" class="btn no" data-act="claim-no" data-id="${id}">${this.L('ಹಣ ಬಂದಿಲ್ಲ', 'Not received')}</button><button type="button" class="btn" data-act="pay" data-id="${id}">${icon('check')}${this.L('ಹಣ ಬಂದಿದೆ', 'Received')}</button></div>`];
  }
  sheet_qr() {
    const { qr, upi } = db.pay;
    return [this.L('ನಿಮ್ಮ UPI QR', 'Your UPI QR'), `<form data-form="qr" novalidate>
      <p class="hint">${this.L('ನಿಮ್ಮ UPI app‌ನಲ್ಲಿರೋ QR ಚಿತ್ರ ಹಾಕಿ. ನಿವಾಸಿಗಳು ಇದಕ್ಕೇ ಪಾವತಿ ಮಾಡ್ತಾರೆ.', 'Add the QR picture from your UPI app. Residents pay to this.')}</p>
      <div class="photo tall"><span data-photo>${qr ? `<img src="${esc(qr)}" alt="">` : icon('qr')}</span><span>${this.L('QR ಚಿತ್ರ ಆರಿಸಿ', 'Choose the QR picture')}</span><input type="file" name="photo" accept="image/*" aria-label="${this.L('QR ಚಿತ್ರ ಆರಿಸಿ', 'Choose the QR picture')}"></div>
      <label><span class="lab">${this.L('UPI ID (ಬೇಕಿದ್ರೆ)', 'UPI ID (optional)')}</span><input class="in" name="upi" value="${esc(upi)}" autocomplete="off" autocapitalize="none" placeholder="name@bank"></label>
      <p class="err" role="alert"></p><button class="btn">${this.L('ಉಳಿಸಿ', 'Save')}</button></form>`];
  }
  sheet_plans() {
    return [this.L('ನಿಮ್ಮ plan‌ಗಳು', 'Your plans'), Object.entries(db.plans).map(([type, list]) => `<div class="svc"><h3>${this.serviceName(type)}</h3>
      ${list.map(([name, price], i) => { const n = onPlan(type, name).length; return `<div class="sent-row"><div><p>${esc(name)} · ${rupee(price)}</p><p class="sub">${n ? this.L(`${n} ಮನೆಗಳು`, `${n} homes`) : this.L('ಯಾವ ಮನೆಯೂ ಇಲ್ಲ', 'No homes')}</p></div><button type="button" class="btn alt" style="flex:none" data-act="open" data-id="planedit:${type}-${i}">${this.L('ಬದಲಿಸಿ', 'Edit')}</button></div>`; }).join('')}
      <button type="button" class="btn alt full" style="margin-top:14px" data-act="open" data-id="planedit:${type}-new">${icon('plus')}${this.L(`${this.serviceName(type)} plan ಸೇರಿಸಿ`, `Add ${this.serviceName(type)} plan`)}</button></div>`).join('')];
  }
  sheet_planedit(id) {
    const [type, i] = id.split('-'), old = db.plans[type][i], n = old ? onPlan(type, old[0]).length : 0, picked = old && chosen(type, old[0]).length;
    return [old ? this.L('Plan ಬದಲಿಸಿ', 'Edit plan') : this.L(`ಹೊಸ ${this.serviceName(type)} plan`, `New ${this.serviceName(type)} plan`), `<form data-form="planedit" data-id="${id}" novalidate>
      <label><span class="lab">${this.L('Plan ಹೆಸರು', 'Plan name')}</span><input class="in" name="title" maxlength="30" autocomplete="off" value="${old ? esc(old[0]) : ''}" placeholder="${type === 'net' ? '150 Mbps' : 'HD pack'}"></label>
      <label><span class="lab">${this.L('ತಿಂಗಳಿಗೆ ಎಷ್ಟು? (₹)', 'Price per month (₹)')}</span><input class="in" name="price" inputmode="numeric" maxlength="6" autocomplete="off" value="${old ? old[1] : ''}"></label>
      ${n ? `<p class="hint">${this.L(`ಈ plan‌ನಲ್ಲಿರೋ ${n} ಮನೆಗಳಿಗೂ ಹೊಸ ಬೆಲೆ ಮುಂದಿನ ಪಾವತಿಯಿಂದ ಬರುತ್ತೆ. ಈಗಾಗಲೇ ತಡ ಆಗಿರೋ ಪಾವತಿ ಹಳೆ ಬೆಲೆಯಲ್ಲೇ ಇರುತ್ತೆ.`, `The ${n} homes on this plan get the new price from their next payment. Payments already overdue stay at the old price.`)}</p>` : ''}
      <p class="err" role="alert"></p><button class="btn">${this.L('ಉಳಿಸಿ', 'Save')}</button></form>
      ${old && !n && !picked && db.plans[type].length > 1 ? `<button type="button" class="btn no full" style="margin-top:10px" data-act="plan-del" data-id="${id}">${this.L('ಈ plan ತೆಗೀರಿ', 'Remove this plan')}</button>` : ''}`];
  }
  sheet_plan(id) {
    const [n, type] = id.split('-'), v = db.services[n].find(x => x.type === type);
    return [`${pad(n)} · ${this.serviceName(type)}`, `<form data-form="plan" data-id="${id}" novalidate>
      <fieldset><legend>Plan</legend>${this.radios('plan', db.plans[type].map(([p, c]) => [esc(p), `${esc(p)}<br>${rupee(c)}`]), esc(v ? v.plan : db.plans[type][0][0]))}</fieldset>
      <label><span class="lab">${this.L('ಮುಂದಿನ ಪಾವತಿ ಯಾವಾಗ?', 'Next payment date')}</span><input class="in" type="date" name="due" value="${local(v ? v.due : nextMonth(dayAt(Date.now(), 0, 0))).slice(0, 10)}"></label>
      <p class="err" role="alert"></p><button class="btn">${this.L('ಉಳಿಸಿ', 'Save')}</button></form>
      ${v ? `<button type="button" class="btn no full" style="margin-top:10px" data-act="svc-off" data-id="${id}">${this.L('ಈ ಸೇವೆ ನಿಲ್ಲಿಸಿ', 'Stop this service')}</button>` : ''}`];
  }

  /* ---------- actions ---------- */
  act(name, id, el) {
    const L = this.L.bind(this);
    switch (name) {
      case 'tab': this.tab = id; this.render(); break;
      case 'lang': this.lang = L('en', 'kn'); this.toasts.innerHTML = ''; this.render(); break;
      case 'open': this.open(id, el); break;
      case 'close': this.close(); break;
      case 'filter': this.filter = id; this.render(); break;
      case 'news': {
        const x = find(db.news, id);
        this.tab = x.tab;
        if (x.tab === 'market') this.filter = 'mine';
        if (x.tab === 'skills') this.skillFilter = 'mine';
        this.commit(() => drop(db.news, id)); break;
      }
      case 'post-del': if (this.sheet) this.close(); this.commit(() => { post(id).status = 'removed'; db.leads = db.leads.filter(d => d.ref !== id); }, L('ತೆಗೆದಾಯ್ತು', 'Removed'), true); break;
      case 'ask-off': this.commit(() => { const a = find(db.asks, id); tell(a.home, 'ನಿಮ್ಮ ಸಹಾಯ post ಅನ್ನು ಮ್ಯಾನೇಜರ್ ತೆಗೆದಿದ್ದಾರೆ', 'The manager removed your help post', 'help'); drop(db.asks, id); }, L('ಎಲ್ಲರಿಗೂ ತೆಗೆದಾಯ್ತು', 'Removed for everyone'), true); break;
      case 'msg-off': this.commit(() => { const [a, i] = id.split(':'); find(db.asks, a).talk.splice(+i, 1); }, L('ಎಲ್ಲರಿಗೂ ತೆಗೆದಾಯ್ತು', 'Removed for everyone'), true); break;
      case 'skill-filter': this.skillFilter = id; this.render(); break;
      case 'call': this.toast(+id < 0 ? L(`Demo: ನಿಜವಾದ app‌ನಲ್ಲಿ ${this.who({ home: +id })} ಅವರಿಗೆ call ಹೋಗುತ್ತೆ`, `Demo: the real app would call ${this.who({ home: +id })}`) : L(`Demo: ನಿಜವಾದ app‌ನಲ್ಲಿ ಮನೆ ${pad(id)}‌ಗೆ call ಹೋಗುತ್ತೆ`, `Demo: the real app would call house ${pad(id)}`)); break;
      case 'wide': {
        const l = find(db.listings, id);
        this.commit(() => {
          l.wide = !l.wide;
          if (l.area) { if (!l.wide) db.leads = db.leads.filter(d => d.ref !== id); return; }
          if (!l.wide) db.leads = db.leads.filter(d => d.ref !== id || !db.past[d.from]?.area);
          else if (find(db.areas, 'x2')) db.leads.push({ id: uid(), type: 'item', ref: id, from: outside('x2', ['ವಿನಯ್ S', 'Vinay S']), step: 0, at: Date.now() }); // sample enquiry, so the manager's side can be seen
        }, l.wide ? L('ತೆಗೆದಾಯ್ತು', 'Removed') : L('ತೋರಿಸ್ತಿದೆ. ಬೇಕಾದವರನ್ನು ಮ್ಯಾನೇಜರ್ ಸೇರಿಸ್ತಾರೆ', 'Showing. The manager connects anyone interested'), true); break;
      }
      case 'turn-ok': this.commit(() => { find(db.turns, id).ok = true; }, L('ಸರಿ ಅಂತ ಗುರುತಿಸಿದೆ', 'Marked as fine'), true); break;
      case 'turn-ask': this.commit(() => {
        const t = find(db.turns, id), p = pad(t.unit); t.asked = true;
        db.inbox.push({ id: uid(), at: Date.now(), text: t.filled ? [`${p}: ಹೊಸ ಬಾಡಿಗೆಯವರು ಬಂದಿದ್ದಾರೆ, deal ದಾಖಲಾಗಿಲ್ಲ. ಹೇಗೆ ಬಂದ್ರು?`, `${p}: new tenants moved in but no deal is recorded. How did they come?`] : [`${p} ಖಾಲಿ ಇದೆ, ಇನ್ನೂ ಹಾಕಿಲ್ಲ. Owner‌ನ ಕೇಳಿ`, `${p} is empty and not listed. Please ask the owner`] });
      }, L('ಮ್ಯಾನೇಜರ್‌ನ ಕೆಲಸ ಪುಟದಲ್ಲಿ ಕಾಣುತ್ತೆ', 'Shown on the manager’s work page'), true); break;
      case 'lead-pass': this.commit(() => { const d = find(db.leads, id), p = post(d.ref); d.step = 1; tell(d.from, `ಆ ಬಡಾವಣೆಯ ಮ್ಯಾನೇಜರ್ ನಿಮಗೆ phone ಮಾಡ್ತಾರೆ: ${both(p.title, 0)}`, `That community’s manager will call you: ${both(p.title, 1)}`, 'market'); }, L('ಅವರ ಮ್ಯಾನೇಜರ್‌ಗೆ ಕಳಿಸಿದೆ', 'Passed to their manager'), true); break;
      case 'lead-done': this.commit(() => drop(db.leads, id), L('ಪಟ್ಟಿಯಿಂದ ತೆಗೆದಾಯ್ತು', 'Removed from the list'), true); break;
      case 'lead-link': this.commit(() => { const d = find(db.leads, id), p = post(d.ref); d.step = 1; tell(d.from, `ಮ್ಯಾನೇಜರ್ ಸೇರಿಸಿದ್ದಾರೆ: ${both(p.title, 0)}`, `The manager connected you: ${both(p.title, 1)}`, d.type === 'skill' ? 'skills' : 'market'); }, L('ಸೇರಿಸಿದ್ದೀರಿ. Deal ಆದ್ರೆ ಇಲ್ಲೇ ಗುರುತಿಸಿ', 'Connected. Mark the deal here once it is agreed'), true); break;
      case 'lead-no': this.commit(() => { const d = find(db.leads, id), p = post(d.ref); tell(d.from, `Deal ಆಗಲಿಲ್ಲ: ${both(p.title, 0)}`, `No deal: ${both(p.title, 1)}`, d.type === 'skill' ? 'skills' : 'market'); drop(db.leads, id); }, L('ಪಟ್ಟಿಯಿಂದ ತೆಗೆದಾಯ್ತು', 'Removed from the list'), true); break;
      case 'home-filter': this.homeFilter = this.homeFilter === id ? 'all' : id; this.render(); break;
      case 'goto-work': this.close(); this.tab = 'work'; this.render(); break;
      case 'install': installEvent?.prompt(); installEvent = null; this.render(); break;
      case 'undo':
        if (this.undo && this.undo.rev === db.rev) { db = JSON.parse(this.undo.before); save(); renderAll(); this.toast(L('ಹಿಂದಕ್ಕೆ ತಂದಾಯ್ತು', 'Undone')); }
        else this.toast(L('ಈಗ ಹಿಂದಕ್ಕೆ ತರಲು ಆಗಲ್ಲ', 'It is too late to undo'));
        break;
      case 'demo-in': { const j = db.joins.find(x => x.mine); this.commit(() => { if (j) admit(j); else db.me.state = 'in'; }); break; }
      case 'join-cancel': this.commit(() => { db.joins = db.joins.filter(j => !j.mine); db.me.state = 'new'; }); break;
      case 'join-yes': case 'join-no': {
        const ok = name === 'join-yes';
        this.commit(() => { const j = find(db.joins, id); if (ok) return admit(j); if (j.mine) db.me.state = 'refused'; drop(db.joins, id); }, ok ? L('ಸೇರಿಸಿದ್ದೀರಿ', 'Added') : L('ಬೇಡ ಅಂದಿದ್ದೀರಿ', 'Rejected'), true); break;
      }
      case 'post-yes': case 'post-no': {
        const ok = name === 'post-yes';
        this.commit(() => { const p = post(id); p.status = ok ? 'live' : 'rejected'; tell(p.home, `${ok ? 'ಒಪ್ಪಿಗೆ ಸಿಕ್ಕಿದೆ' : 'ಮ್ಯಾನೇಜರ್ ಒಪ್ಪಲಿಲ್ಲ'}: ${both(p.title, 0)}`, `${ok ? 'Approved' : 'Not approved'}: ${both(p.title, 1)}`, p.cat ? 'skills' : 'market'); }, ok ? L('ಈಗ ಎಲ್ಲರಿಗೂ ಕಾಣುತ್ತೆ', 'Now visible to all') : L('ಬೇಡ ಅಂದಿದ್ದೀರಿ', 'Rejected'), true); break;
      }
      case 'step': this.commit(() => {
        const r = find(db.requests, id); r.step++;
        const [kn, en] = { fault: ['Internet ಸಮಸ್ಯೆ', 'Internet problem'], new: ['ಹೊಸ connection', 'New connection'], off: ['Disconnect', 'Disconnect'], move: ['ಬೇರೆ ಮನೆಗೆ ಬದಲಿ', 'Move'] }[r.kind];
        tell(r.home, `${kn}: ${r.step === 2 ? 'ಮುಗೀತು' : 'ಕೆಲಸ ಶುರುವಾಗಿದೆ'}`, `${en}: ${r.step === 2 ? 'done' : 'work has started'}`, 'service');
        if (r.step === 2) {
          const type = r.kind === 'new' && r.svc || 'net', list = db.services[r.home], i = list.findIndex(v => v.type === type);
          if (r.kind === 'off' && i >= 0) list.splice(i, 1);
          if (r.kind === 'new' && i < 0) { const [plan, price] = db.plans[type].find(p => p[0] === r.plan) || db.plans[type][0]; list.push({ type, plan, price, due: dayAt(Date.now(), 0, 0) }); }
        }
      }, L('ನಿವಾಸಿಗೂ update ಕಾಣುತ್ತೆ', 'The resident sees this update too'), true); break;
      case 'pay': case 'remind': {
        const [n, type] = id.split('-'), v = () => bill(id), what = this.serviceName(type);
        if (name === 'remind') this.commit(() => { v().reminded = true; tell(+n, `${what} ಪಾವತಿ ${rupee(v().price)} ಬಾಕಿ ಇದೆ`, `${what} payment of ${rupee(v().price)} is due`, 'service'); }, L('ನಿವಾಸಿಗೆ ನೆನಪಿಸಿದೆ', 'The resident was reminded'), true);
        else this.commit(() => { v().due = nextMonth(v().due); v().plan = v().claim?.plan || v().plan; delete v().reminded; delete v().claim; v().price = db.plans[type].find(p => p[0] === v().plan)?.[1] ?? v().price; tell(+n, `${what} ಪಾವತಿ ತಲುಪಿದೆ`, `${what} payment received`, 'service'); }, L('ಪಾವತಿ ಬಂತು ಅಂತ ಗುರುತಿಸಿದೆ', 'Payment recorded'), true);
        break;
      }
      case 'claim-no': this.commit(() => { delete bill(id).claim; const what = this.serviceName(id.split('-')[1]); tell(+id.split('-')[0], `${what} ಹಣ ಬಂದಿಲ್ಲ, ಮತ್ತೆ ನೋಡಿ`, `${what} payment not received, please check`, 'service'); }, L('ನಿವಾಸಿಗೆ ತಿಳಿಸಿದೆ', 'The resident was told'), true); break;
      case 'copy-upi': navigator.clipboard.writeText(db.pay.upi).then(() => this.toast(L('UPI ID copy ಆಯ್ತು', 'UPI ID copied')), () => this.toast(L('Copy ಆಗಲಿಲ್ಲ. UPI ID ನೋಡಿ type ಮಾಡಿ', 'Could not copy. Please type the UPI ID'))); break;
      case 'plan-del': { const [type, i] = id.split('-'); this.backToPlans(); this.commit(() => db.plans[type].splice(+i, 1), L('Plan ತೆಗೆದಾಯ್ತು', 'Plan removed'), true); break; }
      case 'inbox-ok': this.commit(() => drop(db.inbox, id)); break;
      case 'share-paid': this.commit(() => {
        const a = find(db.areas, id);
        if (a.live) db.ledger.filter(g => g.paid && g.shared === undefined).forEach(g => { g.shared = part(feeOf(g), a); });
        else a.shareGot = part(a.commission, a);
      }, L('ನಿಮ್ಮ ಪಾಲು ಬಂತು ಅಂತ ಗುರುತಿಸಿದೆ', 'Your share marked as received'), true); break;
      case 'fee-paid': this.commit(() => { find(db.areas, id).paid = true; }, L('ಶುಲ್ಕ ಬಂತು ಅಂತ ಗುರುತಿಸಿದೆ', 'Fee marked as received'), true); break;
      case 'svc-off': {
        const [n, type] = id.split('-');
        this.backToHouse(n);
        this.commit(() => { db.services[n] = db.services[n].filter(x => x.type !== type); tell(+n, `${this.serviceName(type)} ಸೇವೆ ನಿಂತಿದೆ`, `${this.serviceName(type)} service stopped`, 'service'); }, L('ಸೇವೆ ನಿಲ್ಲಿಸಿದೆ', 'Service stopped'), true); break;
      }
      case 'notice-no': this.commit(() => drop(db.notices, id), L('ಎಲ್ಲ ನಿವಾಸಿಗಳ ಪುಟದಿಂದ ತೆಗೆದಾಯ್ತು', 'Removed for all residents'), true); break;
      case 'paid': this.commit(() => { const g = find(db.ledger, id); g.paid = true; if (g.ref) tell(g.home, `Commission ತಲುಪಿದೆ: ${both(g.title, 0)}`, `Commission received: ${both(g.title, 1)}`, post(g.ref).cat ? 'skills' : 'market'); }, L('Commission ಬಂತು ಅಂತ ಗುರುತಿಸಿದೆ', 'Commission marked as received'), true); break;
      case 'deal-no': this.close(); this.commit(() => { const g = find(db.ledger, id); delete g.claim; tell(g.buyer, `Deal ಹಣ ಬಂದಿಲ್ಲ, ಮತ್ತೆ ನೋಡಿ: ${both(g.title, 0)}`, `Deal payment not received, please check: ${both(g.title, 1)}`, 'home'); }, L('ಕೊಳ್ಳೋರಿಗೆ ತಿಳಿಸಿದೆ', 'The buyer was told'), true); break;
      case 'deal-off': this.commit(() => {
        const g = find(db.ledger, id), p = post(g.ref);
        if (p.status === 'sold') p.status = p.home > 0 ? 'live' : 'removed';
        for (const h of [g.buyer, g.home]) tell(h, `Deal ರದ್ದಾಗಿದೆ: ${both(g.title, 0)}`, `Deal cancelled: ${both(g.title, 1)}`, p.cat ? 'skills' : 'market');
        drop(db.ledger, id);
      }, L('Deal ರದ್ದಾಯ್ತು', 'Deal cancelled'), true); break;
      case 'deal-settle': this.commit(() => { const g = find(db.ledger, id), rest = rupee(g.price - feeOf(g)); g.settled = true; tell(g.home, `${rest} ನಿಮಗೆ ಕೊಟ್ಟಿದ್ದಾರೆ: ${both(g.title, 0)}`, `${rest} paid to you: ${both(g.title, 1)}`, post(g.ref).cat ? 'skills' : 'market'); }, L('ಕೊಡೋರಿಗೆ ತಲುಪಿದೆ ಅಂತ ಗುರುತಿಸಿದೆ', 'Marked as paid to the seller'), true); break;
      case 'hall-go': this.commit(() => { const b = find(db.bookings, id), h = db.me.home; b.going = b.going.includes(h) ? b.going.filter(x => x !== h) : [...b.going, h]; }); break;
      case 'hall-drop': this.commit(() => drop(db.bookings, id), L('Booking ರದ್ದಾಯ್ತು', 'Booking cancelled'), true); break;
      case 'hall-yes': this.commit(() => {
        const b = find(db.bookings, id); b.state = b.rent ? 'pay' : 'booked';
        tell(b.home, `Hall ಒಪ್ಪಿಗೆ ಸಿಕ್ಕಿದೆ: ${both(b.title, 0)}${b.rent ? `. ${rupee(b.rent)} ಕಟ್ಟಿ` : ''}`, `Hall approved: ${both(b.title, 1)}${b.rent ? `. Please pay ${rupee(b.rent)}` : ''}`, 'home');
      }, L('ಒಪ್ಪಿಗೆ ಕೊಟ್ಟಿದ್ದೀರಿ', 'Approved'), true); break;
      case 'hall-no': {
        const paid = find(db.bookings, id), back = paid.state === 'booked' && paid.home && paid.rent;
        if (this.sheet === `hallview:${id}`) this.open('hall');
        this.commit(() => { const b = find(db.bookings, id); tell(b.home, `Hall booking ಆಗಲಿಲ್ಲ: ${both(b.title, 0)}`, `Hall booking not possible: ${both(b.title, 1)}`, 'home'); drop(db.bookings, id); },
          back ? L(`ರದ್ದಾಯ್ತು. ${rupee(back)} ವಾಪಸ್ ಕೊಡಿ`, `Cancelled. Please return ${rupee(back)}`) : L('ರದ್ದಾಯ್ತು', 'Cancelled'), true); break;
      }
      case 'hall-paid': this.commit(() => { const b = find(db.bookings, id); b.state = 'booked'; delete b.claim; tell(b.home, `Hall book ಆಗಿದೆ: ${both(b.title, 0)}`, `Hall booked: ${both(b.title, 1)}`, 'home'); }, L('Hall book ಆಯ್ತು', 'Hall booked'), true); break;
      case 'hall-unpaid': this.commit(() => { const b = find(db.bookings, id); delete b.claim; tell(b.home, 'Hall ಬಾಡಿಗೆ ಬಂದಿಲ್ಲ, ಮತ್ತೆ ನೋಡಿ', 'Hall rent not received, please check', 'home'); }, L('ನಿವಾಸಿಗೆ ತಿಳಿಸಿದೆ', 'The resident was told'), true); break;
      case 'vacate': this.commit(() => { const u = +id, w = personAt(u) || ['ಬಾಡಿಗೆಯವರು', 'the tenant']; db.requests.push({ id: uid(), home: db.me.home, kind: 'vacate', unit: u, note: [`${pad(u)}: ${both(w, 0)}`, `${pad(u)}: ${both(w, 1)}`], step: 0, at: Date.now() }); }, L('ಮ್ಯಾನೇಜರ್‌ಗೆ ತಿಳಿಸಿದೆ', 'The manager was told'), true); break;
      case 'floor-add': {
        const n = +id, f = [1, 2, 3].find(x => !unitsOf(n).includes(unitAt(n, x))), u = unitAt(n, f);
        this.open('house:' + n);
        this.commit(() => { db.floors[n] = [...(db.floors[n] || []), f].sort(); db.services[u] = []; db.roles[u] = 'empty'; emptied(u); this.sheet = 'house:' + n; }, L('Floor ಸೇರಿಸಿದೆ', 'Floor added'), true); break;
      }
      case 'old-paid': case 'old-drop': this.commit(() => drop(db.oldDues, id), name === 'old-paid' ? L('ಹಳೆ ಬಾಕಿ ಬಂತು', 'Old payment received') : L('ಪಟ್ಟಿಯಿಂದ ತೆಗೆದಾಯ್ತು', 'Removed from the list'), true); break;
      case 'owner-yes': case 'owner-no': this.commit(() => { find(db.joins, id).owner = name === 'owner-yes' ? 'yes' : 'no'; }, this.role === 'resident' ? L('ಮ್ಯಾನೇಜರ್‌ಗೆ ತಿಳಿಸಿದೆ', 'The manager was told') : L('Owner ಒಪ್ಪಿಗೆ ಗುರುತಿಸಿದೆ', 'Owner’s OK recorded'), true); break;
      case 'sold': {
        const l = find(db.listings, id);
        this.commit(() => { l.status = 'sold'; db.leads = db.leads.filter(d => d.ref !== id); if (l.price) db.ledger.push({ id: uid(), title: l.title, home: l.home, price: l.price, prop: l.prop, ref: l.id, paid: false }); },
          l.price ? L(`ಮ್ಯಾನೇಜರ್‌ಗೆ ${rupee(feeOf(l))} commission ಕೊಡಿ`, `Pay the manager ${rupee(feeOf(l))} commission`) : L('ಕೊಟ್ಟಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದ', 'Thank you for giving'), true); break;
      }
      case 'want': {
        const lead = myLead(id);
        this.close();
        if (post(id).status !== 'live') return this.toast(L('ಇದು ಈಗ ಲಭ್ಯ ಇಲ್ಲ', 'This is no longer available'));
        this.commit(() => { if (lead) drop(db.leads, lead.id); else db.leads.push({ id: uid(), type: find(db.skills, id) ? 'skill' : 'item', ref: id, from: db.me.home, step: 0, at: Date.now() }); },
          lead ? L('ವಾಪಸ್ ತಗೊಂಡಾಯ್ತು', 'Withdrawn') : L('ಮ್ಯಾನೇಜರ್ ನಿಮಗೆ phone ಮಾಡ್ತಾರೆ', 'The manager will call you'), true); break;
      }
      case 'offer': this.commit(() => { const a = find(db.asks, id), h = db.me.home; a.offers = a.offers.includes(h) ? a.offers.filter(x => x !== h) : [...a.offers, h]; }); break;
      case 'ask-done': this.commit(() => drop(db.asks, id), L('ತೆಗೆದಾಯ್ತು', 'Removed'), true); break;
    }
  }

  input(el) {
    if (el.name === 'house' || el.name === 'floor' && el.form.dataset.form === 'join') {
      const house = el.form.elements.house;
      house.value = house.value.replace(/\D/g, '');
      const p = this.shell.querySelector('#live-plate');
      p.textContent = pad(unitAt(+house.value, +el.form.elements.floor.value));
      p.classList.toggle('blank', !house.value);
    }
    if (['theme', 'own', 'hex'].includes(el.name)) {
      const code = el.name === 'hex' ? '#' + el.value.trim().replace(/^#/, '') : el.value;
      if (el.name !== 'theme' && !HEX.test(code)) return; // still typing
      setTheme(code);
      const now = THEMES[theme]?.[0] || theme, get = n => this.over.querySelector(`[name=${n}]`);
      get('own').value = now;
      if (el.name !== 'hex') get('hex').value = now;
      this.over.querySelectorAll('[name=theme]').forEach(x => { x.checked = x.value === theme; });
      this.over.querySelector('[data-own]').textContent = this.ownHint();
    }
    if (el.name === 'until') this.over.querySelector('[data-pick]').hidden = el.value !== 'pick';
    if (el.name === 'plan' && el.form.dataset.form === 'payfor') {
      const type = el.form.dataset.id.split('-')[1], amount = rupee(db.plans[type].find(p => p[0] === el.value)[1]);
      this.over.querySelector('[data-amount]').textContent = amount;
      this.over.querySelector('h2').textContent = `${this.serviceName(type)} · ${amount}`;
    }
    if (el.name === 'count' || el.name === 'share' || 'num' in el.dataset) el.value = el.value.replace(/\D/g, '');
    if (el.name === 'kind' && el.form.dataset.form === 'req') this.over.querySelector('[data-plans]').hidden = el.value !== 'new';
    if (el.name === 'prop' || el.name === 'price' && el.form.dataset.form === 'tolet') {
      const kind = el.form.elements.prop.value;
      this.over.querySelectorAll('[data-rent]').forEach(x => { x.hidden = kind !== 'rent'; });
      this.over.querySelectorAll('[data-buy]').forEach(x => { x.hidden = kind !== 'buy'; });
      this.over.querySelector('[data-prop]').textContent = this.propHint(kind, +el.form.elements.price.value.replace(/\D/g, ''));
    }
    if (el.name === 'mode') this.over.querySelector('[data-price]').hidden = el.value === 'free';
    if (el.name === 'price') { el.value = el.value.replace(/\D/g, ''); const hint = this.over.querySelector('[data-fee]'); if (hint) hint.textContent = this.fee(+el.value); const split = this.over.querySelector('[data-split]'); if (split) split.textContent = this.split(+el.value); }
    if (el.name === 'photo' && el.files[0]) this.readPhoto(el);
  }
  async readPhoto(el) {
    const box = el.parentElement, err = el.form.querySelector('.err');
    try {
      const bmp = await createImageBitmap(el.files[0]);
      const k = Math.min(1, (['payfor', 'dealpay', 'hallpay', 'qr'].includes(el.form.dataset.form) ? 1200 : 640) / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas');
      c.width = bmp.width * k; c.height = bmp.height * k;
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      this.photo = c.toDataURL('image/jpeg', .75);
      box.querySelector('[data-photo]').innerHTML = `<img src="${this.photo}" alt="">`;
      err.textContent = '';
    } catch { err.textContent = this.L('ಈ photo ತೆರೆಯಲು ಆಗಲಿಲ್ಲ. ಬೇರೆ photo ಆರಿಸಿ.', 'This photo could not be opened. Choose another.'); }
  }

  submit(form) {
    const L = this.L.bind(this), v = Object.fromEntries(new FormData(form)), at = Date.now(), home = db.me.home;
    const fail = (msg, field) => { form.querySelector('.err').textContent = msg; form.elements[field].focus(); };
    const text = (v.text || '').trim();
    switch (form.dataset.form) {
      case 'join': {
        const n = +v.house, first = v.name.trim(), initial = v.initial.trim().toUpperCase(), name = `${first} ${initial}`;
        if (!(n >= 1 && n <= TOTAL)) return fail(L(`1 ರಿಂದ ${TOTAL} ರ ಒಳಗಿನ ಮನೆ ನಂಬರ್ ಹಾಕಿ`, `Enter a house number from 1 to ${TOTAL}`), 'house');
        if (!first) return fail(L('ನಿಮ್ಮ ಹೆಸರು ಹಾಕಿ', 'Enter your name'), 'name');
        if (!initial) return fail(L('Initial ಹಾಕಿ, ಉದಾ: K', 'Enter your initial, e.g. K'), 'initial');
        if (nameTaken(name)) return fail(L(`“${name}” ಈಗಾಗಲೇ ಇದ್ದಾರೆ. ಇನ್ನೊಂದು initial ಸೇರಿಸಿ, ಉದಾ: ${initial}R`, `“${name}” is already here. Add another initial, e.g. ${initial}R`), 'initial');
        return this.commit(() => { const u = unitAt(n, +v.floor); db.me = { home: u, name, state: 'waiting' }; db.joins.push({ id: uid(), home: u, name, role: v.role, at, mine: true }); });
      }
      case 'req': {
        this.close(); this.tab = 'service';
        const [svc, pick] = v.kind === 'new' ? v.want.split('-') : [];
        return this.commit(() => db.requests.push({ id: uid(), home, kind: v.kind, svc, plan: svc && db.plans[svc][pick][0], note: v.note.trim(), step: 0, at }), L('ಮ್ಯಾನೇಜರ್‌ಗೆ ತಲುಪಿದೆ', 'The manager has it'), true);
      }
      case 'sell': {
        const title = v.title.trim(), price = v.mode === 'free' ? 0 : +v.price;
        if (!title) return fail(L('ಏನು ವಸ್ತು ಅಂತ ಬರೀರಿ', 'Say what the item is'), 'title');
        if (v.mode === 'sale' && !price) return fail(L('ಬೆಲೆ ಹಾಕಿ, ಅಥವಾ “ಉಚಿತವಾಗಿ” ಆರಿಸಿ', 'Enter a price, or choose “For free”'), 'price');
        const photo = this.photo;
        this.close(); this.tab = 'market'; this.filter = 'mine';
        return this.commit(() => db.listings.push({ id: uid(), home, title, price, photo, status: 'pending', at }), L('ಮ್ಯಾನೇಜರ್ ಒಪ್ಪಿದ ಮೇಲೆ ಎಲ್ಲರಿಗೂ ಕಾಣುತ್ತೆ', 'Everyone sees it once the manager approves'), true);
      }
      case 'teach': {
        const title = v.title.trim(), price = +v.price, photo = this.photo;
        if (!title) return fail(L('ಏನು ಕಲಿಸ್ತೀರಾ ಅಂತ ಬರೀರಿ', 'Say what you teach or make'), 'title');
        if (!price) return fail(L('ಎಷ್ಟು ಅಂತ ಹಾಕಿ', 'Enter an amount'), 'price');
        this.close(); this.tab = 'skills'; this.skillFilter = 'mine';
        return this.commit(() => db.skills.push({ id: uid(), home, name: db.me.name, title, cat: v.cat, price, unit: v.unit, photo, status: 'pending', at }), L('ಮ್ಯಾನೇಜರ್ ಒಪ್ಪಿದ ಮೇಲೆ ಎಲ್ಲರಿಗೂ ಕಾಣುತ್ತೆ', 'Everyone sees it once the manager approves'), true);
      }
      case 'deal': {
        const lead = find(db.leads, form.dataset.id);
        if (!lead) { this.close(); return this.toast(L('ಇದು ಈಗ ಪಟ್ಟಿಯಲ್ಲಿಲ್ಲ', 'This is no longer on the list')); }
        if (v.price === '') return fail(L('ಮೊತ್ತ ಹಾಕಿ', 'Enter the amount'), 'price');
        const price = +v.price, p = post(lead.ref);
        this.close(); if (price) this.tab = 'money';
        return this.commit(() => {
          if (lead.type === 'item') { p.status = 'sold'; db.leads = db.leads.filter(x => x.ref !== p.id); } else drop(db.leads, lead.id);
          for (const h of price && !p.prop ? [p.home] : [lead.from, p.home]) tell(h, `Deal ಆಯ್ತು: ${both(p.title, 0)}`, `Deal done: ${both(p.title, 1)}`, p.cat ? 'skills' : 'market');
          if (price) db.ledger.push({ id: uid(), title: p.title, home: p.home, ...(p.prop ? { prop: p.prop } : { buyer: lead.from }), price, ref: p.id, paid: false });
        }, p.prop ? L(`Owner‌ನಿಂದ ${rupee(feeOf({ prop: p.prop, price }))} commission ಬರಬೇಕು`, `${rupee(feeOf({ prop: p.prop, price }))} commission due from the owner`) : price ? L(`ಕೊಳ್ಳೋರಿಗೆ ${rupee(price)} ಕಟ್ಟಲು ಹೇಳಿದೆ`, `The buyer was asked to pay ${rupee(price)}`) : L('Deal ಉಳಿಸಿದೆ', 'Deal saved'), true);
      }
      case 'ask':
        if (!text) return fail(L('ಏನು ಬೇಕು ಅಂತ ಬರೀರಿ', 'Write what you need'), 'text');
        this.close(); this.tab = 'help';
        return this.commit(() => db.asks.push({ id: uid(), home, text, offers: [], talk: [], at }), L('ಎಲ್ಲರಿಗೂ ಕಾಣ್ತಿದೆ', 'Everyone can see it'), true);
      case 'talk': {
        if (!text) return fail(L('ಏನಾದ್ರೂ ಬರೀರಿ', 'Write a message'), 'text');
        form.elements.text.value = '';
        this.commit(() => find(db.asks, form.dataset.id).talk.push({ home, name: db.me.name, text }));
        this.over.querySelector('[name=text]').focus();
        return;
      }
      case 'tomanager': {
        if (!text) return fail(L('ಸಂದೇಶ ಬರೀರಿ', 'Write a message'), 'text');
        const live = find(db.areas, form.dataset.id).live;
        this.close();
        return this.commit(() => { if (live) db.inbox.push({ id: uid(), text, at }); }, live ? L('ಮ್ಯಾನೇಜರ್‌ನ ಕೆಲಸ ಪುಟದಲ್ಲಿ ಕಾಣುತ್ತೆ', 'Shown on the manager’s work page') : L('ಇದು ಮಾದರಿ ಬಡಾವಣೆ, ಸಂದೇಶ ಎಲ್ಲೂ ಹೋಗಲ್ಲ', 'This is a sample community, so the message goes nowhere'), live);
      }
      case 'area': {
        const a = find(db.areas, form.dataset.id), title = v.title.trim(), manager = v.manager.trim(), homes = +v.count, fee = +v.price, share = +v.share;
        if (!title) return fail(L('ಬಡಾವಣೆ ಹೆಸರು ಹಾಕಿ', 'Enter the community name'), 'title');
        if (!manager) return fail(L('ಮ್ಯಾನೇಜರ್ ಹೆಸರು ಹಾಕಿ', 'Enter the manager’s name'), 'manager');
        if (!a?.live && !homes) return fail(L('ಎಷ್ಟು ಮನೆ ಅಂತ ಹಾಕಿ', 'Enter how many homes'), 'count');
        if (v.share === '' || share > 100) return fail(L('ಪಾಲು 0 ರಿಂದ 100 ರ ಒಳಗೆ ಇರಲಿ', 'The share must be from 0 to 100'), 'share');
        this.close(); this.tab = 'areas';
        return this.commit(() => {
          // an untouched field keeps its Kannada and English forms
          const keep = (old, typed) => old && this.L(...[].concat(old, old)) === typed ? old : typed;
          if (a) Object.assign(a, { name: keep(a.name, title), manager: keep(a.manager, manager), fee, share }, a.live ? {} : { homes });
          else db.areas.push({ id: uid(), name: title, manager, homes, open: 0, oldest: 0, ...NO_DEALS, fee, share, paid: false });
        }, L('ಉಳಿಸಿದೆ', 'Saved'), true);
      }
      case 'planedit': {
        const [type, i] = form.dataset.id.split('-'), list = db.plans[type], old = list[i], title = v.title.trim(), price = +v.price;
        if (!title) return fail(L('Plan ಹೆಸರು ಹಾಕಿ', 'Enter a plan name'), 'title');
        if (list.some(p => p !== old && p[0].toLowerCase() === title.toLowerCase())) return fail(L('ಈ ಹೆಸರಿನ plan ಈಗಾಗಲೇ ಇದೆ', 'A plan with this name already exists'), 'title');
        if (!price) return fail(L('ಬೆಲೆ ಹಾಕಿ', 'Enter a price'), 'price');
        this.backToPlans();
        return this.commit(() => {
          if (!old) return list.push([title, price]);
          const mine = db.services[db.me.home]?.find(x => x.type === type && x.plan === old[0]);
          onPlan(type, old[0]).forEach(x => { x.plan = title; if (payState(x) !== 'late' && !x.claim) x.price = price; });
          if (mine && old[1] !== price) tell(db.me.home, `${title} ಹೊಸ ಬೆಲೆ: ${rupee(price)}`, `${title} new price: ${rupee(price)}`, 'service');
          chosen(type, old[0]).forEach(x => { x.plan = title; });
          list[i] = [title, price];
        }, L('ಉಳಿಸಿದೆ', 'Saved'), true);
      }
      case 'tolet': {
        const u = +form.dataset.id, boss = this.role === 'manager', d = v.title.trim(), price = +v.price, rent = v.prop === 'rent', photo = this.photo;
        if (!d) return fail(L('ಮನೆ ಹೇಗಿದೆ ಅಂತ ಬರೀರಿ', 'Describe the home'), 'title');
        if (!price) return fail(L('ಮೊತ್ತ ಹಾಕಿ', 'Enter an amount'), 'price');
        if (propOf(u) || roleOf(u) !== 'empty') { this.close(); return this.toast(L('ಈ ಮನೆ ಈಗಾಗಲೇ ಹಾಕಿದೆ ಅಥವಾ ಖಾಲಿ ಇಲ್ಲ', 'This home is already listed or not empty')); }
        if (boss) this.backToHouse(u); else this.close();
        return this.commit(() => db.listings.push({ id: uid(), prop: v.prop, unit: u, open: v.open === 'yes', home: ownerId(u), title: rent ? [`${d}, ಬಾಡಿಗೆಗೆ`, `${d}, for rent`] : [`${d}, ಮಾರಾಟಕ್ಕೆ`, `${d}, for sale`], price, deposit: rent ? +v.deposit : 0, photo, status: boss ? 'live' : 'pending', at }),
          boss ? L('ಈಗ ಎಲ್ಲರಿಗೂ ಕಾಣುತ್ತೆ', 'Now visible to all') : L('ಮ್ಯಾನೇಜರ್ ಒಪ್ಪಿದ ಮೇಲೆ ಎಲ್ಲರಿಗೂ ಕಾಣುತ್ತೆ', 'Everyone sees it once the manager approves'), true);
      }
      case 'person': {
        const u = +form.dataset.id, name = v.title.trim().replace(/\s+/g, ' '), old = personAt(u), same = old && this.L(...[].concat(old, old)) === name, house = houseOf(u), own = db.owners[house], typed = v.manager.trim();
        if (!name) return fail(L('ಹೆಸರು ಹಾಕಿ', 'Enter a name'), 'title');
        if (!same && nameTaken(name)) return fail(L('ಈ ಹೆಸರು ಈಗಾಗಲೇ ಇದೆ. ಇನ್ನೊಂದು initial ಸೇರಿಸಿ', 'This name is taken. Add another initial'), 'title');
        this.backToHouse(u);
        return this.commit(() => {
          const ad = propOf(u);
          if (ad) { ad.status = 'removed'; db.leads = db.leads.filter(x => x.ref !== ad.id); }
          if (roleOf(u) === 'empty') filled(u, v.role);
          if (!same) { db.names[u] = name; if (meIn(u)) db.me.name = name; }
          db.roles[u] = v.role;
          db.owners[house] = own && this.L(...[].concat(own, own)) === typed ? own : typed || null;
        }, L('ಉಳಿಸಿದೆ', 'Saved'), true);
      }
      case 'moveout': {
        const [unit, join] = form.dataset.id.split('_'), u = +unit, debt = owed(u).reduce((n, x) => n + (x.claim?.price ?? x.price), 0);
        if (join) { this.close(); this.tab = 'approve'; } else this.backToHouse(u);
        return this.commit(() => { moveOut(u, v.keep === 'yes'); const j = join && find(db.joins, join); if (j) admit(j); },
          debt ? L(`ಆಯ್ತು. ${rupee(debt)} ಬಾಕಿ ಹಳಬರ ಹೆಸರಲ್ಲಿದೆ`, `Done. ${rupee(debt)} stays under the old name`) : L('ಆಯ್ತು', 'Done'), true);
      }
      case 'hallbook': {
        const [d, slot] = form.dataset.id.split('-'), date = +d, boss = this.role === 'manager', title = v.title.trim() || (v.kind === 'private' ? ['ಮನೆ function', 'Private function'] : '');
        if (!title) return fail(L('ಏನು ನಡೆಯುತ್ತೆ ಅಂತ ಬರೀರಿ', 'Say what is happening'), 'title');
        if (slotTaken(date, slot) || slotStart({ date, slot }) < at) { this.open('hall'); return this.toast(L('ಈ ಸಮಯ ಈಗ ಖಾಲಿ ಇಲ್ಲ', 'This slot is no longer free')); }
        this.open('hall');
        return this.commit(() => db.bookings.push({ id: uid(), home: boss ? 0 : home, kind: v.kind, title, date, slot, rent: boss ? 0 : db.hallRent[v.kind], state: boss ? 'booked' : 'asked', going: [] }),
          boss ? L('Hall ಇಟ್ಟುಕೊಂಡಿದ್ದೀರಿ', 'Hall reserved') : L('ಮ್ಯಾನೇಜರ್ ಒಪ್ಪಿದ ಮೇಲೆ book ಆಗುತ್ತೆ', 'It is booked once the manager approves'), true);
      }
      case 'hallpay': {
        const id = form.dataset.id, photo = this.photo;
        if (!photo) return fail(L('ಪಾವತಿ ಆದ screenshot ಹಾಕಿ', 'Add the payment screenshot'), 'photo');
        this.open('hall');
        return this.commit(() => { find(db.bookings, id).claim = { photo, at }; }, L('ಮ್ಯಾನೇಜರ್ ನೋಡಿ ಖಚಿತ ಮಾಡ್ತಾರೆ', 'The manager will check and confirm'), true);
      }
      case 'hallrent': {
        const blank = Object.keys(db.hallRent).find(k => v[k] === '');
        if (blank) return fail(L('ಮೊತ್ತ ಹಾಕಿ, ಉಚಿತ ಆದ್ರೆ 0', 'Enter an amount, or 0 for free'), blank);
        this.open('hall');
        return this.commit(() => { for (const k in db.hallRent) db.hallRent[k] = +v[k]; }, L('ಉಳಿಸಿದೆ', 'Saved'), true);
      }
      case 'dealpay': {
        const id = form.dataset.id, photo = this.photo;
        if (!photo) return fail(L('ಪಾವತಿ ಆದ screenshot ಹಾಕಿ', 'Add the payment screenshot'), 'photo');
        this.close(); this.tab = 'home';
        return this.commit(() => { find(db.ledger, id).claim = { photo, at }; }, L('ಮ್ಯಾನೇಜರ್ ನೋಡಿ ಖಚಿತ ಮಾಡ್ತಾರೆ', 'The manager will check and confirm'), true);
      }
      case 'dealgot': {
        const id = form.dataset.id, price = +v.price;
        if (!price) return fail(L('ಬಂದ ಮೊತ್ತ ಹಾಕಿ', 'Enter the amount received'), 'price');
        this.close(); this.tab = 'money';
        return this.commit(() => {
          const g = find(db.ledger, id), tab = post(g.ref).cat ? 'skills' : 'market';
          Object.assign(g, { price, paid: true }); delete g.claim;
          tell(g.buyer, `${rupee(price)} ಪಾವತಿ ತಲುಪಿದೆ: ${both(g.title, 0)}`, `${rupee(price)} payment received: ${both(g.title, 1)}`, tab);
          tell(g.home, `ಕೊಳ್ಳೋರು ${rupee(price)} ಕಟ್ಟಿದ್ದಾರೆ: ${both(g.title, 0)}`, `The buyer paid ${rupee(price)}: ${both(g.title, 1)}`, tab);
        }, this.split(price), true);
      }
      case 'payfor': {
        const id = form.dataset.id, photo = this.photo;
        if (!bill(id)) { this.close(); return this.toast(L('ಈ ಸೇವೆ ಈಗ ಇಲ್ಲ', 'This service has been stopped')); }
        if (!photo) return fail(L('ಪಾವತಿ ಆದ screenshot ಹಾಕಿ', 'Add the payment screenshot'), 'photo');
        this.close(); this.tab = 'service';
        return this.commit(() => { const b = bill(id), plan = v.plan || b.plan; b.claim = { photo, at, plan, price: v.plan ? db.plans[b.type].find(p => p[0] === plan)?.[1] ?? b.price : b.price }; }, L('ಮ್ಯಾನೇಜರ್ ನೋಡಿ ಖಚಿತ ಮಾಡ್ತಾರೆ', 'The manager will check and confirm'), true);
      }
      case 'qr': {
        const upi = v.upi.trim(), qr = this.photo || db.pay.qr;
        if (upi && !/^[\w.-]+@[a-z0-9.-]+$/i.test(upi)) return fail(L('UPI ID ಸರಿ ಇಲ್ಲ, ಉದಾ: name@bank', 'That UPI ID does not look right, e.g. name@bank'), 'upi');
        if (!qr && !upi) return fail(L('QR ಚಿತ್ರ ಅಥವಾ UPI ID ಹಾಕಿ', 'Add a QR picture or a UPI ID'), 'upi');
        this.close();
        return this.commit(() => { db.pay = { qr, upi }; }, L('ನಿವಾಸಿಗಳಿಗೆ ಈಗ ನಿಮ್ಮ QR ಕಾಣುತ್ತೆ', 'Residents now see your QR'), true);
      }
      case 'plan': {
        const [n, type] = form.dataset.id.split('-'), due = new Date(v.due + 'T00:00').getTime();
        if (!due) return fail(L('ಪಾವತಿ ದಿನ ಆರಿಸಿ', 'Choose the payment date'), 'due');
        const [plan, price] = db.plans[type].find(p => p[0] === v.plan);
        this.backToHouse(n);
        return this.commit(() => {
          const old = db.services[n].find(x => x.type === type);
          if (old) { if (old.due !== due) delete old.reminded; Object.assign(old, { plan, price, due }); } else db.services[n].push({ type, plan, price, due });
          tell(+n, `${this.serviceName(type)} plan: ${plan}, ${rupee(price)}`, `${this.serviceName(type)} plan: ${plan}, ${rupee(price)}`, 'service');
        }, L('ಉಳಿಸಿದೆ', 'Saved'), true);
      }
      case 'notice': {
        if (!text) return fail(L('ಸೂಚನೆ ಬರೀರಿ', 'Write the notice'), 'text');
        const until = { today: dayAt(at, 1, 0), tomorrow: dayAt(at, 2, 0), pick: new Date(v.time).getTime(), never: null }[v.until];
        if (v.until === 'pick' && !(until > at)) return fail(L('ಮುಂದೆ ಬರೋ ಸಮಯ ಆರಿಸಿ', 'Pick a time that is still to come'), 'time');
        this.close(); this.tab = 'work';
        return this.commit(() => db.notices.push({ id: uid(), text, urgent: v.level === 'urgent', until, at }), L('ಎಲ್ಲ ನಿವಾಸಿಗಳ ಮನೆ ಪುಟದಲ್ಲಿ ಕಾಣುತ್ತೆ', 'Shown on every resident’s home page'), true);
      }
    }
  }
}
phones.push(new Phone('resident', document.getElementById('resident')), new Phone('manager', document.getElementById('manager')), new Phone('owner', document.getElementById('owner')));
renderAll();
let shown = liveNotices().length;
setInterval(() => { const n = liveNotices().length; if (n !== shown) renderAll(); shown = n; }, 15e3);

document.querySelector('.switch').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  document.body.dataset.show = b.dataset.show;
  document.querySelectorAll('.switch button').forEach(x => x.setAttribute('aria-pressed', x === b));
});
document.getElementById('reset').addEventListener('click', () => {
  if (!confirm('Demo data ಅಳಿಸಿ ಮೊದಲಿಂದ ಶುರು ಮಾಡ್ಲಾ?')) return;
  localStorage.removeItem(KEY);
  location.reload();
});
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; renderAll(); });
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
