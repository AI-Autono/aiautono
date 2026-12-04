/* =====================================================================
   AI AUTONO — main.js  (shared by every page)
   1) page loader (simple fade) helpers
   2) onboarding "Hyperspace Forge" (home only, once per visit)
   3) loader reveal on enter   4) page-switch interception
   5) sticky nav   6) mobile menu   7) scroll reveal   8) form   9) year
   ===================================================================== */

var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var pt = document.getElementById('pt');

/* ---------- 1) simple-fade loader helpers ---------- */
function ptReveal() {
  if (!pt || REDUCE) return;
  requestAnimationFrame(function () { pt.classList.remove('cover'); });
}
function ptOpenInstant() {
  if (!pt) return;
  var prev = pt.style.transition;
  pt.style.transition = 'none';
  pt.classList.remove('cover');
  pt.getBoundingClientRect();
  pt.style.transition = prev;
}
function ptCoverThen(cb) {
  if (!pt || REDUCE) { if (cb) cb(); return; }
  pt.classList.add('cover');
  setTimeout(function () { if (cb) cb(); }, 440);
}

/* ---------- 2) ONBOARDING: Hyperspace Forge (home only) ---------- */
(function () {
  var ob = document.getElementById('ob');
  if (!ob) return;
  if (REDUCE) { ob.remove(); return; }

  var seen = false;
  try { seen = sessionStorage.getItem('ai_intro_seen') === '1'; } catch (e) {}
  if (seen) { ob.remove(); return; }
  try { sessionStorage.setItem('ai_intro_seen', '1'); } catch (e) {}

  window.__introWillPlay = true;
  ptOpenInstant();
  document.body.classList.add('no-scroll');

  var canvas = ob.querySelector('#fx'), ctx = canvas.getContext('2d');
  var forgePath = ob.querySelector('.ob-forge-path');
  var phaseEl = ob.querySelector('#phaseText');
  var pctEl = ob.querySelector('#pct');
  var W, H, DPR;

  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.width = innerWidth * DPR;
    H = canvas.height = innerHeight * DPR;
    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';
  }
  function maxR() { return Math.hypot(W, H) / 2 + 40 * DPR; }

  /* warp / vortex / burst / ambient particle field */
  var parts = [], mode = 'warp', globalFade = 1, coreI = 0.12;
  function buildParticles() {
    parts = [];
    var N = Math.min(190, Math.floor(innerWidth * innerHeight / 9000) + 90);
    var mr = maxR();
    for (var i = 0; i < N; i++) {
      var r = Math.random() * mr;
      parts.push({ a: Math.random() * 6.283, r: r, pr: r, sp: 0.5 + Math.random() * 1.1, vr: 0 });
    }
  }
  function reseedBurst() {
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.a = Math.random() * 6.283;
      p.r = (8 + Math.random() * 30) * DPR;
      p.pr = p.r;
      p.vr = (5 + Math.random() * 15) * DPR;
    }
  }

  var shock = null, sparks = [];
  function logoCenter() { var c = forgePath.getBoundingClientRect(); return { x: (c.left + c.width / 2) * DPR, y: (c.top + c.height / 2) * DPR }; }
  function spawnSparks() {
    var c = logoCenter();
    for (var i = 0; i < 90; i++) { var ang = Math.random() * 6.283, sp = (2 + Math.random() * 8) * DPR;
      sparks.push({ x: c.x, y: c.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 1, r: (Math.random() * 1.4 + .6) * DPR }); }
  }

  var coreTarget = 0.12;
  function frame(now) {
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    var cx = W / 2, cy = H / 2, mr = maxR();

    coreI += (coreTarget - coreI) * 0.06;
    if (coreI > 0.02) {
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, W * 0.2);
      g.addColorStop(0, 'rgba(150,210,255,' + (coreI * 0.5 * globalFade) + ')');
      g.addColorStop(1, 'rgba(150,210,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }

    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], alpha;
      if (mode === 'warp') {
        p.pr = p.r; p.r += p.sp * 9 * DPR;
        if (p.r > mr) { p.r = (10 + Math.random() * 50) * DPR; p.a = Math.random() * 6.283; p.pr = p.r; }
        alpha = clamp(p.r / mr, 0, 1) * 0.7;
      } else if (mode === 'vortex') {
        p.pr = p.r;
        p.a += (0.5 / ((p.r / (mr * 0.12)) + 0.25)) * 0.05 + 0.004;
        p.r -= p.sp * 5 * DPR;
        if (p.r < 6 * DPR) { p.r = mr * (0.6 + Math.random() * 0.5); p.a = Math.random() * 6.283; p.pr = p.r; }
        alpha = clamp(1 - p.r / mr, 0, 1) * 0.75 + 0.12;
      } else if (mode === 'burst') {
        p.pr = p.r; p.r += p.vr; p.vr *= 0.92;
        alpha = clamp(1 - p.r / mr, 0, 1);
      } else {
        p.pr = p.r; p.a += 0.0006; p.r += Math.sin(now / 1600 + i) * 0.15 * DPR;
        alpha = 0.16;
      }
      alpha *= globalFade;
      var x = cx + Math.cos(p.a) * p.r, y = cy + Math.sin(p.a) * p.r;
      var px = cx + Math.cos(p.a) * p.pr, py = cy + Math.sin(p.a) * p.pr;
      ctx.strokeStyle = 'rgba(150,220,255,' + alpha + ')';
      ctx.lineWidth = (mode === 'warp' ? 1.4 : 1) * DPR;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
      if (mode !== 'warp') { ctx.beginPath(); ctx.arc(x, y, 1.2 * DPR, 0, 6.283); ctx.fillStyle = 'rgba(205,238,255,' + alpha + ')'; ctx.fill(); }
    }

    if (shock) { var es = (now - shock) / 720; if (es >= 1) shock = null; else { var c = logoCenter();
      ctx.strokeStyle = 'rgba(160,220,255,' + (1 - es) * 0.65 + ')'; ctx.lineWidth = (3 * (1 - es) + .6) * DPR;
      ctx.beginPath(); ctx.arc(c.x, c.y, es * Math.max(W, H) * 0.5, 0, 6.283); ctx.stroke(); } }

    if (sparks.length) { for (var q = sparks.length - 1; q >= 0; q--) { var k = sparks[q];
      k.x += k.vx; k.y += k.vy; k.vx *= .94; k.vy *= .94; k.life -= .022;
      if (k.life <= 0) { sparks.splice(q, 1); continue; }
      ctx.beginPath(); ctx.arc(k.x, k.y, k.r, 0, 6.283); ctx.fillStyle = 'rgba(205,238,255,' + k.life + ')'; ctx.fill(); } }

    ctx.globalCompositeOperation = 'source-over';
    if (bootStart && now < lockTime) { var be = clamp((now - bootStart) / (lockTime - bootStart), 0, 1); if (pctEl) pctEl.textContent = Math.round(be * 100); }
    requestAnimationFrame(frame);
  }

  function setPhase(t) { phaseEl.classList.remove('show'); void phaseEl.offsetWidth; phaseEl.textContent = t; phaseEl.classList.add('show'); }

  var bootStart = 0, lockTime = 0, finished = false, totalLen = 0;
  function finish() {
    if (finished) return; finished = true;
    ob.classList.add('exiting'); document.body.classList.remove('no-scroll');
    setTimeout(function () { ob.classList.add('done'); }, 700);
    setTimeout(function () { ob.remove(); }, 1500);
  }

  function run() {
    var t0 = performance.now(); bootStart = t0; lockTime = t0 + 3900;
    try { totalLen = forgePath.getTotalLength(); } catch (e) { totalLen = 4000; }
    forgePath.style.strokeDasharray = totalLen;
    forgePath.style.strokeDashoffset = totalLen;

    mode = 'warp'; coreTarget = 0.18;
    ob.dataset.phase = 1; setPhase('Initializing core');
    requestAnimationFrame(function () { ob.classList.add('booted'); });

    setTimeout(function () { mode = 'vortex'; coreTarget = 0.6; ob.dataset.phase = 2; ob.classList.add('charging'); setPhase('Charging core'); }, 1100);

    setTimeout(function () {
      ob.dataset.phase = 3; setPhase('Forging core');
      var dur = 1500, st = performance.now();
      (function draw() {
        var e = clamp((performance.now() - st) / dur, 0, 1);
        forgePath.style.strokeDashoffset = totalLen * (1 - ease(e));
        if (e < 1) requestAnimationFrame(draw);
      })();
    }, 2400);

    setTimeout(function () {
      mode = 'burst'; reseedBurst(); coreI = 1; coreTarget = 0.25;
      ob.dataset.phase = 4; ob.classList.remove('charging');
      ob.classList.add('forged', 'flashing', 'impact', 'shaking');
      shock = performance.now(); spawnSparks();
      if (pctEl) pctEl.textContent = 100; setPhase('Core online');
      setTimeout(function () { ob.classList.remove('shaking'); }, 340);
      setTimeout(function () { ob.classList.remove('impact'); }, 500);
      setTimeout(function () { ob.classList.remove('flashing'); }, 600);
    }, 3900);

    setTimeout(function () { ob.dataset.phase = 5; setPhase('Calibrating systems'); }, 4250);
    setTimeout(function () { mode = 'ambient'; coreTarget = 0.1; }, 4700);

    setTimeout(function () {
      var fs = performance.now();
      (function dim() { globalFade = Math.max(0.22, 1 - (performance.now() - fs) / 900); if (globalFade > 0.22) requestAnimationFrame(dim); })();
    }, 6000);

    setTimeout(finish, 7000);
  }

  ob.addEventListener('click', finish);
  resize(); buildParticles(); requestAnimationFrame(frame); run();
  window.addEventListener('resize', function () { resize(); buildParticles(); });
})();

