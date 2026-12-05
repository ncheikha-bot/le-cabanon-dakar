/* ─────────────────────────────────────────────────────────────
   HERO MOTION : le vrai coucher de soleil du Cabanon
   Photo : soleil sous les palmes, table en bois face aux rochers et à l'Atlantique.
   Animation par-dessus la photo : halo du soleil qui respire,
   paillettes sur le chemin de lumière, léger zoom ; au scroll, la
   lumière passe du doré au rose puis à la nuit, les étoiles
   s'allument dans le ciel (jamais sur les palmes) et des lueurs de
   bougie apparaissent sur les tables.
   ───────────────────────────────────────────────────────────── */
(() => {
  const cv = document.getElementById('sky'), ctx = cv.getContext('2d');
  const hero = document.querySelector('.hero');
  const logo = document.getElementById('nightLogo'), quote = document.getElementById('nightQuote');
  const night = document.getElementById('heroNight');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Deux cadrages de la même photo : paysage (ordinateur, élargi) et portrait (mobile, original).
  // Le navigateur choisit lui-même le fichier (<picture> : orientation + taille d'écran) ;
  // le canvas reprend exactement l'image qu'il a téléchargée.
  const SCENES = {
    land: { SUN: [0.499, 0.498], HZ: 0.545, SEA_END: 0.70, TABLES: [[0.509,0.835],[0.846,0.716],[0.986,0.70]] },
    port: { SUN: [0.496, 0.472], HZ: 0.5165, SEA_END: 0.675, TABLES: [[0.524,0.82]] }
  };
  const IMG = document.getElementById('heroImg');
  let SUN, HZ, SEA_END, TABLES, loaded = '';
  function useImg(){
    if (!IMG.complete || !IMG.naturalWidth || IMG.currentSrc === loaded) return;
    loaded = IMG.currentSrc;
    const S = SCENES[/paysage/.test(loaded) ? 'land' : 'port'];
    SUN = S.SUN; HZ = S.HZ; SEA_END = S.SEA_END; TABLES = S.TABLES;
    ready = true; buildMask(); layout();
  }
  let ready = false, W, H, DPR, L = {}, mask, seaMask, seaLayer, starLayer, stars = [], sparks = [], RING = [232,214,180];

  const hex = h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16));
  const mix = (a,b,k) => a.map((v,i) => Math.round(v+(b[i]-v)*k));
  const rgb = (c,a=1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const clamp = (v,a=0,b=1) => Math.min(b,Math.max(a,v));
  const smooth = (a,b,v) => { const x = clamp((v-a)/(b-a)); return x*x*(3-2*x); };
  const keyed = keys => t => { for (let i=0;i<keys.length-1;i++){ const [k0,c0]=keys[i],[k1,c1]=keys[i+1]; if (t<=k1) return mix(c0,c1,(t-k0)/(k1-k0)); } return keys[keys.length-1][1]; };
  // Teinte de la lumière (multiplication sur toute la photo)
  const tint = keyed([[0,'#FFFFFF'],[0.35,'#FFF6EC'],[0.5,'#FFD6B4'],[0.62,'#F2A08C'],[0.74,'#B4627F'],[0.86,'#4A3F78'],[1,'#1A2046']].map(([k,c]) => [k, hex(c)]));
  // Couleur ajoutée au ciel seulement (crépuscule)
  const dusk = keyed([[0,'#000000'],[0.45,'#3A1608'],[0.62,'#5A1A3A'],[0.8,'#1A1440'],[1,'#05081A']].map(([k,c]) => [k, hex(c)]));

  // Masque du ciel : zones claires au-dessus de l'horizon (exclut palmes et silhouettes)
  function buildMask(){
    const mw = 240, mh = Math.round(mw*IMG.naturalHeight/IMG.naturalWidth);
    const c = document.createElement('canvas'); c.width = mw; c.height = mh;
    const x = c.getContext('2d'); x.drawImage(IMG,0,0,mw,mh);
    const id = x.getImageData(0,0,mw,mh), d = id.data;
    for (let y=0;y<mh;y++) for (let i=0;i<mw;i++){
      const k=(y*mw+i)*4, l=(d[k]*.3+d[k+1]*.59+d[k+2]*.11);
      const a = y < mh*HZ ? smooth(120,185,l) : 0;
      d[k]=d[k+1]=d[k+2]=255; d[k+3]=Math.round(a*255);
    }
    x.putImageData(id,0,0); mask = c;
    // couleur du ciel autour du soleil (pour effacer le soleil fixe de la photo)
    const raw = c.cloneNode(); const rx = raw.getContext('2d'); rx.drawImage(IMG,0,0,mw,mh);
    const rd = rx.getImageData(0,0,mw,mh).data, cx0 = SUN[0]*mw, cy0 = SUN[1]*mh, rr = mw*0.03;
    let acc=[0,0,0], n=0;
    for (let a=0;a<6.28;a+=0.05){ const px=Math.round(cx0+Math.cos(a)*rr), py=Math.round(cy0+Math.sin(a)*rr);
      if (px<0||py<0||px>=mw||py>=mh) continue; const k=(py*mw+px)*4, l=rd[k]*.3+rd[k+1]*.59+rd[k+2]*.11;
      if (l>150){ acc[0]+=rd[k]; acc[1]+=rd[k+1]; acc[2]+=rd[k+2]; n++; } }
    RING = n ? acc.map(v=>Math.round(v/n)) : [232,214,180];
    // Masque de la mer : eau claire entre l'horizon et le rivage (exclut rochers et rambarde)
    const sw = 480, sh = Math.round(sw*IMG.naturalHeight/IMG.naturalWidth);
    const sc = document.createElement('canvas'); sc.width = sw; sc.height = sh;
    const sxc = sc.getContext('2d'); sxc.drawImage(IMG,0,0,sw,sh);
    const sid = sxc.getImageData(0,0,sw,sh), sd = sid.data;
    for (let y=0;y<sh;y++){ const fy = y/sh, band = smooth(HZ+.004, HZ+.02, fy) * (1 - smooth(SEA_END-.03, SEA_END, fy));
      for (let i=0;i<sw;i++){ const k=(y*sw+i)*4, l=sd[k]*.3+sd[k+1]*.59+sd[k+2]*.11;
        sd[k]=sd[k+1]=sd[k+2]=255; sd[k+3]=Math.round(band*smooth(55,95,l)*255); } }
    sxc.putImageData(sid,0,0); seaMask = sc;
  }
  // Sur écran large : on montre la photo de la cime des palmes jusqu'aux tables
  // (gens attablés compris) ; les côtés sont prolongés par un fond flou.
  function layout(){
    if (!ready) return;
    const iw = IMG.naturalWidth, ih = IMG.naturalHeight;
    let dh, dw, oy;
    if (W > H){ dw = W; dh = ih*W/iw; oy = clamp(H*0.62 - HZ*dh, H - dh, 0); }
    else {
      const s = Math.max(W/iw, H/ih); dh = ih*s; dw = iw*s;
      oy = clamp(H*HZ - HZ*dh, H - dh, 0);
    }
    L = { s: dh/ih, dw, dh, ox: (W - dw)/2, oy };
    L.px = fx => L.ox + fx*L.dw; L.py = fy => L.oy + fy*L.dh;
    starLayer = document.createElement('canvas'); starLayer.width = W; starLayer.height = H;
    seaLayer = document.createElement('canvas'); seaLayer.width = W; seaLayer.height = H;
    stars = Array.from({length: Math.round(W*H/2600)}, () => ({x:Math.random()*W, y:Math.random()*L.py(HZ), r:Math.random()*1.2+.25, p:Math.random()*6.28}));
    const w0 = L.dw*0.05;
    sparks = Array.from({length: 140}, () => { const k = Math.pow(Math.random(),1.4); return {k, dx:(Math.random()-.5), p:Math.random()*6.28, sp:2+Math.random()*4, w0}; });
  }
  function resize(){
    DPR = Math.min(devicePixelRatio||1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W*DPR; cv.height = H*DPR; ctx.setTransform(DPR,0,0,DPR,0,0);
    layout();
  }

  let t = 0, start = performance.now();
  function targetT(now){
    const intro = reduce ? 1 : smooth(0, 1, (now-start)/5000);
    const base = 0.22 * intro;
    const span = Math.max(1, hero.offsetHeight - innerHeight);
    return base + (1-base) * clamp(-hero.getBoundingClientRect().top / span);
  }

  function masked(paint, z, sx, sy, op){
    const off = starLayer.getContext('2d');
    off.globalCompositeOperation = 'source-over'; off.clearRect(0,0,W,H);
    paint(off);
    off.globalCompositeOperation = 'destination-in';
    off.drawImage(mask, L.ox+(L.ox-sx)*(z-1), L.oy+(L.oy-sy)*(z-1), L.dw*z, L.dh*z);
    ctx.globalCompositeOperation = op; ctx.drawImage(starLayer,0,0);
  }

  function draw(now){
    if (!W || !H) return;  // onglet caché ou pas encore mis en page
    const tt = targetT(now);
    t = Number.isFinite(t) ? t + (tt - t) * (reduce ? 1 : 0.06) : tt; window.__t = t;
    const time = now/1000;
    if (!ready){ ctx.fillStyle = '#1a1410'; ctx.fillRect(0,0,W,H); return; }
    const sx = L.px(SUN[0]), sy = L.py(SUN[1]), hy = L.py(HZ), se = L.py(SEA_END);

    // 1 · Photo, zoom très lent vers le soleil
    const z = 1.02 + 0.05*t + (reduce?0:0.006*Math.sin(time*.25));
    ctx.save(); ctx.translate(sx,sy); ctx.scale(z,z); ctx.translate(-sx,-sy);
    ctx.drawImage(IMG, L.ox, L.oy, L.dw, L.dh);
    ctx.restore();
    // 1 ter · Houle : la mer ondule doucement, plus fort près du rivage
    if (!reduce){
      const off = seaLayer.getContext('2d'), ih = IMG.naturalHeight, iw = IMG.naturalWidth;
      off.globalCompositeOperation = 'source-over'; off.clearRect(0,0,W,H);
      off.save(); off.translate(sx,sy); off.scale(z,z); off.translate(-sx,-sy);
      const y0 = HZ*ih, y1 = SEA_END*ih, step = 2/L.s, amp = L.dw/1440;
      for (let y=y0; y<y1; y+=step){
        const k = (y-y0)/(y1-y0), d = 1/(k+.07);
        const dx = amp*(.35 + 5*k*k) * (Math.sin(d*2.2 - time*1.25) + .45*Math.sin(d*5.1 + time*.8 + y*.002));
        off.drawImage(IMG, 0, y, iw, step, L.ox+dx, L.oy+y*L.s, L.dw, step*L.s+.6);
      }
      off.restore();
      off.globalCompositeOperation = 'destination-in';
      off.drawImage(seaMask, L.ox+(L.ox-sx)*(z-1), L.oy+(L.oy-sy)*(z-1), L.dw*z, L.dh*z);
      ctx.drawImage(seaLayer,0,0);
    }
    const Z = (x,y) => [sx+(x-sx)*z, sy+(y-sy)*z];
    const [, hyz] = Z(0,hy), [, sez] = Z(0,se);

    // 1 bis · Effacer le soleil fixe de la photo (remplacé par un soleil animé)
    masked(off => {
      const r1 = L.dw*0.016*z, r2 = L.dw*0.045*z;
      const g = off.createRadialGradient(sx,sy,0,sx,sy,r2);
      g.addColorStop(0, rgb(RING,1)); g.addColorStop(r1/r2, rgb(RING,1)); g.addColorStop(1, rgb(RING,0));
      off.fillStyle = g; off.fillRect(sx-r2,sy-r2,r2*2,r2*2);
    }, z, sx, sy, 'source-over');

    // 2 · La lumière tourne : doré → rose → nuit
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = rgb(tint(t)); ctx.fillRect(0,0,W,H);

    // 3 · Couleur du crépuscule dans le ciel uniquement (masque)
    ctx.globalCompositeOperation = 'screen';
    const dk = dusk(t), da = smooth(.5,.76,t);
    if (da > 0){
      const off = starLayer.getContext('2d');
      off.globalCompositeOperation = 'source-over'; off.clearRect(0,0,W,H);
      const g = off.createLinearGradient(0,0,0,hyz);
      g.addColorStop(0, rgb(mix(dk,[0,0,0],.5),da)); g.addColorStop(1, rgb(mix(dk,[255,120,60],.25),da));
      off.fillStyle = g; off.fillRect(0,0,W,hyz);
      off.globalCompositeOperation = 'destination-in';
      off.drawImage(mask, L.ox+(L.ox-sx)*(z-1), L.oy+(L.oy-sy)*(z-1), L.dw*z, L.dh*z);
      ctx.drawImage(starLayer,0,0);
    }

    // 4 · Le soleil descend vers l'horizon, passe derrière les palmes puis se couche dans la mer
    const cr = Math.max(7, L.dw*0.0085*z);
    const pd = smooth(.10, .80, t);
    const sunY = sy + (hyz + cr*2.2 - sy) * pd;
    const sunCol = mix(mix([255,250,236],[255,196,120],smooth(0,.6,pd)), [255,110,60], smooth(.6,1,pd));
    const sv = (1 - smooth(.70,.88,t)) * (reduce ? 1 : (.92 + .08*Math.sin(time*1.3)));
    masked(off => {
      const g = off.createRadialGradient(sx,sunY,0,sx,sunY,cr*2.6);
      g.addColorStop(0, rgb(mix(sunCol,[255,255,255],.5),1)); g.addColorStop(.36, rgb(sunCol,1)); g.addColorStop(.42, rgb(sunCol,.55)); g.addColorStop(1, rgb(sunCol,0));
      off.fillStyle = g; off.fillRect(sx-cr*3,sunY-cr*3,cr*6,cr*6);
    }, z, sx, sy, 'lighter');
    ctx.globalCompositeOperation = 'screen';
    if (sv > 0){
      const R = Math.min(W,H), sy = sunY;
      let g = ctx.createRadialGradient(sx,sy,0,sx,sy,R*.55);
      g.addColorStop(0, rgb(sunCol,.4*sv)); g.addColorStop(.08, rgb(mix(sunCol,[255,150,80],.4),.2*sv)); g.addColorStop(1,'rgba(255,150,80,0)');
      ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
      // paillettes sur le chemin de lumière
      const pathW = L.dw*0.16*z;
      for (const p of sparks){
        const y = hyz + 3 + p.k*(sez-hyz);
        const x = sx + p.dx * (pathW*.25 + p.k*pathW);
        const a = Math.max(0, Math.sin(time*p.sp + p.p)) ** 6 * sv * (1-p.k*.6);
        if (a < .02) continue;
        const r = .8 + p.k*2.2;
        ctx.fillStyle = `rgba(255,240,205,${a})`;
        ctx.fillRect(x - r*2, y - r*.35, r*4, r*.7);
      }
    }

    // 5 · Étoiles, seulement dans le ciel
    const sa = smooth(.72, 1, t);
    if (sa > 0){
      const off = starLayer.getContext('2d');
      off.globalCompositeOperation = 'source-over'; off.clearRect(0,0,W,H);
      for (const s of stars){ off.fillStyle = `rgba(255,246,230,${sa*(.4+.6*Math.abs(Math.sin(time*1.4+s.p)))})`; off.beginPath(); off.arc(s.x,s.y,s.r,0,6.28); off.fill(); }
      off.globalCompositeOperation = 'destination-in';
      off.drawImage(mask, L.ox+(L.ox-sx)*(z-1), L.oy+(L.oy-sy)*(z-1), L.dw*z, L.dh*z);
      ctx.globalCompositeOperation = 'screen'; ctx.drawImage(starLayer,0,0);
    }

    // 6 · Lueurs de bougie sur les tables à la nuit tombée
    const na = smooth(.68,.95,t);
    if (na > 0){
      for (let i=0;i<TABLES.length;i++){
        const [x,y] = Z(L.px(TABLES[i][0]), L.py(TABLES[i][1]));
        if (y > H+40) continue;
        const fl = .85 + .15*Math.sin(time*(6+i) + i*2) * Math.sin(time*2.3 + i);
        const r = Math.max(16, L.dw*0.03);
        const g = ctx.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0, `rgba(255,214,150,${.9*na*fl})`); g.addColorStop(.18, `rgba(255,170,90,${.45*na*fl})`); g.addColorStop(1,'rgba(255,140,60,0)');
        ctx.fillStyle = g; ctx.fillRect(x-r,y-r,r*2,r*2);
      }
    }
    ctx.globalCompositeOperation = 'source-over';

    // Vignette
    const vg = ctx.createRadialGradient(W/2,H*.5,Math.min(W,H)*.35,W/2,H*.5,Math.max(W,H)*.85);
    vg.addColorStop(0,'rgba(8,17,25,0)'); vg.addColorStop(1,`rgba(8,17,25,${.18+.4*t})`);
    ctx.fillStyle = vg; ctx.fillRect(0,0,W,H);

    // Texte : s'efface quand la nuit tombe, la citation apparaît
    // Nuit tombée : le logo apparaît quand le soleil a disparu, puis la citation
    const lo = smooth(.86,.94,t), qo = smooth(.91,.99,t);
    logo.style.opacity = lo; logo.style.transform = `translateY(${(1-lo)*18}px) scale(${.94+.06*lo})`;
    quote.style.opacity = qo; quote.style.transform = `translateY(${(1-qo)*14}px)`;
  }
  // L'animation ne tourne que lorsque le hero est visible (batterie, mobile)
  let visible = true, running = false;
  const loop = now => {
    if (!visible){ running = false; return; }
    try { draw(now); } catch(e){ window.__heroErr = e.message; }
    requestAnimationFrame(loop);
  };
  const start_ = () => { if (!running){ running = true; requestAnimationFrame(loop); } };
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start_(); }).observe(hero);
  addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(() => { if (cv.clientWidth !== W || cv.clientHeight !== H) resize(); }).observe(cv);
  IMG.addEventListener('load', useImg);
  resize(); useImg(); start_();
})();
