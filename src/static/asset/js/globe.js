/* ABConsulting hero globe
   A dotted globe centred on Africa. Arcs travel from Abuja to cities around the world.
   Plain canvas, no libraries. Pauses when off screen and respects reduced motion. */
(function () {
  'use strict';
  var canvas = document.querySelector('[data-globe]');
  if (!canvas || !canvas.getContext || !window.ABC_LAND) return;
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var RAD = Math.PI / 180;
  var dark = canvas.getAttribute('data-theme') === 'dark';
  var BLUE = dark ? '251,251,251' : '32,28,27', MID = dark ? '239,155,130' : '71,9,18', RED = dark ? '238,96,52' : '224,66,23';
  var LABEL = dark ? '255,255,255' : '10,20,50';
  var FONT = '"TBJ Cinea Sans", "Segoe UI", sans-serif';
  var ORIGIN = { name: 'Abuja', lon: 7.49, lat: 9.06 };
  var CITIES = [
    { name: 'London', lon: -0.13, lat: 51.5 },
    { name: 'Nairobi', lon: 36.82, lat: -1.29 },
    { name: 'New York', lon: -74.0, lat: 40.7 },
    { name: 'Johannesburg', lon: 28.05, lat: -26.2 },
    { name: 'Dubai', lon: 55.27, lat: 25.2 },
    { name: 'Accra', lon: -0.19, lat: 5.6 },
    { name: 'Toronto', lon: -79.4, lat: 43.65 },
    { name: 'Cairo', lon: 31.24, lat: 30.04 },
    { name: 'São Paulo', lon: -46.63, lat: -23.55 },
    { name: 'Mumbai', lon: 72.88, lat: 19.07 },
    { name: 'Kigali', lon: 30.06, lat: -1.95 },
    { name: 'Paris', lon: 2.35, lat: 48.86 },
    { name: 'Houston', lon: -95.37, lat: 29.76 },
    { name: 'Singapore', lon: 103.82, lat: 1.35 },
    { name: 'Dakar', lon: -17.47, lat: 14.72 },
    { name: 'Berlin', lon: 13.4, lat: 52.52 }
  ];

  /* Land points as unit vectors, with a flag for Africa so it reads stronger */
  var L = window.ABC_LAND, pts = [];
  for (var i = 0; i < L.length; i += 2) {
    var lon = L[i] / 10, lat = L[i + 1] / 10;
    var africa = lat > -36 && lat < 38 && lon > -19 && lon < 52 && !(lat > 30 && lon > 34) && !(lon > 42 && lat > 12);
    pts.push(vec(lon, lat).concat([africa ? 1 : 0]));
  }
  function vec(lon, lat) {
    var cl = Math.cos(lat * RAD);
    return [cl * Math.sin(lon * RAD), Math.sin(lat * RAD), cl * Math.cos(lon * RAD)];
  }
  var o = vec(ORIGIN.lon, ORIGIN.lat);

  /* View rotation: centre longitude sways around Africa so arcs reach the far edges */
  var tilt = 12 * RAD, view = { cy: 0, sy: 0, ct: Math.cos(tilt), st: Math.sin(tilt) };
  function setView(lon0) { view.cy = Math.cos(-lon0 * RAD); view.sy = Math.sin(-lon0 * RAD); }
  function project(v) {
    // rotate around Y (longitude), then around X (tilt)
    var x = v[0] * view.cy + v[2] * view.sy;
    var z = -v[0] * view.sy + v[2] * view.cy;
    var y = v[1] * view.ct - z * view.st;
    var z2 = v[1] * view.st + z * view.ct;
    return [x, y, z2];
  }

  var W = 0, H = 0, R = 0, CX = 0, CY = 0, dpr = 1;
  function resize() {
    var rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.round(rect.width * dpr); H = Math.round(rect.height * dpr);
    canvas.width = W; canvas.height = H;
    if (canvas.getAttribute('data-globe') === 'bg') {
      R = Math.max(H * 0.5, Math.min(W * 0.36, H * 0.7)); CX = W * (W > 900 * dpr ? 0.5 : 0.5); CY = H * 0.52;
    } else {
      R = Math.min(W, H) * 0.46; CX = W / 2; CY = H / 2;
    }
  }

  /* Arcs */
  var arcs = [], nextCity = 0, lastSpawn = -10;
  function slerp(a, b, t) {
    var d = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
    if (d < 1e-6) return a.slice();
    var s = Math.sin(d), wa = Math.sin((1 - t) * d) / s, wb = Math.sin(t * d) / s;
    return [a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb];
  }
  function spawn(now) {
    var c = CITIES[nextCity % CITIES.length]; nextCity++;
    var b = vec(c.lon, c.lat);
    var dist = Math.acos(o[0] * b[0] + o[1] * b[1] + o[2] * b[2]);
    arcs.push({ city: c, b: b, start: now, travel: 1.6 + dist * 0.9, lift: Math.min(0.16, 0.05 + dist * 0.07) });
    lastSpawn = now;
  }
  function arcPoint(a, t) {
    var p = slerp(o, a.b, t), h = 1 + a.lift * Math.sin(Math.PI * t);
    return [p[0] * h, p[1] * h, p[2] * h];
  }
  function visible(p) { return p[2] > 0 || ((p[0] * p[0] + p[1] * p[1]) > 1.0 && p[2] > -0.3); }

  function drawGlobe() {
    var g = ctx.createRadialGradient(CX - R * 0.35, CY - R * 0.4, R * 0.1, CX, CY, R);
    if (dark) {
      g.addColorStop(0, 'rgba(224,66,23,0.30)');
      g.addColorStop(0.55, 'rgba(71,9,18,0.30)');
      g.addColorStop(1, 'rgba(20,17,16,0.15)');
    } else {
      g.addColorStop(0, 'rgba(238,242,253,0.95)');
      g.addColorStop(1, 'rgba(214,224,248,0.55)');
    }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(' + MID + ',' + (dark ? 0.35 : 0.18) + ')'; ctx.lineWidth = 1 * dpr; ctx.stroke();
    if (dark) {
      /* faint meridians and parallels so the sphere reads as a globe */
      ctx.lineWidth = 0.7 * dpr; ctx.strokeStyle = 'rgba(244,187,168,0.10)';
      for (var lo = -180; lo < 180; lo += 30) { gridLine(function (k) { return vec(lo, -90 + k * 180); }); }
      for (var la = -60; la <= 60; la += 30) { gridLine(function (k) { return vec(-180 + k * 360, la); }); }
    }
    var size = Math.max(1.6, R / 140) * dpr;
    for (var i = 0; i < pts.length; i++) {
      var p = project(pts[i]);
      if (p[2] <= 0.02) continue;
      var a = pts[i][3] ? (dark ? 0.6 + 0.4 * p[2] : 0.55 + 0.45 * p[2]) : (dark ? 0.18 + 0.35 * p[2] : 0.22 + 0.4 * p[2]);
      ctx.fillStyle = 'rgba(' + (pts[i][3] ? BLUE : MID) + ',' + a.toFixed(3) + ')';
      var s = size * (0.55 + 0.55 * p[2]);
      ctx.fillRect(CX + p[0] * R - s / 2, CY - p[1] * R - s / 2, s, s);
    }
  }

  function gridLine(f) {
    var started = false; ctx.beginPath();
    for (var k = 0; k <= 72; k++) {
      var p = project(f(k / 72));
      if (p[2] < 0) { started = false; continue; }
      var x = CX + p[0] * R, y = CY - p[1] * R;
      if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function drawArcs(now) {
    var font = Math.round(11 * dpr) + 'px ' + FONT;
    for (var k = arcs.length - 1; k >= 0; k--) {
      var a = arcs[k], age = now - a.start;
      var hold = 1.4, fade = 0.9, life = a.travel + hold + fade;
      if (age > life) { arcs.splice(k, 1); continue; }
      var head = Math.min(1, age / a.travel);
      var alpha = age > a.travel + hold ? 1 - (age - a.travel - hold) / fade : 1;
      var steps = 48, prev = null;
      ctx.lineWidth = 1.8 * dpr; ctx.lineCap = 'round';
      for (var s = 0; s <= steps; s++) {
        var t = s / steps * head;
        var p = project(arcPoint(a, t));
        var on = visible(p);
        var sx = CX + p[0] * R, sy = CY - p[1] * R;
        if (prev && on && prev.on) {
          var fadeTail = 0.25 + 0.75 * (s / steps);
          ctx.strokeStyle = 'rgba(' + RED + ',' + (alpha * fadeTail * 0.9).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(sx, sy); ctx.stroke();
        }
        prev = { x: sx, y: sy, on: on };
      }
      if (prev && prev.on) {
        if (head < 1) {
          ctx.fillStyle = 'rgba(' + RED + ',' + alpha + ')';
          ctx.beginPath(); ctx.arc(prev.x, prev.y, 3.2 * dpr, 0, Math.PI * 2); ctx.fill();
        } else {
          var since = age - a.travel, ring = Math.min(1, since / 1.1);
          ctx.strokeStyle = 'rgba(' + RED + ',' + (alpha * (1 - ring)).toFixed(3) + ')';
          ctx.lineWidth = 1.5 * dpr;
          ctx.beginPath(); ctx.arc(prev.x, prev.y, (3 + ring * 12) * dpr, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = 'rgba(' + RED + ',' + alpha + ')';
          ctx.beginPath(); ctx.arc(prev.x, prev.y, 2.6 * dpr, 0, Math.PI * 2); ctx.fill();
          ctx.font = font; ctx.fillStyle = 'rgba(' + LABEL + ',' + (alpha * 0.85).toFixed(3) + ')';
          ctx.fillText(a.city.name, prev.x + 8 * dpr, prev.y - 6 * dpr);
        }
      }
    }
  }

  function drawOrigin(now) {
    var p = project(o); if (p[2] <= 0) return;
    var x = CX + p[0] * R, y = CY - p[1] * R, t = (now % 2) / 2;
    ctx.strokeStyle = 'rgba(' + RED + ',' + (0.5 * (1 - t)).toFixed(3) + ')';
    ctx.lineWidth = 2 * dpr;
    ctx.beginPath(); ctx.arc(x, y, (5 + t * 18) * dpr, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgb(' + RED + ')';
    ctx.beginPath(); ctx.arc(x, y, 5 * dpr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(x, y, 1.8 * dpr, 0, Math.PI * 2); ctx.fill();
    ctx.font = '700 ' + Math.round(12 * dpr) + 'px ' + FONT;
    ctx.fillStyle = 'rgba(' + LABEL + ',.95)';
    ctx.fillText(ORIGIN.name, x + 10 * dpr, y + 4 * dpr);
  }

  var t0 = performance.now(), running = false, raf = 0, bgMode = canvas.getAttribute('data-globe') === 'bg';
  function frame(ms) {
    var now = (ms - t0) / 1000;
    var sc = window.ABC_GLOBE_SCROLL || 0;
    setView(bgMode ? (-30 + now * 5 + sc * 160) : (16 + 42 * Math.sin(now * 2 * Math.PI / 60)));
    ctx.clearRect(0, 0, W, H);
    drawGlobe();
    if (now - lastSpawn > 0.85 && arcs.length < 6) spawn(now);
    drawArcs(now);
    drawOrigin(now);
    if (running) raf = requestAnimationFrame(frame);
  }
  function start() { if (!running && !reduce) { running = true; raf = requestAnimationFrame(frame); } }
  function stop() { running = false; cancelAnimationFrame(raf); }

  function staticFrame() {
    setView(10);
    ctx.clearRect(0, 0, W, H);
    drawGlobe();
    var now = 100;
    CITIES.forEach(function (c, idx) {
      if (idx > 8) return;
      var b = vec(c.lon, c.lat), dist = Math.acos(o[0] * b[0] + o[1] * b[1] + o[2] * b[2]);
      arcs.push({ city: c, b: b, start: now - (1.6 + dist * 0.9) - 0.2, travel: 1.6 + dist * 0.9, lift: Math.min(0.16, 0.05 + dist * 0.07) });
    });
    drawArcs(now);
    arcs = [];
    drawOrigin(0);
  }

  resize();
  if (reduce) staticFrame(); else start();
  window.addEventListener('resize', function () { resize(); if (reduce) staticFrame(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) start(); else stop(); });
    }).observe(canvas);
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
})();
