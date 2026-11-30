/* Vellum — interações da página (revelar ao rolar, contadores e cards) */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Marca automaticamente os blocos que aparecem ao rolar
  var auto = '.band h2, .band .intro, .band .eyebrow, .band .ph, .espfoto, .card, .steps li, .checks li, .faq, .nap, .ctain, .stats .statsin';
  document.querySelectorAll(auto).forEach(function (el) {
    if (el.hasAttribute('data-reveal')) return;
    var i = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.setAttribute('data-reveal', '');
    if (/^(A|LI|DETAILS)$/.test(el.tagName)) el.style.setProperty('--d', Math.min(i * 70, 420) + 'ms');
  });

  // Revela os blocos ao entrar na tela
  var items = document.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window) || reduce) {
    items.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  // Contadores animados
  var counters = document.querySelectorAll('[data-count]');
  function run(el) {
    var end = +el.getAttribute('data-count'), t0 = null, dur = 1400;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), v = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * v);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (!reduce && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { run(e.target); co.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  // Cards: brilho que segue o mouse e leve inclinação 3D
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && !reduce) {
    document.querySelectorAll('.card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', (x * 100) + '%');
        card.style.setProperty('--my', (y * 100) + '%');
        card.style.setProperty('--rx', ((0.5 - y) * 6) + 'deg');
        card.style.setProperty('--ry', ((x - 0.5) * 8) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }
})();

/* Menu compacto no celular ao rolar a página */
(function () {
  var top = document.querySelector('.top');
  if (!top) return;
  var mq = window.matchMedia('(max-width: 600px)');
  var compact = false, ticking = false;

  function measure() {
    if (!mq.matches) { document.body.style.removeProperty('--toph'); return; }
    var was = top.classList.contains('is-compact');
    top.classList.remove('is-compact');
    document.body.style.setProperty('--toph', top.offsetHeight + 'px');
    if (was) top.classList.add('is-compact');
  }
  function update() {
    ticking = false;
    var y = window.scrollY;
    var want = mq.matches && (compact ? y > 20 : y > 80);
    if (want !== compact) { compact = want; top.classList.toggle('is-compact', compact); }
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', function () { measure(); update(); });
  measure(); update();
})();
