(function () {
  'use strict';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Every new page opens at the top unless the link points to a section */
  if (!window.location.hash) {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    window.addEventListener('pageshow', function (e) { if (!e.persisted && !window.location.hash) window.scrollTo(0, 0); });
  }

  /* Mobile menu */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('primary-nav');
  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
  }

  /* Dropdown submenus */
  var triggers = Array.prototype.slice.call(document.querySelectorAll('.nav-trigger'));
  function closeAll(except) {
    triggers.forEach(function (t) {
      if (t === except) return;
      t.setAttribute('aria-expanded', 'false');
      var m = document.getElementById(t.getAttribute('aria-controls'));
      if (m) m.classList.remove('is-open');
    });
  }
  triggers.forEach(function (t) {
    var menu = document.getElementById(t.getAttribute('aria-controls'));
    t.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = t.getAttribute('aria-expanded') !== 'true';
      closeAll(t);
      t.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (menu) menu.classList.toggle('is-open', open);
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.nav-list')) closeAll();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openTrigger = triggers.filter(function (t) { return t.getAttribute('aria-expanded') === 'true'; })[0];
    closeAll();
    if (openTrigger) { openTrigger.focus(); return; }
    if (nav && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 1180 && nav && nav.classList.contains('is-open')) setMenu(false);
  });

  /* Tally: fills one day at a time on the home page, once */
  var live = document.querySelector('[data-tally-live]');
  if (live) {
    var days = live.querySelectorAll('.tally__day');
    var count = live.querySelector('.tally__count');
    var total = days.length;
    if (!reduceMotion) {
      for (var i = 0; i < total; i++) days[i].classList.remove('is-done');
      if (count) count.textContent = 'Day 0 of ' + total;
      var n = 0;
      var tick = function () {
        if (n >= total) return;
        days[n].classList.add('is-done');
        n++;
        if (count) count.textContent = 'Day ' + n + ' of ' + total;
        window.setTimeout(tick, n < 5 ? 140 : 55);
      };
      window.setTimeout(tick, 500);
    }
  }

  /* Contact form: preselect the enquiry type and show server errors */
  var form = document.querySelector('[data-contact-form]');
  if (form) {
    var params = new URLSearchParams(window.location.search);
    [['interest', 'interest'], ['session', 'session']].forEach(function (pair) {
      var wanted = params.get(pair[0]);
      var select = form.querySelector('select[name="' + pair[1] + '"]');
      if (!wanted || !select) return;
      for (var j = 0; j < select.options.length; j++) {
        if (select.options[j].value === wanted || select.options[j].getAttribute('data-key') === wanted) { select.selectedIndex = j; break; }
      }
    });
    var notice = document.querySelector('[data-form-error]');
    var messages = {
        missing: 'Add your name, a valid email address and a message, then send it again.',
        mail: 'The message did not go through on our side. Email a.barnabas@abconsulting.ng directly or call +234 906 988 8620.',
        spam: 'The form could not be sent. Wait a few seconds and try again.'
      };
    if (params.get('status') === 'error' && notice) {
      var reason = params.get('reason');
      notice.textContent = messages[reason] || messages.mail;
      notice.hidden = false;
      notice.setAttribute('tabindex', '-1');
      notice.focus();
    }
    var isBooking = (form.querySelector('input[name="form_type"]') || {}).value === 'booking';
    form.addEventListener('submit', function (e) {
      /* Formspree: send in the background, then show our own thank-you page */
      if (form.action.indexOf('formspree.io') === -1 || !window.fetch) return;
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = 'Sending'; }
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error('status ' + r.status);
          window.location.href = 'thank-you.html' + (isBooking ? '?type=booking' : '');
        })
        .catch(function () {
          if (btn) { btn.disabled = false; btn.textContent = isBooking ? 'Send booking request' : 'Send message'; }
          if (notice) { notice.textContent = messages.mail; notice.hidden = false; notice.setAttribute('tabindex', '-1'); notice.focus(); }
        });
    });
  }

  /* Copy buttons (bios) */
  Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), function (btn) {
    btn.addEventListener('click', function () {
      var target = document.getElementById(btn.getAttribute('data-copy'));
      if (!target) return;
      var text = target.innerText.trim();
      var done = function () {
        var label = btn.textContent;
        btn.setAttribute('data-copied', 'true');
        btn.textContent = 'Copied';
        window.setTimeout(function () { btn.removeAttribute('data-copied'); btn.textContent = label; }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { selectText(target); });
      } else { selectText(target); }
    });
  });
  function selectText(el) {
    var r = document.createRange(); r.selectNodeContents(el);
    var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
  }

  /* Thank-you page wording for booking requests */
  if (new URLSearchParams(window.location.search).get('type') === 'booking') {
    var t = document.querySelector('[data-thanks-title]');
    var b = document.querySelector('[data-thanks-body]');
    if (t) t.textContent = 'Booking request received.';
    if (b) b.textContent = 'We will confirm your session time by email or WhatsApp within 24 hours. While you wait, read the latest Friday letter or join the community.';
  }

  /* Lecture count: 6 lectures as of the October 2026 lecture.
     A new lecture streams on the last Sunday of each month, so the count goes up by one
     the day after each last Sunday (Lagos time). To switch to Saturdays, set LECTURE_DAY to 6. */
  var LECTURE_BASE = 6, BASE_YEAR = 2026, BASE_MONTH = 9 /* October, counted from 0 */, LECTURE_DAY = 0;
  function lectureCount(now) {
    var lagos = new Date(now.getTime() + 60 * 60 * 1000); // UTC+1
    var count = LECTURE_BASE;
    var y = BASE_YEAR, m = BASE_MONTH + 1;
    while (true) {
      if (m > 11) { m = 0; y++; }
      var last = new Date(Date.UTC(y, m + 1, 0));
      while (last.getUTCDay() !== LECTURE_DAY) last.setUTCDate(last.getUTCDate() - 1);
      var dayAfter = Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), last.getUTCDate() + 1);
      if (lagos.getTime() < dayAfter) break;
      count++; m++;
    }
    return count;
  }
  window.ABC_lectureCount = lectureCount;
  var lc = lectureCount(new Date());
  Array.prototype.forEach.call(document.querySelectorAll('[data-lecture-count]'), function (el) { el.textContent = lc; });

  /* Footer year */
  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
