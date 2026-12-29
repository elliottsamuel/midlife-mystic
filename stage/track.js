/* =====================================================================
   Midlife Mystic: visitor analytics (PostHog)

   Until a visitor says “Sounds good” on the consent card (consent.js), and
   after “No thanks”, PostHog runs cookieless: nothing is stored on the
   visitor's device and nothing is recorded. PostHog counts unique visitors
   per day from a server-side hash. (Requires PostHog → Settings → Project →
   Web analytics → “Cookieless server hash mode” to be ON, or those events
   are ignored.)

   With their okay, cookies and session recordings turn on. Every field is
   masked, and forms and dialogs are hidden from recordings entirely.
   Names, emails, messages and website fields are NEVER sent here.
   Add ?debug_tracking to any page URL to see every event in the console.
   ===================================================================== */
/* Where visitors came from, so a form can say so (Mystic asked, 29 Dec 2026).
   Kept only on this device (localStorage “mm-origin”, 30 days) and sent nowhere,
   except inside a form the visitor chooses to send. No names, nothing personal:
   the page, the site that linked here (host only) and any link tag (?c= / ?s= / utm_). */
(function () {
  try {
    const K = "mm-origin", now = Date.now(), q = new URLSearchParams(location.search);
    let ref = ""; try { const r = document.referrer && new URL(document.referrer); if (r && r.host !== location.host) ref = r.host; } catch (e) {}
    const c = q.get("c") || q.get("utm_campaign") || "", s = q.get("s") || q.get("utm_source") || q.get("from") || "";
    const touch = { at: new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC", page: location.pathname, ref, c, s };
    let o = null; try { o = JSON.parse(localStorage.getItem(K) || "null"); } catch (e) {}
    if (!o || now - o.t > 30 * 864e5) o = { t: now, first: touch, last: touch };
    else if (ref || c || s) o.last = touch;
    localStorage.setItem(K, JSON.stringify(o));
  } catch (e) {}
  const say = t => !t ? "" : [t.s || t.ref || "direct", t.c ? "(" + t.c + ")" : "", "→ " + t.page, "at " + t.at].filter(Boolean).join(" ");
  window.mmOriginText = () => {
    try { const o = JSON.parse(localStorage.getItem("mm-origin") || "null"); if (!o) return "sent from " + location.pathname;
      const same = JSON.stringify(o.first) === JSON.stringify(o.last);
      return "First came: " + say(o.first) + (same ? "" : " · Latest visit: " + say(o.last)) + " · Sent from: " + location.pathname;
    } catch (e) { return "sent from " + location.pathname; }
  };
})();

(function () {
  const KEY = "phc_mdjgWfGZWMyprfHCdDmA6xRMRrBnrfAeQSL5723iyooc";
  const HOST = "https://us.i.posthog.com";
  const local = /^(localhost|127\.|0\.0\.0\.0)/.test(location.hostname);
  const debug = /[?&]debug_tracking\b/.test(location.search);
  const page = /\/course\/app\/?$/.test(location.pathname) ? "course_app" : /\/course\/?$/.test(location.pathname) ? "course" : /\/return\/?$/.test(location.pathname) ? "article" : /\/apply\/?$/.test(location.pathname) ? "apply" : /\/relax\/listen\/?$/.test(location.pathname) ? "relax_listen" : /\/relax\/check\/?$/.test(location.pathname) ? "relax_check" : /\/relax\/?$/.test(location.pathname) ? "relax" : "home";
  const SELF = document.currentScript && document.currentScript.src;
  const env = /^\/stage\//.test(location.pathname) ? "staging" : local ? "local" : "live";

  /* PostHog loader (official snippet, condensed) */
  if (!local) {
    !function (t, e) { var o, n, p, r; e.__SV || (window.posthog && window.posthog.__loaded) || (window.posthog = e, e._i = [], e.init = function (i, s, a) { function g(t, e) { var o = e.split("."); 2 == o.length && (t = t[o[0]], e = o[1]), t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))) } } (p = t.createElement("script")).type = "text/javascript", p.crossOrigin = "anonymous", p.async = !0, p.src = s.api_host.replace(".i.posthog.com", "-assets.i.posthog.com") + "/static/array.js", (r = t.getElementsByTagName("script")[0]).parentNode.insertBefore(p, r); var u = e; for (void 0 !== a ? u = e[a] = [] : a = "posthog", u.people = u.people || [], u.toString = function (t) { var e = "posthog"; return "posthog" !== a && (e += "." + a), t || (e += " (stub)"), e }, u.people.toString = function () { return u.toString(1) + ".people (stub)" }, o = "init capture register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset set_config".split(" "), n = 0; n < o.length; n++)g(u, o[n]); e._i.push([i, s, a]) }, e.__SV = 1) }(document, window.posthog || []);
    const consent = (() => { try { return localStorage.getItem("mm-consent"); } catch (e) { return null; } })();
    try { const m = new URLSearchParams(location.search).get("me"); if (m === "0") localStorage.removeItem("mm-me"); else if (m !== null) localStorage.setItem("mm-me", "1"); } catch (e) {}
    const me = (() => { try { return localStorage.getItem("mm-me") === "1"; } catch (e) { return false; } })();
    posthog.init(KEY, {
      api_host: HOST,
      cookieless_mode: "on_reject",             /* cookieless until they say yes (and after a no) */
      opt_out_capturing_by_default: true,       /* no choice yet counts as no */
      opt_out_capturing_persistence_type: "localStorage",
      persistence: "localStorage+cookie",       /* only used once they've said yes */
      person_profiles: "identified_only",
      capture_pageview: true,
      capture_pageleave: true,
      autocapture: true,
      disable_session_recording: consent !== "yes",
      enable_recording_console_log: false,
      mask_all_element_attributes: false,
      session_recording: {
        maskAllInputs: true,
        /* anything people write or that shows their words back: forms, the contact and apply dialogs, the Kūm “want” and reflection cards */
        maskTextSelector: "form, dialog:not(#leave), #dlg, #apdlg, #wantCard, #endCard, [data-private]",
        blockSelector: "iframe, #upPrev, .avc img",
        blockClass: "ph-no-capture",
        recordHeaders: false, recordBody: false, captureCanvas: false,
      },
      /* the choice lives in consent.js (shared with the app and Mystica's page): load it if this page doesn't already */
      loaded: ph => {
        if (window.MMConsent) return MMConsent.applyPostHog(ph);
        const s = document.createElement("script"); s.src = (SELF || "/track.js").replace(/track\.js(\?.*)?$/, "consent.js?v=1"); document.head.appendChild(s);
      },
    });
    if (me) posthog.register({ is_mystic: true });
    posthog.register({ site_env: env, page });
  }

  /* one function for every named event */
  function mmTrack(event, props) {
    props = Object.assign({ page }, props || {});
    if (debug || local) console.log("%c[track] " + event, "color:#FF6FAE", props);
    if (!local && window.posthog) posthog.capture(event, props);
  }
  window.mmTrack = mmTrack;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const text = el => (el ? el.textContent.replace(/\s+/g, " ").replace(/[→↗←]/g, "").trim() : "");
  const watch = (el, fn, opts) => el && new MutationObserver(fn).observe(el, opts || { childList: true, characterData: true, subtree: true });
  const onReady = fn => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn) : fn();

  onReady(() => {
    /* ---------- the visit: sections seen, scroll depth, engaged time ---------- */
    const sectionName = s => s.id || (s.classList.contains("hero") ? "hero" : s.classList.contains("article") ? "article" : "section");
    const seen = new Set();
    const sio = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      const name = sectionName(en.target);
      if (seen.has(name)) return;
      seen.add(name); sio.unobserve(en.target);
      mmTrack("section_viewed", { section: name, order: seen.size });
    }), { threshold: 0.35 });
    $$("main > section").forEach(s => sio.observe(s));

    const depths = [25, 50, 75, 100], hit = new Set();
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      if (h <= 0 || document.documentElement.classList.contains("lock")) return;
      const pct = Math.round(scrollY / h * 100);
      depths.forEach(d => { if (pct >= d - 2 && !hit.has(d)) { hit.add(d); mmTrack("scroll_depth", { percent: d }); } });
    };
    addEventListener("scroll", onScroll, { passive: true });

    /* engaged time: counts only while the tab is visible and the visitor is active */
    let active = 0, last = Date.now(), idleAt = Date.now();
    const marks = [10, 30, 60, 120, 300], sent = new Set();
    ["scroll", "pointerdown", "keydown", "touchstart", "mousemove"].forEach(ev => addEventListener(ev, () => { idleAt = Date.now(); }, { passive: true }));
    setInterval(() => {
      const now = Date.now();
      if (document.visibilityState === "visible" && now - idleAt < 30000) active += (now - last) / 1000;
      last = now;
      marks.forEach(m => { if (active >= m && !sent.has(m)) { sent.add(m); mmTrack("engaged_time", { seconds: m }); } });
    }, 1000);

    /* ---------- links and buttons anywhere ---------- */
    document.addEventListener("click", e => {
      const a = e.target.closest("a, [data-talk], [data-values], .vlink");
      if (!a) return;
      const where = a.closest("details.convo") ? "conversation_end" : a.closest(".ways") ? "help_cards" : a.closest("header") ? "header" : a.closest(".article") ? "article" : a.closest("footer") ? "footer" : "page";
      if (a.matches("[data-talk]")) {
        mmTrack("contact_form_opened", { source: where, label: text(a) || a.getAttribute("aria-label") || "Let’s talk", topic: topicOf(a) });
        return;
      }
      if (a.matches("[data-values]")) return; /* handled below */
      const href = a.getAttribute("href") || "";
      if (a.matches("[data-keep-scroll]")) mmTrack("article_link_clicked", { label: text(a) });
      else if (a.id === "back-pill") mmTrack("back_clicked");
      else if (/marketlikeamystic\.com/.test(href)) mmTrack("cta_clicked", { cta: "Market Like a Mystic", location: where, topic: topicOf(a) });
      else if (/mysticmethod\.com\/guide/.test(href)) mmTrack("cta_clicked", { cta: "Read the guide", location: where });
      else if (/mysticmethod\.com/.test(href)) mmTrack("cta_clicked", { cta: "Mystic Method", location: where, topic: topicOf(a) });
      else if (/^tel:/.test(href)) mmTrack("cta_clicked", { cta: "Phone", location: where });
      else if (/^https?:/.test(href) && !href.includes(location.host)) mmTrack("outbound_link_clicked", { url: href, location: where });
      else if (a.classList.contains("wordmark")) mmTrack("logo_clicked", { location: where });
    }, true);

    /* ---------- “You’re not alone” cards ---------- */
    const strack = $("#track");
    if (strack) {
      const cards = $$(".sign", strack);
      let furthest = 0;
      const reached = () => {
        const x = strack.scrollLeft + strack.clientWidth * 0.5;
        let idx = 0; cards.forEach((c, k) => { if (c.offsetLeft <= x) idx = k; });
        if (strack.scrollLeft + strack.clientWidth >= strack.scrollWidth - 4) idx = cards.length - 1;
        if (idx > furthest) {
          for (let k = furthest + 1; k <= idx; k++) mmTrack("sign_card_viewed", { card: k + 1, title: text($("h3", cards[k])) });
          furthest = idx;
        }
      };
      let t; strack.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(reached, 250); }, { passive: true });
      [["#prev", "previous"], ["#next-slide", "next"]].forEach(([s, dir]) => $(s) && $(s).addEventListener("click", () => mmTrack("signs_arrow_clicked", { direction: dir })));
    }

    /* ---------- “Why values matter” slides ---------- */
    const vdlg = $("#vdlg");
    if (vdlg) {
      const VALUES = { 0: "general", 1: "Authenticity", 2: "Compassion", 3: "Respect" };
      let vslide = 1, vmax = 1;
      document.addEventListener("click", e => {
        const b = e.target.closest("[data-values]");
        if (b) mmTrack("values_opened", { value: VALUES[b.dataset.values], from: b.closest("details.convo") ? "conversation" : "card" });
      }, true);
      watch($(".v-count b", vdlg), () => {
        if (!vdlg.open) return;
        const n = +$(".v-count b", vdlg).textContent;
        if (n !== vslide) { vslide = n; vmax = Math.max(vmax, n); mmTrack("values_slide_viewed", { slide: n }); }
      });
      [".v-prev", ".v-next", ".v-dots"].forEach(s => $(s, vdlg).addEventListener("click", e => {
        const how = s === ".v-dots" ? "dot" : s === ".v-prev" ? "back" : ($(".v-next", vdlg).classList.contains("done") ? "done" : "next");
        mmTrack("values_nav_clicked", { control: how });
      }, true)); /* capture: read the button before it changes */
      watch(vdlg, () => {
        if (vdlg.open) { vslide = 1; vmax = 1; return; }
        mmTrack("values_closed", { closed_on_slide: vslide, furthest_slide: vmax, finished: vmax === 3 });
      }, { attributes: true, attributeFilter: ["open"] });
    }

    /* ---------- conversations ---------- */
    function topicOf(el) { const d = el.closest && el.closest("details.convo"); return d ? text($("summary h3", d)) : undefined; }
    $$("details.convo").forEach(d => {
      const topic = text($("summary h3", d));
      const asks = $$(".ask:not(.pick)", d);
      $$(".ask.pick", d).forEach(b => b.addEventListener("click", () => mmTrack("conversation_entry_chosen", { topic, question: b.dataset.q })));
      d.addEventListener("toggle", () => {
        const steps = $$(".chunk:not([hidden])", d).length;
        mmTrack(d.open ? "conversation_opened" : "conversation_closed", { topic, steps_seen: steps, steps_total: asks.length + 1 });
      });
      asks.forEach((b, k) => b.addEventListener("click", () => {
        mmTrack("conversation_continued", { topic, step: k + 2, steps_total: asks.length + 1, question: b.dataset.q });
        if (k === asks.length - 1) mmTrack("conversation_completed", { topic });
      }));
    });

    /* ---------- contact form (injected by talk.js) ---------- */
    const dlg = $("#dlg");
    if (dlg) {
      const STEP = { "1": "topics", "2": "email", "3": "options", "4": "your work", "5": "name and message" };
      let step = "1", completed = false;
      const choices = () => {
        const f = $("#form", dlg), get = n => $$(`input[name="${n}"]:checked`, f).map(i => i.value);
        return { topics: get("topics"), options: get("format"), team_size: get("team")[0], marketing_spend: get("ad_spend")[0],
                 described_work: !!($("#f-work", f) && $("#f-work", f).value.trim()), gave_website: !!($("#f-site", f) && $("#f-site", f).value.trim()),
                 left_message: !!($("#f-msg", f) && $("#f-msg", f).value.trim()) };
      };
      document.addEventListener("mm:listed", () => mmTrack("contact_email_captured"));
      watch($("#stepcount", dlg), () => {
        const s = $("#stepcount", dlg).textContent.trim();
        if (s === "Sent") { if (!completed) { completed = true; mmTrack("contact_form_submitted", choices()); } return; }
        const n = s.split(" ")[0];
        if (n !== step && dlg.open) { step = n; mmTrack("contact_form_step_viewed", { step: +n, step_name: STEP[n] }); }
      });
      watch($("#err", dlg), () => {
        const msg = text($("#err", dlg));
        if (msg) mmTrack("contact_form_error", { step: +step, step_name: STEP[step], message: msg });
      });
      watch(dlg, () => {
        if (dlg.open) return;
        mmTrack("contact_form_closed", { on_step: completed ? "sent" : +step, step_name: completed ? "sent" : STEP[step], completed });
      }, { attributes: true, attributeFilter: ["open"] });
    }

    /* ---------- free guide sign-up ---------- */
    const gForm = $("#guide-form"), gMsg = $("#guide-msg");
    if (gForm) {
      gForm.addEventListener("submit", () => mmTrack("guide_signup_attempted"), true);
      watch(gMsg, () => {
        const m = text(gMsg);
        if (!m) return;
        if (/^Check your email/.test(m)) mmTrack("guide_signup_submitted");
        else mmTrack("guide_signup_error", { message: m });
      });
      const email = $("#g-email");
      if (email) email.addEventListener("focus", () => mmTrack("guide_email_focused"), { once: true });
    }
  });
})();
