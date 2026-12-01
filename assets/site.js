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
  const sunEls = document.querySelectorAll('[data-sunset]');
  if (sunEls.length){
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
    const now = new Date(); let s = sunset(now), when = EN ? 'Tonight' : 'Ce soir';
    if (now > s){ s = sunset(new Date(now.getTime() + 864e5)); when = EN ? 'Tomorrow' : 'Demain'; }
    const table = new Date(s.getTime() - 45 * 60000);
    sunEls.forEach(el => el.innerHTML = EN
      ? `${when} in Dakar, sunset at <strong>${fmt(s)}</strong> · book your table for ${fmt(table)}`
      : `${when} à Dakar, coucher du soleil à <strong>${fmt(s)}</strong> · réservez la table de ${fmt(table)}`);
  }

  /* Formulaire de réservation → message WhatsApp pré-rempli */
  const form = document.getElementById('resaForm');
  if (form){
    const date = form.querySelector('[name=date]');
    if (date) date.min = new Date().toISOString().slice(0, 10);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(form));
      const d = f.date ? new Date(f.date + 'T12:00:00Z').toLocaleDateString(EN ? 'en-GB' : 'fr-FR', {weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC'}) : '';
      const msg = EN
        ? `Hello Le Cabanon, I would like to book a table for ${f.pers} on ${d} at ${f.heure}` +
          (f.zone ? `, ${f.zone.toLowerCase()}` : '') + (f.occasion ? ` (${f.occasion.toLowerCase()})` : '') +
          `. Name: ${f.nom}.` + (f.message ? ` ${f.message}` : '')
        : `Bonjour Le Cabanon, je souhaite réserver une table pour ${f.pers} personne(s) le ${d} à ${f.heure}` +
        (f.zone ? `, ${f.zone.toLowerCase()}` : '') + (f.occasion ? ` (${f.occasion.toLowerCase()})` : '') +
        `. Nom : ${f.nom}.` + (f.message ? ` ${f.message}` : '');
      window.open('https://wa.me/221000000000?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  }
})();
