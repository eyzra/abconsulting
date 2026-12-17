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


  /* �� Motion �� */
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
    var heroH1 = document.querySelector('.home-hero h1, .unit-hero h1, .ed-hero h1, .hero h1, .page-hero h1');
    if (heroH1) {
      var words = splitWords(heroH1, 160, 75);
      var after = 160 + words * 75 + 120;
      seq(document.querySelector('.home-hero__eyebrow, .unit-hero .crumbs, .ed-hero .crumbs, .page-hero .crumbs'), 'load-up', 0);
      seq(document.querySelector('.ed-hero__kicker'), 'load-up', 60);
      seq(document.querySelector('.home-hero__lead, .unit-hero__lead, .ed-hero__sub, .page-hero__lead'), 'load-up', after);
      seq(document.querySelector('.ed-hero__dek'), 'load-up', after + 100);
      seq(document.querySelector('.home-hero .btn-row, .unit-hero .btn-row, .page-hero .btn-row, .ed-hero .byline'), 'load-up', after + 180);
      seq(document.querySelector('.home-hero__globe'), 'load-scale', 250);
      seq(document.querySelector('.unit-hero__media, .page-hero .facts, .page-hero .better, .page-hero .tally'), 'load-right', 300);
      seq(document.querySelector('.kpis'), 'load-up', after + 260);
      var scr = document.querySelector('.home-hero .scribble');
      if (scr) window.setTimeout(function () { scr.classList.add('is-drawn'); }, after - 150);
    }

    /* Boxes and text flow in as they scroll into view */
    var groups = [
      ['.section-head, .split__body, .cta-band__inner > div:first-child, .sc-intro, .prose:not(.ed-prose)', 'rv'],
      ['.split__media, .promo > div:last-child', 'rv rv--scale'],
      ['.unit, .ecard, .svc > *, .values > div, .person, .promise > div, .archive li, .audience li, .lead-card, .feature__body, .subscribe, .path li, .photo-band figure, .empty, .door, .related a, .voice, .principle, .counter, .org, .better li, .topic, .member, .habit, .row, .steps li, .faq details, .pm__card, .bio, .kit a, .lecture, .gallery figure, .strip figure, .step, .step__card, .ticks li, .creds li, .channels li, .compare-wrap, .newsletter-embed, .aside-card, .teaser, .gauge, .cta-band .btn-row, .better__panel, .orgs, .pm__tag', 'rv']
    ];
    var seen = [];
    groups.forEach(function (g) {
      Array.prototype.forEach.call(document.querySelectorAll(g[0]), function (el) {
        if (el.closest('.home-hero, .unit-hero, .ed-hero, .hero, .page-hero, .site-header, .site-footer, [data-panel="quiz"], [data-panel="gate"], [data-panel="result"]') || seen.indexOf(el) > -1) return;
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
    var target = parseInt(el.textContent.replace(/,/g, ''), 10);
    if (isNaN(target) || reduceMotion) return;
    var dur = 1600, startT = null;
    el.textContent = '0';
    function stepFn(ts) {
      if (!startT) startT = ts;
      var p = Math.min(1, (ts - startT) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('en-US');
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

  /* �� Revamp motion and behaviour �� */
  var observe = function (sel, cls, opts, cb) {
    var els = document.querySelectorAll(sel);
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { Array.prototype.forEach.call(els, function (el) { el.classList.add(cls); if (cb) cb(el); }); return; }
    /* Clipped elements report no intersection, so watch their parent instead */
    var viaParent = /reveal-img|write/.test(sel);
    var o = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        (e.target.__abcKids || [e.target]).forEach(function (el, k) {
          window.setTimeout(function () { el.classList.add(cls); if (cb) cb(el); }, k * 140);
        });
        o.unobserve(e.target);
      });
    }, opts || { threshold: 0.25 });
    Array.prototype.forEach.call(els, function (el) {
      if (!viaParent) { o.observe(el); return; }
      var t = el.parentElement;
      if (!t.__abcKids) { t.__abcKids = []; o.observe(t); }
      t.__abcKids.push(el);
    });
  };

  /* Header turns solid once the page scrolls */
  var hdr = document.querySelector('.site-header');
  var lastY = window.scrollY;
  var onScroll = function () {
    if (!hdr) return;
    var y = window.scrollY;
    hdr.classList.toggle('is-scrolled', y > 24);
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Page wipe between internal pages */
  var wipe = document.querySelector('.wipe');
  if (wipe && !reduceMotion) {
    document.documentElement.classList.add('is-arriving');
    window.setTimeout(function () { document.documentElement.classList.remove('is-arriving'); }, 900);
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      var url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.protocol.indexOf('http') !== 0) return;
      if (url.pathname === window.location.pathname && url.hash) return;
      if (!/\.html$|\/$/.test(url.pathname)) return;
      e.preventDefault();
      wipe.classList.add('is-leaving');
      window.setTimeout(function () { window.location.href = a.href; }, 520);
    });
    window.addEventListener('pageshow', function (ev) { if (ev.persisted) { wipe.classList.remove('is-leaving'); document.documentElement.classList.remove('is-arriving'); } });
  }

  /* Typing motion: cycles through lines, typing and erasing */
  Array.prototype.forEach.call(document.querySelectorAll('[data-type]'), function (el) {
    var lines; try { lines = JSON.parse(el.getAttribute('data-type')); } catch (err) { return; }
    var out = el.querySelector('.typed__text');
    if (!out || !lines.length) return;
    if (reduceMotion) { out.textContent = lines[0]; return; }
    var li = 0, ci = 0, del = false;
    out.textContent = '';
    function tick() {
      var line = lines[li];
      if (!del) {
        ci++; out.textContent = line.slice(0, ci);
        if (ci >= line.length) { del = true; return window.setTimeout(tick, 2600); }
        return window.setTimeout(tick, 34 + Math.random() * 46);
      }
      ci--; out.textContent = line.slice(0, ci);
      if (ci <= 0) { del = false; li = (li + 1) % lines.length; return window.setTimeout(tick, 380); }
      window.setTimeout(tick, 16);
    }
    window.setTimeout(tick, parseInt(el.getAttribute('data-type-delay') || '1400', 10));
  });

  /* Writing motion and scribbles draw in when seen */
  if (reduceMotion) {
    Array.prototype.forEach.call(document.querySelectorAll('.write'), function (el) { el.classList.add('is-written'); });
    Array.prototype.forEach.call(document.querySelectorAll('.scribble'), function (el) { el.classList.add('is-drawn'); });
  } else {
    observe('.write', 'is-written', { threshold: 0.6 });
    observe('.scribble:not(.home-hero .scribble)', 'is-drawn', { threshold: 0.8 });
  }

  /* Statement: words light up with scroll */
  Array.prototype.forEach.call(document.querySelectorAll('[data-light]'), function (p) {
    if (reduceMotion) return;
    var ws = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var s2 = document.createElement('span'); s2.className = 'lw'; s2.textContent = part; ws.push(s2); frag.appendChild(s2);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1) walk(c);
      });
    })(p);
    var light = function () {
      var r = p.getBoundingClientRect(), vh = window.innerHeight;
      var prog = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      var n = Math.round(prog * ws.length);
      for (var k = 0; k < ws.length; k++) ws[k].classList.toggle('is-lit', k < n);
    };
    window.addEventListener('scroll', light, { passive: true }); light();
  });

  /* Images unmask, charts draw, the path line runs */
  observe('.reveal-img', 'is-in', { threshold: 0.2 });
  observe('[data-chart]', 'is-in', { threshold: 0.35 });
  observe('.path', 'is-in', { threshold: 0.3 });

  /* Numbers scramble then settle */
  function scramble(el) {
    var final = el.textContent;
    if (reduceMotion || !/\d/.test(final)) return;
    var start = null, dur = 1100;
    function f(ts) {
      if (!start) start = ts;
      var p = (ts - start) / dur;
      if (p >= 1) { el.textContent = final; return; }
      var fixed = Math.floor(p * final.length);
      el.textContent = final.split('').map(function (ch, i) { return i < fixed || !/\d/.test(ch) ? ch : String(Math.floor(Math.random() * 10)); }).join('');
      requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }
  observe('[data-scramble]', 'is-scrambled', { threshold: 0.6 }, scramble);

  /* Reading progress and table of contents */
  var bar = document.querySelector('[data-progress]');
  var art = document.querySelector('.ed-prose');
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc a'));
  if (bar && art) {
    var prog = function () {
      var r = art.getBoundingClientRect();
      var p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - window.innerHeight * 0.6)));
      bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      var current = null;
      tocLinks.forEach(function (a) {
        var h = document.getElementById(a.getAttribute('href').slice(1));
        if (h && h.getBoundingClientRect().top < window.innerHeight * 0.3) current = a;
      });
      tocLinks.forEach(function (a) { a.classList.toggle('is-active', a === current); });
    };
    window.addEventListener('scroll', prog, { passive: true }); prog();
  }

  /* Copy link */
  Array.prototype.forEach.call(document.querySelectorAll('[data-copy-link]'), function (b) {
    b.addEventListener('click', function () {
      var u = b.getAttribute('data-copy-link');
      var done = function () { var t = b.textContent; b.textContent = 'Copied'; window.setTimeout(function () { b.textContent = t; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(u).then(done); else done();
    });
  });

  /* Insights filter */
  var list = document.querySelector('[data-insight-list]');
  if (list) {
    var fbtns = document.querySelectorAll('[data-filter]');
    Array.prototype.forEach.call(fbtns, function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-filter');
        Array.prototype.forEach.call(fbtns, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        Array.prototype.forEach.call(list.children, function (c) { c.classList.toggle('is-hidden', k !== 'all' && c.getAttribute('data-kind') !== k); });
      });
    });
    var want = new URLSearchParams(window.location.search).get('pub');
    if (want) { var wb = document.querySelector('[data-filter="' + want + '"]'); if (wb) wb.click(); }
  }

  /* Clear Signal subscribe forms */
  Array.prototype.forEach.call(document.querySelectorAll('[data-subscribe]'), function (f) {
    f.addEventListener('submit', function (e) {
      if (!window.fetch) return;
      e.preventDefault();
      var msg = f.querySelector('[data-subscribe-msg]'), btn = f.querySelector('button');
      btn.disabled = true; btn.textContent = 'Subscribing';
      fetch(f.action, { method: 'POST', body: new FormData(f), headers: { 'Accept': 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error();
          f.querySelector('input[type=email]').value = '';
          msg.textContent = 'You are on the list. The next Clear Signal arrives on Friday.';
          btn.textContent = 'Subscribed';
        })
        .catch(function () {
          btn.disabled = false; btn.textContent = 'Subscribe';
          msg.textContent = 'That did not go through. Try again, or email a.barnabas@abconsulting.ng.';
        });
    });
  });

  /* Units: tap to open on touch screens */
  Array.prototype.forEach.call(document.querySelectorAll('.unit'), function (u) {
    u.addEventListener('focus', function () { u.classList.add('is-open'); });
    u.addEventListener('blur', function () { u.classList.remove('is-open'); });
  });

  /* �� Full menu sheet �� */
  var menuBtn = document.querySelector('.menu-btn');
  var sheet = document.getElementById('site-menu');
  if (menuBtn && sheet) {
    var label = menuBtn.querySelector('.menu-btn__label');
    var closing = 0;
    var openSheet = function () {
      clearTimeout(closing);
      sheet.hidden = false;
      sheet.classList.remove('is-closing');
      void sheet.offsetWidth;
      sheet.classList.add('is-open');
      document.documentElement.classList.add('menu-open');
      menuBtn.setAttribute('aria-expanded', 'true');
      label.textContent = label.getAttribute('data-close');
      var first = sheet.querySelector('.sheet__head');
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, reduceMotion ? 0 : 450);
    };
    var closeSheet = function (refocus) {
      if (!sheet.classList.contains('is-open')) return;
      sheet.classList.remove('is-open');
      sheet.classList.add('is-closing');
      document.documentElement.classList.remove('menu-open');
      menuBtn.setAttribute('aria-expanded', 'false');
      label.textContent = label.getAttribute('data-open');
      closing = setTimeout(function () { sheet.hidden = true; sheet.classList.remove('is-closing'); }, reduceMotion ? 0 : 620);
      if (refocus) menuBtn.focus();
    };
    menuBtn.addEventListener('click', function () {
      if (sheet.classList.contains('is-open')) closeSheet(false); else openSheet();
    });
    document.addEventListener('keydown', function (e) {
      if (!sheet.classList.contains('is-open')) return;
      if (e.key === 'Escape') { closeSheet(true); return; }
      if (e.key === 'Tab') {
        var f = [menuBtn].concat(Array.prototype.slice.call(sheet.querySelectorAll('a, button')));
        var i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    sheet.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (a && a.getAttribute('href').indexOf('#') !== 0) setTimeout(function () { closeSheet(false); }, 380);
    });
  }

  /* �� Curtain and parallax �� */
  var curtainHero = document.querySelector('main > .hero2:first-child, main > .unit-hero:first-child, main > .ed-hero:first-child, main > .page-hero:first-child');
  var plx = Array.prototype.slice.call(document.querySelectorAll('.feature__media img, .unit-hero__media img, .photo-band img, .unit img, .ed-hero__img img, .video-panel video, .page-hero__bg img'));
  if (!reduceMotion) {
    if (curtainHero) curtainHero.classList.add('curtain');
    var curtainTick = function () {
      var vh = window.innerHeight;
      if (curtainHero) {
        var h = curtainHero.offsetHeight;
        /* A hero taller than the screen scrolls until its foot shows, then holds */
        curtainHero.style.setProperty('--curtain-top', Math.min(0, vh - h) + 'px');
        var p = Math.max(0, Math.min(1, (window.scrollY - Math.max(0, h - vh)) / Math.max(1, vh)));
        curtainHero.style.setProperty('--cv', p.toFixed(3));
      }
      for (var k = 0; k < plx.length; k++) {
        var r = plx[k].parentElement.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) continue;
        var off = ((r.top + r.height / 2) - vh / 2) / vh;
        plx[k].style.translate = '0 ' + (off * -8).toFixed(2) + '%';
      }
    };
    plx.forEach(function (im) { im.classList.add('plx'); });
    window.addEventListener('scroll', function () { requestAnimationFrame(curtainTick); }, { passive: true });
    window.addEventListener('resize', curtainTick);
    curtainTick();
    /* The footer waits underneath the page and is revealed like a curtain lifting */
    var foot = document.querySelector('.site-footer');
    var fitFoot = function () {
      if (!foot) return;
      var fits = foot.offsetHeight < window.innerHeight - 40 && window.innerWidth > 900;
      document.documentElement.classList.toggle('foot-curtain', fits);
    };
    fitFoot(); window.addEventListener('resize', fitFoot);
  }

  /* �� Liquid glass �� */
  var ua = navigator.userAgent;
  if (/Chrome\//.test(ua) && !/Firefox/.test(ua) && window.CSS && CSS.supports('backdrop-filter', 'blur(1px)')) document.documentElement.classList.add('lg-ok');
  /* A soft highlight follows the pointer across any glass surface */
  var sheenRaf = 0, sheenEv = null;
  document.addEventListener('pointermove', function (e) {
    sheenEv = e;
    if (sheenRaf) return;
    sheenRaf = requestAnimationFrame(function () {
      sheenRaf = 0;
      var g = sheenEv.target.closest && sheenEv.target.closest('.glass');
      if (!g) return;
      var r = g.getBoundingClientRect();
      g.style.setProperty('--mx', ((sheenEv.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      g.style.setProperty('--my', ((sheenEv.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  }, { passive: true });

  /* Hero depth: widgets and brand shapes drift with the pointer and the scroll */
  var stage = document.querySelector('[data-stage]');
  if (stage && !reduceMotion) {
    var layers = Array.prototype.slice.call(stage.querySelectorAll('[data-depth]'));
    var px = 0, py = 0, tx = 0, ty = 0, sy = 0;
    window.addEventListener('pointermove', function (e) {
      tx = (e.clientX / window.innerWidth - 0.5); ty = (e.clientY / window.innerHeight - 0.5);
    }, { passive: true });
    (function loop() {
      px += (tx - px) * 0.06; py += (ty - py) * 0.06; sy = window.scrollY;
      if (sy < window.innerHeight * 1.2) {
        layers.forEach(function (l) {
          var d = parseFloat(l.getAttribute('data-depth')) || 10;
          l.style.transform = 'translate3d(' + (px * d * -1.4).toFixed(2) + 'px,' + (py * d * -1.4 - sy * d * 0.012).toFixed(2) + 'px,0) rotateX(' + (py * -4).toFixed(2) + 'deg) rotateY(' + (px * 6).toFixed(2) + 'deg)';
        });
      }
      requestAnimationFrame(loop);
    })();
  }

  /* Ask bar: the placeholder types out real questions */
  var ask = document.querySelector('[data-ask]');
  if (ask) {
    var askInput = ask.querySelector('input');
    var qs = []; try { qs = JSON.parse(ask.getAttribute('data-ask')); } catch (err) {}
    if (qs.length && !reduceMotion) {
      var qi = 0, qc = 0, qdel = false, askTimer;
      var askTick = function () {
        if (document.activeElement === askInput || askInput.value) { askTimer = setTimeout(askTick, 600); return; }
        var q = qs[qi];
        if (!qdel) {
          qc++; askInput.setAttribute('placeholder', q.slice(0, qc));
          if (qc >= q.length) { qdel = true; askTimer = setTimeout(askTick, 2400); return; }
          askTimer = setTimeout(askTick, 38 + Math.random() * 40); return;
        }
        qc--; askInput.setAttribute('placeholder', q.slice(0, qc) || ' ');
        if (qc <= 0) { qdel = false; qi = (qi + 1) % qs.length; askTimer = setTimeout(askTick, 300); return; }
        askTimer = setTimeout(askTick, 14);
      };
      askTimer = setTimeout(askTick, 1600);
      ask.addEventListener('submit', function (e) {
        if (!askInput.value.trim()) { askInput.value = qs[qi]; }
      });
    }
  }

  /* Insights search: matches title, summary and tags as you type */
  var qInput = document.querySelector('[data-insight-q]');
  var qList = document.querySelector('[data-insight-list]');
  if (qInput && qList) {
    var qCount = document.querySelector('[data-insight-count]');
    var stop = ['the','a','an','of','to','in','is','why','what','does','do','how','will','this','that','still','and','for','on','again','much','did','feel','it','an'];
    var runSearch = function () {
      var raw = qInput.value.toLowerCase().replace(/[^a-z0-9?%\s]/g, ' ');
      var terms = raw.split(/\s+/).filter(function (t) { return t.length > 2 && stop.indexOf(t) < 0; });
      var shown = 0, active = document.querySelector('[data-filter][aria-pressed="true"]');
      var kind = active ? active.getAttribute('data-filter') : 'all';
      Array.prototype.forEach.call(qList.children, function (c) {
        var hay = c.getAttribute('data-search') || '';
        var okText = !terms.length || terms.some(function (t) { return hay.indexOf(t) > -1 || hay.indexOf(t.replace(/s$/, '')) > -1; });
        var okKind = kind === 'all' || c.getAttribute('data-kind') === kind;
        var on = okText && okKind;
        c.classList.toggle('is-hidden', !on);
        if (on) shown++;
      });
      if (qCount) qCount.textContent = terms.length ? shown + (shown === 1 ? ' result' : ' results') : '';
    };
    qInput.addEventListener('input', runSearch);
    Array.prototype.forEach.call(document.querySelectorAll('[data-filter]'), function (b) { b.addEventListener('click', function () { setTimeout(runSearch, 0); }); });
    var pq = new URLSearchParams(window.location.search).get('q');
    if (pq) { qInput.value = pq; runSearch(); }
  }

  /* Audience tabs */
  Array.prototype.forEach.call(document.querySelectorAll('[data-tabs]'), function (wrap) {
    var tabs = Array.prototype.slice.call(wrap.querySelectorAll('[role="tab"]'));
    var select = function (t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', on ? 'true' : 'false');
        x.tabIndex = on ? 0 : -1;
        var p = document.getElementById(x.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
      if (focus) t.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowDown' || k === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (k === 'ArrowUp' || k === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  /* Purpose: typed into place as the section scrolls past */
  var purpose = document.querySelector('[data-purpose]');
  if (purpose) {
    var pType = purpose.querySelector('[data-purpose-text]');
    var pFull = pType.getAttribute('data-purpose-text');
    var pSplit = parseInt(pType.getAttribute('data-split') || '0', 10);
    var paint = function (n) {
      var a = pFull.slice(0, Math.min(n, pSplit)), b = n > pSplit ? pFull.slice(pSplit, n) : '';
      pType.innerHTML = '';
      pType.appendChild(document.createTextNode(a));
      if (b) { var g = document.createElement('span'); g.className = 'grad'; g.textContent = b; pType.appendChild(g); }
    };
    if (reduceMotion) paint(pFull.length);
    else {
      var pTick = function () {
        var r = purpose.getBoundingClientRect(), vh = window.innerHeight;
        var p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - vh)));
        purpose.style.setProperty('--pp', p.toFixed(3));
        var t = Math.max(0, Math.min(1, (p - 0.08) / 0.72));
        paint(Math.round(t * pFull.length));
      };
      window.addEventListener('scroll', pTick, { passive: true });
      window.addEventListener('resize', pTick);
      pTick();
    }
  }

  /* Dashboard tiles and bento cards rise in, one after another */
  (function () {
    var groups = document.querySelectorAll('.board, .bento');
    Array.prototype.forEach.call(groups, function (g) {
      Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty('--d', (i * 70) + 'ms'); });
    });
    if (reduceMotion || !('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(document.querySelectorAll('.tile, .bento > *'), function (c) { c.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    Array.prototype.forEach.call(document.querySelectorAll('.tile, .bento > *'), function (c) { io.observe(c); });

    /* Keep the live statistics reveal reliable in browsers with delayed IO callbacks. */
    var statsTiles = Array.prototype.slice.call(document.querySelectorAll('#signal-board .tile'));
    var revealVisibleStats = function () {
      statsTiles = statsTiles.filter(function (tile, i) {
        if (tile.classList.contains('is-in')) return false;
        var rect = tile.getBoundingClientRect();
        if (rect.top < window.innerHeight * .94 && rect.bottom > window.innerHeight * .06) {
          window.setTimeout(function () { tile.classList.add('is-in'); }, i * 55);
          return false;
        }
        return true;
      });
      if (!statsTiles.length) {
        window.removeEventListener('scroll', revealVisibleStats);
        window.removeEventListener('resize', revealVisibleStats);
      }
    };
    window.addEventListener('scroll', revealVisibleStats, { passive: true });
    window.addEventListener('resize', revealVisibleStats);
    revealVisibleStats();
  })();

  /* Footer year */
  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();

/* Hero v3: words light up as you scroll, globe turns with scroll */
(function () {
  var hero = document.querySelector('[data-hero3]');
  if (!hero) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var words = [];
  hero.querySelectorAll('[data-words]').forEach(function (el) {
    el.getAttribute('data-words').split(' ').forEach(function (w, i, arr) {
      var s = document.createElement('span'); s.className = 'w'; s.textContent = w + (i < arr.length - 1 ? ' ' : '');
      el.appendChild(s); words.push(s);
    });
  });
  if (reduce) { words.forEach(function (w) { w.classList.add('on'); }); hero.classList.add('is-done'); return; }
  var n = words.length, ticking = false, intro = 0;
  if (!n) { hero.classList.add('is-done'); return; }
  function update() {
    ticking = false;
    var r = hero.getBoundingClientRect(), span = Math.max(1, hero.offsetHeight - window.innerHeight);
    var p = Math.min(1, Math.max(0, -r.top / span));
    hero.style.setProperty('--hp', p.toFixed(4));
    window.ABC_GLOBE_SCROLL = p;
    var lit = Math.max(intro, Math.round((p / 0.62) * n));
    for (var i = 0; i < n; i++) words[i].classList.toggle('on', i < lit);
    hero.classList.toggle('is-done', p > 0.66);
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  /* light the first line on arrival so the screen opens with a statement */
  var first = hero.querySelector('[data-words]').querySelectorAll('.w').length;
  var k = 0, t = setInterval(function () { k++; intro = Math.min(k, first); update(); if (k >= first) clearInterval(t); }, 170);
  update();
})();

/* Clear Signal chip in the hero */
(function () {
  var chip = document.querySelector('[data-cschip]');
  if (!chip) return;
  var btn = chip.querySelector('.cschip__btn'), panel = chip.querySelector('.cschip__panel'), t;
  function close() {
    if (panel.hidden) return;
    chip.classList.add('is-closing'); btn.setAttribute('aria-expanded', 'false'); chip.classList.remove('is-open');
    clearTimeout(t); t = setTimeout(function () { panel.hidden = true; chip.classList.remove('is-closing'); }, 280);
  }
  function open() { clearTimeout(t); chip.classList.remove('is-closing'); panel.hidden = false; chip.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
  btn.addEventListener('click', function (e) { e.stopPropagation(); if (panel.hidden) open(); else close(); });
  document.addEventListener('click', function (e) { if (!chip.contains(e.target)) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();

/* Editorial hero statements: auto-advance, with accessible manual controls. */
(function () {
  var root = document.querySelector('[data-hero-carousel]');
  if (!root) return;
  var title = root.querySelector('[data-hero-title]');
  var lead = root.querySelector('[data-hero-lead]');
  var count = root.querySelector('[data-hero-count]');
  var prev = root.querySelector('[data-hero-prev]');
  var next = root.querySelector('[data-hero-next]');
  if (!title || !lead || !prev || !next) return;
  var slides = [
    { title: 'Performance starts with people.', lead: 'We combine research, leadership development and advisory to help people and organisations make better decisions and deliver lasting results.' },
    { title: 'Research for decisions that matter.', lead: 'Economic insight, policy analysis and market evidence to help leaders see clearly and act with confidence.' },
    { title: 'Develop people. Strengthen performance.', lead: 'Leadership development and practical advisory help teams turn potential into consistent, measurable progress.' }
  ];
  var index = 0, timer = 0, reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function stop() { if (timer) window.clearInterval(timer); timer = 0; }
  function show(step) {
    index = (index + step + slides.length) % slides.length;
    title.classList.remove('is-changing');
    lead.classList.remove('is-changing');
    void title.offsetWidth;
    title.textContent = slides[index].title;
    lead.textContent = slides[index].lead;
    if (count) count.textContent = String(index + 1).padStart(2, '0');
    title.classList.add('is-changing');
    lead.classList.add('is-changing');
  }
  function start() {
    stop();
    if (reduced || document.hidden) return;
    timer = window.setInterval(function () { show(1); }, 7200);
  }
  prev.addEventListener('click', function () { show(-1); start(); });
  next.addEventListener('click', function () { show(1); start(); });
  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', start);
  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', function (event) { if (!root.contains(event.relatedTarget)) start(); });
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  start();
})();

