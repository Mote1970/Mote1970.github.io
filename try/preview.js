/* Unfurl free web preview (unfurl.try). Loaded after js/app.js, only in the web preview build.
   It adds: a top line saying it's a preview, a first-visit welcome, "Send to a friend"
   (share sheet with AirDrop and Messages on iPhone, the share sheet on Android, else a QR code
   and Copy link), and fixes words that only make sense once the iPhone app is out.
   The iPhone app never loads this file. */
(function () {
  'use strict';
  var CFG = window.UNFURL_PREVIEW || {};
  var URL_ = CFG.url || location.href.split('#')[0];
  var BETA = CFG.beta || '';
  var LAUNCH = CFG.launch || 'January 12';
  var SITE = CFG.site || '';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var isApple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
  var isAndroid = /Android/.test(navigator.userAgent);
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

  /* ---------- the line at the top of the first screen ---------- */
  var top = el('div', 'pvTop',
    '<span class="pvTag">FREE PREVIEW</span><span class="pvWhen"><span class="full">The iPhone app arrives ' + LAUNCH + '</span><span class="short">App arrives ' + (CFG.launchShort || 'Jan 12') + '</span></span>' +
    '<button class="pvShare" type="button" id="pvShareTop">Send to a friend</button>');
  var landing = $('#landing');
  if (landing) landing.insertBefore(top, landing.firstChild);

  /* ---------- "Send to a friend" ---------- */
  var shareText = 'Try Unfurl, your texts as keepsake scrolls. Opens right in your browser, nothing to install.';
  function qrSheet() {
    closeSheet();
    var s = el('div', 'pvSheet', '<div class="pvCard parchment" role="dialog" aria-modal="true" aria-label="Send Unfurl to a friend">' +
      '<button class="xbtn pvX" aria-label="Close">✕</button>' +
      '<h2>SEND IT TO A FRIEND</h2>' +
      '<p class="lede">They point their phone camera here, or you send them the link. It opens in their browser, iPhone or Android, with nothing to install.</p>' +
      '<img class="pvQR" src="qr.png" alt="QR code for the Unfurl preview" width="220" height="220">' +
      '<div class="pvLink">' + URL_.replace(/^https:\/\//, '') + '</div>' +
      '<button class="btn gold" id="pvCopy" type="button">COPY THE LINK</button>' +
      (isApple ? '<p class="small">On iPhone, the Share button below this page also offers AirDrop.</p>' : '') +
      '</div>');
    document.body.appendChild(s);
    requestAnimationFrame(function () { s.classList.add('on'); });
    s.addEventListener('click', function (e) { if (e.target === s || e.target.closest('.pvX')) closeSheet(); });
    $('#pvCopy', s).onclick = function () {
      var b = this, done = function () { b.textContent = 'COPIED'; setTimeout(function () { b.textContent = 'COPY THE LINK'; }, 1800); };
      try { navigator.clipboard.writeText(URL_).then(done, function () { selectLink(s); }); } catch (e) { selectLink(s); }
    };
  }
  function selectLink(s) { var l = $('.pvLink', s); var r = document.createRange(); r.selectNodeContents(l); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
  function closeSheet() { var s = $('.pvSheet'); if (s) { s.classList.remove('on'); setTimeout(function () { s.remove(); }, 300); } }
  function share() {
    if (navigator.share && (isApple || isAndroid)) {
      navigator.share({ title: 'Unfurl', text: shareText, url: URL_ }).catch(function (e) { if (e && e.name !== 'AbortError') qrSheet(); });
    } else qrSheet();
  }
  window.unfurlShare = share;
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#pvShareTop,.pvShareBtn'); if (b) { e.preventDefault(); share(); } });

  // a Send chip on the shelf too, so people can pass it on after they've tried the example
  var tools = $('#shelfModes');
  if (tools) { var c = el('button', 'chip pvShareBtn', '↗ Send to a friend'); c.type = 'button'; tools.appendChild(c); }

  /* ---------- first visit: one tap to see it ---------- */
  function welcome() {
    var w = el('div', 'pvSheet pvWelcome', '<div class="pvCard parchment" role="dialog" aria-modal="true" aria-label="Welcome to Unfurl">' +
      '<div class="pvSeal" aria-hidden="true"></div>' +
      '<h2>UNFURL</h2>' +
      '<p class="lede">Your texts with someone you love, kept as scrolls. This is a free preview, with nothing to install and nothing uploaded.</p>' +
      '<button class="btn gold" id="pvWatch" type="button">▶ SEE IT IN 20 SECONDS</button>' +
      '<button class="btn plain" id="pvExample" type="button">OPEN AN EXAMPLE SCROLL</button>' +
      '<button class="linkbtn" id="pvLook" type="button">Just look around</button>' +
      '</div>');
    document.body.appendChild(w);
    requestAnimationFrame(function () { w.classList.add('on'); });
    var go = function (fn) { store.set('unfurl.previewWelcomed', '1'); closeSheet(); if (fn) setTimeout(fn, 320); };
    $('#pvWatch', w).onclick = function () { go(function () { var b = $('#introBtn'); if (b) b.click(); }); };
    $('#pvExample', w).onclick = function () { go(function () { var b = $('#openDemo'); if (b) b.click(); }); };
    $('#pvLook', w).onclick = function () { go(); };
  }
  if (!store.get('unfurl.previewWelcomed') && !/#(intro|unfurl=)/.test(location.hash)) setTimeout(welcome, 700);

  /* ---------- words that only fit once the app is out ---------- */
  var betaLine = BETA ? '<p class="small">Want the real app on your iPhone now? <a href="' + BETA + '" target="_blank" rel="noopener">Join the iPhone beta</a> (it uses Apple\'s TestFlight app).</p>' : '';
  var appNote = '<p>The Unfurl app for iPhone arrives on the App Store on <b>' + LAUNCH + '</b>. Until then you can try everything here, and bring in a WhatsApp chat or Android texts right in this browser.</p>' + betaLine;
  function fix(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('p').forEach(function (p) {
      if (p.dataset.pv) return;
      if (/Search the App Store for/.test(p.textContent)) { p.dataset.pv = 1; p.outerHTML = appNote; }
    });
    root.querySelectorAll('.pick[data-k="app"] i').forEach(function (i) { if (!i.dataset.pv) { i.dataset.pv = 1; i.textContent = 'Arrives on the App Store ' + LAUNCH + '. It keeps your scrolls and reads iMessages with the free computer helper.'; } });
    root.querySelectorAll('.pick[data-k="helper"]').forEach(function (b) { if (!b.dataset.pv) { b.dataset.pv = 1; var i = b.querySelector('i'); if (i) i.textContent = 'The free helper for Windows and Mac comes with the ' + LAUNCH + ' launch.'; var g = b.querySelector('.badge'); if (g) g.textContent = 'SOON'; } });
    root.querySelectorAll('.helpcard .dl').forEach(function (d) { if (!d.dataset.pv) { d.dataset.pv = 1; d.innerHTML = '<p class="small">The helper download opens with the ' + LAUNCH + ' launch. For now, try a WhatsApp chat or Android texts.</p>'; } });
    root.querySelectorAll('.helpcard .steps3 li').forEach(function (li) { if (!li.dataset.pv && /to this computer, then choose/.test(li.innerHTML)) { li.dataset.pv = 1; li.innerHTML = li.innerHTML.replace('to this computer', isAndroid ? 'to this phone (save it to Files or Downloads)' : 'to this phone or computer'); } });
    root.querySelectorAll('.legal').forEach(function (l) { if (!l.dataset.pv && /unfurlscrolls\.com\/privacy/.test(l.textContent) && SITE) { l.dataset.pv = 1; l.innerHTML = l.innerHTML.replace('unfurlscrolls.com/privacy', SITE + '/privacy'); } });
  }
  fix(document);
  new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) fix(n.parentNode || n); }); }); }).observe(document.body, { childList: true, subtree: true });
  var pf = $('.pfine'); if (pf) pf.textContent = 'Purchases open in the Unfurl app for iPhone on ' + LAUNCH + ', through your Apple Account. This preview never charges anything.';

  /* ---------- keep it on the home screen (Android shows Install; iPhone uses Add to Home Screen) ---------- */
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    if (standalone || $('#pvInstall')) return;
    var b = el('button', 'pvInstall', 'Add Unfurl to your home screen'); b.id = 'pvInstall'; b.type = 'button';
    b.onclick = function () { deferred.prompt(); deferred.userChoice.finally(function () { b.remove(); }); };
    top.appendChild(b);
  });
  if ('serviceWorker' in navigator && location.protocol === 'https:') { try { navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) {} }
})();
