/* ABConsulting Consistency Scorecard
   18 questions, three for each step of the BETTER Framework.
   Every question has a wording for individuals ("self") and for organisations ("team"). */
(function () {
  'use strict';
  var app = document.getElementById('scorecard');
  if (!app) return;

  var STEPS = [
    { key: 'B', id: 'b', name: 'Build Clarity of Vision' },
    { key: 'E', id: 'e1', name: 'Execute with Discipline' },
    { key: 'T', id: 't1', name: 'Take Full Accountability' },
    { key: 'T', id: 't2', name: 'Transform Team Performance' },
    { key: 'E', id: 'e2', name: 'Elevate Leadership Capacity' },
    { key: 'R', id: 'r', name: 'Reinvest for Compounding Growth' }
  ];

  var QUESTIONS = [
    { step: 'b', self: 'I can describe where I want to be in three years in one clear sentence.', team: 'Our leadership team describes where the organisation is going in the same way.' },
    { step: 'b', self: 'My weekly priorities connect directly to my long-term goals.', team: 'Each team knows how its weekly priorities connect to the organisation’s goals.' },
    { step: 'b', self: 'I review my goals and adjust them at least once a quarter.', team: 'We review our direction and priorities together at least once a quarter.' },
    { step: 'e1', self: 'I decide in advance the minimum action I will take each day.', team: 'Our teams agree in advance what must get done each week, even when plans are disrupted.' },
    { step: 'e1', self: 'I keep my commitments on days when I don’t feel like it.', team: 'Work continues at a steady pace when key people are away or under pressure.' },
    { step: 'e1', self: 'I protect time in my diary for the work that matters most.', team: 'Our meetings end with clear actions, owners and deadlines.' },
    { step: 't1', self: 'I track my progress honestly, including the days I miss.', team: 'We track progress on our priorities with numbers everyone can see.' },
    { step: 't1', self: 'Someone I trust regularly checks on my progress.', team: 'Every priority has one named owner.' },
    { step: 't1', self: 'When things go wrong, I look first at what I could have done differently.', team: 'When results fall short, we talk about what happened openly and without blame.' },
    { step: 't2', self: 'The people I work with can rely on me to deliver what I promise.', team: 'Colleagues across teams trust each other to deliver on commitments.' },
    { step: 't2', self: 'I help the people around me stay consistent with their goals.', team: 'Team members support and challenge each other to keep standards high.' },
    { step: 't2', self: 'I give and receive honest feedback without it becoming personal.', team: 'Honest feedback flows in every direction, including upward.' },
    { step: 'e2', self: 'I make important decisions with clear reasons, even under pressure.', team: 'Our leaders make timely decisions under pressure and explain the reasons.' },
    { step: 'e2', self: 'I set aside time every month to grow as a leader.', team: 'We invest in developing leaders at every level, every year.' },
    { step: 'e2', self: 'People leave conversations with me clearer about what to do next.', team: 'Our leaders explain direction clearly enough that teams can act without waiting.' },
    { step: 'r', self: 'I put part of every gain, in time or money, back into my own growth.', team: 'We set aside budget and time each year to reinvest in our people.' },
    { step: 'r', self: 'I build on what worked last month and avoid starting again from zero.', team: 'We capture lessons from each project and use them in the next one.' },
    { step: 'r', self: 'The habits I keep today will make next year easier than this one.', team: 'Our systems keep improving, so each year’s results build on the last.' }
  ];

  var SCALE = ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'];

  var BANDS = [
    { min: 80, name: 'Compounding', text: 'Your systems are working. The task now is to reinvest and raise the vision, so growth keeps building on itself.' },
    { min: 60, name: 'Consistent', text: 'You show up most of the time. Your lowest step is where the next level of results is waiting.' },
    { min: 40, name: 'Building', text: 'Some habits are holding. The gaps appear in hard weeks, when progress still depends on motivation.' },
    { min: 0, name: 'Starting line', text: 'The intention is there, and very little runs on a system yet. One step done daily will change that faster than a big plan.' }
  ];

  var RECOMMEND = {
    self: {
      b: { title: 'One on One Clarity Session', href: 'clarity-session.html', why: 'A focused conversation with Dr. B to name where you are going and what to do first.' },
      e1: { title: 'Personal Accountability Program', href: 'personal-accountability-program.html', why: 'Thirty days built around one goal, with a minimum action for every day.' },
      t1: { title: 'Personal Accountability Program', href: 'personal-accountability-program.html', why: 'A workbook that logs every day honestly, with Dr. B checking your progress.' },
      t2: { title: 'Community Accountability Program', href: 'community-accountability-program.html', why: 'A cohort that shows up beside you every day for thirty days.' },
      e2: { title: 'One on One Clarity Session', href: 'clarity-session.html', why: 'Direct feedback from Dr. B on how you decide, communicate and lead.' },
      r: { title: 'Community Accountability Program', href: 'community-accountability-program.html', why: 'Thirty days of habits that keep paying back long after the challenge ends.' }
    },
    team: {
      b: { title: 'Corporate Retreat', href: 'corporate-retreats.html', why: 'Facilitated time away for your leaders to agree on direction and priorities.' },
      e1: { title: 'Executive Training', href: 'executive-training.html', why: 'Frameworks your leaders can use to plan, decide and execute under pressure.' },
      t1: { title: 'Corporate Retreat', href: 'corporate-retreats.html', why: 'Sessions on team accountability that end with clear owners for every action.' },
      t2: { title: 'Team Recreational Retreat', href: 'team-retreats.html', why: 'Planned time together that rebuilds the trust strong teams run on.' },
      e2: { title: 'Executive Training', href: 'executive-training.html', why: 'Practical training for senior leaders and the people you are preparing to lead.' },
      r: { title: 'Corporate Retreat', href: 'corporate-retreats.html', why: 'A yearly reset to review what worked and decide where to reinvest next.' }
    }
  };

  var PLAN = {
    self: {
      b: ['Write one sentence describing where you want to be in three years. Put it where you will see it every morning.', 'Choose one thirty-day goal that moves you toward that sentence, and drop one commitment that pulls you away from it.'],
      e1: ['Pick a minimum daily action small enough to do on your worst day, and do it for the next thirty days.', 'Block the same time slot each day for it, and treat that slot like a meeting with someone important.'],
      t1: ['Keep a simple daily log of whether you did your minimum action. Record the missed days too.', 'Ask one person you respect to look at your log every week and ask you about it.'],
      t2: ['Find a colleague or friend with a similar goal and agree to check in with each other twice a week.', 'Give one piece of honest, kind feedback this week, and ask for one in return.'],
      e2: ['Set aside an hour each month for your growth as a leader, with a book, a course or a mentor.', 'Before your next big decision, write down your reasons and what you expect to happen. Read it again a month later.'],
      r: ['Decide what share of your time or income goes back into your growth each month, and protect it.', 'At the end of each month, write down what worked and carry it into next month’s plan.']
    },
    team: {
      b: ['At your next leadership meeting, ask everyone to write the organisation’s direction in one sentence. Compare the answers and agree one version.', 'Ask each team lead to show how their current priorities connect to that sentence, and pause the ones that don’t.'],
      e1: ['Start each week with a short meeting where every team names the one thing that must get done, whatever else happens.', 'Close every meeting by confirming each action, its owner and its deadline out loud.'],
      t1: ['Give every priority one named owner and publish the list where the whole organisation can see it.', 'Run a short weekly review built on one question: what will we do differently next week?'],
      t2: ['Agree the standards your team will hold each other to, write them down and review them every month.', 'Plan time together away from deadlines to rebuild trust between colleagues.'],
      e2: ['Name your next generation of leaders and give each of them a development plan for the year.', 'Train your leaders in one shared approach to decisions, so choices get made faster and explained better.'],
      r: ['Set aside part of this year’s budget for developing people, and protect it when money gets tight.', 'Hold a short lessons review after every major project and store the lessons where the next team will find them.']
    }
  };

  var state = { mode: null, i: 0, answers: [] };
  var $ = function (sel) { return app.querySelector(sel); };
  var panels = { intro: $('[data-panel="intro"]'), quiz: $('[data-panel="quiz"]'), gate: $('[data-panel="gate"]'), result: $('[data-panel="result"]') };
  function show(name) {
    Object.keys(panels).forEach(function (k) { panels[k].hidden = k !== name; });
    var top = app.getBoundingClientRect().top + window.pageYOffset - 100;
    if (window.pageYOffset > top) window.scrollTo(0, top);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function step(id) { return STEPS.filter(function (s) { return s.id === id; })[0]; }

  /* Intro */
  Array.prototype.forEach.call(app.querySelectorAll('[data-mode]'), function (btn) {
    btn.addEventListener('click', function () {
      state.mode = btn.getAttribute('data-mode');
      state.i = 0; state.answers = [];
      show('quiz'); renderQuestion();
    });
  });

  /* Quiz */
  var qWrap = $('[data-q]');
  var bar = $('[data-progress-bar]');
  var progressText = $('[data-progress-text]');
  var backBtn = $('[data-back]');
  var nextBtn = $('[data-next]');

  function renderQuestion() {
    var q = QUESTIONS[state.i];
    var s = step(q.step);
    var stepIndex = STEPS.indexOf(s) + 1;
    var name = 'q' + state.i;
    var opts = SCALE.map(function (label, idx) {
      var v = idx + 1;
      var checked = state.answers[state.i] === v ? ' checked' : '';
      return '<label><input type="radio" name="' + name + '" value="' + v + '"' + checked + '><b>' + v + '</b><span>' + label + '</span></label>';
    }).join('');
    qWrap.innerHTML =
      '<span class="sc-q__letter"><b>' + s.key + '</b>Step ' + stepIndex + ': ' + esc(s.name) + '</span>' +
      '<h2 id="sc-question" tabindex="-1">' + esc(q[state.mode]) + '</h2>' +
      '<fieldset class="sc-scale" aria-labelledby="sc-question"><legend class="visually-hidden">How often is this true?</legend>' + opts + '</fieldset>';
    bar.style.width = (state.i / QUESTIONS.length * 100) + '%';
    progressText.textContent = 'Question ' + (state.i + 1) + ' of ' + QUESTIONS.length;
    backBtn.disabled = false;
    backBtn.textContent = state.i === 0 ? 'Change who it’s for' : 'Back';
    nextBtn.disabled = !state.answers[state.i];
    nextBtn.textContent = state.i === QUESTIONS.length - 1 ? 'See my results' : 'Next question';
    Array.prototype.forEach.call(qWrap.querySelectorAll('input'), function (inp) {
      inp.addEventListener('change', function () {
        state.answers[state.i] = parseInt(inp.value, 10);
        nextBtn.disabled = false;
        window.setTimeout(advance, 280);
      });
    });
    var h = qWrap.querySelector('h2'); if (h && document.activeElement && document.activeElement !== document.body) h.focus({ preventScroll: true });
  }
  function advance() {
    if (!state.answers[state.i]) return;
    if (state.i < QUESTIONS.length - 1) { state.i++; renderQuestion(); }
    else { prepareGate(); show('gate'); }
  }
  nextBtn.addEventListener('click', advance);
  backBtn.addEventListener('click', function () {
    if (state.i === 0) { show('intro'); return; }
    state.i--; renderQuestion();
  });

  /* Results */
  var scores = {}, overall = 0, lowest = null, highest = null;
  function compute() {
    scores = {};
    STEPS.forEach(function (s) { scores[s.id] = 0; });
    QUESTIONS.forEach(function (q, idx) { scores[q.step] += state.answers[idx]; });
    var total = 0;
    STEPS.forEach(function (s) {
      scores[s.id] = Math.round((scores[s.id] - 3) / 12 * 100);
      total += scores[s.id];
    });
    overall = Math.round(total / STEPS.length);
    var sorted = STEPS.slice().sort(function (a, b) { return scores[a.id] - scores[b.id]; });
    lowest = sorted[0]; highest = sorted[sorted.length - 1];
    return sorted;
  }
  function band(n) { for (var i = 0; i < BANDS.length; i++) if (n >= BANDS[i].min) return BANDS[i]; return BANDS[BANDS.length - 1]; }

  function prepareGate() {
    var sorted = compute();
    var b = band(overall);
    var rec = RECOMMEND[state.mode][lowest.id];
    var f = $('[data-unlock]');
    f.querySelector('[name="mode"]').value = state.mode === 'team' ? 'Organisation' : 'Individual';
    f.querySelector('[name="overall"]').value = overall;
    f.querySelector('[name="band"]').value = b.name;
    f.querySelector('[name="breakdown"]').value = STEPS.map(function (s) { return s.key + ' ' + s.name + ': ' + scores[s.id]; }).join('\n');
    f.querySelector('[name="lowest"]').value = lowest.name;
    f.querySelector('[name="recommended"]').value = rec.title;
    var orgField = f.querySelector('[data-org-field]');
    if (orgField) orgField.hidden = state.mode !== 'team';
    var btn = f.querySelector('button[type="submit"]');
    btn.disabled = false; btn.textContent = 'Show my results';
    return sorted;
  }

  function renderResult(firstName) {
    var sorted = compute();
    var b = band(overall);
    var rec = RECOMMEND[state.mode][lowest.id];
    var scoreEl = $('[data-score]');
    $('[data-band]').textContent = b.name;
    $('[data-band-text]').textContent = b.text;
    $('[data-who]').textContent = state.mode === 'team' ? 'Your organisation’s Consistency Score' : (firstName ? firstName + ', your Consistency Score' : 'Your Consistency Score');
    $('[data-bars]').innerHTML = STEPS.map(function (s) {
      var low = s.id === lowest.id ? ' class="is-low"' : '';
      return '<li><b>' + s.key + '</b><em>' + esc(s.name) + '</em><span class="bar"><i' + low + ' style="width:0%" data-w="' + Math.max(scores[s.id], 3) + '"></i></span><span>' + scores[s.id] + '</span></li>';
    }).join('');
    $('[data-strong]').textContent = highest.key + ': ' + highest.name;
    $('[data-weak]').textContent = lowest.key + ': ' + lowest.name;
    $('[data-rec]').innerHTML = 'For your lowest step we also suggest <a class="text-link" href="' + rec.href + '">' + esc(rec.title) + '</a>: ' + esc(rec.why.charAt(0).toLowerCase() + rec.why.slice(1));
    var teamCta = $('[data-team-cta]'); if (teamCta) teamCta.hidden = state.mode !== 'team';
    $('[data-plan-name]').textContent = firstName ? firstName + ', here is your action plan' : 'Your action plan';
    renderPlan(sorted);
    /* score counts up, bars grow in */
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { scoreEl.innerHTML = overall + '<small>/100</small>'; }
    else {
      var t0 = null;
      var tick = function (ts) {
        if (!t0) t0 = ts;
        var p = Math.min(1, (ts - t0) / 1400), e = 1 - Math.pow(1 - p, 3);
        scoreEl.innerHTML = Math.round(overall * e) + '<small>/100</small>';
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    window.setTimeout(function () {
      Array.prototype.forEach.call(app.querySelectorAll('[data-bars] i'), function (i) { i.style.width = i.getAttribute('data-w') + '%'; });
    }, 120);
  }

  function renderPlan(sorted) {
    var html = sorted.map(function (s, idx) {
      var items = PLAN[state.mode][s.id].map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
      var cls = idx === 0 ? 'sc-plan__item is-low' : 'sc-plan__item';
      var note = idx === 0 ? '<p>Start here. This is your lowest step, so effort here moves your whole score fastest.</p>' : '';
      return '<div class="' + cls + '"><b>' + s.key + '</b><div><h4>' + esc(s.name) + ' <span class="muted">(' + scores[s.id] + '/100)</span></h4><ul class="ticks">' + items + '</ul>' + note + '</div></div>';
    }).join('');
    $('[data-plan-items]').innerHTML = html;
  }

  var unlock = $('[data-unlock]');
  unlock.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!unlock.checkValidity()) { unlock.reportValidity(); return; }
    var btn = unlock.querySelector('button[type="submit"]');
    btn.disabled = true; btn.textContent = 'Preparing your results';
    var first = unlock.querySelector('[name="name"]').value.trim().split(' ')[0];
    var done = false;
    var finish = function () {
      if (done) return; done = true;
      renderResult(first);
      show('result');
      var top = app.querySelector('.sc-result__top'); if (top) { top.setAttribute('tabindex', '-1'); top.focus({ preventScroll: true }); }
    };
    try {
      fetch(unlock.getAttribute('action'), { method: 'POST', body: new FormData(unlock), headers: { 'Accept': 'application/json' } })
        .then(finish, finish);
      window.setTimeout(finish, 6000);
    } catch (err) { finish(); }
  });

  /* Arriving from the question on the home page: carry the first answer in */
  (function () {
    var params = new URLSearchParams(window.location.search);
    var m = params.get('mode'), a1 = parseInt(params.get('a1'), 10);
    if ((m === 'self' || m === 'team') && a1 >= 1 && a1 <= 5) {
      state.mode = m; state.answers = [a1]; state.i = 1;
      show('quiz'); renderQuestion();
    }
  })();

  var printBtn = $('[data-print]');
  if (printBtn) printBtn.addEventListener('click', function () { try { window.print(); } catch (e) {} });
  var restart = $('[data-restart]');
  if (restart) restart.addEventListener('click', function () { state.answers = []; state.i = 0; show('intro'); });
})();