/* ---------- 3) loader reveal on enter ---------- */
(function () { if (!pt) return; if (window.__introWillPlay) return; ptReveal(); })();

/* ---------- 4) page-switch interception ---------- */
(function () {
  if (!pt) return;
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#') return;
    if (href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0 || href.indexOf('javascript:') === 0) return;
    if (a.target === '_blank') return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (a.hostname && a.hostname !== location.hostname) return;
    if (a.href === location.href) { e.preventDefault(); return; }
    e.preventDefault();
    ptCoverThen(function () { location.href = a.href; });
  });
  window.addEventListener('pageshow', function (ev) { if (ev.persisted && pt) pt.classList.remove('cover'); });
})();

/* ---------- 5) sticky nav ---------- */
(function () {
  var nav = document.querySelector('.nav');
  if (!nav) return;
  var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 30); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* ---------- 6) mobile menu ---------- */
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.querySelector('.nav-menu');
  if (!toggle || !menu) return;
  var setOpen = function (open) { toggle.classList.toggle('open', open); menu.classList.toggle('open', open); };
  toggle.addEventListener('click', function () { setOpen(!menu.classList.contains('open')); });
  menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
})();

/* ---------- 7) scroll reveal ---------- */
(function () {
  var items = document.querySelectorAll('.reveal');
  if (!items.length || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var el = entry.target, delay = parseInt(el.dataset.delay || '0', 10);
        setTimeout(function () { el.classList.add('in'); }, delay);
        io.unobserve(el);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (el) { io.observe(el); });
})();

