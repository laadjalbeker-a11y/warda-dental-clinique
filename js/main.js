/* Warda Dental Clinique — interactions (FR / AR). Le serveur Apps Script reste la source de vérité. */
(function () {
  'use strict';

  var TZ = 'Africa/Algiers';
  var API = (window.WARDA_CONFIG && window.WARDA_CONFIG.apiUrl) || '';
  var LANG = document.documentElement.lang === 'ar' ? 'ar' : 'fr';
  var VISUELS = window.WARDA_VISUELS || {};
  // Horaires officiels (repli si l'API ne répond pas) — minutes depuis minuit, index 0 = dimanche.
  var HOURS = [[540, 1200], [540, 1080], [540, 1200], [540, 1200], [540, 1080], [540, 1200], [540, 1080]];

  var T = {
    fr: {
      days: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
      daysShort: ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'],
      months: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
      monthsShort: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
      today: 'Aujourd\'hui', tomorrow: 'Demain',
      openUntil: 'Ouvert aujourd\'hui jusqu\'à ', closedNow: 'Fermé pour le moment', reopenToday: ', réouverture à ', reopenTomorrow: ', réouverture demain à ', closedToday: 'Fermé aujourd\'hui',
      hour: function (m) { return (m / 60 | 0) + ' h' + (m % 60 ? String(m % 60).padStart(2, '0') : ''); },
      closed: 'Fermé',
      searching: 'Recherche des créneaux libres…',
      heroNone: 'Aucun créneau libre dans les prochains jours pour ce soin. Appelez le ',
      heroNoApi: 'La demande en ligne sera bientôt disponible. Appelez le ',
      heroError: 'Les créneaux ne peuvent pas être affichés pour le moment. Appelez le ',
      noApi: 'La demande de rendez-vous en ligne sera bientôt disponible. En attendant, appelez la clinique au <a href="tel:+213551340701" dir="ltr">0551 34 07 01</a> ou écrivez sur <a href="https://wa.me/213551340701" target="_blank" rel="noopener">WhatsApp</a>.',
      apiDown: 'La demande en ligne est momentanément indisponible. Appelez la clinique au <a href="tel:+213551340701" dir="ltr">0551 34 07 01</a>.',
      pickSpecFirst: 'Revenez à l\'étape 1 pour choisir un soin.',
      pickDay: 'Choisissez un jour pour voir les créneaux libres.',
      noSlots: 'Plus aucun créneau libre ce jour-là pour ce soin. Essayez un autre jour.',
      closedDay: 'La clinique est fermée ce jour-là. Choisissez un autre jour.',
      exceptional: 'La clinique est exceptionnellement fermée ce jour-là.',
      groups: ['Matin', 'Après-midi', 'Soir'],
      endsAround: ', fin prévue vers ',
      at: ' à ',
      adult: 'Adulte', child: 'Enfant',
      sumSpec: 'Soin', sumCat: 'Patient', sumWhen: 'Date et heure', sumName: 'Nom', sumTel: 'Téléphone', edit: 'Modifier',
      sending: 'Envoi en cours…', send: 'Envoyer ma demande',
      mapTitle: 'Carte : Warda Dental Clinique, Bouchaoui 3, Chéraga',
      illustration: 'Photo d\'illustration', real: 'La clinique',
      errors: {
        CRENEAU_INDISPONIBLE: 'Ce créneau vient d\'être pris. Les créneaux ont été mis à jour : choisissez-en un autre.',
        JOUR_FERME: 'La clinique est fermée ce jour-là. Choisissez une autre date.',
        DATE_PASSEE: 'Cette date est passée. Choisissez une date à venir.',
        DATE_TROP_LOINTAINE: 'Cette date est trop éloignée pour une demande en ligne. Appelez la clinique au 0551 34 07 01.',
        DATE_INVALIDE: 'Cette date n\'est pas valide.',
        SPECIALITE_INVALIDE: 'Ce soin n\'est pas disponible en ligne. Appelez la clinique au 0551 34 07 01.',
        TROP_DE_DEMANDES: 'Plusieurs demandes sont déjà en cours pour ce numéro. La clinique va vous rappeler ; pour toute urgence, appelez le 0551 34 07 01.',
        SERVEUR_OCCUPE: 'Le service est très sollicité. Réessayez dans quelques secondes.',
        CHAMPS_INVALIDES: 'Certaines informations sont à corriger.',
        RESEAU: 'La demande n\'a pas pu être envoyée (connexion). Vérifiez votre connexion et réessayez, ou appelez le 0551 34 07 01.',
        DEFAUT: 'La demande n\'a pas pu être envoyée. Réessayez ou appelez le 0551 34 07 01.'
      }
    },
    ar: {
      days: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
      daysShort: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
      months: ['جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان', 'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
      monthsShort: ['جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان', 'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
      today: 'اليوم', tomorrow: 'غدًا',
      openUntil: 'مفتوح اليوم حتى الساعة ', closedNow: 'مغلق حاليًا', reopenToday: '، نفتح اليوم على الساعة ', reopenTomorrow: '، نفتح غدًا على الساعة ', closedToday: 'مغلق اليوم',
      hour: function (m) { return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); },
      closed: 'مغلق',
      searching: 'جارٍ البحث عن المواعيد المتاحة…',
      heroNone: 'لا توجد مواعيد متاحة في الأيام القادمة لهذا العلاج. اتصلوا بنا على ',
      heroNoApi: 'سيتوفر طلب الموعد عبر الإنترنت قريبًا. اتصلوا بنا على ',
      heroError: 'تعذّر عرض المواعيد حاليًا. اتصلوا بنا على ',
      noApi: 'سيتوفر طلب الموعد عبر الإنترنت قريبًا. في الأثناء، اتصلوا بالعيادة على <a href="tel:+213551340701" dir="ltr">0551 34 07 01</a> أو راسلونا عبر <a href="https://wa.me/213551340701" target="_blank" rel="noopener">واتساب</a>.',
      apiDown: 'طلب الموعد عبر الإنترنت غير متاح مؤقتًا. اتصلوا بالعيادة على <a href="tel:+213551340701" dir="ltr">0551 34 07 01</a>.',
      pickSpecFirst: 'عودوا إلى الخطوة 1 لاختيار العلاج.',
      pickDay: 'اختاروا يومًا لعرض المواعيد المتاحة.',
      noSlots: 'لم يعد هناك موعد متاح في هذا اليوم لهذا العلاج. جرّبوا يومًا آخر.',
      closedDay: 'العيادة مغلقة في هذا اليوم. اختاروا يومًا آخر.',
      exceptional: 'العيادة مغلقة استثنائيًا في هذا اليوم.',
      groups: ['صباحًا', 'بعد الظهر', 'مساءً'],
      endsAround: '، ينتهي حوالي ',
      at: ' على الساعة ',
      adult: 'بالغ', child: 'طفل',
      sumSpec: 'العلاج', sumCat: 'المريض', sumWhen: 'التاريخ والوقت', sumName: 'الاسم', sumTel: 'الهاتف', edit: 'تعديل',
      sending: 'جارٍ الإرسال…', send: 'إرسال طلبي',
      mapTitle: 'خريطة: عيادة وردة لطب الأسنان، بوشاوي 3، الشراقة',
      illustration: 'صورة توضيحية', real: 'العيادة',
      errors: {
        CRENEAU_INDISPONIBLE: 'تم حجز هذا الموعد للتو. حدّثنا المواعيد: اختاروا موعدًا آخر.',
        JOUR_FERME: 'العيادة مغلقة في هذا اليوم. اختاروا تاريخًا آخر.',
        DATE_PASSEE: 'هذا التاريخ قد مضى. اختاروا تاريخًا قادمًا.',
        DATE_TROP_LOINTAINE: 'هذا التاريخ بعيد جدًا لطلب عبر الإنترنت. اتصلوا بالعيادة على 0551 34 07 01.',
        DATE_INVALIDE: 'هذا التاريخ غير صالح.',
        SPECIALITE_INVALIDE: 'هذا العلاج غير متاح عبر الإنترنت. اتصلوا بالعيادة على 0551 34 07 01.',
        TROP_DE_DEMANDES: 'توجد عدة طلبات قيد المعالجة لهذا الرقم. ستتصل بكم العيادة؛ للحالات المستعجلة اتصلوا على 0551 34 07 01.',
        SERVEUR_OCCUPE: 'الخدمة مزدحمة. أعيدوا المحاولة بعد ثوانٍ.',
        CHAMPS_INVALIDES: 'بعض المعلومات تحتاج إلى تصحيح.',
        RESEAU: 'تعذّر إرسال الطلب (مشكلة اتصال). تحققوا من الاتصال وأعيدوا المحاولة، أو اتصلوا على 0551 34 07 01.',
        DEFAUT: 'تعذّر إرسال الطلب. أعيدوا المحاولة أو اتصلوا على 0551 34 07 01.'
      }
    }
  }[LANG];

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* ---------- Dates (heure d'Alger, quel que soit l'appareil) ---------- */
  function algiersNow() {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var date = p.year + '-' + p.month + '-' + p.day;
    return { date: date, minutes: (+p.hour) * 60 + (+p.minute), weekday: weekdayOf(date) };
  }
  function addDays(d, n) { var a = d.split('-'); return new Date(Date.UTC(+a[0], +a[1] - 1, +a[2] + n)).toISOString().slice(0, 10); }
  function weekdayOf(d) { var a = d.split('-'); return new Date(Date.UTC(+a[0], +a[1] - 1, +a[2])).getUTCDay(); }
  function longDate(d) { var a = d.split('-'); return T.days[weekdayOf(d)] + ' ' + (+a[2]) + ' ' + T.months[+a[1] - 1]; }
  function relDate(d) {
    var today = state.today || algiersNow().date;
    if (d === today) return T.today;
    if (d === addDays(today, 1)) return T.tomorrow;
    return longDate(d);
  }
  function toMin(t) { var a = String(t).split(':'); return (+a[0]) * 60 + (+a[1]); }

  /* ---------- Photos d'illustration (un seul fichier : js/visuels.js) ---------- */
  var base = document.documentElement.getAttribute('data-base') || '';
  function visuelSrc(key, w) {
    var v = VISUELS[key];
    if (!v) return null;
    if (v.fichier) return { src: base + v.fichier, srcset: '', reelle: !!v.reelle };
    var u = 'https://images.unsplash.com/photo-' + v.unsplash + '?auto=format&fit=crop&q=72&w=';
    return { src: u + (w || 1200), srcset: [480, 800, 1200, 1600].map(function (x) { return u + x + ' ' + x + 'w'; }).join(', '), reelle: false };
  }
  function applyVisuel(img, key, sizes) {
    var s = visuelSrc(key);
    if (!s) return;
    if (s.srcset) { img.srcset = s.srcset; img.sizes = sizes || img.getAttribute('sizes') || '(max-width: 760px) 92vw, 40vw'; }
    img.src = s.src;
    var tag = img.parentNode && img.parentNode.querySelector('.tag');
    if (tag && s.reelle) tag.textContent = T.real;
  }
  $$('img[data-visuel]').forEach(function (img) { applyVisuel(img, img.getAttribute('data-visuel'), img.closest('.clinique__photo') ? '(max-width: 900px) 100vw, 60vw' : '(max-width: 760px) 92vw, 28vw'); });

  /* ---------- En-tête ---------- */
  var header = $('.header'), burger = $('.burger'), nav = $('#nav');
  burger.addEventListener('click', function () {
    var open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); }); });
  addEventListener('scroll', function () { header.classList.toggle('is-scrolled', scrollY > 8); }, { passive: true });
  $$('[data-year]').forEach(function (e) { e.textContent = algiersNow().date.slice(0, 4); });

  /* ---------- Ouvert maintenant + volet des horaires ---------- */
  function renderOpenNow() {
    var n = algiersNow(), h = HOURS[n.weekday], e = $('[data-open-now]');
    if (!e) return;
    if (!h) { e.textContent = T.closedToday; e.classList.remove('is-open'); return; }
    if (n.minutes >= h[0] && n.minutes < h[1]) { e.textContent = T.openUntil + T.hour(h[1]); e.classList.add('is-open'); return; }
    var tmr = HOURS[(n.weekday + 1) % 7];
    e.textContent = T.closedNow + (n.minutes < h[0] ? T.reopenToday + T.hour(h[0]) : (tmr ? T.reopenTomorrow + T.hour(tmr[0]) : ''));
    e.classList.remove('is-open');
  }
  function renderHours() {
    var box = $('[data-hours]');
    if (!box) return;
    var START = 480, SPAN = 780; // échelle 08:00 → 21:00
    box.innerHTML = '';
    var scale = el('div', 'hours__scale');
    scale.appendChild(el('span', '', ''));
    var ticks = el('div');
    ['08:00', '12:00', '16:00', '21:00'].forEach(function (t) { ticks.appendChild(el('span', '', t)); });
    scale.appendChild(ticks);
    scale.setAttribute('aria-hidden', 'true');
    box.appendChild(scale);
    var today = algiersNow().weekday;
    [0, 1, 2, 3, 4, 5, 6].forEach(function (i) {
      var row = el('div', 'hours__row' + (i === today ? ' is-today' : ''));
      row.appendChild(el('dt', '', T.days[i]));
      var dd = el('dd');
      var h = HOURS[i];
      if (h) {
        var bar = el('span', 'hours__bar', minutesToHHMM(h[0]) + ' – ' + minutesToHHMM(h[1]));
        bar.style.left = ((h[0] - START) / SPAN * 100) + '%';
        bar.style.width = ((h[1] - h[0]) / SPAN * 100) + '%';
        dd.appendChild(bar);
      } else dd.appendChild(el('span', 'hours__closed', T.closed));
      row.appendChild(dd);
      box.appendChild(row);
    });
  }
  function minutesToHHMM(m) { return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  renderOpenNow(); renderHours();
  setInterval(renderOpenNow, 60000);

  /* ---------- Apparitions discrètes ---------- */
  if ('IntersectionObserver' in window && document.documentElement.classList.contains('js-motion')) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    $$('[data-reveal], [data-hours]').forEach(function (n) { io.observe(n); });
  } else {
    $$('[data-reveal], [data-hours]').forEach(function (n) { n.classList.add('is-in'); });
  }

  /* ---------- Les soins : liste + fenêtre ---------- */
  var soins = $$('.soin');
  var windowBox = $('[data-soins-window]'), windowName = $('[data-soins-window-name]');
  soins.forEach(function (li, i) {
    var key = li.getAttribute('data-visuel-key'), alt = li.getAttribute('data-alt') || '';
    var name = $('.soin__name', li).textContent;
    var media = $('.soin__media', li);
    var mImg = el('img'); mImg.alt = alt; mImg.loading = 'lazy'; mImg.width = 800; mImg.height = 600;
    applyVisuel(mImg, key, '92vw');
    media.appendChild(mImg);
    var tag = el('span', 'tag', visuelSrc(key) && visuelSrc(key).reelle ? T.real : T.illustration); media.appendChild(tag);
    if (windowBox) {
      var wImg = el('img'); wImg.alt = ''; wImg.loading = i === 0 ? 'eager' : 'lazy'; wImg.width = 900; wImg.height = 1125;
      applyVisuel(wImg, key, '40vw');
      wImg.setAttribute('data-for', li.getAttribute('data-key'));
      windowBox.appendChild(wImg);
    }
    var btn = $('.soin__btn', li);
    btn.id = 'soin-btn-' + i;
    $('.soin__panel', li).id = 'soin-panel-' + i;
    btn.setAttribute('aria-controls', 'soin-panel-' + i);
    btn.addEventListener('click', function () { openSoin(li, !li.classList.contains('is-open')); });
    btn.addEventListener('mouseenter', function () { showWindow(li); });
    btn.addEventListener('focus', function () { showWindow(li); });
    li._name = name;
  });
  function showWindow(li) {
    if (!windowBox) return;
    var k = li.getAttribute('data-key');
    $$('img', windowBox).forEach(function (im) { im.classList.toggle('is-active', im.getAttribute('data-for') === k); });
    if (windowName) windowName.textContent = li._name;
  }
  function openSoin(li, open) {
    soins.forEach(function (o) {
      var on = o === li && open;
      o.classList.toggle('is-open', on);
      $('.soin__btn', o).setAttribute('aria-expanded', String(on));
    });
    if (open) showWindow(li);
  }
  if (soins.length) { openSoin(soins[0], true); }

  /* ---------- API ---------- */
  function api(params, body) {
    var url = API + (API.indexOf('?') >= 0 ? '&' : '?') + new URLSearchParams(params || {}).toString();
    var opts = body ? { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'text/plain;charset=utf-8' } } : {};
    return fetch(body ? API : url, opts).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }

  /* ---------- État du rendez-vous ---------- */
  var state = { step: 1, specialite: '', categorie: '', date: '', heure: '', fin: '', today: '', maxDate: '', fermes: [], config: null };
  var SPECS = soins.map(function (li) { return { key: li.getAttribute('data-key'), label: li._name }; });
  function specLabel(k) { for (var i = 0; i < SPECS.length; i++) if (SPECS[i].key === k) return SPECS[i].label; return k; }

  var form = $('#form-rdv'), stage = $('.stage'), nextBtn = $('[data-next]'), backBtn = $('[data-back]'), submitBtn = $('#submit');
  var msg = $('#form-msg'), slotsBox = $('#slots'), daysBox = $('[data-days]'), dateIn = $('#date');

  // Étape 1 : choix des soins (générés depuis la liste des soins de la page)
  var specBox = $('[data-spec-choices]');
  function renderSpecChoices() {
    specBox.innerHTML = '';
    SPECS.forEach(function (s) {
      var lab = el('label', 'choice'), inp = el('input'), sp = el('span', '', s.label);
      inp.type = 'radio'; inp.name = 'specialite'; inp.value = s.key; inp.checked = s.key === state.specialite;
      inp.addEventListener('change', function () { state.specialite = s.key; state.heure = ''; setError('specialite', false); updateRecap(); });
      lab.appendChild(inp); lab.appendChild(sp); specBox.appendChild(lab);
    });
  }
  renderSpecChoices();
  $$('input[name="categorie"]').forEach(function (r) { r.addEventListener('change', function () { state.categorie = r.value; setError('categorie', false); updateRecap(); }); });

  function goStep(n, back, quiet) {
    state.step = n;
    $$('.step', form).forEach(function (f) {
      var on = +f.getAttribute('data-step') === n;
      f.hidden = !on;
      f.classList.remove('is-entering', 'is-back');
      if (on) { void f.offsetWidth; f.classList.add('is-entering'); if (back) f.classList.add('is-back'); }
    });
    backBtn.hidden = n === 1;
    nextBtn.hidden = n === 5;
    submitBtn.hidden = n !== 5;
    showMsg('');
    $$('[data-progress] li').forEach(function (li, i) {
      li.classList.toggle('is-current', i + 1 === n);
      li.classList.toggle('is-done', i + 1 < n);
      if (i + 1 === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    if (n === 3) { renderDays(); if (state.date) loadSlots(); else setSlotsMessage(T.pickDay); }
    if (n === 5) renderSummary();
    var legend = $('.step[data-step="' + n + '"] legend', form);
    if (quiet) return;
    if (legend) { legend.setAttribute('tabindex', '-1'); legend.focus({ preventScroll: true }); }
    if (stage.getBoundingClientRect().top < 0) stage.scrollIntoView({ block: 'start' });
  }

  function validateStep(n) {
    if (n === 1) { var ok1 = !!state.specialite; setError('specialite', !ok1); return ok1; }
    if (n === 2) { var ok2 = !!state.categorie; setError('categorie', !ok2); return ok2; }
    if (n === 3) { var ok3 = !!(state.date && state.heure); setError('heure', !ok3); if (!ok3) slotsBox.focus(); return ok3; }
    if (n === 4) {
      var bad = [];
      if (!NAME_RE.test(clean(form.elements.prenom.value))) bad.push('prenom');
      if (!NAME_RE.test(clean(form.elements.nom.value))) bad.push('nom');
      if (!normPhone(form.elements.telephone.value)) bad.push('telephone');
      ['prenom', 'nom', 'telephone'].forEach(function (f) { setError(f, bad.indexOf(f) >= 0); });
      if (bad.length) form.elements[bad[0]].focus();
      updateRecap();
      return !bad.length;
    }
    return true;
  }
  nextBtn.addEventListener('click', function () { if (validateStep(state.step)) goStep(state.step + 1); });
  backBtn.addEventListener('click', function () { goStep(state.step - 1, true); });

  /* Validation côté navigateur (confort) — le serveur revalide tout. */
  var NAME_RE = /^[\p{L}][\p{L}\p{M}\s'’.\-]{0,58}[\p{L}\p{M}.]$/u;
  function clean(v) { return String(v || '').trim().replace(/\s+/g, ' '); }
  function normPhone(v) {
    var s = String(v || '').replace(/[\s.\-()\/]/g, '');
    if (/^\+213/.test(s)) s = '0' + s.slice(4); else if (/^00213/.test(s)) s = '0' + s.slice(5);
    return /^0[567]\d{8}$/.test(s) || /^0[2-4]\d{7}$/.test(s) ? s : null;
  }
  function setError(name, on) {
    var e = $('#err-' + name);
    if (e) e.hidden = !on;
    var f = form.elements[name];
    if (f && f.setAttribute) { f.setAttribute('aria-invalid', on ? 'true' : 'false'); if (e) f.setAttribute('aria-describedby', 'err-' + name); }
  }
  ['prenom', 'nom', 'telephone'].forEach(function (n) { form.elements[n].addEventListener('input', function () { setError(n, false); }); });
  $('#consentement').addEventListener('change', function () { setError('consentement', false); });
  function showMsg(t) { msg.textContent = t; msg.hidden = !t; }

  /* Récapitulatif vivant (colonne de gauche) */
  function updateRecap() {
    var r = {
      specialite: state.specialite ? specLabel(state.specialite) : '',
      categorie: state.categorie ? (state.categorie === 'Enfant' ? T.child : T.adult) : '',
      quand: state.date && state.heure ? relDate(state.date) + T.at + state.heure : '',
      contact: normPhone(form.elements.telephone.value) ? clean(form.elements.prenom.value) : ''
    };
    $$('[data-recap]').forEach(function (e) { e.textContent = r[e.getAttribute('data-recap')] || ''; });
  }

  /* Étape 3 : bande des jours + créneaux */
  function dayProblem(d) {
    var today = state.today || algiersNow().date;
    if (!d || d < today) return T.errors.DATE_PASSEE;
    if (state.maxDate && d > state.maxDate) return T.errors.DATE_TROP_LOINTAINE;
    if (state.fermes.indexOf(d) >= 0) return T.exceptional;
    if (!HOURS[weekdayOf(d)]) return T.closedDay;
    return null;
  }
  function renderDays() {
    var today = state.today || algiersNow().date;
    daysBox.innerHTML = '';
    for (var i = 0; i < 14; i++) {
      var d = addDays(today, i), a = d.split('-');
      var lab = el('label', 'day'), inp = el('input'), sp = el('span');
      inp.type = 'radio'; inp.name = 'jour'; inp.value = d; inp.checked = d === state.date;
      inp.disabled = !!dayProblem(d);
      inp.setAttribute('aria-label', longDate(d));
      sp.appendChild(el('small', '', i === 0 ? T.today : (i === 1 ? T.tomorrow : T.daysShort[weekdayOf(d)])));
      sp.appendChild(el('b', '', String(+a[2])));
      sp.appendChild(el('small', '', T.monthsShort[+a[1] - 1]));
      inp.addEventListener('change', (function (dd) { return function () { selectDate(dd); }; })(d));
      lab.appendChild(inp); lab.appendChild(sp); daysBox.appendChild(lab);
    }
  }
  function selectDate(d) {
    state.date = d; state.heure = '';
    dateIn.value = d;
    $$('input[name="jour"]', daysBox).forEach(function (r) { r.checked = r.value === d; });
    setError('heure', false); updateRecap(); loadSlots();
  }
  dateIn.addEventListener('change', function () { if (dateIn.value) selectDate(dateIn.value); });

  function setSlotsMessage(text) { slotsBox.innerHTML = ''; slotsBox.appendChild(el('p', 'muted-box', text)); }
  var slotsReq = 0;
  function loadSlots() {
    if (!state.specialite) { setSlotsMessage(T.pickSpecFirst); return; }
    var pb = dayProblem(state.date);
    if (pb) { setSlotsMessage(pb); return; }
    if (!API) return;
    var req = ++slotsReq;
    setSlotsMessage(T.searching);
    api({ action: 'slots', date: state.date, specialite: state.specialite }).then(function (r) {
      if (req !== slotsReq) return;
      if (!r.ok) { setSlotsMessage(T.errors[r.error] || T.errors.DEFAUT); return; }
      if (!r.slots.length) { setSlotsMessage(T.noSlots); return; }
      renderSlots(r.slots);
    }).catch(function () { if (req === slotsReq) setSlotsMessage(T.errors.RESEAU); });
  }
  function renderSlots(slots) {
    slotsBox.innerHTML = '';
    var groups = [function (h) { return h < '12:00'; }, function (h) { return h >= '12:00' && h < '17:00'; }, function (h) { return h >= '17:00'; }];
    var stillThere = false;
    groups.forEach(function (fn, gi) {
      var list = slots.filter(function (s) { return fn(s.heure); });
      if (!list.length) return;
      var g = el('div', 'slots__group'); g.appendChild(el('h4', '', T.groups[gi]));
      var ul = el('div', 'slots__list');
      list.forEach(function (s) {
        var lab = el('label', 'slot'), inp = el('input'), sp = el('span', '', s.heure);
        inp.type = 'radio'; inp.name = 'heure'; inp.value = s.heure;
        inp.setAttribute('aria-label', s.heure + T.endsAround + s.fin);
        if (s.heure === state.heure) { inp.checked = true; stillThere = true; state.fin = s.fin; }
        inp.addEventListener('change', function () { state.heure = s.heure; state.fin = s.fin; setError('heure', false); updateRecap(); });
        lab.appendChild(inp); lab.appendChild(sp); ul.appendChild(lab);
      });
      g.appendChild(ul); slotsBox.appendChild(g);
    });
    if (!stillThere && state.heure) { state.heure = ''; updateRecap(); }
  }

  /* Étape 5 : récapitulatif */
  function renderSummary() {
    var box = $('[data-summary]'); box.innerHTML = '';
    [[T.sumSpec, specLabel(state.specialite), 1], [T.sumCat, state.categorie === 'Enfant' ? T.child : T.adult, 2],
     [T.sumWhen, longDate(state.date) + T.at + state.heure, 3],
     [T.sumName, clean(form.elements.prenom.value) + ' ' + clean(form.elements.nom.value), 4],
     [T.sumTel, clean(form.elements.telephone.value), 4]].forEach(function (row) {
      var d = el('div'); d.appendChild(el('dt', '', row[0]));
      var dd = el('dd', '', row[1]); if (row[0] === T.sumTel) dd.setAttribute('dir', 'ltr');
      d.appendChild(dd);
      var b = el('button', '', T.edit); b.type = 'button'; b.setAttribute('aria-label', T.edit + ' : ' + row[0]);
      b.addEventListener('click', function () { goStep(row[2], true); });
      d.appendChild(b); box.appendChild(d);
    });
  }

  /* Envoi : un seul geste */
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (state.step !== 5) { nextBtn.click(); return; }
    if (!$('#consentement').checked) { setError('consentement', true); $('#consentement').focus(); return; }
    var body = {
      action: 'book', specialite: state.specialite, categorie: state.categorie, date: state.date, heure: state.heure,
      prenom: clean(form.elements.prenom.value), nom: clean(form.elements.nom.value), telephone: clean(form.elements.telephone.value),
      consentement: true, website: form.elements.website.value
    };
    submitBtn.disabled = true; submitBtn.textContent = T.sending; showMsg('');
    api(null, body).then(function (r) {
      if (r.ok) return success(r);
      if (r.error === 'CRENEAU_INDISPONIBLE') { state.heure = ''; goStep(3, true); showMsg(T.errors.CRENEAU_INDISPONIBLE); return; }
      if (r.error === 'CHAMPS_INVALIDES' && r.champs) {
        r.champs.forEach(function (c) { setError(c, true); });
        var map = { specialite: 1, categorie: 2, date: 3, heure: 3, prenom: 4, nom: 4, telephone: 4 };
        var s = r.champs.map(function (c) { return map[c]; }).filter(Boolean).sort()[0];
        if (s) { goStep(s, true); r.champs.forEach(function (c) { setError(c, true); }); }
      }
      showMsg(T.errors[r.error] || T.errors.DEFAUT);
    }).catch(function () { showMsg(T.errors.RESEAU); })
      .then(function () { submitBtn.disabled = false; submitBtn.textContent = T.send; });
  });

  function success(r) {
    $('#success-id').textContent = r.id;
    $('[data-success-recap]').textContent = specLabel(state.specialite) + ' — ' + longDate(r.date) + T.at + r.heure;
    form.hidden = true;
    var s = $('#success'); s.hidden = false; s.focus();
    $$('[data-progress] li').forEach(function (li) { li.classList.add('is-done'); li.classList.remove('is-current'); });
  }
  $('#new-request').addEventListener('click', function () {
    form.reset();
    state.specialite = state.categorie = state.date = state.heure = '';
    renderSpecChoices(); updateRecap();
    $('#success').hidden = true; form.hidden = false; goStep(1);
  });

  /* Entrées depuis la page : « Demander ce soin » et créneaux de la persienne */
  var bookingOff = false;
  function startBooking(spec, date, heure) {
    if (bookingOff) return;
    state.specialite = spec; renderSpecChoices();
    if (date) { state.date = date; state.heure = heure || ''; dateIn.value = date; }
    updateRecap();
    goStep(state.categorie ? (date ? 4 : 3) : 2);
  }
  $$('[data-service]').forEach(function (a) {
    a.addEventListener('click', function () { startBooking(a.getAttribute('data-service')); });
  });

  /* ---------- Persienne du hero : prochains créneaux libres ---------- */
  var heroSpec = $('#hero-spec'), heroSlots = $('[data-hero-slots]');
  SPECS.forEach(function (s) { var o = el('option', '', s.label); o.value = s.key; heroSpec.appendChild(o); });
  heroSpec.value = 'soins';
  function heroMessage(text) {
    heroSlots.innerHTML = '';
    var p = el('p', 'shutter__empty', text);
    var a = el('a', '', '0551 34 07 01'); a.href = 'tel:+213551340701'; a.setAttribute('dir', 'ltr');
    p.appendChild(a); p.appendChild(document.createTextNode('.'));
    heroSlots.appendChild(p);
  }
  var heroReq = 0;
  function loadHeroSlots() {
    if (!API) { heroMessage(T.heroNoApi); return; }
    var spec = heroSpec.value, req = ++heroReq, found = [], today = state.today || algiersNow().date;
    heroSlots.innerHTML = ''; heroSlots.appendChild(el('p', 'shutter__empty', T.searching));
    var days = [];
    for (var i = 0; i < 10; i++) { var d = addDays(today, i); if (!dayProblem(d)) days.push(d); }
    (function next(k) {
      if (req !== heroReq) return;
      if (found.length >= 3 || k >= days.length) return showHero(found, spec);
      api({ action: 'slots', date: days[k], specialite: spec }).then(function (r) {
        if (r.ok) r.slots.slice(0, 3 - found.length).forEach(function (s) { found.push({ date: days[k], heure: s.heure }); });
        next(k + 1);
      }).catch(function () { if (req === heroReq) heroMessage(T.heroError); });
    })(0);
  }
  function showHero(found, spec) {
    if (!found.length) { heroMessage(T.heroNone); return; }
    heroSlots.innerHTML = '';
    found.forEach(function (f) {
      var b = el('button', 'slat'); b.type = 'button';
      b.appendChild(el('span', 'slat__day', relDate(f.date)));
      var t = el('time', '', f.heure); t.setAttribute('datetime', f.date + 'T' + f.heure); b.appendChild(t);
      b.setAttribute('aria-label', specLabel(spec) + ', ' + longDate(f.date) + T.at + f.heure);
      b.addEventListener('click', function () {
        startBooking(spec, f.date, f.heure);
        $('#rendez-vous').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
      heroSlots.appendChild(b);
    });
  }
  heroSpec.addEventListener('change', loadHeroSlots);

  /* ---------- Carte à la demande ---------- */
  $('#load-map').addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = 'https://maps.google.com/maps?q=' + encodeURIComponent('Warda Dental Clinic, Bouchaoui 3, Chéraga, Alger') + '&output=embed&hl=' + LANG;
    f.title = T.mapTitle; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
    var box = $('#map .arch'); box.innerHTML = ''; box.appendChild(f);
  });

  /* ---------- Démarrage ---------- */
  function disableBooking(html) {
    bookingOff = true;
    var n = $('[data-api-notice]'); n.innerHTML = html; n.hidden = false;
    $$('input, button', form).forEach(function (x) { x.disabled = true; });
  }
  var now0 = algiersNow();
  state.today = now0.date; state.maxDate = addDays(now0.date, 60);
  dateIn.min = state.today; dateIn.max = state.maxDate;
  goStep(1, false, true);
  if (!API) { disableBooking(T.noApi); heroMessage(T.heroNoApi); return; }
  api({ action: 'config' }).then(function (c) {
    if (!c.ok) throw new Error(c.error);
    state.config = c; state.today = c.aujourdhui; state.maxDate = c.maxDate; state.fermes = c.joursFermes || [];
    dateIn.min = c.aujourdhui; dateIn.max = c.maxDate;
    var active = {}; c.specialites.forEach(function (s) { active[s.key] = true; });
    SPECS = SPECS.filter(function (s) { return active[s.key]; });
    renderSpecChoices();
    $$('option', heroSpec).forEach(function (o) { if (!active[o.value]) o.remove(); });
    if (!active[heroSpec.value] && heroSpec.options.length) heroSpec.selectedIndex = 0;
    c.horaires.forEach(function (h, i) { HOURS[i] = h.ouvert ? [toMin(h.ouverture), toMin(h.fermeture)] : null; });
    renderOpenNow(); renderHours();
    loadHeroSlots();
  }).catch(function () { disableBooking(T.apiDown); heroMessage(T.heroError); });
})();
