// js/newsletter-popup.js
//
// Pastor Olumide Oni — newsletter sign-up pop-up (Dawn, Dec 6 2026).
// Same pipeline as the pop-up on mfmmegaregion2usa.org: sign-ups go to MFM Mega Region 2's Brevo list
// "MFM Newsletter — Main" and get the same welcome email and newsletters. The site itself holds no keys:
// it posts to the MR2 site's partner endpoint, which checks the request and hands it to MR2's own subscribe code.
//
// Add to a page with one line:  <script src="/js/newsletter-popup.js" defer></script>
//
// Behaviour:
//   * Home, Daily Word and Sermons only. Never on Links, Contact, the book reader or other pages.
//   * Opens 7 s after the page opens, or once half the page has been scrolled (whichever comes later than 7 s).
//   * Never over the open mobile menu or the video player, never while someone is typing in a form.
//   * Accessible dialog: focus moves in and stays in, Escape closes, focus goes back, page scroll locked.
//   * Never shows again after a sign-up; after a dismiss (X, Escape, click outside) it waits 14 days.
//   * Bot checks: a hidden honeypot field and the time since the pop-up opened (the endpoint checks both,
//     plus the site it came from and 5 sign-ups an hour per connection).

(function () {
  'use strict';

  var CONFIG = {
    endpoint: 'https://mfmmegaregion2usa.org/.netlify/functions/subscribe-partner',
    minDelayMs: 7000,
    scrollRatio: 0.5,
    routes: /^\/(index(\.html)?|daily-word(\.html)?|sermons(\.html)?)?$/,
    dismissSuppressDays: 14,
    subscribedFlag: 'po-newsletter-subscribed',
    dismissedFlag: 'po-newsletter-dismissed-until',
    privacyUrl: 'https://www.mfmmegaregion2usa.org/privacy.html',
  };

  function store(fn) { try { return fn(window.localStorage); } catch (e) { return null; } }

  function shouldShow() {
    if (!CONFIG.routes.test(location.pathname)) return false;
    if (store(function (s) { return s.getItem(CONFIG.subscribedFlag); }) === '1') return false;
    var until = parseInt(store(function (s) { return s.getItem(CONFIG.dismissedFlag); }) || '0', 10);
    if (until && Date.now() < until) return false;
    return true;
  }

  function busy() {
    var nav = document.getElementById('siteNav');
    if (nav && nav.classList.contains('open')) return true;
    if (document.body.classList.contains('lb-lock')) return true;
    var ms = document.querySelectorAll('[aria-modal="true"]');
    for (var i = 0; i < ms.length; i++) { if (ms[i].getClientRects().length) return true; }
    var ae = document.activeElement;
    if (ae && ae.closest && ae.closest('form')) return true;
    return false;
  }

  var css = [
    '.po-pop{position:fixed;inset:0;z-index:99998;display:flex;align-items:center;justify-content:center;padding:20px;',
    'background:rgba(15,27,61,.66);opacity:0;transition:opacity .5s ease;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}',
    '.po-pop.is-open{opacity:1}',
    '.po-card{position:relative;width:100%;max-width:440px;max-height:calc(100vh - 40px);overflow:auto;background:#fff;color:#0F1B3D;',
    'border-radius:20px;box-shadow:0 24px 60px rgba(15,27,61,.35);text-align:center;',
    'font:16px/1.55 "Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif;',
    'opacity:0;transform:translateY(24px) scale(.97);transition:opacity .45s ease .1s,transform .6s cubic-bezier(.16,1,.3,1) .1s}',
    '.po-pop.is-open .po-card{opacity:1;transform:none}',
    '@media (prefers-reduced-motion:reduce){.po-pop,.po-card{transition:opacity .2s ease!important;transform:none!important}}',
    '.po-top{background:#1E4FD8;color:#fff;padding:30px 28px 22px;border-radius:20px 20px 0 0;position:relative;overflow:hidden}',
    '.po-top::after{content:"";position:absolute;right:-40px;top:-40px;width:150px;height:150px;border-radius:50%;background:#FFC93C;opacity:.22}',
    '.po-photo{width:76px;height:76px;border-radius:50%;object-fit:cover;border:3px solid #FFC93C;margin:0 auto 12px;display:block;position:relative;z-index:1}',
    '.po-eyebrow{font-weight:700;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#FFC93C;margin:0 0 6px;position:relative;z-index:1}',
    '.po-title{font-family:Anton,Impact,"Arial Narrow",sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:.01em;',
    'font-size:32px;line-height:1.05;margin:0;color:#fff;position:relative;z-index:1}',
    '.po-body{padding:20px 28px 24px}',
    '.po-lede{margin:0 0 16px;color:#3A4566;font-size:15px}',
    '.po-form{display:flex;flex-direction:column;gap:10px}',
    '.po-input{width:100%;min-height:48px;padding:12px 14px;border:2px solid #E3E8F5;border-radius:12px;font:inherit;color:#0F1B3D;background:#F4F6FC;box-sizing:border-box}',
    '.po-input:focus{border-color:#1E4FD8;background:#fff;outline:none}',
    '.po-btn{min-height:50px;border:0;border-radius:12px;background:#FFC93C;color:#0F1B3D;font:800 16px "Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer}',
    '.po-btn:hover{background:#ffd666}.po-btn[disabled]{opacity:.6;cursor:wait}',
    '.po-card :focus-visible{outline:3px solid #FFC93C;outline-offset:2px}',
    '.po-fine{margin:12px 0 0;font-size:12.5px;line-height:1.5;color:#5B6684}',
    '.po-fine a{color:#1E4FD8}',
    '.po-status{margin-top:4px;padding:9px 12px;border-radius:10px;font-size:14px;background:#FFF1EE;color:#B42318}',
    '.po-close{position:absolute;top:8px;right:8px;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.16);',
    'color:#fff;font-size:24px;line-height:1;cursor:pointer;z-index:2}',
    '.po-close:hover{background:rgba(255,255,255,.28)}',
    '.po-hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;overflow:hidden}',
    '.po-lock{overflow:hidden}',
    '@media (max-width:480px){.po-title{font-size:28px}.po-top{padding:26px 22px 18px}.po-body{padding:18px 22px 22px}}',
  ].join('');

  var html = [
    '<div class="po-card" role="dialog" aria-modal="true" aria-labelledby="po-title" aria-describedby="po-lede">',
    '<button type="button" class="po-close" aria-label="Close sign-up">&times;</button>',
    '<div class="po-view-form">',
    '<div class="po-top"><img class="po-photo" src="/img/pastor-portrait.jpg" alt="" width="76" height="76">',
    '<p class="po-eyebrow">Stay connected</p>',
    '<h2 class="po-title" id="po-title">Pray with me every month</h2></div>',
    '<div class="po-body">',
    '<p class="po-lede" id="po-lede">Join the MFM Mega Region 2 newsletter for prayer points, my sermons and the next crusade near you.</p>',
    '<form class="po-form" novalidate>',
    '<input class="po-input" name="FIRSTNAME" type="text" placeholder="Your name" aria-label="Your name" autocomplete="given-name" required>',
    '<input class="po-input" name="EMAIL" type="email" placeholder="Email address" aria-label="Email address" autocomplete="email" required>',
    '<input class="po-hp" type="text" name="hp_website" tabindex="-1" autocomplete="off" aria-hidden="true">',
    '<button type="submit" class="po-btn">Sign me up</button>',
    '<div class="po-status" role="status" aria-live="polite" hidden></div>',
    '</form>',
    '<p class="po-fine">No spam. Unsubscribe anytime. ',
    '<a href="' + CONFIG.privacyUrl + '" target="_blank" rel="noopener">Privacy Policy</a></p>',
    '</div></div>',
    '<div class="po-view-done" hidden>',
    '<div class="po-top"><p class="po-eyebrow">You\'re in</p><h2 class="po-title" tabindex="-1">Welcome to the family</h2></div>',
    '<div class="po-body"><p class="po-lede">Check your inbox: your welcome note from MFM Mega Region 2 is on its way. ',
    'If you don\'t see it, look in Promotions or Spam.</p></div>',
    '</div>',
    '</div>',
  ].join('');

  function open() {
    if (!shouldShow()) return;
    if (busy()) { setTimeout(open, 4000); return; }

    var style = document.createElement('style');
    style.id = 'po-pop-styles';
    style.textContent = css;
    document.head.appendChild(style);

    var wrap = document.createElement('div');
    wrap.className = 'po-pop';
    wrap.innerHTML = html;
    document.body.appendChild(wrap);

    var card = wrap.querySelector('.po-card');
    var closeBtn = wrap.querySelector('.po-close');
    var form = wrap.querySelector('.po-form');
    var viewForm = wrap.querySelector('.po-view-form');
    var viewDone = wrap.querySelector('.po-view-done');
    var status = wrap.querySelector('.po-status');
    var btn = wrap.querySelector('.po-btn');
    var opener = document.activeElement;
    var openedAt = Date.now();
    var closed = false;

    function focusables() {
      return [].slice.call(card.querySelectorAll('button,input:not(.po-hp),a[href],[tabindex="0"]'))
        .filter(function (el) { return el.getClientRects().length; });
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
      if (e.key !== 'Tab') return;
      var f = focusables(); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    function close(dismiss) {
      if (closed) return; closed = true;
      wrap.classList.remove('is-open');
      document.removeEventListener('keydown', onKey, true);
      document.documentElement.classList.remove('po-lock');
      setTimeout(function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 550);
      if (dismiss) store(function (s) {
        s.setItem(CONFIG.dismissedFlag, String(Date.now() + CONFIG.dismissSuppressDays * 864e5));
      });
      if (opener && opener.focus) { try { opener.focus(); } catch (e) {} }
    }
    function say(msg) { status.textContent = msg; status.hidden = false; }

    closeBtn.addEventListener('click', function () { close(true); });
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(true); });
    document.addEventListener('keydown', onKey, true);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = form.EMAIL.value.trim();
      var name = form.FIRSTNAME.value.trim();
      if (form.hp_website.value) return;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { say('Please enter a valid email address.'); form.EMAIL.focus(); return; }
      btn.disabled = true; var label = btn.textContent; btn.textContent = 'Sending…'; status.hidden = true;
      // the endpoint ignores sign-ups sent faster than 1.5 s after opening (bots); a quick autofill just waits a moment
      new Promise(function (r) { setTimeout(r, Math.max(0, 1600 - (Date.now() - openedAt))); }).then(function () { return fetch(CONFIG.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ EMAIL: email, FIRSTNAME: name, hp_website: form.hp_website.value,
          elapsed: Date.now() - openedAt, source: 'popup:' + (location.pathname || '/') }),
      }); })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { s: r.status, d: d }; }); })
        .then(function (res) {
          if (res.d && res.d.ok) {
            store(function (s) { s.setItem(CONFIG.subscribedFlag, '1'); });
            viewForm.hidden = true; viewDone.hidden = false;
            var h = viewDone.querySelector('.po-title'); if (h) h.focus();
            setTimeout(function () { close(false); }, 5000);
            return;
          }
          say(res.d && res.d.error === 'invalid_email' ? 'Please enter a valid email address.'
            : res.s === 429 ? 'Too many tries. Please wait a little and try again.'
            : 'Something went wrong. Please try again in a moment.');
          btn.disabled = false; btn.textContent = label;
        })
        .catch(function () { say('Network error. Please try again.'); btn.disabled = false; btn.textContent = label; });
    });

    document.documentElement.classList.add('po-lock');
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      wrap.classList.add('is-open');
      var first = card.querySelector('input[name="FIRSTNAME"]'); if (first) first.focus();
    }); });
  }

  function schedule() {
    if (!shouldShow()) return;
    var t0 = Date.now(), fired = false;
    function fire() {
      if (fired) return;
      var wait = CONFIG.minDelayMs - (Date.now() - t0);
      if (wait > 0) { setTimeout(fire, wait); return; }
      fired = true; window.removeEventListener('scroll', onScroll); open();
    }
    function onScroll() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      if (h > 0 && window.scrollY / h >= CONFIG.scrollRatio) fire();
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    setTimeout(fire, CONFIG.minDelayMs);
  }

  window.PONewsletterPopup = { open: open };   // for previews and testing
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule);
  else schedule();
})();
