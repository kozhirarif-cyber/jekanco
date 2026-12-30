/* JEKAN Commerce Solutions website · small behaviours only */
(function () {
  var doc = document;

  /* header: smaller after the visitor scrolls */
  var header = doc.getElementById('jk-header');
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* phone menu */
  var burger = doc.getElementById('jk-burger');
  var menu = doc.getElementById('jk-mobile');
  var closeBtn = doc.getElementById('jk-mobile-close');
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    doc.body.classList.toggle('is-locked', open);
    (open ? closeBtn : burger).focus();
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(true); });
    closeBtn.addEventListener('click', function () { setMenu(false); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 960 && menu.classList.contains('is-open')) setMenu(false); });
  }

  /* arrival: each block fades in once */
  var items = doc.querySelectorAll('.jk-reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    doc.documentElement.classList.add('jk-motion');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* legal line: the second year is always the current year */
  doc.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = Math.max(2024, new Date().getFullYear());
  });

  /* contact form: checks the fields, then opens the message in WhatsApp */
  var form = doc.getElementById('jk-contact');
  if (!form) return;
  var errorBox = doc.getElementById('jk-form-error');
  var sentBox = doc.getElementById('jk-form-sent');
  var again = doc.getElementById('jk-form-again');

  function mark(el, bad) {
    el.classList.toggle('is-error', bad);
    if (bad) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }
  form.addEventListener('input', function (e) { if (e.target.classList) mark(e.target, false); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errorBox.hidden = true;
    sentBox.hidden = true;
    var first = null;
    function need(el) { var bad = !el.value.trim(); mark(el, bad); if (bad && !first) first = el; return !bad; }
    var ok = true;
    ['name', 'business', 'city'].forEach(function (n) { if (!need(form.elements[n])) ok = false; });
    var phone = form.elements.phone, email = form.elements.email;
    var reach = phone.value.trim() || email.value.trim();
    mark(phone, !reach); mark(email, !reach);
    if (!reach) { ok = false; if (!first) first = phone; }
    var role = form.querySelector('input[name="role"]:checked');
    if (!role) { ok = false; if (!first) first = form.querySelector('input[name="role"]'); }
    if (!ok) {
      errorBox.hidden = false;
      errorBox.scrollIntoView({ block: 'center' });
      if (first) first.focus({ preventScroll: true });
      return;
    }

    var lines = ['Hello JEKAN Commerce Solutions.', ''];
    function add(label, value) { if (value && value.trim()) lines.push(label + ': ' + value.trim()); }
    add('Name', form.elements.name.value);
    add('Role', role.value);
    ['business', 'kind', 'city', 'phone', 'email'].forEach(function (n) { add(form.elements[n].getAttribute('data-label'), form.elements[n].value); });
    var wants = Array.prototype.map.call(form.querySelectorAll('input[name="need"]:checked'), function (c) { return c.value; });
    add('I want to', wants.join(', '));
    add('Message', form.elements.message.value);
    add('How I heard about you', form.elements.heard.value);

    var url = 'https://wa.me/' + form.getAttribute('data-whatsapp') + '?text=' + encodeURIComponent(lines.join('\n'));
    again.href = url;
    window.open(url, '_blank', 'noopener');
    sentBox.hidden = false;
    sentBox.focus();
  });
})();
