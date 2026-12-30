/* Tap any underlined (new) wording in a draft to approve it or suggest a change. Each answer is saved as an app event
   (transmission_note: slug, which line, its words, approve or the suggestion) so Claude can act on it; this phone remembers it too. */
(function () {
  var SB = 'https://gnxytgyakfpplgbwnbij.supabase.co/rest/v1/app_events', K = 'sb_publishable_ZCNNbOQYQL9xx_wuzZUciA_BW7q6IH3';
  var slug = location.pathname.split('/').filter(Boolean).pop();
  var css = document.createElement('style');
  css.textContent = 'ins.sug.tap{cursor:pointer;-webkit-tap-highlight-color:transparent}ins.sug.tap.ok{box-shadow:none;background:none}' +
    'ins.sug.tap.sent{box-shadow:inset 0 -2px 0 #F4EC4B;background:rgba(244,236,75,.14)}' +
    '.nt-bg{position:fixed;inset:0;z-index:50;background:rgba(10,6,14,.5);opacity:0;transition:opacity .22s}.nt-bg.in{opacity:1}' +
    '.nt{position:fixed;left:0;right:0;bottom:0;z-index:51;max-width:560px;margin:0 auto;background:var(--paper);color:var(--ink);border-radius:22px 22px 0 0;padding:22px 20px calc(18px + env(safe-area-inset-bottom));transform:translateY(100%);transition:transform .32s cubic-bezier(.2,.7,.3,1);box-shadow:0 -20px 50px -20px rgba(0,0,0,.6)}.nt.in{transform:none}' +
    '.nt q{display:block;font:italic 18px/1.5 Fraunces,Georgia,serif;margin:0 0 16px;quotes:"“" "”"}' +
    '.nt-k{font:500 12px Jost,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#ED248E;margin:0 0 8px}' +
    '.nt button{display:block;width:100%;min-height:48px;border-radius:999px;font:500 16px Jost,sans-serif;cursor:pointer;margin:0 0 10px}' +
    '.nt .go{background:#ED248E;color:#fff;border:0}.nt .alt{background:none;color:var(--ink);border:1.5px solid var(--rule)}.nt .back{background:none;border:0;color:var(--muted);min-height:40px;margin:0}' +
    '.nt textarea{display:block;width:100%;min-height:110px;box-sizing:border-box;border-radius:14px;border:1.5px solid var(--rule);background:var(--bg);color:var(--ink);padding:12px 14px;font:17px/1.45 Jost,sans-serif;margin:0 0 12px;resize:vertical}' +
    '.nt textarea.bad{border-color:#ED248E;animation:ntN .3s}@keyframes ntN{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}' +
    '.nt .done{font:400 16px/1.5 Jost,sans-serif;color:var(--soft);margin:4px 0 14px;text-align:center}html.nt-open{overflow:hidden}';
  document.head.appendChild(css);
  function send(i, text, action, note) {
    fetch(SB, { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ visit: 'transmissions', event: 'transmission_note', version: 'transmissions', signed_in: false, device: innerWidth < 768 ? 'mobile' : 'desktop',
        props: { slug: slug, i: i, text: text, action: action, note: note || null } }) }).catch(function () {});
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var list = [].slice.call(document.querySelectorAll('article ins.sug')).filter(function (x) { return !x.closest('.edit'); });
  list.forEach(function (el, i) {
    var key = 'mm-note-' + slug + '-' + i, st = localStorage.getItem(key);
    el.classList.add('tap'); el.setAttribute('role', 'button'); el.tabIndex = 0;
    if (st) el.classList.add(st);
    el.addEventListener('click', function (e) { e.preventDefault(); open(el, i, key); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter') open(el, i, key); });
  });
  function open(el, i, key) {
    var text = el.textContent.trim(), bg = document.createElement('div'), s = document.createElement('div');
    bg.className = 'nt-bg'; s.className = 'nt'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true');
    function first() {
      s.innerHTML = '<p class="nt-k">New wording</p><q>' + esc(text) + '</q><button class="go" data-a="ok">Approve</button><button class="alt" data-a="edit">Suggest a change</button><button class="back" data-a="x">Back</button>';
    }
    function edit() {
      s.innerHTML = '<p class="nt-k">Suggest a change</p><q>' + esc(text) + '</q><textarea placeholder="What would you change? Or write it the way you’d say it."></textarea><button class="go" data-a="send">Send</button><button class="back" data-a="first">Back</button>';
      var t = s.querySelector('textarea'); t.focus(); t.addEventListener('input', function () { t.classList.remove('bad'); });
    }
    function thanks(msg) { s.innerHTML = '<p class="done">' + msg + '</p><button class="alt" data-a="x">Close</button>'; setTimeout(close, 1400); }
    function close() { if (!s.isConnected) return; bg.classList.remove('in'); s.classList.remove('in'); document.documentElement.classList.remove('nt-open'); setTimeout(function () { bg.remove(); s.remove(); }, 320); }
    s.addEventListener('mousedown', function (e) { if (e.target.closest('button')) e.preventDefault(); });
    s.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var a = b.dataset.a;
      if (a === 'x') return close(); if (a === 'first') return first(); if (a === 'edit') return edit();
      if (a === 'ok') { send(i, text, 'approve'); localStorage.setItem(key, 'ok'); el.classList.remove('sent'); el.classList.add('ok'); return thanks('Approved.'); }
      if (a === 'send') { var t = s.querySelector('textarea'), v = t.value.trim(); if (!v) { t.classList.remove('bad'); void t.offsetWidth; t.classList.add('bad'); return; }
        send(i, text, 'change', v); localStorage.setItem(key, 'sent'); el.classList.remove('ok'); el.classList.add('sent'); t.blur(); return thanks('Sent. I’ll make the change.'); }
    });
    bg.addEventListener('click', close);
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
    first(); document.body.appendChild(bg); document.body.appendChild(s); document.documentElement.classList.add('nt-open');
    requestAnimationFrame(function () { bg.classList.add('in'); s.classList.add('in'); });
  }
})();
