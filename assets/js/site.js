/* SkaleLab Digital site script. No dependencies. */
(function(){
  "use strict";
  /* ============ FORM SETTINGS ============
     Google Apps Script "Web app" URL that receives the enquiry form. */
  var FORM_ENDPOINT = "https://script.google.com/macros/s/AKfycbziek3VbiIo4ZV48Fiusm0yD1A5MZfBoXERSCSn6v3KYjRYuvhD_ss2-rwliUXAnOcPrQ/exec";
  var WA = "https://wa.me/918179163828?text=Hi%20SkaleLab%20Digital%2C%20I%27d%20like%20to%20talk%20about%20a%20project.";
  var EMAIL = "skalelabdigital@gmail.com";

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || "");
  var hasIO = "IntersectionObserver" in window;
  var $ = function(s,r){return (r||document).querySelector(s)};
  var $$ = function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

  function toast(msg){ var t=$("#toast"); if(!t) return; t.textContent=msg; t.classList.add("show"); clearTimeout(toast._t); toast._t=setTimeout(function(){t.classList.remove("show")},2200); }
  function copyText(text, ok){
    function fallback(){
      var ta=document.createElement("textarea"); ta.value=text; ta.setAttribute("readonly",""); ta.style.position="fixed"; ta.style.opacity="0";
      document.body.appendChild(ta); ta.select(); var done=false; try{ done=document.execCommand("copy"); }catch(e){} document.body.removeChild(ta);
      toast(done ? ok : "Couldn't copy here");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function(){ toast(ok); }, fallback);
    else fallback();
  }

  var yearEl = $("#year"); if (yearEl) yearEl.textContent = new Date().getFullYear();
  if (isMac) $$("[data-kbd]").forEach(function(k){ k.textContent = "⌘K"; });

  /* ---------- Theme (light / dark) ---------- */
  var themeBtn = $("#themeBtn");
  function syncThemeBtn(){ var d = root.dataset.theme === "dark"; themeBtn.setAttribute("aria-label", d ? "Switch to light mode" : "Switch to dark mode"); }
  function setTheme(t, save){
    document.body.classList.add("theme-anim");
    root.dataset.theme = t; syncThemeBtn();
    if (save) { try{ localStorage.setItem("sl-theme", t); }catch(e){} }
    setTimeout(function(){ document.body.classList.remove("theme-anim"); }, 350);
  }
  syncThemeBtn();
  themeBtn.addEventListener("click", function(){ setTheme(root.dataset.theme === "dark" ? "light" : "dark", true); });
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var onMq = function(e){ var saved=null; try{saved=localStorage.getItem("sl-theme")}catch(x){} if(!saved) setTheme(e.matches?"dark":"light", false); };
    if (mq.addEventListener) mq.addEventListener("change", onMq); else if (mq.addListener) mq.addListener(onMq);
  }

  /* ---------- Header: border on scroll, mobile menu, active section ---------- */
  var header = $("#header"), toggle = $("#navToggle");
  var ticking = false;
  function onScroll(){ if (ticking) return; ticking = true; requestAnimationFrame(function(){ header.classList.toggle("scrolled", window.scrollY > 8); ticking = false; }); }
  onScroll(); window.addEventListener("scroll", onScroll, {passive:true});
  function closeMenu(){ if(!header.classList.contains("open")) return; header.classList.remove("open"); toggle.setAttribute("aria-expanded","false"); toggle.setAttribute("aria-label","Open menu"); toggle.querySelector("use").setAttribute("href","#i-menu"); }
  toggle.addEventListener("click", function(){
    var open = header.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    toggle.querySelector("use").setAttribute("href", open ? "#i-x" : "#i-menu");
  });
  $$("#mobileMenu a").forEach(function(a){ a.addEventListener("click", closeMenu); });
  document.addEventListener("click", function(e){ if (header.classList.contains("open") && !header.contains(e.target)) closeMenu(); });

  var navLinks = $$("#nav a");
  if (hasIO){
    var spy = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (!e.isIntersecting) return;
        var id = "#" + e.target.id;
        navLinks.forEach(function(a){ a.classList.toggle("active", a.getAttribute("href") === id); });
      });
    }, {rootMargin:"-45% 0px -50% 0px"});
    $$("main > section[id]").forEach(function(s){ spy.observe(s); });
  }

  /* ---------- Logo marquee: duplicate for a seamless loop ---------- */
  var track = $("#marqueeTrack");
  if (track && !reduce){
    $$("img", track).forEach(function(img){ var c = img.cloneNode(true); c.setAttribute("aria-hidden","true"); c.alt = ""; track.appendChild(c); });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = $$(".reveal");
  if (hasIO && !reduce){
    var ro = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); ro.unobserve(e.target); } });
    }, {threshold:.08, rootMargin:"0px 0px -4% 0px"});
    revealEls.forEach(function(el){ ro.observe(el); });
  } else { revealEls.forEach(function(el){ el.classList.add("in"); }); }

  /* ---------- Animated counters ---------- */
  function runCounter(el){
    var to = parseFloat(el.dataset.count), pre = el.dataset.prefix||"", suf = el.dataset.suffix||"", dur = 1400, t0 = performance.now();
    if (el._raf) cancelAnimationFrame(el._raf);
    (function step(t){
      var p = Math.min(Math.max((t-t0)/dur,0),1), e = 1 - Math.pow(1-p,3);
      el.textContent = pre + Math.round(to*e) + suf;
      if (p < 1) el._raf = requestAnimationFrame(step);
    })(t0);
  }
  if (hasIO && !reduce){
    var co = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.isIntersecting){ runCounter(e.target); co.unobserve(e.target); } });
    }, {threshold:.6});
    $$("[data-count]").forEach(function(el){ el.textContent = (el.dataset.prefix||"") + "0" + (el.dataset.suffix||""); co.observe(el); });
  }

  /* ---------- Process timeline progress line ---------- */
  var tl = $("#timeline");
  if (tl){
    if (hasIO && !reduce){
      new IntersectionObserver(function(en,obs){ if(en[0].isIntersecting){ tl.style.setProperty("--p",1); tl.classList.add("on"); obs.disconnect(); } }, {threshold:.35}).observe(tl);
    } else { tl.style.setProperty("--p",1); tl.classList.add("on"); }
  }

  /* ---------- Scrolling to a section (used by buttons and the palette) ---------- */
  function goTo(hash){
    var el = document.querySelector(hash); if (!el) return;
    el.scrollIntoView({behavior: reduce ? "auto" : "smooth", block:"start"});
    if (history.replaceState) history.replaceState(null, "", hash);
    if (hash === "#contact") setTimeout(function(){ var n = $("#f-name"); if (n && !n.value) n.focus({preventScroll:true}); }, reduce ? 0 : 700);
  }

  /* ---------- Enquiry topic: chips mirror the real select ---------- */
  var topicSel = $("#f-topic"), chipsBox = $("#topicChips");
  var shortNames = {"Talk to an expert":"General chat","Paid ads (Google, Meta, LinkedIn)":"Paid ads","SEO, social & content":"SEO & content","Email & marketing automation":"Automation","AI in marketing":"AI in marketing","Gen AI masterclass":"Masterclass","Something else":"Something else"};
  $$("option", topicSel).forEach(function(o){
    var b = document.createElement("button"); b.type = "button"; b.textContent = shortNames[o.textContent] || o.textContent;
    b.dataset.value = o.textContent;
    b.addEventListener("click", function(){ topicSel.value = o.textContent; syncChips(); });
    chipsBox.appendChild(b);
  });
  chipsBox.hidden = false; topicSel.hidden = true; topicSel.setAttribute("tabindex","-1");
  $("#topicLbl").removeAttribute("for");
  function syncChips(){ $$("button", chipsBox).forEach(function(b){ b.setAttribute("aria-pressed", b.dataset.value === topicSel.value ? "true" : "false"); }); }
  function setTopic(v){
    if(!v) return;
    $$("option", topicSel).some(function(o){ if(o.textContent.toLowerCase().indexOf(v.toLowerCase())>-1){ topicSel.value = o.textContent; return true; } return false; });
    syncChips();
  }
  syncChips();
  document.addEventListener("click", function(e){
    var t = e.target.closest && e.target.closest("[data-topic]"); if (!t) return;
    setTopic(t.dataset.topic);
    if (t.tagName === "BUTTON") { e.preventDefault(); goTo("#contact"); }
  });
  var q = new URLSearchParams(location.search); if (q.get("topic")) setTopic(q.get("topic"));

  /* ---------- Service finder ---------- */
  var goalSeg = $("#goalSeg"), svcGrid = $("#svcGrid");
  goalSeg.addEventListener("click", function(e){
    var b = e.target.closest("button"); if (!b) return;
    $$("button", goalSeg).forEach(function(x){ x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    var g = b.dataset.goal;
    $$(".svc", svcGrid).forEach(function(c){
      var hit = g === "all" || c.dataset.goals.split(" ").indexOf(g) > -1;
      c.classList.toggle("match", g !== "all" && hit);
      c.classList.toggle("dim", !hit);
    });
  });

  /* ---------- Case study tabs (arrow keys move between tabs) ---------- */
  var tabs = $$(".case-tab");
  function selectTab(tab, focus){
    tabs.forEach(function(t){
      var on = t === tab, panel = document.getElementById(t.getAttribute("aria-controls"));
      t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1;
      if (on){
        var was = panel.hidden; panel.hidden = false;
        if (was && !reduce){ panel.classList.remove("enter"); void panel.offsetWidth; panel.classList.add("enter"); $$("[data-count]", panel).forEach(runCounter); }
      } else panel.hidden = true;
    });
    if (focus) tab.focus();
    var r = tab.getBoundingClientRect(), bar = tab.parentNode, br = bar.getBoundingClientRect();
    if (r.left < br.left || r.right > br.right) bar.scrollBy({left: r.left - br.left - 16, behavior: reduce ? "auto" : "smooth"});
  }
  tabs.forEach(function(t, i){
    t.addEventListener("click", function(){ selectTab(t); });
    t.addEventListener("keydown", function(e){
      var n = null;
      if (e.key === "ArrowRight") n = tabs[(i+1)%tabs.length];
      else if (e.key === "ArrowLeft") n = tabs[(i-1+tabs.length)%tabs.length];
      else if (e.key === "Home") n = tabs[0]; else if (e.key === "End") n = tabs[tabs.length-1];
      if (n){ e.preventDefault(); selectTab(n, true); }
    });
  });

  /* ---------- Budget planner: plain arithmetic on the visitor's own inputs ---------- */
  var P = { form:$("#plannerForm"), cur:$("#p-cur"), days:$("#p-days"), rev:$("#p-rev"), roas:$("#p-roas"), roasR:$("#p-roas-r"), now:$("#p-now") };
  var locales = {INR:"en-IN", GBP:"en-GB", USD:"en-US"}, symbols = {INR:"₹", GBP:"£", USD:"$"};
  var defaults = {INR:"10,00,000", GBP:"10,000", USD:"10,000"}, placeholders = {INR:"e.g. 1,50,000", GBP:"e.g. 2,000", USD:"e.g. 2,000"};
  function num(s){ var n = parseFloat(String(s==null?"":s).replace(/[^0-9.]/g,"")); return isFinite(n) ? n : 0; }
  function fmt(n){ var c = P.cur.value; return new Intl.NumberFormat(locales[c], {style:"currency", currency:c, maximumFractionDigits:0}).format(Math.round(n)); }
  function plain(n){ return new Intl.NumberFormat(locales[P.cur.value], {maximumFractionDigits:0}).format(Math.round(n)); }
  function roasTxt(r){ return (Math.round(r*10)/10) + "x"; }
  var plan = {};
  function calc(){
    var rev = num(P.rev.value), roas = num(P.roas.value), days = Math.min(Math.max(Math.round(num(P.days.value)) || 30,1),31), now = num(P.now.value);
    var ok = roas > 0;
    var budget = ok ? rev / roas : 0, daily = budget / days, dsales = rev / days;
    $("#o-budget").textContent = ok ? fmt(budget) : "Add a return above 0";
    $("#o-daily").textContent = ok ? fmt(daily) : "–";
    $("#o-dsales").textContent = fmt(dsales);
    var gap = $("#o-gap");
    if (now > 0 && ok && rev > 0){
      var diff = budget - now, reach = now * roas;
      if (diff > 0.5){ gap.className = "gap-note up"; gap.textContent = "That's " + fmt(diff) + " more a month than you spend today. At " + roasTxt(roas) + ", today's spend points to about " + fmt(reach) + " in sales."; }
      else { gap.className = "gap-note ok"; gap.textContent = "Today's spend already covers this. At " + roasTxt(roas) + " it points to about " + fmt(reach) + " in sales, so the work is keeping that return."; }
    } else { gap.className = "gap-note"; gap.textContent = "Add what you spend today to see the gap."; }
    plan = {rev:rev, roas:roas, budget:budget, daily:daily, days:days, now:now, ok:ok};
  }
  function summary(){
    var s = "Budget planner: a " + fmt(plan.rev) + " monthly sales goal at " + roasTxt(plan.roas) + " ROAS needs about " + fmt(plan.budget) + " a month in ads (" + fmt(plan.daily) + " a day over " + plan.days + " days).";
    if (plan.now > 0) s += " Current ad spend: " + fmt(plan.now) + " a month.";
    return s;
  }
  function reformat(el){ var n = num(el.value); el.value = n ? plain(n) : ""; }
  P.form.addEventListener("submit", function(e){ e.preventDefault(); });
  [P.rev, P.now, P.days].forEach(function(el){ el.addEventListener("input", calc); });
  P.rev.addEventListener("blur", function(){ reformat(P.rev); });
  P.now.addEventListener("blur", function(){ reformat(P.now); });
  P.roas.addEventListener("input", function(){ var v = num(P.roas.value); if (v >= 1 && v <= 12) P.roasR.value = v; calc(); });
  P.roasR.addEventListener("input", function(){ P.roas.value = P.roasR.value; calc(); });
  P.cur.addEventListener("change", function(){
    $$("[data-cur-sym]").forEach(function(s){ s.textContent = symbols[P.cur.value]; });
    P.now.placeholder = placeholders[P.cur.value];
    var isDefault = Object.keys(defaults).some(function(k){ return P.rev.value === defaults[k]; });
    if (isDefault) P.rev.value = defaults[P.cur.value]; else reformat(P.rev);
    if (P.now.value) reformat(P.now);
    calc();
  });
  calc();
  var msgBox = $("#f-msg"), lastPlan = "";
  $("#plannerCta").addEventListener("click", function(e){
    e.preventDefault();
    setTopic("Paid ads");
    if (plan.ok && (!msgBox.value.trim() || msgBox.value === lastPlan)){ lastPlan = summary(); msgBox.value = lastPlan; }
    goTo("#contact");
  });
  $("#plannerCopy").addEventListener("click", function(){ if (plan.ok) copyText(summary(), "Numbers copied"); });

  /* ---------- Floating buttons hide while the form is on screen ---------- */
  var fab = $("#fab"), contact = $("#contact");
  if (hasIO){ new IntersectionObserver(function(en){ fab.classList.toggle("hide", en[0].isIntersecting); }, {threshold:.15}).observe(contact); }

  /* ---------- Command palette (Ctrl/⌘ K or /) ---------- */
  var cmdk = $("#cmdk"), cin = $("#cmdkInput"), clist = $("#cmdkList"), lastFocus = null, sel = 0, shown = [];
  var items = [
    {g:"Jump to", t:"Services", k:"services ads seo strategy automation", i:"i-layers", a:function(){goTo("#services")}},
    {g:"Jump to", t:"Budget planner", k:"budget calculator roas spend plan tool", i:"i-calc", a:function(){goTo("#planner")}},
    {g:"Jump to", t:"Case studies", k:"work results kia taj qfuss darwinbox", i:"i-chart", a:function(){goTo("#work")}},
    {g:"Jump to", t:"Gen AI Masterclass", k:"training course learn class seat", i:"i-book", a:function(){goTo("#training")}},
    {g:"Jump to", t:"How we work", k:"process steps timeline", i:"i-hash", a:function(){goTo("#process")}},
    {g:"Jump to", t:"About us", k:"team specialisations who we work with", i:"i-users", a:function(){goTo("#about")}},
    {g:"Jump to", t:"Testimonials", k:"reviews quotes", i:"i-quote", a:function(){goTo("#proof")}},
    {g:"Jump to", t:"FAQs", k:"questions answers own data", i:"i-hash", a:function(){goTo("#faq")}},
    {g:"Actions", t:"Talk to an expert", k:"contact enquiry form call", i:"i-phone", a:function(){setTopic("Talk to an expert"); goTo("#contact")}},
    {g:"Actions", t:"Reserve a masterclass seat", k:"gen ai training book", i:"i-book", a:function(){setTopic("Gen AI masterclass"); goTo("#contact")}},
    {g:"Actions", t:"Chat on WhatsApp", k:"whatsapp message chat", i:"i-whatsapp", s:"Opens WhatsApp", a:function(){window.open(WA,"_blank","noopener")}},
    {g:"Actions", t:"Copy email address", k:"email mail copy", i:"i-copy", s:EMAIL, a:function(){ copyText(EMAIL, "Email copied"); }},
    {g:"Actions", t:"Switch light or dark mode", k:"theme dark light mode", i:"i-moon", a:function(){ themeBtn.click(); }}
  ];
  function render(){
    var v = cin.value.trim().toLowerCase();
    shown = items.filter(function(it){ return !v || (it.t + " " + it.k).toLowerCase().indexOf(v) > -1; });
    if (sel >= shown.length) sel = 0;
    clist.innerHTML = "";
    if (!shown.length){ clist.innerHTML = '<div class="cmdk-empty">No matches. Try "budget" or "WhatsApp".</div>'; cin.removeAttribute("aria-activedescendant"); return; }
    var lastG = "";
    shown.forEach(function(it, idx){
      if (it.g !== lastG){ var h = document.createElement("div"); h.className = "cmdk-group"; h.setAttribute("role","presentation"); h.textContent = it.g; clist.appendChild(h); lastG = it.g; }
      var d = document.createElement("div"); d.className = "cmdk-item"; d.id = "cmdk-o" + idx; d.setAttribute("role","option"); d.setAttribute("aria-selected", idx === sel ? "true" : "false");
      d.innerHTML = '<svg class="ico' + (it.i === "i-whatsapp" ? ' ico-fill' : '') + '"><use href="#' + it.i + '"/></svg><span></span>' + (it.s ? '<small></small>' : '');
      d.querySelector("span").textContent = it.t; if (it.s) d.querySelector("small").textContent = it.s;
      d.addEventListener("mousemove", function(){ if (sel !== idx){ sel = idx; mark(); } });
      d.addEventListener("click", function(){ run(idx); });
      clist.appendChild(d);
    });
    cin.setAttribute("aria-activedescendant", "cmdk-o" + sel);
  }
  function mark(){
    $$(".cmdk-item", clist).forEach(function(d, i){ d.setAttribute("aria-selected", i === sel ? "true" : "false"); });
    var cur = $("#cmdk-o"+sel); if (cur){ cur.scrollIntoView({block:"nearest"}); cin.setAttribute("aria-activedescendant", cur.id); }
  }
  function run(i){ var it = shown[i]; if (!it) return; closeCmdk(false); setTimeout(it.a, 10); }
  function openCmdk(){
    lastFocus = document.activeElement; closeMenu();
    cmdk.hidden = false; cin.value = ""; sel = 0; render();
    document.body.style.overflow = "hidden";
    setTimeout(function(){ cin.focus(); }, 10);
  }
  function closeCmdk(restore){
    cmdk.hidden = true; document.body.style.overflow = "";
    if (restore !== false && lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$("[data-cmdk]").forEach(function(b){ b.addEventListener("click", openCmdk); });
  cin.addEventListener("input", function(){ sel = 0; render(); });
  cin.addEventListener("keydown", function(e){
    if (e.key === "ArrowDown"){ e.preventDefault(); if (shown.length){ sel = (sel+1) % shown.length; mark(); } }
    else if (e.key === "ArrowUp"){ e.preventDefault(); if (shown.length){ sel = (sel-1+shown.length) % shown.length; mark(); } }
    else if (e.key === "Enter"){ e.preventDefault(); run(sel); }
    else if (e.key === "Tab"){ e.preventDefault(); }
  });
  cmdk.addEventListener("click", function(e){ if (e.target === cmdk) closeCmdk(); });
  document.addEventListener("keydown", function(e){
    var tag = (e.target && e.target.tagName) || "";
    var typing = /INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable);
    var open = !cmdk.hidden;
    if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)){ e.preventDefault(); open ? closeCmdk() : openCmdk(); }
    else if (e.key === "/" && !typing && !open){ e.preventDefault(); openCmdk(); }
    else if (e.key === "Escape"){ if (open) closeCmdk(); else closeMenu(); }
  });

  /* ================= ENQUIRY FORM ================= */
  var form = $("#enquiry-form"), status = $(".form-status", form), btn = $("button[type=submit]", form), loadedAt = Date.now();
  function setErr(input, bad){ input.closest(".field").classList.toggle("err", bad); input.setAttribute("aria-invalid", bad ? "true" : "false"); }
  function val(n){ var f = form.elements[n]; return f ? f.value.trim() : ""; }
  ["name","email"].forEach(function(k){ form.elements[k].addEventListener("input", function(){ setErr(form.elements[k], false); }); });
  function validate(){
    var n = form.elements["name"], e = form.elements["email"];
    var bn = !n.value.trim(), be = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.value.trim());
    setErr(n,bn); setErr(e,be);
    if (bn||be){ (bn?n:e).focus(); return false; }
    return true;
  }

  form.addEventListener("submit", function(ev){
    ev.preventDefault();
    status.className = "form-status"; status.textContent = "";
    if (!validate()) return;
    if (val("website")) return;                         /* spam trap */
    if (Date.now() - loadedAt < 2500) return;           /* too fast = bot */

    if (FORM_ENDPOINT.indexOf("PASTE_") === 0){
      status.className = "form-status bad";
      status.innerHTML = "This form isn't connected yet. Please email <a href='mailto:skalelabdigital@gmail.com'>skalelabdigital@gmail.com</a> or use the WhatsApp button and we'll respond right away.";
      return;
    }
    var params = new URLSearchParams(location.search);
    var payload = {
      name: val("name"), email: val("email"), phone: val("phone"), company: "",
      topic: val("topic") || "Website enquiry",
      message: val("message") || "Requested to talk to an expert.",
      website: val("website"),
      source: params.get("utm_source") || (document.referrer ? new URL(document.referrer).hostname : "direct"),
      campaign: params.get("utm_campaign") || "", page: location.href
    };
    btn.disabled = true; var label = btn.innerHTML; btn.textContent = "Sending…";
    fetch(FORM_ENDPOINT, { method:"POST", mode:"no-cors", headers:{"Content-Type":"text/plain;charset=utf-8"}, body: JSON.stringify(payload) })
      .then(function(){
        form.reset(); topicSel.selectedIndex = 0; syncChips(); lastPlan = "";
        status.className = "form-status ok";
        status.textContent = "Thank you! We've received your enquiry and will be in touch shortly.";
      })
      .catch(function(){
        status.className = "form-status bad";
        status.innerHTML = "Something went wrong while sending. Please email <a href='mailto:skalelabdigital@gmail.com'>skalelabdigital@gmail.com</a> or use the WhatsApp button.";
      })
      .finally(function(){ btn.disabled = false; btn.innerHTML = label; });
  });
})();
