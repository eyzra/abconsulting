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


  /* ── Motion ── */
  /* Headlines rise in word by word */
  function splitWords(el, baseDelay, step) {
    var i = 0;
    function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var parts = child.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var w = document.createElement('span'); w.className = 'w';
            var inner = document.createElement('span'); inner.textContent = part;
            inner.style.setProperty('--d', (baseDelay + i * step) + 'ms'); i++;
            w.appendChild(inner); frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && !child.classList.contains('w')) {
          walk(child);
        }
      });
    }
    walk(el);
    el.classList.add('split-ready');
    return i;
  }
  function seq(el, cls, delay) { if (!el) return; el.classList.add(cls); el.style.setProperty('--d', delay + 'ms'); }

  if (!reduceMotion) {
    var heroH1 = document.querySelector('.hero h1, .page-hero h1');
    if (heroH1) {
      var words = splitWords(heroH1, 120, 70);
      var after = 120 + words * 70 + 100;
      var isHome = !!document.querySelector('.hero');
      if (isHome) {
        seq(document.querySelector('.hero__lead'), 'load-up', after);
        seq(document.querySelector('.hero .btn-row'), 'load-up', after + 140);
        seq(document.querySelector('.hero__media .photo'), 'load-scale', 200);
        seq(document.querySelector('.hero__badge'), 'load-pop', 900);
        seq(document.querySelector('.hero__tally'), 'load-up', 700);
      } else {
        seq(document.querySelector('.page-hero .crumbs'), 'load-up', 0);
        seq(document.querySelector('.page-hero__lead'), 'load-up', after);
        seq(document.querySelector('.page-hero .btn-row'), 'load-up', after + 140);
        seq(document.querySelector('.page-hero .facts, .page-hero .better, .page-hero .tally'), 'load-right', 300);
      }
    }

    /* Boxes and text flow in as they scroll into view */
    var groups = [
      ['.section-head, .split__body, .cta-band__inner > div:first-child, .sc-intro, .prose', 'rv'],
      ['.split__media, .promo > div:last-child', 'rv rv--scale'],
      ['.door, .related a, .voice, .principle, .counter, .org, .better li, .topic, .member, .habit, .row, .steps li, .faq details, .pm__card, .bio, .kit a, .lecture, .gallery figure, .strip figure, .step, .step__card, .ticks li, .creds li, .channels li, .compare-wrap, .newsletter-embed, .aside-card, .teaser, .gauge, .cta-band .btn-row, .better__panel, .orgs, .pm__tag', 'rv']
    ];
    var seen = [];
    groups.forEach(function (g) {
      Array.prototype.forEach.call(document.querySelectorAll(g[0]), function (el) {
        if (el.closest('.hero, .page-hero, .site-header, .site-footer, [data-panel="quiz"], [data-panel="gate"], [data-panel="result"]') || seen.indexOf(el) > -1) return;
        seen.push(el);
        g[1].split(' ').forEach(function (c) { el.classList.add(c); });
        var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.tagName === el.tagName; });
        var idx = sibs.indexOf(el);
        el.style.setProperty('--d', Math.min(idx, 7) * 85 + 'ms');
      });
    });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
      seen.forEach(function (el) { io.observe(el); });
    } else {
      seen.forEach(function (el) { el.classList.add('is-in'); });
    }
  }

  /* Counters tick up from zero the first time they come into view (ease-out cubic) */
  function countUp(el) {
    var target = parseInt(el.textContent, 10);
    if (isNaN(target) || reduceMotion) return;
    var dur = 1600, startT = null;
    el.textContent = '0';
    function stepFn(ts) {
      if (!startT) startT = ts;
      var p = Math.min(1, (ts - startT) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(stepFn);
    }
    requestAnimationFrame(stepFn);
  }
  var counts = document.querySelectorAll('.count');
  if (counts.length && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { cio.unobserve(e.target); countUp(e.target); } });
    }, { threshold: 0.6 });
    Array.prototype.forEach.call(counts, function (el) { cio.observe(el); });
  }

  /* BETTER tiles that open */
  Array.prototype.forEach.call(document.querySelectorAll('[data-better]'), function (wrap) {
    var tiles = wrap.querySelectorAll('li');
    var panel = wrap.parentNode.querySelector('.better__panel');
    function open(li) {
      Array.prototype.forEach.call(tiles, function (t) {
        var on = t === li;
        t.classList.toggle('is-active', on);
        t.querySelector('button').setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var btn = li.querySelector('button');
      panel.innerHTML = '<b>' + btn.getAttribute('data-letter') + '</b><div class="swap"><strong>' + btn.getAttribute('data-name') + '</strong><p>' + btn.getAttribute('data-summary') + '</p></div><a class="btn btn--light btn--sm" href="better-framework.html#' + btn.getAttribute('data-anchor') + '">Read step ' + btn.getAttribute('data-step') + '</a>';
    }
    Array.prototype.forEach.call(tiles, function (li) {
      li.querySelector('button').addEventListener('click', function () { open(li); });
    });
    if (tiles[0]) open(tiles[0]);
  });

  /* Home scorecard teaser: switch wording, answer links carry the choice into the scorecard */
  var teaser = document.querySelector('[data-teaser]');
  if (teaser) {
    var modeBtns = teaser.querySelectorAll('[data-teaser-mode]');
    var qEl = teaser.querySelector('.teaser__q');
    Array.prototype.forEach.call(modeBtns, function (b) {
      b.addEventListener('click', function () {
        var m = b.getAttribute('data-teaser-mode');
        Array.prototype.forEach.call(modeBtns, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        qEl.textContent = qEl.getAttribute('data-' + m);
        Array.prototype.forEach.call(teaser.querySelectorAll('.teaser__scale a'), function (a) {
          a.href = 'scorecard.html?mode=' + m + '&a1=' + a.getAttribute('data-v') + '#scorecard';
        });
      });
    });
  }

  /* Footer year */
  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
