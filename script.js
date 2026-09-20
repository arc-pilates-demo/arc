/* pilates studio ARC — 見本。送信はせず、確認画面までを動かす */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 順に出す */
  var targets = document.querySelectorAll('.sec .wrap > *, .hero-txt, .hero-img');
  if ('IntersectionObserver' in window && !reduce) {
    targets.forEach(function (el) { el.classList.add('rise'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e, i) {
        if (!e.isIntersecting) return;
        var el = e.target;
        setTimeout(function () { el.classList.add('in'); }, Math.min(i, 4) * 70);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ヒーローの弧を一度だけ描く */
  var arc = document.querySelector('.arc path');
  var dot = document.querySelector('.arc .dot');
  if (arc && !reduce) {
    var len = arc.getTotalLength();
    arc.style.strokeDasharray = len;
    arc.style.strokeDashoffset = len;
    var t0 = null;
    requestAnimationFrame(function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / 1800, 1);
      var e = 1 - Math.pow(1 - p, 3);
      arc.style.strokeDashoffset = String(len * (1 - e));
      if (dot) {
        var pt = arc.getPointAtLength(len * e);
        dot.setAttribute('cx', pt.x);
        dot.setAttribute('cy', pt.y);
        dot.style.opacity = p < 1 ? '1' : '0';
      }
      if (p < 1) requestAnimationFrame(step);
    });
  }

  /* 希望の時間帯は3つまで */
  var slots = document.getElementById('slots');
  function limitSlots() {
    if (!slots) return [];
    var boxes = Array.prototype.slice.call(slots.querySelectorAll('input'));
    var picked = boxes.filter(function (b) { return b.checked; });
    boxes.forEach(function (b) { b.disabled = !b.checked && picked.length >= 3; });
    return picked;
  }
  if (slots) slots.addEventListener('change', limitSlots);

  /* 申し込み */
  var form = document.getElementById('booking');
  var confirm = document.getElementById('confirm');
  var done = document.getElementById('done');
  var list = document.getElementById('confirmList');
  if (!form) return;

  function setErr(name, msg) {
    var p = form.querySelector('.err[data-for="' + name + '"]');
    if (p) p.textContent = msg || '';
    var field = p ? p.closest('.field') : null;
    if (field) field.classList.toggle('bad', !!msg);
  }

  function value(id) { return (document.getElementById(id).value || '').trim(); }

  function check() {
    var ok = true;
    var name = value('name');
    var tel = value('tel');
    var picked = limitSlots();

    if (!name) { setErr('name', 'お名前をご入力ください。'); ok = false; } else setErr('name', '');

    var digits = tel.replace(/[-\s()]/g, '');
    if (!digits) { setErr('tel', '電話番号をご入力ください。'); ok = false; }
    else if (!/^0\d{9,10}$/.test(digits)) { setErr('tel', '市外局番から、数字だけでご入力ください。'); ok = false; }
    else setErr('tel', '');

    if (picked.length === 0) { setErr('slot', 'ご希望の時間帯を1つ以上お選びください。'); ok = false; } else setErr('slot', '');

    return ok ? { name: name, tel: digits, slots: picked.map(function (b) { return b.value; }), memo: value('memo') } : null;
  }

  function row(dt, dd) {
    return '<dt>' + dt + '</dt><dd>' + String(dd).replace(/[&<>]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c];
    }) + '</dd>';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = check();
    if (!data) {
      var bad = form.querySelector('.field.bad input, .field.bad textarea, .field.bad');
      if (bad && bad.focus) bad.focus();
      return;
    }
    list.innerHTML = row('お名前', data.name) + row('電話番号', data.tel) +
      row('希望の時間帯', data.slots.join('\n')) + row('気になっていること', data.memo || '（未記入）');
    form.hidden = true;
    confirm.hidden = false;
    confirm.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  });

  document.getElementById('back').addEventListener('click', function () {
    confirm.hidden = true;
    form.hidden = false;
    document.getElementById('name').focus();
  });

  document.getElementById('send').addEventListener('click', function () {
    confirm.hidden = true;
    done.hidden = false;
    done.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  });

  document.getElementById('again').addEventListener('click', function () {
    done.hidden = true;
    form.hidden = false;
    form.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  });
})();
