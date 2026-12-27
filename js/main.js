/* Warda Dental Clinique — interactions (FR / AR). Le serveur Apps Script reste la source de vérité. */
(function () {
  'use strict';

  var TZ = 'Africa/Algiers';
  var API = (window.WARDA_CONFIG && window.WARDA_CONFIG.apiUrl) || '';
  var LANG = document.documentElement.lang === 'ar' ? 'ar' : 'fr';
  var MOTION = !matchMedia('(prefers-reduced-motion: reduce)').matches;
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
      pickSpecFirst: 'Choisissez d\'abord un soin (rubrique 1).',
      pickDay: 'Choisissez un jour pour voir les créneaux libres.',
      noSlots: 'Plus aucun créneau libre ce jour-là pour ce soin. Essayez un autre jour.',
      closedDay: 'La clinique est fermée ce jour-là. Choisissez un autre jour.',
      exceptional: 'La clinique est exceptionnellement fermée ce jour-là.',
      groups: ['Matin', 'Après-midi', 'Soir'],
      endsAround: ', fin prévue vers ',
      at: ' à ',
      adult: 'Adulte', child: 'Enfant',
      sumSpec: 'Soin', sumCat: 'Patient', sumWhen: 'Date et heure', sumName: 'Nom', sumTel: 'Téléphone', notChosen: 'À compléter',
      sending: 'Envoi en cours…', send: 'Envoyer ma demande',
      mapTitle: 'Carte : Warda Dental Clinique, Bouchaoui 3, Chéraga',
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
      pickSpecFirst: 'اختاروا العلاج أولًا (القسم 1).',
      pickDay: 'اختاروا يومًا لعرض المواعيد المتاحة.',
      noSlots: 'لم يعد هناك موعد متاح في هذا اليوم لهذا العلاج. جرّبوا يومًا آخر.',
      closedDay: 'العيادة مغلقة في هذا اليوم. اختاروا يومًا آخر.',
      exceptional: 'العيادة مغلقة استثنائيًا في هذا اليوم.',
      groups: ['صباحًا', 'بعد الظهر', 'مساءً'],
      endsAround: '، ينتهي حوالي ',
      at: ' على الساعة ',
      adult: 'بالغ', child: 'طفل',
      sumSpec: 'العلاج', sumCat: 'المريض', sumWhen: 'التاريخ والوقت', sumName: 'الاسم', sumTel: 'الهاتف', notChosen: 'لم يُحدَّد بعد',
      sending: 'جارٍ الإرسال…', send: 'إرسال طلبي',
      mapTitle: 'خريطة: عيادة وردة لطب الأسنان، بوشاوي 3، الشراقة',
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
  function hhmm(m) { return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }

  /* ---------- En-tête, barre de lecture, profondeur des photos ---------- */
  var header = $('.header'), burger = $('.burger'), nav = $('#nav'), bar = $('.progressbar');
  burger.addEventListener('click', function () {
    var open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); }); });
  var parallax = MOTION ? $$('[data-parallax]') : [];
  var ticking = false, course = 0;
  function mesurerCourse() { course = document.documentElement.scrollHeight - innerHeight; }
  if ('ResizeObserver' in window) new ResizeObserver(mesurerCourse).observe(document.body);
  addEventListener('resize', mesurerCourse); mesurerCourse();
  function onScroll() {
    ticking = false;
    var y = scrollY, h = course;
    header.classList.toggle('is-scrolled', y > 8);
    if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h).toFixed(4) : 0) + ')';
    if (innerWidth >= 900) {
      parallax.forEach(function (img) {
        var r = img.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        var k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // -1 … 1
        img.style.transform = 'translate3d(0,' + (k * -4).toFixed(2) + '%,0)';
      });
    }
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  $$('[data-year]').forEach(function (e) { e.textContent = algiersNow().date.slice(0, 4); });

  /* ---------- Ouvert maintenant + horaires ---------- */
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
    var scale = el('div', 'hours__scale'); scale.setAttribute('aria-hidden', 'true');
    scale.appendChild(el('span', '', ''));
    var ticks = el('div');
    ['08:00', '12:00', '16:00', '21:00'].forEach(function (t) { ticks.appendChild(el('span', '', t)); });
    scale.appendChild(ticks); box.appendChild(scale);
    var today = algiersNow().weekday;
    [0, 1, 2, 3, 4, 5, 6].forEach(function (i) {
      var row = el('div', 'hours__row' + (i === today ? ' is-today' : ''));
      row.appendChild(el('dt', '', T.days[i]));
      var dd = el('dd'), h = HOURS[i];
      if (h) {
        var b = el('span', 'hours__bar', hhmm(h[0]) + ' – ' + hhmm(h[1]));
        b.style.left = ((h[0] - START) / SPAN * 100) + '%';
        b.style.width = ((h[1] - h[0]) / SPAN * 100) + '%';
        dd.appendChild(b);
      } else dd.appendChild(el('span', 'hours__closed', T.closed));
      row.appendChild(dd); box.appendChild(row);
    });
  }
  renderOpenNow(); renderHours();
  setInterval(renderOpenNow, 60000);

  /* ---------- Apparitions au défilement ---------- */
  var watched = $$('[data-reveal], [data-hours], [data-observe]');
  if ('IntersectionObserver' in window && document.documentElement.classList.contains('js-motion')) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    watched.forEach(function (n) { io.observe(n); });
  } else watched.forEach(function (n) { n.classList.add('is-in'); });

  /* ---------- Spécialités (lues dans la page) ---------- */
  var SPECS = $$('.soin').map(function (li) { return { key: li.getAttribute('data-key'), label: $('.soin__name', li).textContent }; });
  function specLabel(k) { for (var i = 0; i < SPECS.length; i++) if (SPECS[i].key === k) return SPECS[i].label; return k; }

  /* ---------- API ---------- */
  function api(params, body) {
    var url = API + (API.indexOf('?') >= 0 ? '&' : '?') + new URLSearchParams(params || {}).toString();
    var opts = body ? { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'text/plain;charset=utf-8' } } : {};
    return fetch(body ? API : url, opts).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }

  /* ---------- Formulaire (une seule page, cinq rubriques) ---------- */
  var state = { specialite: '', categorie: '', date: '', heure: '', fin: '', today: '', maxDate: '', fermes: [] };
  var form = $('#form-rdv'), submitBtn = $('#submit'), msg = $('#form-msg');
  var slotsBox = $('#slots'), daysBox = $('[data-days]'), dateIn = $('#date'), specBox = $('[data-spec-choices]');
  var NAME_RE = /^[\p{L}][\p{L}\p{M}\s'’.\-]{0,58}[\p{L}\p{M}.]$/u;
  function clean(v) { return String(v || '').trim().replace(/\s+/g, ' '); }
  function normPhone(v) {
    var s = String(v || '').replace(/[\s.\-()\/]/g, '');
    if (/^\+213/.test(s)) s = '0' + s.slice(4); else if (/^00213/.test(s)) s = '0' + s.slice(5);
    return /^0[567]\d{8}$/.test(s) || /^0[2-4]\d{7}$/.test(s) ? s : null;
  }
  function setError(name, on) {
    var e = $('#err-' + name); if (e) e.hidden = !on;
    var f = form.elements[name];
    if (f && f.setAttribute) { f.setAttribute('aria-invalid', on ? 'true' : 'false'); if (e) f.setAttribute('aria-describedby', 'err-' + name); }
  }
  function showMsg(t) { msg.textContent = t; msg.hidden = !t; }

  function renderSpecChoices() {
    specBox.innerHTML = '';
    SPECS.forEach(function (s) {
      var lab = el('label', 'choice'), inp = el('input'), sp = el('span', '', s.label);
      inp.type = 'radio'; inp.name = 'specialite'; inp.value = s.key; inp.checked = s.key === state.specialite;
      inp.addEventListener('change', function () { state.specialite = s.key; state.heure = ''; setError('specialite', false); update(); if (state.date) loadSlots(); });
      lab.appendChild(inp); lab.appendChild(sp); specBox.appendChild(lab);
    });
  }
  $$('input[name="categorie"]').forEach(function (r) { r.addEventListener('change', function () { state.categorie = r.value; setError('categorie', false); update(); }); });
  ['prenom', 'nom', 'telephone'].forEach(function (n) { form.elements[n].addEventListener('input', function () { setError(n, false); update(); }); });
  $('#consentement').addEventListener('change', function () { setError('consentement', false); update(); });

  /* Récapitulatif vivant : colonne de gauche + rubrique 5 */
  function update() {
    var tel = normPhone(form.elements.telephone.value);
    var name = clean(form.elements.prenom.value + ' ' + form.elements.nom.value);
    var r = {
      specialite: state.specialite ? specLabel(state.specialite) : '',
      categorie: state.categorie ? (state.categorie === 'Enfant' ? T.child : T.adult) : '',
      quand: state.date && state.heure ? relDate(state.date) + T.at + state.heure : '',
      contact: tel && clean(form.elements.prenom.value) ? clean(form.elements.prenom.value) : ''
    };
    $$('[data-recap]').forEach(function (e) { e.textContent = r[e.getAttribute('data-recap')] || ''; });
    var done = [!!r.specialite, !!r.categorie, !!r.quand, !!r.contact && !!clean(form.elements.nom.value), $('#consentement').checked];
    $$('[data-progress] li').forEach(function (li, i) { li.classList.toggle('is-done', done[i]); });
    $$('.step', form).forEach(function (f, i) { f.classList.toggle('is-done', done[i]); });
    var box = $('[data-summary]'); box.innerHTML = '';
    [[T.sumSpec, r.specialite], [T.sumCat, r.categorie], [T.sumWhen, state.date && state.heure ? longDate(state.date) + T.at + state.heure : ''],
     [T.sumName, name], [T.sumTel, tel ? clean(form.elements.telephone.value) : '']].forEach(function (row) {
      var d = el('div'); d.appendChild(el('dt', '', row[0]));
      var dd = el('dd', row[1] ? '' : 'is-empty', row[1] || T.notChosen);
      if (row[0] === T.sumTel && row[1]) dd.setAttribute('dir', 'ltr');
      d.appendChild(dd); box.appendChild(d);
    });
  }

  function validateAll() {
    var bad = [];
    if (!state.specialite) bad.push('specialite');
    if (!state.categorie) bad.push('categorie');
    if (!(state.date && state.heure)) bad.push('heure');
    if (!NAME_RE.test(clean(form.elements.prenom.value))) bad.push('prenom');
    if (!NAME_RE.test(clean(form.elements.nom.value))) bad.push('nom');
    if (!normPhone(form.elements.telephone.value)) bad.push('telephone');
    if (!$('#consentement').checked) bad.push('consentement');
    ['specialite', 'categorie', 'heure', 'prenom', 'nom', 'telephone', 'consentement'].forEach(function (f) { setError(f, bad.indexOf(f) >= 0); });
    if (bad.length) focusField(bad[0]);
    return bad;
  }
  function focusField(name) {
    var target = { specialite: $('input[name="specialite"]'), categorie: $('input[name="categorie"]'), heure: slotsBox, date: slotsBox, consentement: $('#consentement') }[name] || form.elements[name];
    if (!target) return;
    var box = target.closest('.step') || target;
    box.scrollIntoView({ block: 'start', behavior: MOTION ? 'smooth' : 'auto' });
    target.focus({ preventScroll: true });
    flash(box);
  }
  function flash(node) { if (!MOTION || !node) return; node.classList.remove('step-flash'); void node.offsetWidth; node.classList.add('step-flash'); }

  /* Jours et créneaux */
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
    state.date = d; state.heure = ''; dateIn.value = d;
    $$('input[name="jour"]', daysBox).forEach(function (r) { r.checked = r.value === d; });
    setError('heure', false); update(); loadSlots();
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
        inp.addEventListener('change', function () { state.heure = s.heure; state.fin = s.fin; setError('heure', false); update(); });
        lab.appendChild(inp); lab.appendChild(sp); ul.appendChild(lab);
      });
      g.appendChild(ul); slotsBox.appendChild(g);
    });
    if (!stillThere && state.heure) { state.heure = ''; update(); }
  }

  /* Envoi : un seul bouton */
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    showMsg('');
    if (validateAll().length) return;
    var body = {
      action: 'book', specialite: state.specialite, categorie: state.categorie, date: state.date, heure: state.heure,
      prenom: clean(form.elements.prenom.value), nom: clean(form.elements.nom.value), telephone: clean(form.elements.telephone.value),
      consentement: true, website: form.elements.website.value
    };
    submitBtn.disabled = true; submitBtn.textContent = T.sending;
    api(null, body).then(function (r) {
      if (r.ok) return success(r);
      if (r.error === 'CRENEAU_INDISPONIBLE') { state.heure = ''; update(); loadSlots(); showMsg(T.errors.CRENEAU_INDISPONIBLE); focusField('heure'); return; }
      if (r.error === 'CHAMPS_INVALIDES' && r.champs) { r.champs.forEach(function (c) { setError(c, true); }); focusField(r.champs[0]); }
      showMsg(T.errors[r.error] || T.errors.DEFAUT);
    }).catch(function () { showMsg(T.errors.RESEAU); })
      .then(function () { submitBtn.disabled = false; submitBtn.textContent = T.send; });
  });
  function success(r) {
    $('#success-id').textContent = r.id;
    $('[data-success-recap]').textContent = specLabel(state.specialite) + ' — ' + longDate(r.date) + T.at + r.heure;
    form.hidden = true;
    var s = $('#success'); s.hidden = false; s.focus({ preventScroll: true });
    s.scrollIntoView({ block: 'center', behavior: MOTION ? 'smooth' : 'auto' });
    $$('[data-progress] li').forEach(function (li) { li.classList.add('is-done'); });
  }
  $('#new-request').addEventListener('click', function () {
    form.reset();
    state.specialite = state.categorie = state.date = state.heure = '';
    renderSpecChoices(); renderDays(); setSlotsMessage(T.pickDay); update();
    $('#success').hidden = true; form.hidden = false;
  });

  /* Entrées depuis la page : « Demander ce soin » et créneaux du haut de page */
  var bookingOff = false;
  function startBooking(spec, date, heure) {
    if (bookingOff) return;
    state.specialite = spec; renderSpecChoices();
    if (date) { state.date = date; state.heure = heure || ''; dateIn.value = date; renderDays(); } else state.heure = '';
    update();
    if (state.date) loadSlots();
    setTimeout(function () { flash($('.step[data-step="' + (date ? 2 : 2) + '"]')); }, 700);
  }
  $$('[data-service]').forEach(function (a) { a.addEventListener('click', function () { startBooking(a.getAttribute('data-service')); }); });

  /* ---------- Prochains créneaux (haut de page) ---------- */
  var heroSpec = $('#hero-spec'), heroSlots = $('[data-hero-slots]');
  SPECS.forEach(function (s) { var o = el('option', '', s.label); o.value = s.key; heroSpec.appendChild(o); });
  heroSpec.value = 'soins';
  function heroMessage(text) {
    heroSlots.innerHTML = '';
    var p = el('p', 'next__empty', text);
    var a = el('a', '', '0551 34 07 01'); a.href = 'tel:+213551340701'; a.setAttribute('dir', 'ltr');
    p.appendChild(a); p.appendChild(document.createTextNode('.'));
    heroSlots.appendChild(p);
  }
  function heroSkeleton() {
    heroSlots.innerHTML = '';
    heroSlots.appendChild(el('p', 'sr', T.searching));
    for (var i = 0; i < 3; i++) {
      var row = el('div', 'slat slat--attente'); row.setAttribute('aria-hidden', 'true');
      row.appendChild(el('span', 'slat__day', '\u00a0')); row.appendChild(el('time', '', '\u00a0'));
      heroSlots.appendChild(row);
    }
  }
  function heroDays() {
    var today = state.today || algiersNow().date, days = [];
    for (var i = 0; i < 10; i++) { var d = addDays(today, i); if (!dayProblem(d)) days.push(d); }
    return days;
  }
  // Ce dont dépend la recherche : si cette clé ne change pas, inutile de la relancer.
  function heroWanted() { return heroSpec.value + '|' + heroDays().join(','); }
  var heroReq = 0, heroKey = '';
  function loadHeroSlots() {
    if (!API) { heroMessage(T.heroNoApi); return; }
    if (bookingOff) { heroMessage(T.heroError); return; }
    var spec = heroSpec.value, days = heroDays(), req = ++heroReq, answers = [], asked = 0, done = false;
    heroKey = heroWanted();
    heroSkeleton();
    // Les jours sont interrogés deux par deux ; les réponses sont lues dans l'ordre des dates.
    function read() {
      if (done || req !== heroReq) return;
      var found = [], k = 0;
      for (; k < days.length && found.length < 3 && answers[k]; k++) {
        if (answers[k] === 'erreur') { done = true; heroMessage(T.heroError); return; }
        answers[k].slice(0, 3 - found.length).forEach(function (s) { found.push({ date: days[k], heure: s.heure }); });
      }
      if (found.length >= 3 || k >= days.length) { done = true; showHero(found, spec); }
      else if (k >= asked) ask();
    }
    function askDay(i) {
      api({ action: 'slots', date: days[i], specialite: spec })
        .then(function (r) { answers[i] = r.ok ? r.slots : []; }, function () { answers[i] = 'erreur'; })
        .then(read);
    }
    function ask() { for (var n = 0; n < 2 && asked < days.length; n++) askDay(asked++); }
    if (days.length) ask(); else read();
  }
  function showHero(found, spec) {
    if (!found.length) { heroMessage(T.heroNone); return; }
    heroSlots.innerHTML = '';
    found.forEach(function (f) {
      var b = el('button', 'slat'); b.type = 'button';
      b.appendChild(el('span', 'slat__day', relDate(f.date)));
      b.appendChild(document.createTextNode(' '));
      var t = el('time', '', f.heure); t.setAttribute('datetime', f.date + 'T' + f.heure); b.appendChild(t);
      b.appendChild(el('span', 'sr', ' — ' + specLabel(spec) + ', ' + longDate(f.date)));
      b.addEventListener('click', function () {
        startBooking(spec, f.date, f.heure);
        $('#rendez-vous').scrollIntoView({ behavior: MOTION ? 'smooth' : 'auto' });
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
    var box = $('#map'); box.innerHTML = ''; box.appendChild(f);
  });

  /* ---------- Démarrage ---------- */
  function disableBooking(html) {
    bookingOff = true; heroReq++; slotsReq++;
    var n = $('[data-api-notice]'); n.innerHTML = html; n.hidden = false;
    $$('input, button', form).forEach(function (x) { x.disabled = true; });
  }
  var now0 = algiersNow();
  state.today = now0.date; state.maxDate = addDays(now0.date, 60);
  dateIn.min = state.today; dateIn.max = state.maxDate;
  renderSpecChoices(); renderDays(); setSlotsMessage(T.pickDay); update();
  if (!API) { disableBooking(T.noApi); heroMessage(T.heroNoApi); return; }
  loadHeroSlots();
  api({ action: 'config' }).then(function (c) {
    if (!c.ok) throw new Error(c.error);
    var dayBefore = state.date && dayProblem(state.date);
    state.today = c.aujourdhui; state.maxDate = c.maxDate; state.fermes = c.joursFermes || [];
    dateIn.min = c.aujourdhui; dateIn.max = c.maxDate;
    var active = {}; c.specialites.forEach(function (s) { active[s.key] = true; });
    SPECS = SPECS.filter(function (s) { return active[s.key]; });
    var specGone = !!state.specialite && !active[state.specialite];
    if (specGone) state.specialite = '';
    renderSpecChoices();
    $$('option', heroSpec).forEach(function (o) { if (!active[o.value]) o.remove(); });
    if (!active[heroSpec.value] && heroSpec.options.length) heroSpec.selectedIndex = 0;
    c.horaires.forEach(function (h, i) { HOURS[i] = h.ouvert ? [toMin(h.ouverture), toMin(h.fermeture)] : null; });
    renderOpenNow(); renderHours(); renderDays();
    if (state.date && (specGone || dayBefore !== dayProblem(state.date))) { state.heure = ''; loadSlots(); }
    update();
    if (heroKey !== heroWanted()) loadHeroSlots();
  }).catch(function () { disableBooking(T.apiDown); heroMessage(T.heroError); });
})();
