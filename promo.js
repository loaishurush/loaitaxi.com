/* Loai Taxi seasonal popup: Santa video floating over the site. Self-contained (needs /promo.mp4). */
(function () {
  'use strict';
  var qs = location.search.indexOf('promo=1') > -1 || !!window.__promoNoAuto;
  var now = new Date(), START = new Date(2026, 11, 15), END = new Date(2027, 0, 16);
  if (!qs && (now < START || now >= END)) return;
  try { if (!qs && sessionStorage.getItem('loai_promo_seen')) return; } catch (e) {}
  if (!qs && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var PORT = false, SRC = window.__promoSrc || (PORT ? '/promo-v.mp4' : '/promo.mp4'), FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif';
  var closed = false, shown = false, raf = 0, t0 = 0, vol = .8, soundOn = false;

  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  var SNOW = (function () { var R = rng(5), a = []; for (var i = 0; i < 110; i++) a.push({ x: R(), y: R(), s: R() * 2.4 + .7, v: R() * .06 + .03, w: R() * 6.28 }); return a; })();

  var ov = document.createElement('div');
  ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Season greetings from Loai Taxi');
  ov.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:2147483000;opacity:0;transition:opacity .9s ease;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(6,10,32,.95),rgba(2,4,14,.97))';
  var cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none';
  var wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;pointer-events:none;max-width:none;width:' + (PORT ? 'min(100vw,calc(92vh*0.5621))' : 'min(100vw,1100px,138vh)');
  var v = document.createElement('video'); v.src = SRC; v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
  var MK = PORT ? 'linear-gradient(to right,transparent,#000 8%,#000 92%,transparent),linear-gradient(to bottom,transparent,#000 6%,#000 94%,transparent)' : 'linear-gradient(to right,transparent,#000 5%,#000 95%,transparent),linear-gradient(to bottom,transparent,#000 7%,#000 93%,transparent)';
  v.style.cssText = 'display:block;width:100%;height:auto;-webkit-mask-image:' + MK + ';mask-image:' + MK + ';-webkit-mask-composite:source-in;mask-composite:intersect';
  wrap.appendChild(v);
  var foot = document.createElement('div'); foot.style.cssText = 'position:relative;margin-top:2vh;text-align:center;color:#fff;font-family:' + FONT + ';opacity:0;transition:opacity 1s ease;text-shadow:0 2px 14px rgba(0,0,0,.8);padding:0 16px';
  foot.innerHTML = '<div style="font-weight:800;font-size:clamp(18px,4.6vw,34px);letter-spacing:.2px">Wishing you safe journeys in 2027</div><div style="margin-top:6px;font-weight:600;font-size:clamp(13px,3.2vw,19px);color:#ffe9a8">Taxi to Ben Gurion Airport &middot; loaitaxi.com</div>';
  var x = document.createElement('button'); x.setAttribute('aria-label', 'Close');
  x.innerHTML = '<svg width="18" height="18" viewBox="0 0 18 18"><path d="M3 3l12 12M15 3L3 15" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>';
  x.style.cssText = 'pointer-events:auto;position:absolute;top:calc(12px + env(safe-area-inset-top));right:12px;width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(10,14,34,.7);cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;z-index:3';
  var snd = document.createElement('div');
  snd.style.cssText = 'pointer-events:auto;position:absolute;left:12px;top:calc(12px + env(safe-area-inset-top));z-index:3;display:flex;align-items:center;gap:10px;height:46px;padding:0 14px 0 6px;border-radius:23px;border:1px solid rgba(255,255,255,.3);background:rgba(10,14,34,.7);color:#fff;font-weight:600;font-size:13px;font-family:' + FONT;
  var sb = document.createElement('button'); sb.setAttribute('aria-label', 'Sound on/off'); sb.style.cssText = 'width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.14);cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;flex:none';
  var sl = document.createElement('span'); sl.textContent = 'Tap for sound'; sl.style.cssText = 'color:#fff;font-weight:600;font-size:13px;white-space:nowrap';
  var rg = document.createElement('input'); rg.type = 'range'; rg.min = 0; rg.max = 100; rg.value = 80; rg.setAttribute('aria-label', 'Volume'); rg.style.cssText = 'width:84px;display:none;accent-color:#ffc400';
  function icon(on) { sb.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z" fill="#fff"/>' + (on ? '<path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/>' : '<path d="M23 9l-6 6M17 9l6 6"/>') + '</svg>'; }
  icon(false); snd.appendChild(sb); snd.appendChild(sl); snd.appendChild(rg);
  ov.appendChild(cv); ov.appendChild(wrap); ov.appendChild(foot); ov.appendChild(x); ov.appendChild(snd);

  var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1;
  function size() { dpr = Math.min(window.devicePixelRatio || 1, 3); W = window.innerWidth; H = window.innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  function draw(t) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#fff';
    SNOW.forEach(function (s) { var y = ((s.y + t * s.v) % 1) * H, xx = (s.x + Math.sin(t * .6 + s.w) * .02) * W; ctx.globalAlpha = .35 + s.s / 4.5; ctx.beginPath(); ctx.arc(xx, y, s.s, 0, 6.283); ctx.fill(); });
    ctx.globalAlpha = 1;
  }
  function close(remember) {
    if (closed) return; closed = true; cancelAnimationFrame(raf);
    try { v.pause(); } catch (e) {}
    ov.style.opacity = '0'; setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); v.removeAttribute('src'); try { v.load(); } catch (e) {} }, 1000);
    document.removeEventListener('keydown', onKey);
  }
  function onKey(e) { if (e.key === 'Escape') close(); }
  function loop(ts) {
    if (closed) return; if (!t0) t0 = ts; var t = (ts - t0) / 1000; draw(t);
    var tf = PORT ? 14.0 : 18.9;
    if (!PORT && t > 15.8) foot.style.opacity = '1';
    if (t > tf + 1.0) { close(); return; }
    if (t > tf && ov.style.opacity !== '0') ov.style.opacity = '0';
    raf = requestAnimationFrame(loop);
  }
  function show() {
    if (shown || closed) return; shown = true; clearTimeout(giveUp);
    try { if (!qs) sessionStorage.setItem('loai_promo_seen', '1'); } catch (e) {}
    size(); draw(0);
    requestAnimationFrame(function () { ov.style.opacity = '1'; });
    raf = requestAnimationFrame(loop);
  }
  var giveUp;
  function init() {
    giveUp = setTimeout(function () { if (!shown) close(false); }, 12000);   // slow connection: skip silently
    document.body.appendChild(ov); size();
    x.addEventListener('click', function () { close(); });
    sb.addEventListener('click', function () { soundOn = !soundOn; v.muted = !soundOn; v.volume = vol; icon(soundOn); sl.style.display = 'none'; rg.style.display = soundOn ? 'block' : 'none'; });
    rg.addEventListener('input', function () { vol = rg.value / 100; v.volume = vol; });
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', function () { if (!closed) size(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) close(false); });
    v.addEventListener('playing', function () { show(); }, { once: true });
    v.addEventListener('error', function () { close(false); });
    var p = v.play(); if (p && p.catch) p.catch(function () { close(false); });
  }
  if (document.readyState === 'complete') init(); else window.addEventListener('load', init);
  window.__promoVideo = v;
})();
