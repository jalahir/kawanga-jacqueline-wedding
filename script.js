/* =============================
   Kawanga & Jacqueline RSVP
   Pure HTML/CSS/JS — runs locally
   ============================= */

// ---- Settings you can change ----
const WEDDING_DATE_ISO = '2025-12-27T14:00:00'; // local time of the device
const RSVP_STORAGE_KEY = 'kj_rsvps_v1';

// ---- Helpers ----
const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

function pad2(n){ return String(n).padStart(2,'0'); }

function toCSV(rows){
  // rows: array of objects
  const headers = ['First Name','Last Name','Email','Phone','Attending','Guests','Message','Created At'];
  const escape = (v) => {
    const s = String(v ?? '');
    if (/[",\n]/.test(s)) return '"' + s.replace(/"/g,'""') + '"';
    return s;
  };
  const lines = [headers.join(',')];
  for(const r of rows){
    lines.push([
      r.firstName, r.lastName, r.email, r.phone, r.attending, r.guests, r.note, r.createdAt
    ].map(escape).join(','));
  }
  return lines.join('\n');
}

function downloadText(filename, text, mime='text/plain;charset=utf-8;'){
  const blob = new Blob([text], {type: mime});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function loadRsvps(){
  try{
    const raw = localStorage.getItem(RSVP_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  }catch{
    return [];
  }
}

function saveRsvp(entry){
  const all = loadRsvps();
  all.push(entry);
  localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(all));
}

// ---- Navbar scroll effect + mobile menu ----
(function initNav(){
  const nav = $('#nav');
  const toggle = $('#navToggle');
  const menu = $('#navMenu');

  const onScroll = () => {
    if (window.scrollY > 50) nav.classList.add('nav--scrolled');
    else nav.classList.remove('nav--scrolled');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, {passive:true});

  toggle?.addEventListener('click', () => {
    const open = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  // close menu when clicking a link
  $$('#navMenu a').forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded','false');
  }));
})();

// ---- Countdown ----
(function initCountdown(){
  const dEl = $('#cdDays');
  const hEl = $('#cdHours');
  const mEl = $('#cdMins');
  const sEl = $('#cdSecs');
  const target = new Date(WEDDING_DATE_ISO).getTime();

  function tick(){
    const now = Date.now();
    const diff = target - now;
    if (diff <= 0){
      dEl.textContent = '0';
      hEl.textContent = '0';
      mEl.textContent = '0';
      sEl.textContent = '0';
      return;
    }
    const days = Math.floor(diff / (1000*60*60*24));
    const hours = Math.floor((diff % (1000*60*60*24)) / (1000*60*60));
    const mins = Math.floor((diff % (1000*60*60)) / (1000*60));
    const secs = Math.floor((diff % (1000*60)) / 1000);

    dEl.textContent = String(days);
    hEl.textContent = String(hours);
    mEl.textContent = String(mins);
    sEl.textContent = String(secs);
  }

  tick();
  setInterval(tick, 1000);
})();

// ---- Gallery lightbox ----
(function initLightbox(){
  const lb = $('#lightbox');
  const lbImg = $('#lbImg');
  const lbCap = $('#lbCap');
  const closeBtn = $('#lbClose');

  function open(src, cap){
    lbImg.src = src;
    lbImg.alt = cap || 'Photo';
    lbCap.textContent = cap || '';
    lb.showModal();
  }

  $$('#gallery .gallery__item').forEach(btn => {
    btn.addEventListener('click', () => {
      const full = btn.getAttribute('data-full');
      const img = btn.querySelector('img');
      open(full || img.src, img.alt);
    });
  });

  closeBtn?.addEventListener('click', () => lb.close());
  lb?.addEventListener('click', (e) => {
    // click outside image closes
    const rect = lb.getBoundingClientRect();
    const inDialog = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
    if (!inDialog) lb.close();
  });
})();

// ---- RSVP form (CSV download + localStorage) ----
(function initRsvp(){
  const form = $('#rsvpForm');
  const thanks = $('#thanks');
  const wrap = $('#formWrap');
  const thanksMsg = $('#thanksMsg');
  const another = $('#submitAnother');
  const exportAll = $('#exportAll');
  const suggestBtn = $('#suggestNote');

  const noteSuggestions = [
    "We’re so happy for you both—thank you for including us in your special day!",
    "Congratulations Kawanga & Jacqueline! Wishing you a lifetime of love and joy.",
    "Twasanta sana for the invite—can’t wait to celebrate with you in Luanshya!",
    "May your home be filled with laughter, peace, and blessings. Congratulations!",
    "So honored to witness your union—see you on the 27th!"
  ];

  suggestBtn?.addEventListener('click', () => {
    const textarea = form.querySelector('textarea[name="note"]');
    const pick = noteSuggestions[Math.floor(Math.random()*noteSuggestions.length)];
    textarea.value = pick;
    textarea.dispatchEvent(new Event('input', {bubbles:true}));
  });

  function showThanks(firstName){
    form.hidden = true;
    thanks.hidden = false;
    thanksMsg.textContent = `Thank you, ${firstName}! Your response has been saved and a CSV has been downloaded.`;
    wrap.scrollIntoView({behavior:'smooth', block:'start'});
  }

  function reset(){
    form.reset();
    thanks.hidden = true;
    form.hidden = false;
  }

  function validate(formData){
    const required = ['firstName','lastName','email','phone'];
    for(const k of required){
      if(!String(formData.get(k) || '').trim()) return false;
    }
    return true;
  }

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);

    if(!validate(fd)){
      alert('Please fill in your first name, last name, email, and phone.');
      return;
    }

    const entry = {
      firstName: String(fd.get('firstName')||'').trim(),
      lastName: String(fd.get('lastName')||'').trim(),
      email: String(fd.get('email')||'').trim(),
      phone: String(fd.get('phone')||'').trim(),
      attending: String(fd.get('attending')||'yes'),
      guests: String(fd.get('guests')||'1'),
      note: String(fd.get('note')||'').trim(),
      createdAt: new Date().toISOString()
    };

    // 1) Save in browser
    saveRsvp(entry);

    // 2) Download a per-person CSV (like your original React version)
    const csv = toCSV([entry]);
    const safe = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
    downloadText(`rsvp_${safe(entry.firstName)}_${safe(entry.lastName)}.csv`, csv, 'text/csv;charset=utf-8;');

    showThanks(entry.firstName);
  });

  another?.addEventListener('click', reset);

  exportAll?.addEventListener('click', () => {
    const all = loadRsvps();
    if(!all.length){
      alert('No RSVPs found on this device yet.');
      return;
    }
    const csv = toCSV(all);
    const stamp = new Date();
    const filename = `all_rsvps_${stamp.getFullYear()}-${pad2(stamp.getMonth()+1)}-${pad2(stamp.getDate())}.csv`;
    downloadText(filename, csv, 'text/csv;charset=utf-8;');
  });
})();

