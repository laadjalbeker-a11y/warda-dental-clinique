/* Moteur de scènes pilotées par le défilement. Sans dépendance.
   Le défilement natif est la seule source d'état : marche arrière, rechargement
   au milieu de la page et ancres donnent toujours la bonne image.

   HTML attendu :
   <section class="scene" data-scene="nom" style="--duree:250" data-repos="0.6">
     <div class="cadre"> ... </div>
   </section>

   data-anim="0 o:0 y:40 | .3 o:1 y:0 | .8 o:1 | 1 o:0"
     o opacité · x y en px · xw en vw · yh en vh · s échelle · r rotation° · f flou px
   <canvas data-sequence="images/meta/grand/####.webp" data-nombre="96"
           data-sequence-mobile="images/meta/mobile/####.webp" data-nombre-mobile="48"
           data-plage="0.05 0.9" data-foyer="0.5 0.5">
   data-p sur la section expose la progression en CSS (--p). À réserver aux cas
     utiles : elle force un recalcul des styles de toute la scène à chaque image.
   data-de="nom" + data-anim : anime un élément placé HORS de la scène
     (titre fixe glissé sous un canvas 3D, par exemple).
   <input type="radio" name="x" value="rubis" data-option="pierre">
   <img data-si="pierre:rubis">   <span data-texte-option="pierre">
*/
(function () {
  'use strict';
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const doux = t => t * t * (3 - 2 * t);
  /** Progression locale : 0 avant a, 1 après b, adoucie entre les deux. */
  const entre = (p, a, b) => doux(borne((p - a) / (b - a)));

  const racine = document.documentElement;
  racine.classList.add('js');
  const mqReduit = matchMedia('(prefers-reduced-motion: reduce)');
  const rappels = {};
  const etat = {};
  let scenes = [];
  let actif = false, dernier = 0;

  /* ---------- animations déclaratives ---------- */
  const NEUTRE = { o: 1, x: 0, y: 0, xw: 0, yh: 0, s: 1, r: 0, f: 0 };

  function lireAnim(texte) {
    const pistes = {};
    texte.split('|').forEach(cle => {
      const [t, ...props] = cle.trim().split(/\s+/);
      props.forEach(pr => {
        const [k, v] = pr.split(':');
        if (!(k in NEUTRE) || isNaN(+v) || isNaN(+t)) {
          console.warn('[immersif] data-anim illisible :', cle.trim());
          return;
        }
        (pistes[k] = pistes[k] || []).push([+t, +v]);
      });
    });
    Object.values(pistes).forEach(l => l.sort((a, b) => a[0] - b[0]));
    return pistes;
  }

  function valeur(piste, p) {
    if (p <= piste[0][0]) return piste[0][1];
    for (let i = 1; i < piste.length; i++) {
      const [t1, v1] = piste[i], [t0, v0] = piste[i - 1];
      if (p <= t1) return v0 + (v1 - v0) * doux((p - t0) / (t1 - t0 || 1));
    }
    return piste[piste.length - 1][1];
  }

  function appliquer({ el, pistes }, p) {
    const v = k => (pistes[k] ? valeur(pistes[k], p) : NEUTRE[k]);
    if (pistes.o) {
      const o = v('o');
      el.style.opacity = o.toFixed(3);
      // Un élément invisible ne doit être ni cliquable ni atteignable au clavier.
      el.style.visibility = o < 0.01 ? 'hidden' : '';
    }
    if (pistes.x || pistes.y || pistes.xw || pistes.yh || pistes.s || pistes.r) {
      el.style.transform =
        `translate3d(calc(${v('x').toFixed(2)}px + ${v('xw').toFixed(3)}vw),` +
        `calc(${v('y').toFixed(2)}px + ${v('yh').toFixed(3)}vh),0) ` +
        `rotate(${v('r').toFixed(2)}deg) scale(${v('s').toFixed(4)})`;
    }
    if (pistes.f) {
      const f = v('f');
      el.style.filter = f < 0.05 ? '' : `blur(${f.toFixed(1)}px)`;
    }
  }

  /* ---------- séquences d'images ---------- */
  function creerSequence(canvas) {
    const d = canvas.dataset;
    const leger = matchMedia('(max-width: 767px)').matches ||
      !!(navigator.connection && navigator.connection.saveData);
    const motif = (leger && d.sequenceMobile) || d.sequence;
    const nombre = +((leger && d.sequenceMobile && d.nombreMobile) || d.nombre || 0);
    const plage = (d.plage || '0 1').split(' ').map(Number);
    const foyer = (d.foyer || '0.5 0.5').split(' ').map(Number);
    const ctx = canvas.getContext('2d');
    const images = new Array(nombre);
    let voulu = 0, dessine = -1, lance = false;

    const url = i => motif.replace(/#+/, m => String(i + 1).padStart(m.length, '0'));

    // Du grossier au fin : une image proche est disponible presque tout de suite.
    const ordre = [];
    const vus = new Set();
    for (let pas = 16; pas >= 1; pas = pas >> 1) {
      for (let i = 0; i < nombre; i += pas) if (!vus.has(i)) { vus.add(i); ordre.push(i); }
      if (pas === 16 && nombre && !vus.has(nombre - 1)) { vus.add(nombre - 1); ordre.push(nombre - 1); }
    }

    function charger(i) {
      return new Promise(fin => {
        const im = new Image();
        im.decoding = 'async';
        // Décoder avant de dessiner évite un à-coup au premier affichage.
        im.onload = () => im.decode().catch(() => {}).then(() => { images[i] = im; dessiner(); fin(); });
        im.onerror = () => { console.warn('[immersif] image absente :', im.src); fin(); };
        im.src = url(i);
      });
    }
    async function lancer() {
      if (lance || !nombre) return;
      lance = true;
      let k = 0;
      const ouvrier = async () => { while (k < ordre.length) await charger(ordre[k++]); };
      await Promise.all(Array.from({ length: 6 }, ouvrier));
      canvas.dispatchEvent(new CustomEvent('immersif:sequence-prete'));
    }
    function plusProche(i) {
      for (let e = 0; e < nombre; e++) {
        if (images[i - e]) return i - e;
        if (images[i + e]) return i + e;
      }
      return -1;
    }
    function dessiner(force) {
      const i = plusProche(voulu);
      if (i < 0 || (i === dessine && !force)) return;
      const im = images[i], W = canvas.width, H = canvas.height;
      if (!W || !H) return;
      const e = Math.max(W / im.naturalWidth, H / im.naturalHeight);
      const w = im.naturalWidth * e, h = im.naturalHeight * e;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(im, (W - w) * foyer[0], (H - h) * foyer[1], w, h);
      dessine = i;
      canvas.dataset.image = i + 1; // pratique pour vérifier
    }
    function tailler() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const W = Math.round(canvas.clientWidth * dpr), H = Math.round(canvas.clientHeight * dpr);
      if (W !== canvas.width || H !== canvas.height) {
        canvas.width = W; canvas.height = H; dessiner(true);
      }
    }
    new IntersectionObserver((es, obs) => {
      if (es.some(e => e.isIntersecting)) { obs.disconnect(); lancer(); }
    }, { rootMargin: '150% 0px' }).observe(canvas);

    return {
      tailler,
      aller(p) {
        voulu = Math.round(borne((p - plage[0]) / (plage[1] - plage[0])) * (nombre - 1));
        dessiner();
      }
    };
  }

  /* ---------- options produit, partagées par toute la page ---------- */
  function choisir(nom, val) {
    if (etat[nom] === val) return;
    etat[nom] = val;
    racine.dataset[nom] = val;
    let libelle = val;
    document.querySelectorAll(`[data-option="${nom}"]`).forEach(i => {
      i.checked = i.value === val;
      if (i.checked && i.dataset.libelle) libelle = i.dataset.libelle;
    });
    document.querySelectorAll(`[data-texte-option="${nom}"]`).forEach(e => { e.textContent = libelle; });
    document.querySelectorAll(`[data-si^="${nom}:"]`).forEach(e => {
      const oui = e.dataset.si === `${nom}:${val}`;
      e.classList.toggle('actif', oui);
      e.setAttribute('aria-hidden', String(!oui));
    });
    document.dispatchEvent(new CustomEvent('immersif:option', { detail: { nom, valeur: val, libelle } }));
  }

  /* ---------- boucle ---------- */
  function tic(t) {
    const dt = Math.min(0.25, (t - dernier) / 1000 || 0.016);
    dernier = t;
    const reduit = mqReduit.matches, vh = innerHeight;
    let bouge = false;

    // Positions mesurées dans tailler() : les relire ici forcerait une mise en page à chaque image.
    const y = scrollY;
    scenes.forEach(s => {
      const r = { top: s.y - y, bottom: s.y - y + s.h, height: s.h }, c = s.c;
      const visible = r.bottom > 0 && r.top < vh;
      let p;
      if (reduit) {
        p = r.bottom <= vh * 0.5 ? 1 : r.top >= vh * 0.5 ? 0 : s.repos;
        s.p = p;
      } else {
        const course = r.height - c;
        const cible = course > 1 ? borne((s.haut - r.top) / course) : borne((vh - r.top) / (vh + r.height));
        if (s.p === null || !visible) s.p = cible;
        else s.p += (cible - s.p) * (1 - Math.exp(-dt * 11));
        if (Math.abs(cible - s.p) < 0.0004) s.p = cible; else bouge = true;
        p = s.p;
      }
      const pDom = reduit ? s.repos : p;
      if (s.vu !== pDom) {
        s.vu = pDom;
        s.anims.forEach(a => appliquer(a, pDom));
        s.sequences.forEach(q => q.aller(pDom));
        if (s.expose) s.el.style.setProperty('--p', pDom.toFixed(4));
      }
      if (s.vuDehors !== p) { s.vuDehors = p; s.dehors.forEach(a => appliquer(a, p)); }
      (rappels[s.nom] || []).forEach(f => f(p, visible));
    });

    if (bouge) requestAnimationFrame(tic); else actif = false;
  }
  function demander() {
    if (actif) return;
    actif = true;
    dernier = performance.now();
    requestAnimationFrame(tic);
  }
  function tailler() {
    scenes.forEach(s => {
      // Avec un en-tête collant, .cadre se fixe sous lui (top non nul).
      s.haut = parseFloat(getComputedStyle(s.cadre).top) || 0;
      const r = s.el.getBoundingClientRect();
      s.y = r.top + scrollY; s.h = r.height; s.c = s.cadre.offsetHeight;
      s.vu = s.vuDehors = null; s.sequences.forEach(q => q.tailler());
    });
    demander();
  }
  function modeReduit() { racine.classList.toggle('reduit', mqReduit.matches); tailler(); }

  function demarrer() {
    const animer = l => [...l].map(e => ({ el: e, pistes: lireAnim(e.dataset.anim) }));
    scenes = [...document.querySelectorAll('[data-scene]')].map(el => ({
      el, nom: el.dataset.scene, repos: +(el.dataset.repos || 0.5), expose: 'p' in el.dataset, p: null, vu: null, haut: 0,
      cadre: el.querySelector('.cadre') || el,
      anims: animer(el.querySelectorAll('[data-anim]:not([data-de])')),
      dehors: animer(document.querySelectorAll(`[data-anim][data-de="${el.dataset.scene}"]`)),
      sequences: [...el.querySelectorAll('canvas[data-sequence]')].map(creerSequence)
    }));
    const options = [...document.querySelectorAll('[data-option]')];
    options.forEach(i => i.addEventListener('change', () => i.checked && choisir(i.dataset.option, i.value)));
    options.filter(i => i.defaultChecked).forEach(i => choisir(i.dataset.option, i.value));
    addEventListener('scroll', demander, { passive: true });
    addEventListener('resize', tailler);
    mqReduit.addEventListener('change', modeReduit);
    new ResizeObserver(tailler).observe(document.body); // polices, images, contenus tardifs
    modeReduit();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();

  window.Immersif = {
    borne, doux, entre, choisir, etat,
    reduit: () => mqReduit.matches,
    /** Vrai quand la progression affichée a rattrapé le défilement. */
    stable: () => !actif,
    /** Rappel (p, visible) à chaque image où le défilement évolue. */
    surScene(nom, f) { (rappels[nom] = rappels[nom] || []).push(f); demander(); }
  };
})();
