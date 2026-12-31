/* ------------------------------------------------------------------
   Midlife Mystic: the private work application, as a modal.
   Any link or button with data-apply opens it, and so does #apply
   at the end of a page address (midlife-mystic.com/apply sends people there).
   Each application is emailed (Formspree) and saved (Supabase).
------------------------------------------------------------------- */
(function () {
  const FORM = "https://formspree.io/f/xzegdrar";
  const KIT_FORM_ID = "10309781"; /* the same Kit form as the free meditation */
  const SB = "https://gnxytgyakfpplgbwnbij.supabase.co/rest/v1/applications", SBK = "sb_publishable_ZCNNbOQYQL9xx_wuzZUciA_BW7q6IH3";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  /* the tracker loads after this script, so early events wait for it */
  const track = (e, p) => window.mmTrack ? window.mmTrack(e, p) : addEventListener("DOMContentLoaded", () => window.mmTrack && window.mmTrack(e, p), { once: true });
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE = "cubic-bezier(.22,1,.36,1)";
  const ARROW = '<span class="arrow" aria-hidden="true">→</span>';
  const chips = (type, name, list) => list.map(v => `<label class="opt-chip"><input type="${type}" name="${name}" value="${v}"><span>${v}</span></label>`).join("");
  const EXPLORING = "I don’t know yet";
  const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z"/></svg>';

  document.body.insertAdjacentHTML("beforeend", `
<dialog id="apdlg" aria-labelledby="ap-q1">
  <div class="dlg-head">
    <div class="steps" aria-hidden="true"><i class="on"></i><i></i><i></i><i></i><i></i></div>
    <span class="stepcount" id="ap-count">1 of 5</span>
    <button class="x" type="button" data-ap-close aria-label="Close">✕</button>
  </div>
  <form id="ap-form" novalidate>
    <div class="fstep on" data-step="1">
      <h2 id="ap-q1">What’s on <em>your mind?</em></h2>
      <div class="opts stack" role="group" aria-labelledby="ap-q1">
        ${chips("checkbox", "brings", ["I’m running on empty", "I’ve outgrown what I built", "I’m at a turning point", "I’m on the verge of something big", "Something else"])}
      </div>
    </div>
    <div class="fstep" data-step="2">
      <h2 id="ap-q2">Which best <em>describes you?</em></h2>
      <div class="opts stack" role="group" aria-labelledby="ap-q2">
        ${chips("checkbox", "work", ["I’m a founder or business owner", "I lead a team", "I work for someone else", "I’m an artist or creative"])}
      </div>
      <div class="field ap-more"><textarea id="ap-more" name="work_more" rows="2" maxlength="2000" placeholder="Tell me a bit more (optional)" aria-label="Tell me a bit more (optional)"></textarea></div>
    </div>
    <div class="fstep" data-step="3">
      <h2 id="ap-q3">If everything went your way, how would things look <em>5 months from now?</em></h2>
      <div class="ap-mic-box">
        <textarea id="ap-imagine" name="imagine" rows="6" maxlength="6000" placeholder="Write, or tap the mic to speak" aria-labelledby="ap-q3"></textarea>
        <button class="ap-mic" id="ap-mic" type="button" aria-label="Speak your answer" hidden>${MIC}</button>
      </div>
    </div>
    <div class="fstep" data-step="4">
      <h2 id="ap-q4">How motivated are you <em>to make a change?</em></h2>
      <div class="opts stack" role="radiogroup" aria-labelledby="ap-q4">
        ${chips("radio", "timing", ["I don’t know yet", "I’ve been thinking about it for a while", "I’m ready to start", "I’ve never been more ready"])}
      </div>
    </div>
    <div class="fstep" data-step="5">
      <h2>Where can I <em>reach you?</em></h2>
      <div class="field"><label for="ap-name">Name</label><input id="ap-name" name="name" type="text" autocomplete="name" maxlength="200"></div>
      <div class="field"><label for="ap-email">Email</label><input id="ap-email" name="email" type="email" autocomplete="email" inputmode="email" maxlength="320"></div>
      <div class="field"><label for="ap-link">Instagram or website <span class="opt">(optional)</span></label><input id="ap-link" name="link" type="text" maxlength="500" placeholder="@handle or yoursite.com"></div>
      <input type="text" name="_gotcha" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
    </div>
    <div class="fstep" data-step="ready">
      <h2>Thank <em>you.</em></h2>
      <p class="ap-sub">I read every application myself, and I’ll reply within 2 days.</p>
    </div>
    <div class="fstep" data-step="exploring">
      <h2>Thank you for <em>sharing this.</em></h2>
      <p class="ap-sub">I read every application myself. While you’re here:</p>
      <div class="ap-offers">
        <a class="ap-offer ap-mlam" href="https://marketlikeamystic.com" target="_blank" rel="noopener" data-offer="mlam"><b>Market Like a <em>Mystic</em></b><span>A 5-week group program. Starts January 11.</span></a>
        <a class="ap-offer ap-med" href="/relax/listen/" data-offer="meditation"><b>5 Minutes to <em>Relax</em></b><span>A guided meditation to reconnect with your intuition. Listen now.</span></a>
      </div>
    </div>
    <p class="err" id="ap-err" role="alert"></p>
    <div class="dlg-foot" id="ap-foot">
      <button type="button" class="back" id="ap-back" hidden>← Back</button>
      <button type="submit" class="btn" id="ap-next">Continue ${ARROW}</button>
    </div>
  </form>
</dialog>`);

  const dlg = $("#apdlg"), form = $("#ap-form"), err = $("#ap-err");
  const STEPS = ["1", "2", "3", "4", "5"];
  let cur = 0, sent = false, busy = false, started = false;

  const close = () => (window.MMClose ? window.MMClose(dlg) : dlg.close());
  dlg.addEventListener("cancel", e => { e.preventDefault(); close(); });
  $("[data-ap-close]", dlg).addEventListener("click", close);
  dlg.addEventListener("click", e => { if (e.target === dlg) close(); });
  new MutationObserver(() => document.documentElement.classList.toggle("lock", !!$("dialog[open]")))
    .observe(dlg, { attributes: true, attributeFilter: ["open"] });
  $$(".opt-chip", form).forEach(l => l.addEventListener("mousedown", e => e.preventDefault()));

  function header(i) {
    $$(".steps i", dlg).forEach((b, k) => b.classList.toggle("on", k <= i));
    $("#ap-count").textContent = `${i + 1} of ${STEPS.length}`;
    $("#ap-back").hidden = i === 0;
    $("#ap-next").innerHTML = (i === STEPS.length - 1 ? "Send application " : "Continue ") + ARROW;
  }

  /* the old step drifts out, the box eases to its new height, the new one drifts in */
  function goTo(name, dir, done) {
    const from = $(".fstep.on", form), to = $(`.fstep[data-step="${name}"]`, form);
    if (from === to) { if (done) done(); return; }
    if (reduce || !dlg.open) { from.classList.remove("on"); to.classList.add("on"); err.textContent = ""; if (done) done(); return; }
    busy = true;
    const h0 = form.offsetHeight;
    from.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: `translateX(${-28 * dir}px)`, filter: "blur(4px)" }],
      { duration: 240, easing: "cubic-bezier(.55,0,.45,1)" }).onfinish = () => {
      from.classList.remove("on"); to.classList.add("on"); err.textContent = "";
      if (done) done();
      const h1 = form.offsetHeight;
      resize(h0, h1, 520);
      [...to.children].forEach((c, k) => c.animate([{ opacity: 0, transform: `translateX(${28 * dir}px)`, filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }],
        { duration: 640, delay: 40 + k * 60, easing: EASE, fill: "backwards" }));
      dlg.scrollTo({ top: 0 });
      setTimeout(() => { busy = false; }, 300);
    };
  }
  /* ease the box between heights; the bottom bar rides its lower edge the whole way (see #ap-form.sizing) */
  function resize(h0, h1, ms) {
    form.classList.add("sizing");
    form.animate([{ height: h0 + "px" }, { height: h1 + "px" }], { duration: ms, easing: EASE }).onfinish = () => form.classList.remove("sizing");
  }
  /* the message under a step: the box eases open for it, and closed again when it clears */
  function setErr(msg) {
    if (err.textContent === msg) return;
    const h0 = form.offsetHeight;
    err.textContent = msg;
    const h1 = form.offsetHeight;
    if (reduce || !dlg.open || h0 === h1) return;
    resize(h0, h1, 360);
    if (msg) err.animate([{ opacity: 0, transform: "translateY(-4px)" }, { opacity: 1, transform: "none" }], { duration: 360, delay: 80, easing: EASE, fill: "backwards" });
  }
  function show(i) {
    const dir = i >= cur ? 1 : -1;
    cur = i; header(i);
    track("apply_step", { step: i + 1 });
    goTo(STEPS[i], dir, () => {
      const first = $(`.fstep[data-step="${STEPS[i]}"] input:not([type=checkbox]):not([type=radio]), .fstep[data-step="${STEPS[i]}"] textarea:not(#ap-more)`, form);
      if (first && matchMedia("(pointer:fine)").matches) first.focus({ preventScroll: true });
    });
  }

  const picked = name => $$(`input[name="${name}"]:checked`, form).map(i => i.value);
  function check(i) {
    if (i === 0 && !picked("brings").length) return "Choose whatever fits.";
    if (i === 1 && !picked("work").length) return "Choose whatever fits.";
    if (i === 2 && !$("#ap-imagine").value.trim()) return "Share a few words, or tap the mic.";
    if (i === 3 && !picked("timing").length) return "Choose one.";
    if (i === 4) {
      if (!$("#ap-name").value.trim()) return "Please add your name.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($("#ap-email").value.trim())) return "Please check your email address.";
    }
    return "";
  }

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (busy || sent) return;
    const problem = check(cur);
    if (problem) { setErr(problem); return; }
    if (cur < STEPS.length - 1) return show(cur + 1);
    if (form._gotcha.value) return;
    const A = {
      brings: picked("brings").join(", "), work: picked("work").join(", "), work_more: $("#ap-more").value.trim(),
      imagine: $("#ap-imagine").value.trim(), timing: picked("timing")[0] || "",
      name: $("#ap-name").value.trim(), email: $("#ap-email").value.trim(), link: $("#ap-link").value.trim(),
      origin: window.mmOriginText ? window.mmOriginText() : location.pathname   /* where they came from (track.js) */
    };
    const btn = $("#ap-next"); btn.disabled = true; btn.innerHTML = "Sending…";
    const mail = fetch(FORM, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ _subject: `New application: ${A.name} (${A.timing})`, _replyto: A.email, form: "Private work application",
        name: A.name, email: A.email, link: A.link, "What brings them by": A.brings, "What they do": A.work, "More about their work": A.work_more,
        "How things would look in 5 months": A.imagine, "How motivated they are": A.timing, "Came from": A.origin }) }).then(r => { if (!r.ok) throw new Error(r.status); });
    const save = fetch(SB, { method: "POST", headers: { apikey: SBK, Authorization: "Bearer " + SBK, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(A) }).then(r => { if (!r.ok) throw new Error(r.status); });
    const [m, s] = await Promise.allSettled([mail, save]);
    btn.disabled = false;
    if (m.status === "rejected" && s.status === "rejected") { btn.innerHTML = "Send application " + ARROW; setErr("Something went wrong. Please try again in a moment."); return; }
    sent = true;
    if (A.timing === EXPLORING) addToList(A.email, A.name);
    track("apply_submitted", { timing: A.timing, brings: A.brings, work: A.work, imagine_length: A.imagine.length, has_link: !!A.link });
    $$(".steps i", dlg).forEach(b => b.classList.add("on"));
    $("#ap-count").textContent = "Sent"; err.textContent = "";
    goTo(A.timing === EXPLORING ? "exploring" : "ready", 1, () => { $("#ap-foot").style.display = "none"; });
  });
  /* exploring applicants join the meditation list in Kit */
  function addToList(email, name) {
    const url = `https://app.kit.com/forms/${KIT_FORM_ID}/subscriptions`;
    /* this form already asks for their name, so the first word of it goes to Kit as their first name */
    const first = (name || "").trim().split(/\s+/)[0].slice(0, 60);
    const body = () => { const f = new FormData(); f.append("email_address", email); f.append("fields[signup_source]", "apply_exploring");
      if (first) { f.append("first_name", first); f.append("fields[first_name]", first); } return f; };
    fetch(url, { method: "POST", headers: { Accept: "application/json" }, body: body() })
      .catch(() => fetch(url, { method: "POST", mode: "no-cors", body: body() })) /* Kit still records it; we just can’t read the reply */
      .then(() => track("apply_listed")).catch(() => {});
    try { localStorage.setItem("mm-relax", "1"); } catch (x) {}
  }
  $("#ap-back").addEventListener("click", () => { if (!busy && cur > 0) show(cur - 1); });
  form.addEventListener("change", () => setErr(""));
  $$("[data-offer]", dlg).forEach(a => a.addEventListener("click", () => track("apply_offer_clicked", { offer: a.dataset.offer })));

  /* speak instead of type */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    const mic = $("#ap-mic"), box = $("#ap-imagine"); mic.hidden = false;
    let rec = null, base = "";
    mic.addEventListener("click", () => {
      if (rec) { rec.stop(); return; }
      rec = new SR(); rec.lang = navigator.language || "en-US"; rec.continuous = true; rec.interimResults = true;
      base = box.value.trim(); base = base ? base + " " : "";
      rec.onresult = ev => {
        let text = "";
        for (let i = 0; i < ev.results.length; i++) text += ev.results[i][0].transcript;
        text = text.trim(); if (text) text = text[0].toUpperCase() + text.slice(1);
        box.value = base + text; setErr("");
      };
      rec.onend = () => { rec = null; mic.classList.remove("on"); mic.setAttribute("aria-label", "Speak your answer"); };
      rec.onerror = () => rec && rec.stop();
      rec.start(); mic.classList.add("on"); mic.setAttribute("aria-label", "Stop"); track("apply_mic_used");
    });
  }

  dlg.addEventListener("animationend", e => { if (e.target === dlg && e.animationName === "dlgIn") dlg.classList.add("settled"); });
  dlg.addEventListener("close", () => dlg.classList.remove("settled"));
  function open() {
    if (!sent) header(cur);
    if (!dlg.open) { dlg.classList.remove("settled"); dlg.showModal(); if (reduce) dlg.classList.add("settled"); }
    if (!started) { started = true; track("apply_started"); }
  }
  window.MMApply = { open };
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-apply]");
    if (!t) return;
    e.preventDefault(); open();
  });
  if (location.hash === "#apply") { history.replaceState(null, "", location.pathname + location.search); open(); }
})();