/* ---------- 8) contact form ---------- */
(function () {
  var form = document.getElementById('contactForm');
  if (!form) return;
  var success = document.getElementById('formSuccess');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.style.display = 'none';
    if (success) success.classList.add('show');
  });
})();

/* ---------- 9) footer year ---------- */
(function () { var y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear(); })();

/* ===================== UPGRADE: interactive functions ===================== */

/* scroll progress bar */
(function () {
  var bar = document.getElementById('scrollBar');
  if (!bar) return;
  var upd = function () {
    var h = document.documentElement;
    var sc = h.scrollTop || document.body.scrollTop;
    var max = (h.scrollHeight - h.clientHeight) || 1;
    bar.style.width = (sc / max * 100) + '%';
  };
  upd();
  window.addEventListener('scroll', upd, { passive: true });
  window.addEventListener('resize', upd);
})();

/* back to top */
(function () {
  var b = document.getElementById('toTop');
  if (!b) return;
  var t = function () { b.classList.toggle('show', window.scrollY > 500); };
  t();
  window.addEventListener('scroll', t, { passive: true });
  b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: REDUCE ? 'auto' : 'smooth' }); });
})();

/* animated counters */
(function () {
  var els = document.querySelectorAll('.count');
  if (!els.length) return;
  var run = function (el) {
    var target = parseFloat(el.dataset.count) || 0;
    var suf = el.dataset.suffix || '';
    var dec = el.dataset.dec ? parseInt(el.dataset.dec, 10) : 0;
    if (REDUCE) { el.textContent = target.toFixed(dec) + suf; return; }
    var st = null, dur = 1400;
    var step = function (ts) {
      if (!st) st = ts;
      var p = Math.min((ts - st) / dur, 1);
      el.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (!('IntersectionObserver' in window)) { els.forEach(run); return; }
  var io = new IntersectionObserver(function (en) {
    en.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
  }, { threshold: 0.4 });
  els.forEach(function (el) { io.observe(el); });
})();

/* testimonials slider */
(function () {
  var s = document.getElementById('slider');
  if (!s) return;
  var track = s.querySelector('.slides');
  var slides = s.querySelectorAll('.slides > *');
  var dotsWrap = s.querySelector('.slider-dots');
  var i = 0, n = slides.length, timer;
  var dots = [];
  for (var d = 0; d < n; d++) {
    (function (idx) {
      var b = document.createElement('button');
      b.setAttribute('aria-label', 'Go to slide ' + (idx + 1));
      if (idx === 0) b.className = 'active';
      b.addEventListener('click', function () { go(idx); reset(); });
      dotsWrap.appendChild(b);
      dots.push(b);
    })(d);
  }
  function go(idx) {
    i = (idx + n) % n;
    track.style.transform = 'translateX(-' + (i * 100) + '%)';
    dots.forEach(function (b, k) { b.classList.toggle('active', k === i); });
  }
  var prev = s.querySelector('.arrow.prev'), next = s.querySelector('.arrow.next');
  if (prev) prev.addEventListener('click', function () { go(i - 1); reset(); });
  if (next) next.addEventListener('click', function () { go(i + 1); reset(); });
  function reset() { if (REDUCE) return; clearInterval(timer); timer = setInterval(function () { go(i + 1); }, 5000); }
  reset();
  s.addEventListener('mouseenter', function () { clearInterval(timer); });
  s.addEventListener('mouseleave', reset);
})();

/* FAQ accordion */
(function () {
  var items = document.querySelectorAll('.faq-item');
  if (!items.length) return;
  items.forEach(function (it) {
    var q = it.querySelector('.faq-q'), a = it.querySelector('.faq-a');
    q.addEventListener('click', function () {
      var open = it.classList.contains('open');
      items.forEach(function (o) { o.classList.remove('open'); var oa = o.querySelector('.faq-a'); if (oa) oa.style.maxHeight = null; });
      if (!open) { it.classList.add('open'); a.style.maxHeight = a.scrollHeight + 'px'; }
    });
  });
})();

/* ROI / savings calculator */
(function () {
  var staff = document.getElementById('roiStaff');
  if (!staff) return;
  var hours = document.getElementById('roiHours'), rate = document.getElementById('roiRate'), eff = document.getElementById('roiEff');
  var so = document.getElementById('roiStaffOut'), ho = document.getElementById('roiHoursOut'), ro = document.getElementById('roiRateOut'), eo = document.getElementById('roiEffOut');
  var hv = document.getElementById('roiHoursSaved'), mo = document.getElementById('roiMoSaved'), yr = document.getElementById('roiYrSaved');
  var money = function (v) { return '$' + Math.round(v).toLocaleString(); };
  function calc() {
    var s = +staff.value, h = +hours.value, r = +rate.value, e = +eff.value / 100;
    so.textContent = s; ho.textContent = h; ro.textContent = '$' + r; eo.textContent = Math.round(e * 100) + '%';
    var hrsMonth = s * h * 4.33 * e;
    hv.textContent = Math.round(hrsMonth).toLocaleString();
    mo.textContent = money(hrsMonth * r);
    yr.textContent = money(hrsMonth * r * 12);
  }
  [staff, hours, rate, eff].forEach(function (el) { el.addEventListener('input', calc); });
  calc();
})();

/* portfolio filter */
(function () {
  var bar = document.getElementById('filterbar');
  if (!bar) return;
  var cards = document.querySelectorAll('[data-cat]');
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    bar.querySelectorAll('button').forEach(function (x) { x.classList.remove('active'); });
    b.classList.add('active');
    var f = b.dataset.filter;
    cards.forEach(function (c) { c.classList.toggle('hide', !(f === 'all' || c.dataset.cat === f)); });
  });
})();

