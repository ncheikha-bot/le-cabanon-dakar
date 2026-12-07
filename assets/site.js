/* Le Cabanon Dakar · scripts communs à toutes les pages */
(() => {
  const body = document.body;
  const EN = document.documentElement.lang === 'en';

  /* Header : devient opaque au scroll */
  const head = document.getElementById('top');
  const limit = () => body.dataset.solid === 'hero' ? innerHeight * 1.4 : 60;
  const onScroll = () => head && head.classList.toggle('solid', scrollY > limit());
  addEventListener('scroll', onScroll, {passive: true}); onScroll();

  /* Menu plein écran */
  const burger = document.querySelector('.burger');
  const panel = document.querySelector('.menu-panel');
  const close = () => { body.classList.remove('menu-open'); burger && burger.setAttribute('aria-expanded', 'false'); };
  if (burger && panel){
    burger.addEventListener('click', () => { body.classList.add('menu-open'); burger.setAttribute('aria-expanded', 'true'); });
    panel.querySelectorAll('a,.close').forEach(a => a.addEventListener('click', close));
    addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  /* Bouton flottant : réseaux sociaux */
  const fab = document.getElementById('socialFab');
  if (fab){
    const tg = fab.querySelector('.social-toggle');
    const set = on => { fab.classList.toggle('open', on); tg.setAttribute('aria-expanded', on); };
    tg.addEventListener('click', e => { e.stopPropagation(); set(!fab.classList.contains('open')); });
    document.addEventListener('click', e => { if (!fab.contains(e.target)) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }

  /* Cookies : choix mémorisé 6 mois ; window.cabanonConsent() pour brancher la mesure d'audience */
  const box = document.getElementById('cookieBox');
  if (box){
    const KEY = 'cabanon-consent';
    const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return v && Date.now() - v.t < 182 * 864e5 ? v.c : null; } catch (e) { return null; } };
    const show = on => {
      if (on){ box.hidden = false; requestAnimationFrame(() => box.classList.add('show')); }
      else { box.classList.remove('show'); setTimeout(() => { box.hidden = true; }, 500); }
      body.classList.toggle('cookie-on', on);
    };
    window.cabanonConsent = () => read() === 'accept';
    box.querySelectorAll('[data-consent]').forEach(b => b.addEventListener('click', () => {
      try { localStorage.setItem(KEY, JSON.stringify({c: b.dataset.consent, t: Date.now()})); } catch (e) {}
      show(false);
      document.dispatchEvent(new CustomEvent('cabanon:consent', {detail: b.dataset.consent}));
    }));
    document.querySelectorAll('[data-cookie-open]').forEach(b => b.addEventListener('click', () => show(true)));
    if (!read()) setTimeout(() => show(true), 1800);
  }

  /* Mesure Google Ads (05_plan_de_mesure_dev.md § 5.4–5.5)
     Référence de campagne : utm_content=G-xx (ou gclid seul → G-ADS), gardée 7 jours,
     ajoutée au message WhatsApp pré-rempli. Sans référence, le message reste inchangé. */
  let ref = null;
  try {
    const K = 'cbn_ref', q = new URLSearchParams(location.search), c = q.get('utm_content') || '';
    if (/^(G-|PMX)/.test(c)) ref = c.indexOf('G-') === 0 ? c : 'G-' + c;
    else if (q.get('gclid')) ref = 'G-ADS';
    if (ref) localStorage.setItem(K, JSON.stringify({r: ref, t: Date.now()}));
    else { const v = JSON.parse(localStorage.getItem(K) || 'null'); if (v && Date.now() - v.t < 7 * 864e5) ref = v.r; }
  } catch (e) {}
  window.CBN_REF = () => ref || 'WEB';
  const isWA = h => /^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(h);
  if (ref) document.querySelectorAll('a[href]').forEach(a => {
    if (!isWA(a.href)) return;
    try {
      const u = new URL(a.href), t = u.searchParams.get('text') || '';
      if (t.indexOf('(réf.') < 0 && t.indexOf('(ref.') < 0) { u.searchParams.set('text', (t ? t + ' ' : '') + (EN ? '(ref. ' : '(réf. ') + ref + ')'); a.href = u.toString().replace(/\+/g, '%20'); }
    } catch (e) {}
  });
  const where = a => a.dataset.location
    || (a.closest('.mobile-bar') ? 'sticky_bar' : a.closest('header') ? 'header' : a.closest('footer') ? 'footer'
      : a.closest('.page-hero, .hero, .hero-intro') ? 'hero' : a.closest('.cta-band') ? 'cta_band' : a.closest('.contact, .contacts') ? 'contact' : 'body');
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    const h = a.getAttribute('href');
    const ev = isWA(h) ? 'whatsapp_click' : /^tel:/.test(h) ? 'phone_click' : a.hasAttribute('data-directions') ? 'directions_click' : null;
    if (!ev || typeof window.gtag !== 'function') return;
    window.gtag('event', ev, {link_location: where(a), page_path: location.pathname, lang: EN ? 'en' : 'fr', ref: window.CBN_REF(), transport_type: 'beacon'});
    const conv = (window.CBN_CONV || {})[ev];
    if (conv) window.gtag('event', 'conversion', {send_to: conv, transport_type: 'beacon'});
  }, true);

  /* Révélations au scroll */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
  }), {threshold: 0, rootMargin: '0px 0px -8% 0px'});
  document.querySelectorAll('.reveal, .triptych figure').forEach(el => io.observe(el));

  /* Carte : le survol d'un plat affiche sa photo */
  document.querySelectorAll('[data-preview]').forEach(zone => {
    const imgs = zone.querySelectorAll('.carte-preview img');
    const tag = zone.querySelector('.carte-preview .tag');
    zone.querySelectorAll('.dish[data-k]').forEach(d => d.addEventListener('mouseenter', () => {
      let shown;
      imgs.forEach(i => { const on = i.dataset.k === d.dataset.k; i.classList.toggle('on', on); if (on) shown = i; });
      if (tag && shown) tag.textContent = shown.dataset.cap || '';
    }));
  });

  /* Carte : rubrique active dans le sommaire */
  const links = document.querySelectorAll('.menu-nav a');
  if (links.length){
    const map = new Map([...links].map(a => [a.getAttribute('href').slice(1), a]));
    const spy = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.remove('on'));
      const a = map.get(e.target.id);
      if (a){
        a.classList.add('on');
        const bar = a.parentElement; bar.scrollTo({left: a.offsetLeft - bar.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth'});
      }
      // la photo suit la rubrique affichée
      const first = e.target.querySelector('.dish[data-k]');
      if (first) first.dispatchEvent(new Event('mouseenter'));
    }), {rootMargin: '-30% 0px -60% 0px'});
    map.forEach((a, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* Compte à rebours Réveillon (Dakar = UTC+0) */
  const cd = document.getElementById('countdown');
  if (cd){
    const target = Date.UTC(2026, 11, 31, 20, 0);
    const el = u => cd.querySelector(`[data-u="${u}"]`);
    const tick = () => {
      const s = Math.max(0, (target - Date.now()) / 1000);
      el('d').textContent = String(Math.floor(s / 86400)).padStart(2, '0');
      el('h').textContent = String(Math.floor(s % 86400 / 3600)).padStart(2, '0');
      el('m').textContent = String(Math.floor(s % 3600 / 60)).padStart(2, '0');
    };
    tick(); setInterval(tick, 30000);
  }

  /* Heure du coucher du soleil à Dakar (NOAA simplifié) */
  if (document.querySelector('[data-sun]')){
    const LAT = 14.7456, LON = -17.5250, rad = Math.PI / 180;
    const sunset = date => {
      const y = date.getUTCFullYear(), N = Math.floor((Date.UTC(y, date.getUTCMonth(), date.getUTCDate()) - Date.UTC(y, 0, 0)) / 864e5);
      const g = 2 * Math.PI / 365 * (N - 1);
      const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
      const d = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
      const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(LAT * rad) * Math.cos(d)) - Math.tan(LAT * rad) * Math.tan(d)) / rad;
      return new Date(Date.UTC(y, date.getUTCMonth(), date.getUTCDate(), 0, Math.round(720 - 4 * (LON - ha) - eq)));
    };
    const mm = d => String(d.getUTCMinutes()).padStart(2, '0');
    const fmt = EN ? d => `${(d.getUTCHours() + 11) % 12 + 1}:${mm(d)}${d.getUTCHours() < 12 ? 'am' : 'pm'}` : d => `${d.getUTCHours()}h${mm(d)}`;
    const now = new Date(); let s = sunset(now), when = EN ? 'Tonight in Dakar' : 'Ce soir à Dakar';
    if (now > s){ s = sunset(new Date(now.getTime() + 864e5)); when = EN ? 'Tomorrow in Dakar' : 'Demain à Dakar'; }
    const table = new Date(s.getTime() - 45 * 60000);
    const put = (sel, v) => document.querySelectorAll(sel).forEach(el => { el.textContent = v; });
    put('[data-sun-when]', when); put('[data-sun-time]', fmt(s)); put('[data-sun-table]', fmt(table));
  }

  /* Réservation en ligne : créneaux, code WhatsApp et enregistrement chez Orkestro */
  const form = document.getElementById('resaForm');
  if (form){
    const API = form.dataset.api;
    const $ = sel => form.querySelector(sel);
    const T = EN ? {
      loading: 'Loading available times…', none: 'No table left on this day for this party size. Try another day.',
      group: 'For more than 10 guests, we prepare a group menu.', groupLink: 'See events', lunch: 'Lunch', dinner: 'Evening',
      offline: 'Online booking is opening soon. In the meantime, choose your time on our booking page or message us on WhatsApp.',
      offlineBtn: 'Choose my time', name: 'Please enter your name.', phone: 'Please enter your WhatsApp number.', code: 'Please enter the code you received.',
      wait: 'One moment…', fail: 'Booking is not possible right now. Please try again or message us on WhatsApp.', sent: 'New code sent.',
      people: n => `${n} ${n > 1 ? 'guests' : 'guest'}`
    } : {
      loading: 'Chargement des créneaux…', none: 'Plus de table ce jour-là pour ce nombre de personnes. Essayez un autre jour.',
      group: 'Au-delà de 10 personnes, nous préparons un menu de groupe.', groupLink: 'Voir les événements', lunch: 'Midi', dinner: 'Soir',
      offline: 'La réservation en ligne ouvre bientôt. En attendant, choisissez votre créneau sur notre page de réservation ou écrivez-nous sur WhatsApp.',
      offlineBtn: 'Choisir mon créneau', name: 'Indiquez votre nom.', phone: 'Indiquez votre numéro WhatsApp.', code: 'Saisissez le code reçu.',
      wait: 'Un instant…', fail: 'Réservation impossible pour le moment. Réessayez ou écrivez-nous sur WhatsApp.', sent: 'Nouveau code envoyé.',
      people: n => `${n} personne${n > 1 ? 's' : ''}`
    };
    const date = $('[name=date]'), pers = $('[name=pers]'), slots = $('#slots'), err = $('.form-err');
    const steps = {details: $('.step-details'), code: $('.step-code'), done: $('.step-done')};
    const show = name => Object.entries(steps).forEach(([k, el]) => { el.hidden = k !== name; });
    const fail = msg => { err.textContent = msg || ''; err.hidden = !msg; };
    const hm = t => { const [h, m] = t.split(':').map(Number); return EN ? `${(h + 11) % 12 + 1}:${String(m).padStart(2, '0')}${h < 12 ? 'am' : 'pm'}` : `${h}h${String(m).padStart(2, '0')}`; };
    const today = new Date().toISOString().slice(0, 10);
    date.min = today; date.value = today;
    let time = null, req = 0;
    const summary = () => {
      const d = new Date(date.value + 'T12:00:00Z').toLocaleDateString(EN ? 'en-GB' : 'fr-FR', {weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC'});
      return `<strong>${d} · ${hm(time)} · ${T.people(+pers.value)}</strong>`;
    };
    const call = async (path, body) => {
      const r = await fetch(API + path, body ? {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)} : {cache: 'no-store'});
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw Object.assign(new Error(j.message || T.fail), {api: true});
      return j;
    };
    const offline = () => {
      slots.innerHTML = `<p class="slots-msg">${T.offline}</p><p><a class="btn btn-primary" href="${API}/reserver" target="_blank" rel="noopener">${T.offlineBtn}</a></p>`;
      show(null);
    };
    const load = async () => {
      time = null; show(null); fail('');
      if (pers.value === 'group'){ slots.innerHTML = `<p class="slots-msg">${T.group} <a href="${EN ? 'events.html' : 'evenements.html'}">${T.groupLink} →</a></p>`; return; }
      const n = ++req;
      slots.innerHTML = `<p class="slots-msg">${T.loading}</p>`;
      let data;
      try { data = await call(`/api/reservations/availability?date=${date.value}&partySize=${pers.value}`); }
      catch (e){ if (n === req) e.api ? (slots.innerHTML = `<p class="slots-msg">${e.message}</p>`) : offline(); return; }
      if (n !== req) return;
      const list = (data.slots || []);
      if (!list.some(x => x.available)){ slots.innerHTML = `<p class="slots-msg">${data.message || T.none}</p>`; return; }
      const groups = {};
      list.forEach(x => (groups[x.serviceName] = groups[x.serviceName] || []).push(x));
      slots.innerHTML = Object.entries(groups).map(([g, xs]) => `<div class="slot-group"><b>${EN ? (/midi/i.test(g) ? T.lunch : /soir/i.test(g) ? T.dinner : g) : g}</b><div>` +
        xs.map(x => `<button type="button" class="slot" data-t="${x.time}" aria-pressed="false"${x.available ? '' : ' disabled'}>${hm(x.time)}</button>`).join('') + '</div></div>').join('');
    };
    slots.addEventListener('click', e => {
      const b = e.target.closest('.slot'); if (!b || b.disabled) return;
      slots.querySelectorAll('.slot').forEach(x => x.setAttribute('aria-pressed', x === b));
      time = b.dataset.t; fail('');
      $('#pickSummary').innerHTML = summary();
      show('details');
      steps.details.scrollIntoView({behavior: 'smooth', block: 'nearest'});
    });
    date.addEventListener('change', load); pers.addEventListener('change', load);

    const busy = (btn, on) => { btn.disabled = on; if (on){ btn.dataset.label = btn.innerHTML; btn.textContent = T.wait; } else if (btn.dataset.label) btn.innerHTML = btn.dataset.label; };
    const notes = () => { const f = Object.fromEntries(new FormData(form)); return [f.zone, f.occasion, f.message && f.message.trim()].filter(Boolean).join(' · ') || null; };
    const book = async code => {
      const f = Object.fromEntries(new FormData(form));
      const r = await call('/api/reservations', {date: date.value, time, partySize: +pers.value, customerName: f.nom.trim(), customerPhone: f.tel.trim(), notes: notes(), code: code || null});
      $('#doneSummary').innerHTML = summary();
      $('#doneLink').href = `${API}/reservation/${r.token}`;
      slots.querySelectorAll('.slot').forEach(x => x.disabled = true);
      date.disabled = pers.disabled = true;
      show('done');
    };
    const sendCode = () => call('/api/reservations/code', {phone: $('[name=tel]').value.trim()});
    form.addEventListener('submit', async e => {
      e.preventDefault(); fail('');
      const act = e.submitter ? e.submitter.dataset.act : (steps.code.hidden ? 'details' : 'code');
      const btn = form.querySelector(`[data-act=${act}]`);
      const f = Object.fromEntries(new FormData(form));
      if (act === 'details'){
        if (!f.nom || f.nom.trim().length < 2) return fail(T.name);
        if (!f.tel || f.tel.replace(/\D/g, '').length < 7) return fail(T.phone);
        busy(btn, true);
        try { const r = await sendCode(); if (r.required === false) await book(null); else { show('code'); if (r.debugCode) $('[name=code]').value = r.debugCode; $('[name=code]').focus(); } }
        catch (x){ fail(x.api ? x.message : T.fail); }
        busy(btn, false);
      } else {
        if (!/^\d{4,6}$/.test((f.code || '').trim())) return fail(T.code);
        busy(btn, true);
        try { await book(f.code.trim()); } catch (x){ fail(x.api ? x.message : T.fail); }
        busy(btn, false);
      }
    });
    $('[data-resend]').addEventListener('click', async () => { fail(''); try { await sendCode(); fail(T.sent); } catch (x){ fail(x.api ? x.message : T.fail); } });
    load();
  }
})();
