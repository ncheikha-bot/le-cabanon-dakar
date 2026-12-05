/* ─────────────────────────────────────────────────────────────
   HERO MOTION : le vrai coucher de soleil du Cabanon
   Photo : soleil sous les palmes, table en bois face aux rochers et à l'Atlantique.
   Animation par-dessus la photo : halo du soleil qui respire,
   mer animée (vidéo) sur le chemin de lumière, léger zoom ; au scroll, la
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
    land: { SUN: [0.499, 0.498], HZ: 0.545, SEA_END: 0.70, TABLES: [[0.509,0.835],[0.846,0.716],[0.986,0.70]],
            CITY: [0.57, 0.995, 0.488, 0.557], NOCITY: [0.885, 0.955, 0, 0.522], NL: 90, VIDEO: 'images/hero-mer-paysage-hd.mp4', VFIT: [-0.0031, 0.0222, 1.024], VCOL: [.027, 251, 250, 255], OPEN: [0, 0.62, 0.578, 0.665],
            // version 4K, chargée seulement sur les écrans très définis (Retina, grands moniteurs)
            HI: { VIDEO: 'images/hero-mer-paysage-4k.mp4', VFIT: [0.0042, 0.0328, 1.011], VCOL: [.008, 255, 251, 252] } },
    port: { SUN: [0.496, 0.472], HZ: 0.5165, SEA_END: 0.675, TABLES: [[0.524,0.82]],
            CITY: [0.48, 0.999, 0.474, 0.528], NOCITY: [0, 0, 0, 0], NL: 55,
            VIDEO: 'images/hero-mer-portrait-hd.mp4', VFIT: [0.0056, 0, 1.016], VCOL: [.027, 249, 248, 255], OPEN: [0, 1, 0.545, 0.668], MOBILE: true }
  };
  const IMG = document.getElementById('heroImg');
  let SUN, HZ, SEA_END, TABLES, CITY, NOCITY, NL, VFIT, VCOL, OPEN, loaded = '';
  function useImg(){
    if (!IMG.complete || !IMG.naturalWidth || IMG.currentSrc === loaded) return;
    loaded = IMG.currentSrc;
    const S = SCENES[/paysage/.test(loaded) ? 'land' : 'port'];
    SUN = S.SUN; HZ = S.HZ; SEA_END = S.SEA_END; TABLES = S.TABLES; CITY = S.CITY; NOCITY = S.NOCITY; NL = S.NL; VFIT = S.VFIT; VCOL = S.VCOL; OPEN = S.OPEN;
    // Mer animée (vidéo) sur grand écran uniquement
    // sur mobile, pas de vidéo si l'utilisateur économise ses données ou si la connexion est lente
    const cn = navigator.connection, slow = cn && (cn.saveData || /(^|-)2g|3g/.test(cn.effectiveType||''));
    const V = (S.HI && !slow && Q === 1 && innerWidth*(devicePixelRatio||1) >= 2200 && !/[?&]sd\b/.test(location.search)) ? S.HI : S;
    if (V !== S){ VFIT = V.VFIT; VCOL = V.VCOL; }
    if (S.VIDEO && !reduce && !(S.MOBILE && slow)){
      if (!VID){ VID = document.createElement('video'); VID.muted = true; VID.loop = true; VID.playsInline = true;
        VID.setAttribute('playsinline',''); VID.preload = 'auto'; }
      if (!VID.src.endsWith(V.VIDEO)) VID.src = V.VIDEO;
      VID.play().catch(()=>{});
    } else if (VID){ VID.pause(); VID = null; }
    ready = true; buildMask(); layout();
  }
  let Q = /Firefox\//.test(navigator.userAgent) ? .75 : 1;  // qualité de rendu, abaissée automatiquement si le navigateur n'arrive pas à suivre
  let ready = false, W, H, DPR, L = {}, mask, trailMul, seaMask, seaLayer, VID = null, birds = [], lights = [], starLayer, stars = [], sparks = [], RING = [232,214,180];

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

    // Masque de la mer : eau entre l'horizon et le rivage (exclut rochers et rambarde)
    const sw = 480, sh = Math.round(sw*IMG.naturalHeight/IMG.naturalWidth);
    const sc = document.createElement('canvas'); sc.width = sw; sc.height = sh;
    const sxc = sc.getContext('2d'); sxc.drawImage(IMG,0,0,sw,sh);
    const sid = sxc.getImageData(0,0,sw,sh), sd = sid.data;
    for (let y=0;y<sh;y++){ const fy = y/sh, band = smooth(HZ+.002, HZ+.012, fy) * (1 - smooth(SEA_END-.03, SEA_END, fy));
      // pleine mer (OPEN) : toute l'eau vient de la vidéo, creux sombres des vagues compris ;
      // ailleurs, les zones sombres (rochers, côte) restent celles de la photo
      for (let i=0;i<sw;i++){ const k=(y*sw+i)*4, l=sd[k]*.3+sd[k+1]*.59+sd[k+2]*.11, fx = i/sw;
        const open = fx>=OPEN[0] && fx<=OPEN[1] && fy>=OPEN[2] && fy<=OPEN[3];
        sd[k]=sd[k+1]=sd[k+2]=255; sd[k+3]=Math.round(band*(open ? 1 : smooth(55,95,l))*255); } }
    sxc.putImageData(sid,0,0);
    const sb = document.createElement('canvas'); sb.width = sw/2; sb.height = Math.round(sh/2);
    sb.getContext('2d').drawImage(sc,0,0,sb.width,sb.height); sxc.clearRect(0,0,sw,sh); sxc.drawImage(sb,0,0,sw,sh);
    seaMask = sc;

    // Reflet du soleil sur l'eau : calque qui le ramène au niveau de la mer voisine
    // (appliqué en « multiply » au fur et à mesure que le soleil se couche)
    const tm = document.createElement('canvas'); tm.width = mw; tm.height = mh;
    const tx = tm.getContext('2d'); tx.fillStyle = '#fff'; tx.fillRect(0,0,mw,mh);
    const tid = tx.getImageData(0,0,mw,mh), td = tid.data, lum = k => rd[k]*.3+rd[k+1]*.59+rd[k+2]*.11;
    const yA = Math.ceil(HZ*mh), yB = Math.floor(SEA_END*mh), hw = mw*0.085;
    for (let y=yA; y<yB; y++){
      let side = 0, ns = 0;
      for (let i=Math.round(cx0-mw*.17); i<=Math.round(cx0+mw*.17); i++){
        if (i<0||i>=mw||Math.abs(i-cx0)<mw*.1) continue;
        const l = lum((y*mw+i)*4); if (l>60){ side+=l; ns++; } }
      if (!ns) continue; side /= ns;
      const fy = 1 - smooth(SEA_END-.04, SEA_END, y/mh);
      for (let i=Math.max(0,Math.floor(cx0-hw)); i<=Math.min(mw-1,Math.ceil(cx0+hw)); i++){
        const k=(y*mw+i)*4, l = lum(k), w = Math.exp(-(((i-cx0)/(hw*.55))**2)) * fy;
        const v = 1 - w*(1 - Math.min(1, Math.max(.25, side/Math.max(l,1))));
        td[k]=td[k+1]=td[k+2]=Math.round(v*255); td[k+3]=255; } }
    tx.putImageData(tid,0,0);
    const sm = document.createElement('canvas'); sm.width = mw/4; sm.height = Math.round(mh/4);
    sm.getContext('2d').drawImage(tm,0,0,sm.width,sm.height);
    tx.imageSmoothingQuality = 'high'; tx.drawImage(sm,0,0,mw,mh); trailMul = tm;

    // Lumières de la ville : points pris sur les immeubles (pas le ciel, pas les palmes)
    const cw = 900, ch = Math.round(cw*IMG.naturalHeight/IMG.naturalWidth);
    const cc = document.createElement('canvas'); cc.width = cw; cc.height = ch;
    const cxx = cc.getContext('2d'); cxx.drawImage(IMG,0,0,cw,ch);
    const cd = cxx.getImageData(0,0,cw,ch).data, cand = [];
    for (let y=Math.floor(CITY[2]*ch); y<CITY[3]*ch; y++) for (let i=Math.floor(CITY[0]*cw); i<CITY[1]*cw; i++){
      const fx = i/cw, fy = y/ch;
      if (fx>=NOCITY[0] && fx<=NOCITY[1] && fy>=NOCITY[2] && fy<=NOCITY[3]) continue;
      const k=(y*cw+i)*4, l=cd[k]*.3+cd[k+1]*.59+cd[k+2]*.11;
      const up = ((y-3)*cw+i)*4, lu = cd[up]*.3+cd[up+1]*.59+cd[up+2]*.11;
      if (l < 150 && lu < 175) cand.push([fx, fy]);
    }
    lights = [];
    for (let n=0; n<NL && cand.length; n++){
      const [fx, fy] = cand.splice(Math.floor(Math.random()*cand.length),1)[0];
      const shore = fy > CITY[3] - .012;
      lights.push({ fx, fy, on: .6 + Math.random()*.3, r: .55 + Math.random()*.6,
        c: shore || Math.random()<.35 ? [255,196,120] : (Math.random()<.5 ? [255,232,190] : [235,240,255]),
        fl: Math.random()<.12 ? 3+Math.random()*5 : 0, p: Math.random()*6.28, shore });
    }
  }
  // Sur écran large : on montre la photo de la cime des palmes jusqu'aux tables
  // (gens attablés compris) ; les côtés sont prolongés par un fond flou.
  function layout(){
    if (!ready || !IMG.naturalWidth) return;  // image en cours de changement (rotation de l'écran)
    const iw = IMG.naturalWidth, ih = IMG.naturalHeight;
    let dh, dw, oy;
    if (W > H){ const s = Math.max(W/iw, H/ih); dw = iw*s; dh = ih*s; oy = clamp(H*0.62 - HZ*dh, H - dh, 0); }
    else {
      const s = Math.max(W/iw, H/ih); dh = ih*s; dw = iw*s;
      oy = clamp(H*HZ - HZ*dh, H - dh, 0);
    }
    L = { s: dh/ih, dw, dh, ox: (W - dw)/2, oy };
    L.px = fx => L.ox + fx*L.dw; L.py = fy => L.oy + fy*L.dh;
    starLayer = document.createElement('canvas'); starLayer.width = W; starLayer.height = H;
    // la mer est dessinée à la définition réelle de l'écran (sinon elle paraît floue en Retina)
    seaLayer = document.createElement('canvas'); seaLayer.width = Math.round(W*DPR); seaLayer.height = Math.round(H*DPR);
    seaLayer.getContext('2d').setTransform(DPR,0,0,DPR,0,0);
    // Quelques oiseaux : un petit groupe et deux isolés, qui traversent lentement le ciel
    const by = L.py(HZ);
    birds = [[0,.62,0],[.03,.645,.6],[.055,.61,1.3],[.45,.70,2.1],[.72,.77,3.4]].map(([dx,fy,p],i) => ({
      x0: (i<3 ? .15 : 0) + dx, fy: fy*by/H, p, sp: i<3 ? .011 : .008 + i*.002, s: (i<3 ? 1 : .8) * Math.max(5, W*.005),
      flap: 5.5 + (i%3)*1.2, dir: i===3 ? -1 : 1 }));
    stars = Array.from({length: Math.round(W*H/2600)}, () => ({x:Math.random()*W, y:Math.random()*L.py(HZ), r:Math.random()*1.2+.25, p:Math.random()*6.28}));
    const w0 = L.dw*0.05;
    sparks = Array.from({length: 140}, () => { const k = Math.pow(Math.random(),1.4); return {k, dx:(Math.random()-.5), p:Math.random()*6.28, sp:2+Math.random()*4, w0}; });
  }
  function resize(){
    DPR = Math.min(devicePixelRatio||1, 2) * Q;
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W*DPR); cv.height = Math.round(H*DPR); ctx.setTransform(DPR,0,0,DPR,0,0);
    layout();
  }

  let t = 0, start = performance.now();
  function targetT(now){
    const intro = reduce ? 1 : smooth(0, 1, (now-start)/5000);
    const base = 0.22 * intro;
    const span = Math.max(1, hero.offsetHeight - innerHeight);
    // la nuit est complète à 85 % du défilement : le hero ne commence à partir qu'après le coucher
    return base + (1-base) * clamp(-hero.getBoundingClientRect().top / (span*.85));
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
    const fdt = Math.min(1000, Math.max(0, now - (draw.prev || now))); draw.prev = now;
    t = Number.isFinite(t) ? t + (tt - t) * (reduce ? 1 : 1 - Math.exp(-fdt/270)) : tt; window.__t = t;
    const time = now/1000;
    if (!ready){ ctx.fillStyle = '#1a1410'; ctx.fillRect(0,0,W,H); return; }
    const sx = L.px(SUN[0]), sy = L.py(SUN[1]), hy = L.py(HZ), se = L.py(SEA_END);

    // 1 · Photo, zoom très lent vers le soleil
    const z = 1.02 + 0.05*t + (reduce?0:0.006*Math.sin(time*.25));
    ctx.save(); ctx.translate(sx,sy); ctx.scale(z,z); ctx.translate(-sx,-sy);
    ctx.drawImage(IMG, L.ox, L.oy, L.dw, L.dh);
    ctx.restore();
    // 1 ter · La mer bouge : vidéo de la mer, limitée à l'eau (rochers et premier plan restent nets)
    if (VID && VID.readyState >= 2){
      const off = seaLayer.getContext('2d');
      // on ne travaille que sur la bande de mer (bien plus léger qu'un calque plein écran)
      const m = L.dh*.03, y0 = Math.max(0, Math.floor(sy+(hy-sy)*z - m)), y1 = Math.min(H, Math.ceil(sy+(se-sy)*z + m)), bh = y1 - y0;
      if (bh > 0){
        off.globalCompositeOperation = 'source-over'; off.clearRect(0,y0,W,bh);
        off.save(); off.beginPath(); off.rect(0,y0,W,bh); off.clip();
        off.save(); off.translate(sx,sy); off.scale(z,z); off.translate(-sx,-sy);
        // recalage (la vidéo est cadrée un peu plus large que la photo) et mise au ton de la photo
        const vx = L.ox + VFIT[0]*L.dw, vy = L.oy + VFIT[1]*L.dh, vw = L.dw*VFIT[2], vh = L.dh*VFIT[2];
        off.drawImage(VID, vx, vy, vw, vh);
        if (VCOL[0] >= .01){ off.globalCompositeOperation = 'lighter'; off.globalAlpha = VCOL[0]; off.drawImage(VID, vx, vy, vw, vh); }
        off.globalAlpha = 1; off.globalCompositeOperation = 'multiply'; off.fillStyle = `rgb(${VCOL[1]},${VCOL[2]},${VCOL[3]})`; off.fillRect(vx, vy, vw, vh);
        off.restore();
        off.globalCompositeOperation = 'destination-in';
        off.drawImage(seaMask, L.ox+(L.ox-sx)*(z-1), L.oy+(L.oy-sy)*(z-1), L.dw*z, L.dh*z);
        off.restore();
        ctx.drawImage(seaLayer, 0, y0*DPR, W*DPR, bh*DPR, 0, y0, W, bh);
      }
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

    // 1 ter · Le reflet du soleil sur l'eau s'éteint à mesure qu'il se couche
    const ta = smooth(.45, .86, t);
    if (ta > 0){
      ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = ta;
      ctx.drawImage(trailMul, L.ox+(L.ox-sx)*(z-1), L.oy+(L.oy-sy)*(z-1), L.dw*z, L.dh*z);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }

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
    }

    // 4 bis · Oiseaux : silhouettes qui battent des ailes, rentrent avant la nuit (cachés par les palmes)
    const ba = 1 - smooth(.62, .8, t);
    if (ba > 0 && !reduce){
      masked(off => {
        off.strokeStyle = `rgba(28,20,24,${.85*ba})`; off.lineCap = 'round'; off.lineJoin = 'round';
        for (const b of birds){
          const span = 1.3, u = ((b.x0 + time*b.sp) % span + span) % span - .15;
          const x = (b.dir > 0 ? u : 1 - u) * W, y = b.fy*H + Math.sin(time*.7 + b.p)*b.s*1.5;
          const w = Math.sin(time*b.flap + b.p), s = b.s;
          off.lineWidth = Math.max(1, s*.22);
          off.beginPath();
          off.moveTo(x - s, y - w*s*.55); off.quadraticCurveTo(x - s*.45, y - s*.15 - w*s*.25, x, y + s*.08);
          off.quadraticCurveTo(x + s*.45, y - s*.15 - w*s*.25, x + s, y - w*s*.55);
          off.stroke();
        }
      }, z, sx, sy, 'source-over');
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
    // 7 · La ville s'allume : fenêtres et lampadaires, un à un
    if (na > 0){
      ctx.globalCompositeOperation = 'lighter';
      const u = Math.max(.8, L.dw*z/1440);
      for (const l of lights){
        let a = smooth(l.on, l.on+.05, t);
        if (a <= 0) continue;
        if (l.fl) a *= .75 + .25*Math.sin(time*l.fl + l.p);
        const [x,y] = Z(L.px(l.fx), L.py(l.fy)), r = l.r*u;
        const g = ctx.createRadialGradient(x,y,0,x,y,r*5);
        g.addColorStop(0, rgb(l.c,.9*a)); g.addColorStop(.18, rgb(l.c,.35*a)); g.addColorStop(1, rgb(l.c,0));
        ctx.fillStyle = g; ctx.fillRect(x-r*5,y-r*5,r*10,r*10);
        // reflet des lumières du rivage dans l'eau
        if (l.shore){
          const rh = r*14, rg = ctx.createLinearGradient(0,y,0,y+rh);
          rg.addColorStop(0, rgb(l.c,.22*a)); rg.addColorStop(1, rgb(l.c,0));
          ctx.fillStyle = rg; ctx.fillRect(x-r*.6, y+r, r*1.2, rh);
        }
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
    // Navigateur trop lent (moins de 25 images/s) : on allège le rendu par paliers, et on revient à la vidéo 1080p
    const dt = now - last; last = now;
    if (ready && dt > 0 && dt < 1000 && ++seen > 8){
      sum += dt; n++;
      if (sum >= 1500 && n >= 6){
        if (sum/n > 40 && Q > .5) lower();
        sum = 0; n = 0;
      }
    }
    requestAnimationFrame(loop);
  };
  let last = 0, seen = 0, sum = 0, n = 0;
  const lower = () => { Q = Math.max(.5, Q*.75); window.__heroQ = Q; seen = 0; sum = 0; n = 0; loaded = ''; resize(); useImg(); };
  window.__heroLower = lower;
  const start_ = () => { if (!running){ running = true; seen = 0; requestAnimationFrame(loop); } };
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start_(); }).observe(hero);
  addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(() => { if (cv.clientWidth !== W || cv.clientHeight !== H) resize(); }).observe(cv);
  IMG.addEventListener('load', useImg);
  resize(); useImg(); start_();
})();