/* newsletter (footer) */
(function () {
  var f = document.getElementById('newsletterForm');
  if (!f) return;
  var ok = f.parentElement.querySelector('.ok');
  f.addEventListener('submit', function (e) { e.preventDefault(); f.reset(); if (ok) ok.classList.add('show'); });
})();

/* AI assistant chatbot (scripted) */
(function () {
  var launch = document.getElementById('chatLaunch'), panel = document.getElementById('chatPanel');
  if (!launch || !panel) return;
  var body = document.getElementById('chatBody'),
      closeB = document.getElementById('chatClose'),
      form = document.getElementById('chatForm'),
      text = document.getElementById('chatText'),
      sugg = document.getElementById('chatSugg');

  var KB = [
    { k: ['service', 'offer', 'do you do', 'what do', 'help with', 'can you'], a: "We build AI &amp; automation for SMEs: AI chatbots &amp; sales agents, workflow automation (n8n), HR systems, CRM &amp; marketing automation, and custom dashboards. Which area interests you?" },
    { k: ['price', 'cost', 'how much', 'pricing', 'budget', 'rate'], a: "Every project is scoped to your needs, so pricing varies. The best first step is a free consultation where we map your savings. <a href='contact.html'>Book a free call &rarr;</a>" },
    { k: ['facebook', 'messenger', 'social', 'instagram', 'page'], a: "Yes! We build Facebook/Messenger AI bots that auto-reply, qualify leads and hand hot ones to your team. See <a href='portfolio.html'>our work &rarr;</a>" },
    { k: ['hr', 'recruit', 'attendance', 'employee', 'staff', 'leave'], a: "Our HR automation covers recruitment, interview scheduling, attendance and a live dashboard &mdash; typically saving 20+ hours a week. More on the <a href='services.html'>services page &rarr;</a>" },
    { k: ['contact', 'call', 'talk', 'book', 'consult', 'demo', 'meeting'], a: "Great &mdash; head to the <a href='contact.html'>contact page</a> to book a free 30-minute consultation. We usually reply within 24 hours." },
    { k: ['industry', 'restaurant', 'retail', 'clinic', 'hotel', 'logistics', 'shop'], a: "We work across restaurants, retail, HR, hospitality, logistics, healthcare and more. See how we help your sector on the <a href='industries.html'>industries page &rarr;</a>" },
    { k: ['time', 'how long', 'fast', 'quick', 'when'], a: "Most first automations launch within 1&ndash;3 weeks. We start with your highest-impact task so you see results fast." },
    { k: ['hi', 'hello', 'hey', 'good '], a: "Hello! 👋 What would you like to automate? You can ask about our services, pricing, or book a free call." },
    { k: ['thank', 'thanks', 'great', 'awesome', 'cool'], a: "You're welcome! Anything else I can help with? When you're ready, the <a href='contact.html'>contact page</a> is the fastest way to start." }
  ];
  var FALLBACK = "Thanks for your message! For anything specific, the fastest way is a free consultation &mdash; head to the <a href='contact.html'>contact page</a> and we'll get right back to you.";
  var GREET = "Hi! I'm the AI AUTONO assistant 🤖 Ask me what we do, how much it costs, or how we could automate your business.";
  var seeded = false;

  function addMsg(txt, who) {
    var d = document.createElement('div');
    d.className = 'msg ' + who;
    d.innerHTML = txt;
    body.appendChild(d);
    body.scrollTop = body.scrollHeight;
    return d;
  }
  function botReply(q) {
    var t = addMsg("<span></span><span></span><span></span>", "bot typing");
    var ql = ' ' + q.toLowerCase() + ' ', ans = FALLBACK;
    for (var i = 0; i < KB.length; i++) {
      var hit = false;
      for (var j = 0; j < KB[i].k.length; j++) { if (ql.indexOf(KB[i].k[j]) >= 0) { hit = true; break; } }
      if (hit) { ans = KB[i].a; break; }
    }
    setTimeout(function () { t.className = 'msg bot'; t.innerHTML = ans; body.scrollTop = body.scrollHeight; }, 650 + Math.random() * 500);
  }
  function openChat() {
    panel.classList.add('open');
    launch.classList.add('hidden');
    if (!seeded) { seeded = true; addMsg(GREET, 'bot'); }
    if (text) text.focus();
  }
  function closeChat() { panel.classList.remove('open'); launch.classList.remove('hidden'); }

  launch.addEventListener('click', openChat);
  if (closeB) closeB.addEventListener('click', closeChat);
  if (sugg) sugg.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var q = b.textContent; addMsg(q, 'user'); botReply(q);
  });
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = (text.value || '').trim(); if (!q) return;
    addMsg(q, 'user'); text.value = ''; botReply(q);
  });
})();