// ---- Quick help dialog ----
(function initFAQ(){
  const fab = $('#fab');
  const faq = $('#faq');
  const close = $('#faqClose');
  fab?.addEventListener('click', () => faq.showModal());
  close?.addEventListener('click', () => faq.close());
})();


/* -----------------------------
   Venue map + directions
-------------------------------- */
const VENUE_NAME = 'TVTC Main Hall';
const VENUE_ADDRESS = 'Kamirenda, Luanshya, Zambia';

// You can change this to an exact Google Maps link or place name.
// Example: 'TVTC Main Hall, Luanshya, Zambia'
const VENUE_QUERY = `${VENUE_NAME}, ${VENUE_ADDRESS}`;

function setVenueLinks(){
  const q = encodeURIComponent(VENUE_QUERY);

  const nameEl = document.getElementById('venueName');
  const addrEl = document.getElementById('venueAddr');
  const openMaps = document.getElementById('openMaps');
  const getDirections = document.getElementById('getDirections');
  const mapEmbed = document.getElementById('mapEmbed');

  if (nameEl) nameEl.textContent = VENUE_NAME;
  if (addrEl) addrEl.textContent = VENUE_ADDRESS;

  const openUrl = `https://www.google.com/maps/search/?api=1&query=${q}`;
  const dirUrl = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
  const embedUrl = `https://www.google.com/maps?q=${q}&output=embed`;

  if (openMaps) openMaps.href = openUrl;
  if (getDirections) getDirections.href = dirUrl;
  if (mapEmbed) mapEmbed.src = embedUrl;
}

setVenueLinks();
