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
  const CTXOPT = /[?&]wrf\b/.test(location.search) ? {willReadFrequently:true} : undefined;
  const cv = document.getElementById('sky'), ctx = cv.getContext('2d', CTXOPT);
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
    const V = (S.HI && !slow && !lowPower && Q === 1 && innerWidth*(devicePixelRatio||1) >= 2200 && !/[?&]sd\b/.test(location.search)) ? S.HI : S;
    if (V !== S){ VFIT = V.VFIT; VCOL = V.VCOL; }
    if (S.VIDEO && !reduce && !(FF && FFNOV) && !(S.MOBILE && slow) && !/[?&]nov\b/.test(location.search)){
      if (!VID){ VID = document.createElement('video'); VID.muted = true; VID.defaultMuted = true; VID.loop = true; VID.autoplay = true; VID.playsInline = true;
        VID.setAttribute('muted',''); VID.setAttribute('playsinline',''); VID.setAttribute('autoplay',''); VID.setAttribute('loop',''); VID.preload = 'auto';
        VID.setAttribute('aria-hidden','true'); VID.tabIndex = -1;
        // Safari ne lit une vidéo sans geste de l'utilisateur que si elle est dans la page et visible :
        // on la place dans le hero, minuscule et quasi transparente (elle est redessinée dans le canvas)
        VID.style.cssText = 'position:absolute;left:0;top:0;width:8px;height:8px;opacity:.01;pointer-events:none';
        cv.parentNode.insertBefore(VID, cv); }
      const VSRC = (location.search.match(/[?&]vsrc=([\w.\/-]+)/)||[])[1] || V.VIDEO;
      if (!VID.src.endsWith(VSRC)) VID.src = VSRC;
      VID.play().catch(()=>{});
    } else if (VID){ VID.pause(); VID.remove(); VID = null; }
    ready = true; buildMask(); layout();
  }
  // Firefox : dessiner une vidéo dans le canvas et le mode de fusion « screen » y sont très lents (mesuré : 11 images/s
  // avec la vidéo, 25 à 30 sans). On y garde donc la mer fixe et un halo additif.
  const FF = /Firefox\//.test(navigator.userAgent) && !/[?&]ffvideo\b/.test(location.search);
  const FFNOV = /[?&]ffnov\b/.test(location.search);
  // intervalle (ms) entre deux copies de la vidéo et échelle du tampon ; 0 = vidéo dessinée directement à chaque image
  const SEA_MS = +((location.search.match(/[?&]seams=(\d+)/)||[])[1] || (FF ? 160 : 0));
  const SEA_K = +((location.search.match(/[?&]seak=([\d.]+)/)||[])[1] || 1);
  let seaBuf = null, seaOld = null, seaAt = 0, seaN = 0;
  const QFIX = +((location.search.match(/[?&]q=([\d.]+)/)||[])[1]||0);
  let lowPower = false;  // lecture vidéo refusée par le navigateur (mode économie d'énergie)
  let Q = QFIX || (/Firefox\//.test(navigator.userAgent) ? .75 : 1);  // qualité de rendu, abaissée automatiquement si le navigateur n'arrive pas à suivre
  let ready = false, W, H, DPR, L = {}, mask, trailMul, seaMask, cut, VID = null, birds = [], lights = [], starLayer, stars = [], sparks = [], RING = [232,214,180];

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
    // Bande de mer : la vidéo est dessinée directement sur l'image, puis on repose par-dessus tout ce qui
    // n'est pas de l'eau (rochers, rivage) grâce à cette découpe de la photo, préparée une seule fois.
    // Aucun calque ni masque par image : c'est ce qui rendait l'animation très lente dans Firefox.
    { const b0 = Math.max(0, HZ - .03), b1 = Math.min(1, SEA_END + .03);
      const cw = Math.round(W*DPR*1.1), fh = cw*ih/iw, chh = Math.max(1, Math.round((b1-b0)*fh));
      cut = document.createElement('canvas'); cut.width = cw; cut.height = chh; cut.b0 = b0; cut.b1 = b1;
      const c = cut.getContext('2d');
      // image entière décalée (pas de rectangle source : avec srcset, les navigateurs ne le comptent pas tous dans la même unité)
      c.drawImage(IMG, 0, -b0*fh, cw, fh);
      c.globalCompositeOperation = 'destination-out';
      c.drawImage(seaMask, 0, -b0*fh, cw, fh);
      cut.b1 = b0 + chh/fh; }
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
  const TFIX = +((location.search.match(/[?&]t=([\d.]+)/)||[])[1]||0);
  function targetT(now){
    if (TFIX) return TFIX;
    const intro = reduce ? 1 : smooth(0, 1, (now-start)/5000);
    const base = 0.22 * intro;
    const span = Math.max(1, hero.offsetHeight - innerHeight);
    // la nuit est complète à 85 % du défilement : le hero ne commence à partir qu'après le coucher
    return base + (1-base) * clamp(-hero.getBoundingClientRect().top / (span*.85));
  }

  // Dessine « paint » dans un calque, le découpe par le masque du ciel, puis le pose sur l'image.
  // On ne travaille que dans le rectangle utile (rx,ry,rw,rh) : un calque plein écran coûte très cher sur certains navigateurs.
  function masked(paint, z, sx, sy, op, rx, ry, rw, rh){
    const x0 = Math.max(0, Math.floor(rx)), y0 = Math.max(0, Math.floor(ry));
    const w = Math.min(W, Math.ceil(rx+rw)) - x0, h = Math.min(H, Math.ceil(ry+rh)) - y0;
    if (w <= 0 || h <= 0) return;
    const off = starLayer.getContext('2d', CTXOPT);
    // on vide aussi une marge autour : quand le canvas n'est pas à une échelle entière (Firefox, Safari zoomé),
    // le bord du rectangle est lissé avec les pixels voisins du calque, et d'anciens restes dessinaient un fin cadre
    off.clearRect(x0-3,y0-3,w+6,h+6);
    off.save(); off.beginPath(); off.rect(x0,y0,w,h); off.clip();
    off.globalCompositeOperation = 'source-over'; off.clearRect(x0,y0,w,h);
    paint(off);
    off.globalCompositeOperation = 'destination-in';
    off.drawImage(mask, L.ox+(L.ox-sx)*(z-1), L.oy+(L.oy-sy)*(z-1), L.dw*z, L.dh*z);
    off.restore();
    ctx.globalCompositeOperation = op; ctx.drawImage(starLayer, x0,y0,w,h, x0,y0,w,h);
  }

  const BARE = (location.search.match(/[?&]only=(\w+)/)||[])[1];
  const SKIP = new Set(((location.search.match(/[?&]skip=([\w,]+)/)||[])[1]||'').split(','));
  let halo = null; const HALO_OP = (location.search.match(/[?&]halo=([\w-]+)/)||[])[1] || (FF ? 'lighter' : 'screen');
  const PROF = {}; let pT = 0; const mark = k => { if (DBG){ const n = performance.now(); PROF[k] = (PROF[k]||0)*.9 + (n-pT)*.1; pT = n; } };
  function draw(now){
    pT = performance.now();
    if (BARE === 'none'){ window.__t = t = targetT(now); return; }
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
    mark('photo');
    if (BARE === 'bare') return; if (BARE === 'none'){ return; }
    // 1 ter · La mer bouge : vidéo de la mer, limitée à l'eau (rochers et premier plan restent nets)
    if (VID && VID.readyState >= 2 && VID.videoHeight && cut && !SKIP.has('mer')){
      ctx.save(); ctx.translate(sx,sy); ctx.scale(z,z); ctx.translate(-sx,-sy);
      const by = L.oy + cut.b0*L.dh, bh = (cut.b1 - cut.b0)*L.dh;
      // recalage (la vidéo est cadrée un peu plus large que la photo) : on n'en dessine que les lignes de la bande de mer
      const vx = L.ox + VFIT[0]*L.dw, vy = L.oy + VFIT[1]*L.dh, vw = L.dw*VFIT[2], vh = L.dh*VFIT[2];
      // on ne garde que la bande de mer (découpe), la vidéo est dessinée entière : plus rapide qu'un recadrage dans Safari
      ctx.beginPath(); ctx.rect(L.ox, by, L.dw, bh); ctx.clip();
      if (SEA_MS){
        // Firefox : copier une image de la vidéo dans le canvas y est coûteux. On ne le fait que quelques fois par seconde,
        // dans un tampon de la taille de la bande de mer, que l'on repose ensuite à chaque image (très rapide).
        const bw = Math.max(1, Math.round(L.dw*SEA_K)), bhh = Math.max(1, Math.round(bh*SEA_K));
        if (!seaBuf){ seaBuf = document.createElement('canvas'); seaOld = document.createElement('canvas'); }
        if (seaBuf.width !== bw || seaBuf.height !== bhh){ seaBuf.width = seaOld.width = bw; seaBuf.height = seaOld.height = bhh; seaAt = 0; seaN = 0; }
        if (now - seaAt >= SEA_MS){
          seaAt = now; seaN++; [seaBuf, seaOld] = [seaOld, seaBuf];
          const c = seaBuf.getContext('2d');
          c.globalCompositeOperation = 'copy'; c.globalAlpha = 1;
          c.drawImage(VID, (vx-L.ox)*SEA_K, (vy-by)*SEA_K, vw*SEA_K, vh*SEA_K);
          if (VCOL[0] >= .01){ c.globalCompositeOperation = 'lighter'; c.globalAlpha = VCOL[0]; c.drawImage(seaBuf, 0, 0); c.globalAlpha = 1; }
          c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgb(${VCOL[1]},${VCOL[2]},${VCOL[3]})`; c.fillRect(0, 0, bw, bhh);
        }
        // fondu entre les deux dernières copies : la houle reste fluide malgré le petit nombre d'images
        const k = seaN > 1 ? Math.min(1, (now - seaAt)/SEA_MS) : 1;
        if (k < 1) ctx.drawImage(seaOld, L.ox, by, L.dw, bh);
        ctx.globalAlpha = k; ctx.drawImage(seaBuf, L.ox, by, L.dw, bh); ctx.globalAlpha = 1;
      } else {
      ctx.drawImage(VID, vx, vy, vw, vh);
      // mise au ton de la photo
      if (VCOL[0] >= .01){ ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = VCOL[0]; ctx.drawImage(VID, vx, vy, vw, vh); ctx.globalAlpha = 1; }
      ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(${VCOL[1]},${VCOL[2]},${VCOL[3]})`; ctx.fillRect(L.ox, by, L.dw, bh);
      ctx.globalCompositeOperation = 'source-over';
      }
      // rochers et rivage reposés par-dessus la vidéo
      ctx.drawImage(cut, L.ox, by, L.dw, bh);
      ctx.restore();
    }
    const Z = (x,y) => [sx+(x-sx)*z, sy+(y-sy)*z];
    const [, hyz] = Z(0,hy), [, sez] = Z(0,se);

    mark('mer');
    if (!SKIP.has('efface')){
    // 1 bis · Effacer le soleil fixe de la photo (remplacé par un soleil animé)
    masked(off => {
      const r1 = L.dw*0.016*z, r2 = L.dw*0.045*z;
      const g = off.createRadialGradient(sx,sy,0,sx,sy,r2);
      g.addColorStop(0, rgb(RING,1)); g.addColorStop(r1/r2, rgb(RING,1)); g.addColorStop(1, rgb(RING,0));
      off.fillStyle = g; off.fillRect(sx-r2,sy-r2,r2*2,r2*2);
    }, z, sx, sy, 'source-over', sx-L.dw*0.045*z-2, sy-L.dw*0.045*z-2, L.dw*0.09*z+4, L.dw*0.09*z+4);

    }
    mark('efface');
    if (!SKIP.has('teinte')){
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

    }
    mark('teinte');
    if (!SKIP.has('ciel')){
    // 3 · Couleur du crépuscule dans le ciel uniquement (masque)
    ctx.globalCompositeOperation = 'screen';
    const dk = dusk(t), da = smooth(.5,.76,t);
    if (da > 0){
      const off = starLayer.getContext('2d', CTXOPT);
      off.globalCompositeOperation = 'source-over'; off.clearRect(0,0,W,H);
      const g = off.createLinearGradient(0,0,0,hyz);
      g.addColorStop(0, rgb(mix(dk,[0,0,0],.5),da)); g.addColorStop(1, rgb(mix(dk,[255,120,60],.25),da));
      off.fillStyle = g; off.fillRect(0,0,W,hyz);
      off.globalCompositeOperation = 'destination-in';
      off.drawImage(mask, L.ox+(L.ox-sx)*(z-1), L.oy+(L.oy-sy)*(z-1), L.dw*z, L.dh*z);
      ctx.drawImage(starLayer,0,0);
    }

    }
    mark('ciel');
    if (!SKIP.has('soleil')){
    // 4 · Le soleil descend vers l'horizon, passe derrière les palmes puis se couche dans la mer
    const cr = Math.max(7, L.dw*0.0085*z);
    const pd = smooth(.10, .80, t);
    const sunY = sy + (hyz + cr*2.2 - sy) * pd;
    const sunCol = mix(mix([255,250,236],[255,196,120],smooth(0,.6,pd)), [255,110,60], smooth(.6,1,pd));
    const sv = (1 - smooth(.70,.88,t)) * (reduce ? 1 : (.92 + .08*Math.sin(time*1.3)));
    if (!SKIP.has('disque')) masked(off => {
      const g = off.createRadialGradient(sx,sunY,0,sx,sunY,cr*2.6);
      g.addColorStop(0, rgb(mix(sunCol,[255,255,255],.5),1)); g.addColorStop(.36, rgb(sunCol,1)); g.addColorStop(.42, rgb(sunCol,.55)); g.addColorStop(1, rgb(sunCol,0));
      off.fillStyle = g; off.fillRect(sx-cr*3,sunY-cr*3,cr*6,cr*6);
    }, z, sx, sy, 'lighter', sx-cr*3-2, sunY-cr*3-2, cr*6+4, cr*6+4);
    ctx.globalCompositeOperation = 'screen';
    if (sv > 0 && !SKIP.has('halo')){
      // halo du soleil : préparé dans une petite vignette (refaite seulement quand sa couleur change) puis simplement posé,
      // car un grand dégradé radial recalculé à chaque image est très coûteux dans Firefox
      const R = Math.min(W,H), key = sunCol.map(v => Math.round(v/3)).join();
      if (!halo){ halo = document.createElement('canvas'); halo.width = halo.height = 256; }
      if (halo.key !== key){
        halo.key = key; const h = halo.getContext('2d'); h.clearRect(0,0,256,256);
        const g = h.createRadialGradient(128,128,0,128,128,128);
        g.addColorStop(0, rgb(sunCol,.4)); g.addColorStop(.08, rgb(mix(sunCol,[255,150,80],.4),.2)); g.addColorStop(1,'rgba(255,150,80,0)');
        h.fillStyle = g; h.fillRect(0,0,256,256);
      }
      ctx.globalCompositeOperation = HALO_OP; ctx.globalAlpha = Math.min(1, sv) * (HALO_OP === 'lighter' ? .8 : 1);
      ctx.drawImage(halo, sx-R*.55, sunY-R*.55, R*1.1, R*1.1);
      ctx.globalAlpha = 1;
    }

    }
    mark('soleil');
    if (!SKIP.has('oiseaux')){
    // 4 bis · Oiseaux : silhouettes qui battent des ailes, rentrent avant la nuit (cachés par les palmes)
    const ba = 1 - smooth(.62, .8, t);
    if (ba > 0 && !reduce){
      // un petit calque par oiseau (et non un calque plein écran)
      for (const b of birds){
        const span = 1.3, u = ((b.x0 + time*b.sp) % span + span) % span - .15;
        const x = (b.dir > 0 ? u : 1 - u) * W, y = b.fy*H + Math.sin(time*.7 + b.p)*b.s*1.5;
        if (x < -b.s*2 || x > W + b.s*2) continue;
        masked(off => {
          const w = Math.sin(time*b.flap + b.p), s = b.s;
          off.strokeStyle = `rgba(28,20,24,${.85*ba})`; off.lineCap = 'round'; off.lineJoin = 'round';
          off.lineWidth = Math.max(1, s*.22);
          off.beginPath();
          off.moveTo(x - s, y - w*s*.55); off.quadraticCurveTo(x - s*.45, y - s*.15 - w*s*.25, x, y + s*.08);
          off.quadraticCurveTo(x + s*.45, y - s*.15 - w*s*.25, x + s, y - w*s*.55);
          off.stroke();
        }, z, sx, sy, 'source-over', x - b.s*1.4, y - b.s*1.2, b.s*2.8, b.s*2.4);
      }
    }

    }
    mark('oiseaux');
    if (!SKIP.has('nuit')){
    // 5 · Étoiles, seulement dans le ciel
    const sa = smooth(.72, 1, t);
    if (sa > 0){
      const off = starLayer.getContext('2d', CTXOPT);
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

    }
    mark('nuit');
    if (!SKIP.has('vignette')){
    // Vignette
    const vg = ctx.createRadialGradient(W/2,H*.5,Math.min(W,H)*.35,W/2,H*.5,Math.max(W,H)*.85);
    vg.addColorStop(0,'rgba(8,17,25,0)'); vg.addColorStop(1,`rgba(8,17,25,${.18+.4*t})`);
    ctx.fillStyle = vg; ctx.fillRect(0,0,W,H);

    }
    mark('vignette');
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
    // Navigateur trop lent (moins de 20 images/s) : on allège le rendu par paliers, et on revient à la vidéo 1080p
    const dt = now - last; last = now;
    // deux mesures lentes de suite (hors démarrage) avant d'alléger : évite de baisser la qualité pour un simple à-coup
    if (ready && dt > 0 && dt < 1000 && now - since > 2500){
      sum += dt; n++;
      if (sum >= 1500 && n >= 6){
        if (sum/n > 50){ if (++bad >= 2 && Q > .5 && !QFIX) lower(now); } else bad = 0;
        sum = 0; n = 0;
      }
    }
    // la vidéo de la mer doit tourner : si le navigateur l'a mise en pause, on la relance
    if (VID && VID.paused && now - kick > 1000 && !document.hidden){ kick = now; const v = VID; v.play().then(() => { window.__heroPlay = 'ok'; }, e => { window.__heroPlay = e.name; if (e.name === 'NotAllowedError') scrub(v); }); }
    if (DBG){
      dbgN++; if (now - dbgT > 1000){ const fps = Math.round(dbgN*1000/(now-dbgT)); dbgN = 0; dbgT = now; dbgS = seeks; seeks = 0; dbgF.push(fps); if (dbgF.length === 9 && /[?&]report\b/.test(location.search)) fetch('/_fps?' + new URLSearchParams({fps: dbgF.slice(4).join('-'), q: Q, tag: (location.search.match(/tag=(\w+)/)||[])[1], ua: (navigator.userAgent.match(/Firefox|Version\/[\d.]+ Safari|Chrome/)||[''])[0]})).catch(()=>{});
        DBG.textContent = Object.entries(PROF).map(([k,v]) => k+' '+v.toFixed(1)).join(' · ') + '\n' + `fps ${fps} · Q ${Q} · t ${t.toFixed(2)} · err ${window.__heroErr||'-'} · video ${VID ? VID.currentSrc.split('/').pop()+' rs'+VID.readyState+' ct'+VID.currentTime.toFixed(1)+(VID.paused?' PAUSE':'')+(VID.error?' E'+VID.error.code:'')+' play:'+(window.__heroPlay||'?')+' seeks/s '+dbgS+' m'+(+VID.muted)+' dom'+(+VID.isConnected) : 'aucune'} · ${W}x${H}@${DPR}`; }
    }
    requestAnimationFrame(loop);
  };
  // ?debug : petit relevé à l'écran pour diagnostiquer un navigateur (images/s, qualité, état de la vidéo)
  let DBG = null, dbgN = 0, dbgT = 0, dbgS = 0; const dbgF = [];
  if (/[?&]debug\b/.test(location.search)){ DBG = document.createElement('div');
    DBG.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999;background:#000c;color:#0f0;font:12px/1.4 monospace;padding:6px 8px;max-width:90vw;white-space:pre-wrap';
    document.body.appendChild(DBG); }
  let last = 0, since = performance.now(), sum = 0, n = 0, bad = 0, kick = 0;
  // ?probe : envoie au serveur local une vue du canvas autour du soleil (diagnostic d'un navigateur qu'on ne peut pas regarder)
  if (/[?&]probe\b/.test(location.search)) setTimeout(async () => {
    try {
      const tag = (location.search.match(/[?&]tag=(\w+)/)||[])[1] || 'x';
      if (/[?&]time\b/.test(location.search)){
        // coût d'un dessin, mesuré sur 16 images espacées (la vidéo avance entre deux)
        const ms = []; for (let i = 0; i < 16; i++){ await new Promise(r => setTimeout(r, 120)); const a0 = performance.now(); draw(a0); ctx.getImageData(0,0,1,1); ms.push(performance.now() - a0); }
        ms.sort((x,y) => x-y);
        await fetch(`/_probe?tag=${tag}&k=time&med=${ms[8].toFixed(1)}&min=${ms[0].toFixed(1)}&max=${ms[15].toFixed(1)}&Q=${Q}&vid=${VID ? VID.readyState+'_'+VID.paused+'_'+VID.currentTime.toFixed(2)+'_'+VID.videoWidth : 'none'}&hidden=${document.hidden}`).catch(()=>{});
        return;
      }
      const now = performance.now(); for (let i = 0; i < 4; i++) draw(now);
      const sc = cv.width / W, px = L.px(SUN[0]), py = L.py(SUN[1]), HW = 120;
      const a = document.createElement('canvas'); a.width = a.height = Math.round(2*HW*sc);
      a.getContext('2d').drawImage(cv, Math.round((px-HW)*sc), Math.round((py-HW*.6)*sc), a.width, a.height, 0, 0, a.width, a.height);
      const d = a.toDataURL('image/jpeg', .85).split(',')[1], N = Math.ceil(d.length/6000);
      await fetch(`/_probe?tag=${tag}&k=info&Q=${Q}&dpr=${devicePixelRatio}&W=${W}&H=${H}&t=${t.toFixed(3)}&n=${N}&err=${encodeURIComponent(window.__heroErr||'-')}`).catch(()=>{});
      for (let i = 0; i < N; i++) await fetch(`/_probe?tag=${tag}&k=sun&i=${i}&n=${N}&d=${encodeURIComponent(d.slice(i*6000,(i+1)*6000))}`).catch(()=>{});
    } catch(e){ fetch('/_probe?k=err&m=' + encodeURIComponent(e.message)).catch(()=>{}); }
  }, 6000);
  const lower = now => { Q = Math.max(.5, Q*.75); window.__heroQ = Q; since = now || performance.now(); sum = 0; n = 0; bad = 0; loaded = ''; resize(); useImg(); };
  // Lecture refusée (mode économie d'énergie, lecture automatique désactivée) : on fait avancer la vidéo
  // nous-mêmes, image par image, sans la « lire ». Dès que la lecture redevient possible, elle reprend normalement.
  let scrubbing = null, seeks = 0, lastSeek = 0;
  const scrub = v => {
    // image par image, la 1080p suffit et se positionne plus vite que la 4K
    if (!lowPower){ lowPower = true; if (/-4k\./.test(v.currentSrc)){ loaded = ''; useImg(); return; } }
    if (scrubbing === v && performance.now() - lastSeek < 1500) return;  // déjà en cours
    if (!isFinite(v.duration) || v.readyState < 1) return;               // pas encore chargée : on réessaiera
    scrubbing = v; const t0 = performance.now();
    const next = () => {
      if (VID !== v || !v.paused || !visible || !isFinite(v.duration)){ scrubbing = null; return; }
      seeks++; lastSeek = performance.now();
      v.currentTime = ((performance.now() - t0)/1000) % Math.max(.1, v.duration - .05);
    };
    // une douzaine d'images par seconde suffit pour la houle et ménage la batterie
    v.onseeked = () => { if (scrubbing === v) setTimeout(next, Math.max(0, 80 - (performance.now() - lastSeek))); };
    next();
  };
  // au premier geste de l'utilisateur, on relance la vidéo si elle était bloquée
  const wake = () => { if (VID && VID.paused) VID.play().catch(()=>{}); };
  ['pointerdown','touchstart','keydown','wheel','scroll'].forEach(e => addEventListener(e, wake, {passive:true}));
  window.__heroLower = lower;
  const start_ = () => { if (!running){ running = true; since = performance.now(); sum = 0; n = 0; requestAnimationFrame(loop); } };
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start_(); }).observe(hero);
  addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(() => { if (cv.clientWidth !== W || cv.clientHeight !== H) resize(); }).observe(cv);
  IMG.addEventListener('load', useImg);
  resize(); useImg(); start_();
})();