/* ===================== PHASE 1: Theme controller & Social links ===================== */

/* Theme toggle & OS preference sync (does NOT initialize theme; inline <head> script owns initialization) */
(function () {
  var THEME_KEY = 'aiautono_theme';
  var THEME_COLORS = { dark: '#04060f', light: '#f8fafc' };
  var root = document.documentElement;
  var btn = document.getElementById('themeToggle');
  var metaTheme = document.querySelector('meta[name="theme-color"]');

  function getStoredTheme() {
    try {
      var v = localStorage.getItem(THEME_KEY);
      return (v === 'light' || v === 'dark') ? v : null;
    } catch (e) {
      return null;
    }
  }

  function saveTheme(theme) {
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  }

  function currentTheme() {
    return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function syncUI(theme) {
    if (metaTheme) metaTheme.setAttribute('content', THEME_COLORS[theme] || THEME_COLORS.dark);
    if (btn) {
      var next = theme === 'light' ? 'dark' : 'light';
      btn.setAttribute('aria-label', 'Switch to ' + next + ' mode');
      btn.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
      btn.setAttribute('title', 'Switch to ' + next + ' mode');
    }
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    syncUI(theme);
  }

  /* Sync toggle button & meta to whatever the inline <head> script already initialized */
  syncUI(currentTheme());

  /* Enable smooth theme transitions only after initial page load to avoid flash */
  if (!REDUCE) {
    var enableTransitions = function () {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { root.classList.add('theme-ready'); });
      });
    };
    if (document.readyState === 'complete') enableTransitions();
    else window.addEventListener('load', enableTransitions, { once: true });
  }

  if (btn) {
    btn.addEventListener('click', function () {
      var next = currentTheme() === 'light' ? 'dark' : 'light';
      applyTheme(next);
      saveTheme(next);
    });
  }

  /* Respond to OS theme changes ONLY when no manual preference is saved */
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: light)');
    var onOSChange = function (e) {
      if (getStoredTheme()) return;
      applyTheme(e.matches ? 'light' : 'dark');
    };
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onOSChange);
    else if (typeof mq.addListener === 'function') mq.addListener(onOSChange);
  }
})();

/* Centralized footer social media renderer */
(function () {
  var PLATFORMS = [
    {
      key: 'facebook',
      label: 'AI AUTONO on Facebook',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-8.2h2.76l.41-3.2H13.5V7.56c0-.93.26-1.56 1.59-1.56h1.7V3.14c-.3-.04-1.31-.14-2.49-.14-2.46 0-4.15 1.5-4.15 4.26V9.6H7.36v3.2h2.79V21h3.35Z"/></svg>'
    },
    {
      key: 'linkedin',
      label: 'AI AUTONO on LinkedIn',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.94 8.5H3.56V19.5h3.38V8.5ZM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92ZM20.44 13.02c0-3.03-1.62-4.77-4.23-4.77-1.95 0-2.83 1.07-3.32 1.83V8.5H9.52c.04.98 0 11 0 11h3.37v-6.14c0-.33.02-.66.12-.89.26-.66.86-1.34 1.87-1.34 1.32 0 1.85 1.01 1.85 2.49V19.5h3.37l.34-6.48Z"/></svg>'
    },
    {
      key: 'telegram',
      label: 'AI AUTONO on Telegram',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.2 4.6a1.1 1.1 0 0 0-1.15-.15L3.3 11.2a1 1 0 0 0 .06 1.88l4.1 1.35 1.55 4.95a1 1 0 0 0 1.66.4l2.28-2.25 4.48 3.3a1.1 1.1 0 0 0 1.72-.66l2.45-14.3a1.1 1.1 0 0 0-.4-1.27ZM9.45 14.3l8.18-5.9-6.25 7.3-.28 2.42-1.17-3.7-.48-.12Z"/></svg>'
    },
    {
      key: 'youtube',
      label: 'AI AUTONO on YouTube',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.92 4.78 12 4.78 12 4.78s-5.92 0-7.64.46a2.75 2.75 0 0 0-1.94 1.95A28.7 28.7 0 0 0 2 12a28.7 28.7 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.95c1.72.46 7.64.46 7.64.46s5.92 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95A28.7 28.7 0 0 0 22 12a28.7 28.7 0 0 0-.42-4.81ZM10 15.1V8.9l5.2 3.1-5.2 3.1Z"/></svg>'
    },
    {
      key: 'instagram',
      label: 'AI AUTONO on Instagram',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>'
    },
    {
      key: 'tiktok',
      label: 'AI AUTONO on TikTok',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.59 2.59 0 0 1-2.59-2.59 2.59 2.59 0 0 1 2.59-2.59c.27 0 .53.04.78.12V9.66a5.76 5.76 0 0 0-.78-.05A5.68 5.68 0 0 0 4.18 15.3 5.68 5.68 0 0 0 9.86 21a5.68 5.68 0 0 0 5.68-5.68V9.01a7.35 7.35 0 0 0 4.28 1.38V7.3a4.28 4.28 0 0 1-3.22-1.48Z"/></svg>'
    }
  ];

  function isValidHttpUrl(value) {
    if (typeof value !== 'string') return false;
    var trimmed = value.trim();
    if (!trimmed || trimmed === '#') return false;
    try {
      var parsed = new URL(trimmed);
      return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && !!parsed.hostname;
    } catch (e) {
      return false;
    }
  }

  function renderSocialLinks(linksOverride) {
    var wrap = document.getElementById('footerSocialWrap');
    var container = document.getElementById('footerSocial');
    if (!wrap || !container) return;

    var config = linksOverride || (typeof SOCIAL_LINKS !== 'undefined' ? SOCIAL_LINKS : null);
    container.innerHTML = '';

    if (!config || typeof config !== 'object') {
      wrap.hidden = true;
      return;
    }

    var count = 0;
    for (var i = 0; i < PLATFORMS.length; i++) {
      var p = PLATFORMS[i];
      var raw = config[p.key];
      if (!isValidHttpUrl(raw)) continue;

      var a = document.createElement('a');
      a.href = raw.trim();
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', p.label);
      a.setAttribute('title', p.label);
      a.innerHTML = p.svg;
      container.appendChild(a);
      count++;
    }

    wrap.hidden = count === 0;
  }

  window.renderSocialLinks = renderSocialLinks;
  renderSocialLinks();
})();
