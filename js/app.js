/* Jason's Farmhouse Apothecary — app logic. Static, offline, no backend.
   All personal data stays in this device's localStorage. */
(function () {
"use strict";
const HERBS = window.HERBS, RECIPES = window.RECIPES, CATS = window.RECIPE_CATS, ART = window.ART, SRC = window.SRC;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const main = $("#main");
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const herbById = (id) => HERBS.find((h) => h.id === id);
const recipeById = (id) => RECIPES.find((r) => r.id === id);

/* ---------- storage ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem("fa_" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("fa_" + k, JSON.stringify(v)); } catch (e) { toast("Could not save. Storage is full or blocked."); } },
  del(k) { localStorage.removeItem("fa_" + k); }
};
const settings = Object.assign({ fs: 20, lh: 1.6, ls: 0, ws: 0, dys: false, hc: false, anim: true, view: "book", rate: 0.9, voice: "" }, store.get("settings", {}));
function applySettings() {
  const r = document.documentElement.style;
  r.setProperty("--fs", settings.fs + "px"); r.setProperty("--lh", settings.lh); r.setProperty("--ls", settings.ls + "px"); r.setProperty("--ws", settings.ws + "px");
  document.documentElement.classList.toggle("dys", !!settings.dys);
  document.documentElement.classList.toggle("hc", !!settings.hc);
  document.documentElement.classList.toggle("anim", !!settings.anim);
}
function saveSettings() { store.set("settings", settings); applySettings(); }
applySettings();

const favs = () => Object.assign({ herbs: [], recipes: [], wild: [] }, store.get("favs", {}));
function toggleFav(type, id) {
  const f = favs(); const arr = f[type]; const i = arr.indexOf(id);
  if (i >= 0) { arr.splice(i, 1); toast("Removed from My Favorites"); } else { arr.push(id); toast("Saved to My Favorites ⭐"); }
  store.set("favs", f); return i < 0;
}
const isFav = (type, id) => favs()[type].includes(id);
const profile = () => { const p = store.get("profile", null); return p && p.consent ? p : null; };

/* ---------- toast ---------- */
let toastT;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600); }

/* ---------- speech (text to speech) ---------- */
const synth = window.speechSynthesis;
const TTS_OK = !!(synth && window.SpeechSynthesisUtterance);
let voices = [];
function loadVoices() { if (!TTS_OK) return; voices = synth.getVoices().filter((v) => /^en/i.test(v.lang)); }
if (TTS_OK) { loadVoices(); if ("onvoiceschanged" in synth) synth.onvoiceschanged = loadVoices; }
function pickVoice() { if (!voices.length) loadVoices(); return voices.find((v) => v.name === settings.voice) || voices.find((v) => /en-US/i.test(v.lang)) || voices[0] || null; }
function chunk(text) {
  const parts = String(text).replace(/\s+/g, " ").match(/[^.!?]+[.!?]*/g) || [text]; const out = []; let cur = "";
  parts.forEach((p) => { if ((cur + p).length > 220) { if (cur) out.push(cur); cur = p; } else cur += p; }); if (cur.trim()) out.push(cur); return out;
}
// Must be called from a tap handler on iPhone (Safari needs a user gesture).
function speak(text, onEnd) {
  if (!TTS_OK) { toast("This browser cannot read aloud. Try Safari or Chrome."); return false; }
  synth.cancel();
  const pieces = chunk(text); if (!pieces.length) return false;
  const bar = $("#speakbar"); bar.hidden = false; $("#speakText").textContent = "🔊 Reading…";
  const v = pickVoice();
  pieces.forEach((p, i) => {
    const u = new SpeechSynthesisUtterance(p); u.rate = settings.rate; u.lang = (v && v.lang) || "en-US"; if (v) u.voice = v;
    if (i === pieces.length - 1) u.onend = () => { bar.hidden = true; onEnd && onEnd(); };
    u.onerror = () => { bar.hidden = true; };
    synth.speak(u);
  });
  return true;
}
function stopSpeak() { if (TTS_OK) synth.cancel(); $("#speakbar").hidden = true; }
$("#btnStop").addEventListener("click", stopSpeak);
function pageText() {
  const el = $("[data-read]", main) || main; const clone = el.cloneNode(true);
  $$(".noread, button, script, .credit, svg, .stepper", clone).forEach((n) => n.remove());
  return clone.innerText || clone.textContent || "";
}

/* ---------- speech recognition (voice input) ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const IS_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const DICTATE_TIP = "Tip: tap the box, then tap the 🎤 microphone on your iPhone keyboard and talk. Your words will appear in the box.";
function listen(input, onDone) {
  if (!SR) { input.focus(); toast("Voice button not supported here. Tap the keyboard microphone instead."); showDictateTip(input); return; }
  let rec;
  try { rec = new SR(); } catch (e) { input.focus(); showDictateTip(input); return; }
  rec.lang = "en-US"; rec.interimResults = false; rec.maxAlternatives = 1;
  let got = false;
  rec.onresult = (e) => { got = true; const t = e.results[0][0].transcript; input.value = (input.tagName === "TEXTAREA" && input.value ? input.value + " " : "") + t; onDone && onDone(t); };
  rec.onerror = () => { toast("I could not hear that. Try the keyboard microphone."); showDictateTip(input); input.focus(); };
  rec.onend = () => { if (!got) showDictateTip(input); };
  try { rec.start(); toast("🎤 Listening… speak now"); } catch (e) { showDictateTip(input); input.focus(); }
}
function showDictateTip(input) {
  const host = input.closest(".card") || input.parentElement; if (!host || $(".dictate-tip", host)) return;
  const p = document.createElement("p"); p.className = "alert info dictate-tip"; p.textContent = DICTATE_TIP; host.appendChild(p);
}

/* ---------- reusable pieces ---------- */
const EV = { human: "Human evidence", limited: "Limited evidence", traditional: "Traditional use", insufficient: "Insufficient evidence", danger: "Known safety concern" };
const evBadge = (k) => `<span class="badge ev-${k}">${EV[k]}</span>`;
const imgFor = (h) => `img/herbs/${h.id}.jpg`;
const HPC = window.HERB_PHOTO_CREDITS || {}, HGAL = window.HERB_GALLERY || {}, RPH = window.RECIPE_PHOTOS || {};
const herbGallery = (h) => HGAL[h.id] || [[imgFor(h), h.name + " plant"]];
const photoCredit = (f) => { const c = HPC[f] || (window.WILD_PHOTOS || {})[f]; return c ? `<span class="credit noread">Photo: ${esc(c.artist)} · ${esc(c.license)} · <a href="${esc(c.page)}" target="_blank" rel="noopener">Wikimedia Commons</a></span>` : ""; };
const heroImg = (f, alt, cap) => `<figure class="hero"><img src="${f}" alt="${esc(alt)}" width="640" height="480"><figcaption>${cap ? `<b>${esc(cap)}</b><br>` : ""}${photoCredit(f)}</figcaption></figure>`;
const moreImgs = (list, name) => list.length ? `<div class="gallery">${list.map((ph) => `<figure class="wfig"><img src="${ph[0]}" alt="${esc(name + ": " + ph[1])}" loading="lazy" width="440" height="330"><figcaption>${esc(ph[1])}<br>${photoCredit(ph[0])}</figcaption></figure>`).join("")}</div>` : "";
const herbPhotos = (h) => { const g = herbGallery(h); return heroImg(g[0][0], "Photo of " + h.name + ": " + g[0][1], g[0][1]) + moreImgs(g.slice(1), h.name); };
const recipePhoto = (r) => RPH[r.id] || null;
const recipeThumb = (r) => { const ph = recipePhoto(r); return ph ? `<img class="thumb" src="${ph[0]}" alt="" loading="lazy" width="64" height="64">` : `<span class="thumb art">${ART[r.art]}</span>`; };
const guide = (msg) => `<div class="guide noread"><img src="img/frenchie.jpg" alt="Your French Bulldog guide, a taupe (greyish-brown) Frenchie in a green bandana" width="72" height="72"><p>${msg}</p></div>`;
const animals = () => `<div class="animals noread" aria-hidden="true">${ART.chicken}${ART.goat}${ART.horse}${ART.cow}</div>`;
const srcList = (arr) => `<h2>Sources</h2><ul>${arr.map((s) => `<li><a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a></li>`).join("")}</ul>`;
const searchBox = (id, ph, val = "") => `<div class="card"><label for="${id}">${ph}</label><div class="searchrow"><input id="${id}" type="search" enterkeyhint="search" autocomplete="off" value="${esc(val)}" placeholder="Type or talk"><button class="btn gold mic" data-mic="${id}" aria-label="Talk">🎤</button></div>${IS_IOS || !SR ? `<p class="muted">${DICTATE_TIP}</p>` : ""}</div>`;
function wireMics() { $$("[data-mic]", main).forEach((b) => b.addEventListener("click", () => { const inp = $("#" + b.dataset.mic); listen(inp, () => inp.dispatchEvent(new Event(inp.tagName === "TEXTAREA" ? "input" : "change"))); })); }

/* ---------- personal safety check ---------- */
function safetyCheck(h) {
  const p = profile(); const f = h.flags || {}; const out = [];
  const add = (lvl, t) => out.push({ lvl, t });
  const onOde = p ? !!p.odefsey : null;
  if (f.contra) add("stop", "STOP. Do not use. The FDA label for Odefsey says St. John's wort is CONTRAINDICATED. It can make Odefsey stop working.");
  if (!p) add("info", "Your private health profile is not set up. These are general warnings only. Set up My Health Profile for a personal check.");
  if (onOde || !p) add("ask", (onOde ? "Because you take Odefsey, " : "If you take Odefsey, ") + "ask your pharmacist before using " + h.name + ". " + h.odefsey);
  if (p) {
    if (f.liver && p.liver !== "normal") add("ask", "Liver: " + h.name + " has a liver caution. Your liver status is " + labelOf("liver", p.liver) + ". " + h.liverKidney);
    if (f.kidney && p.kidney !== "normal") add("ask", "Kidneys: your kidney status is " + labelOf("kidney", p.kidney) + ". " + h.liverKidney);
    if (f.bleeding && (p.bloodThinner || p.aspirin || p.nsaid)) add("ask", "Bleeding: you listed a blood thinner, aspirin, or NSAID. " + h.bleeding);
    if (f.salicylate && p.aspirinAllergy) add("stop", "You listed an aspirin/NSAID allergy. EMA says do not use willow bark.");
    if (f.salicylate && (p.nsaid || p.aspirin)) add("ask", "EMA: do not combine willow bark with aspirin or NSAIDs without medical advice.");
    if (f.asteraceae && p.ragweed) add("ask", "Allergy: you listed ragweed/daisy-family allergy. " + h.name + " is in or near that family.");
    if (f.sedative && (p.sedatives || (p.alcohol && p.alcohol !== "none"))) add("ask", "Sleepiness: this herb may add to alcohol or sleep/calming medicines.");
    if (f.alcohol && p.alcohol && p.alcohol !== "none") add("ask", "Do not mix " + h.name + " with alcohol (NCCIH).");
    if (f.hivDrug) add("ask", h.interactions);
    if (p.missed && p.missed !== "none") add("info", "You noted missed doses or breaks in HIV treatment. Herbs cannot replace Odefsey. Talk with your HIV doctor about staying on schedule.");
    if (p.viral === "unknown" || p.viral === "detectable") add("info", "Your viral load is " + labelOf("viral", p.viral) + ". Ask your HIV doctor about a test.");
  }
  if (f.liver && !p) add("ask", "Liver caution: " + h.liverKidney);
  add("info", "No documented interaction is NOT proof of safety. Check the Liverpool HIV Drug Interactions Checker with your pharmacist.");
  return out;
}
function renderAlerts(list) {
  const name = { stop: "⛔ STOP", ask: "⚠️ ASK FIRST", info: "ℹ️ GOOD TO KNOW" };
  return list.map((a) => `<div class="alert ${a.lvl}"><b class="lvl">${name[a.lvl]}</b>${esc(a.t)}</div>`).join("");
}
const OPTS = {
  liver: [["", "Choose…"], ["normal", "Normal tests (confirmed)"], ["possible", "Possible concern — UNCONFIRMED"], ["problem", "Liver problem — confirmed"], ["unknown", "Unknown"]],
  kidney: [["", "Choose…"], ["normal", "Normal tests (confirmed)"], ["problem", "Kidney problem — confirmed"], ["unknown", "Unknown"]],
  viral: [["", "Choose…"], ["undetectable", "Undetectable (recent test)"], ["detectable", "Detectable"], ["unknown", "Unknown"]],
  missed: [["", "Choose…"], ["none", "No missed doses"], ["some", "Some missed doses"], ["breaks", "Breaks / interruptions in therapy"], ["unsure", "Not sure"]],
  alcohol: [["", "Choose…"], ["none", "None"], ["occasional", "Occasional"], ["regular", "Regular"]],
  psa: [["", "Choose…"], ["confirmed", "Diagnosed by a doctor"], ["reported", "Reported — UNCONFIRMED"], ["no", "No"]],
  neck: [["", "Choose…"], ["confirmed", "Confirmed on imaging/by doctor"], ["reported", "Reported — UNCONFIRMED"], ["no", "No"]]
};
function labelOf(k, v) { const o = (OPTS[k] || []).find((x) => x[0] === v); return o && v ? o[1].toLowerCase() : "not entered"; }

/* ---------- routing ---------- */
const hist = [];
let current = "";
let nextRoute = null;
function go(r) { if (location.hash === "#" + r) render(); else location.hash = r; }
let renderedHash = null;
window.addEventListener("hashchange", () => { if (location.hash !== renderedHash) render(); });
function render() {
  renderedHash = location.hash;
  stopSpeak();
  const route = location.hash.replace(/^#/, "") || "/";
  if (route !== current) { if (hist[hist.length - 2] === route) hist.pop(); else hist.push(route); current = route; }
  nextRoute = null;
  const [, a, b] = route.split("/");
  const views = { "": vHome, ask: vAsk, herbs: vHerbs, herb: vHerb, howto: vHowto, symptoms: vSymptoms, symptom: vSymptom, texas: vTexas, order: vOrder, four: vFour,
    safety: vSafety, profile: vProfile, meds: vMeds, preps: vPreps, research: vResearch, favorites: vFavs, recipes: vRecipes, recipe: vRecipe,
    diary: vDiary, settings: vSettings, book: vBook, search: vSearch, about: vAbout,
    wild: vWild, wildhow: vWildHow, danger: vDanger, dogbugs: vDogBugs };
  (views[a || ""] || vHome)(b ? decodeURIComponent(b) : undefined);
  main.focus({ preventScroll: true }); window.scrollTo(0, 0);
  wireMics();
}
$("#btnHome").addEventListener("click", () => go("/"));
$("#btnBack").addEventListener("click", () => { if (hist.length > 1) history.back(); else go("/"); });
$("#btnNext").addEventListener("click", () => { if (nextRoute) go(nextRoute); else toast("No next page here. Tap HOME or BACK."); });
$("#btnSearch").addEventListener("click", () => { location.hash = "/search"; render(); const i = $("#q"); if (i) i.focus(); });
$("#btnRead").addEventListener("click", () => { speak(pageText()); });
function bindGo() { $$("[data-go]", main).forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); go(b.dataset.go); })); }

/* ---------- views ---------- */
function vHome() {
  const p = store.get("profile", null);
  main.innerHTML = `<section class="cover" data-read>
   <div class="title">JASON'S FARMHOUSE APOTHECARY</div>
   <div class="sub">Nature, Knowledge &amp; Healing</div>
   <img class="coverimg" src="img/cover.jpg" alt="A taupe (greyish-brown) French Bulldog sits in front of a farmhouse apothecary shelf of herbs" width="640" height="853">
   <div class="home-grid noread">
     <button class="big-btn gold" data-go="/ask"><span class="ico">💬</span>ASK A QUESTION</button>
     <button class="big-btn green" data-go="/herbs"><span class="ico">🌿</span>FIND AN HERB</button>
     <button class="big-btn red" data-go="/symptoms"><span class="ico">🩹</span>WHAT HELPS MY PAIN?</button>
     <button class="big-btn" id="homeRead"><span class="ico">🔊</span>READ TO ME</button>
     <button class="big-btn" data-go="/book"><span class="ico">📖</span>MY HERBAL BOOK</button>
     <button class="big-btn red" data-go="/safety"><span class="ico">🛡️</span>MY HEALTH SAFETY</button>
   </div>
   ${guide("Hi Jason! I'm your Frenchie guide. Tap a big button. Tap 🔊 READ TO ME on any page to hear it.")}
   <h2 class="noread">More</h2>
   <div class="home-grid noread">
     <button class="big-btn" data-go="/recipes"><span class="ico">🍲</span>RECIPE BOOK</button>
     <button class="big-btn" data-go="/four"><span class="ico">🫙</span>MY FOUR HERBS</button>
     <button class="big-btn" data-go="/favorites"><span class="ico">⭐</span>MY FAVORITES</button>
     <button class="big-btn" data-go="/diary"><span class="ico">📝</span>DIARY &amp; NOTES</button>
     <button class="big-btn" data-go="/texas"><span class="ico">🌵</span>GROWS NEAR LAMPASAS</button>
     <button class="big-btn" data-go="/order"><span class="ico">🛒</span>HERBS I CAN ORDER</button>
     <button class="big-btn" data-go="/preps"><span class="ico">⚗️</span>HERBAL PREPARATIONS</button>
     <button class="big-btn" data-go="/research"><span class="ico">🔬</span>RESEARCH &amp; EVIDENCE</button>
     <button class="big-btn" data-go="/settings"><span class="ico">⚙️</span>TEXT SIZE &amp; VOICE</button>
     <button class="big-btn" data-go="/about"><span class="ico">ℹ️</span>WHAT THIS APP CAN DO</button>
   </div>
   ${!p || !p.consent ? `<div class="alert ask noread">Your private health profile is empty. <button class="btn" data-go="/profile">Set it up</button></div>` : ""}
   <p class="muted">This is a reference book, not a doctor. Never stop or replace your HIV medicine. Ask your pharmacist before any herb.</p>
   ${animals()}
  </section>`;
  bindGo(); $("#homeRead").addEventListener("click", () => speak("Welcome to Jason's Farmhouse Apothecary. Nature, Knowledge and Healing. Tap a big button. Ask a question. Find an herb. What helps my pain. Read to me. My herbal book. My health safety."));
  nextRoute = "/book";
}

/* ----- herb list / dictionary ----- */
function herbListHTML(list) {
  if (!list.length) return `<p>No herbs found. Try another word.</p>`;
  if (settings.view === "list") return `<ul class="list">${list.map((h) => `<li><a class="list-btn" href="#/herb/${h.id}"><img src="${imgFor(h)}" alt="" loading="lazy" width="64" height="64"><span>${esc(h.name)}${h.danger ? " ⛔" : ""}<span class="sci">${esc(h.sci)}</span></span></a></li>`).join("")}</ul>`;
  return `<div class="pic-grid">${list.map((h) => `<a class="pic" href="#/herb/${h.id}"><img src="${imgFor(h)}" alt="${esc(h.name)} plant photo" loading="lazy" width="140" height="140">${esc(h.name)}${h.danger ? " ⛔" : ""}</a>`).join("")}</div>`;
}
function matchHerbs(q) {
  q = norm(q); if (!q) return HERBS.slice();
  return HERBS.filter((h) => norm([h.name, h.sci, h.symptoms.join(" "), h.evNote].join(" ")).includes(q) || aliasHit(h, q) || h.symptoms.some((s) => q.includes(s)));
}
function vHerbs() {
  main.innerHTML = `<section data-read><h1>🌿 My Herb Dictionary</h1>${guide("Tap a picture to open an herb. Or type or say a name.")}
   ${searchBox("hq", "Find an herb")}
   <div class="tabs noread"><button class="btn" id="vPic" aria-pressed="${settings.view !== "list"}">🖼 Pictures</button><button class="btn" id="vList" aria-pressed="${settings.view === "list"}">📃 List</button></div>
   <div id="hres">${herbListHTML(HERBS)}</div></section>`;
  const inp = $("#hq"); const upd = () => { $("#hres").innerHTML = herbListHTML(matchHerbs(inp.value)); };
  inp.addEventListener("input", upd); inp.addEventListener("change", upd);
  $("#vPic").onclick = () => { settings.view = "book"; saveSettings(); vHerbs(); wireMics(); };
  $("#vList").onclick = () => { settings.view = "list"; saveSettings(); vHerbs(); wireMics(); };
  nextRoute = "/herb/" + HERBS[0].id;
}
const growLabel = (g) => ({ yes: "🟢 Grows well here", pot: "🟡 Grow in a pot", maybe: "🟠 Hard here", no: "🔴 Buy only" }[g] || g);
function vHerb(id) {
  const h = herbById(id); if (!h) return vHerbs();
  const i = HERBS.indexOf(h); const nxt = HERBS[(i + 1) % HERBS.length].id; nextRoute = "/herb/" + nxt;
  const fav = isFav("herbs", h.id); const t = h.texas;
  main.innerHTML = `<article data-read>
   ${heroImg(herbGallery(h)[0][0], "Photo of " + h.name + ": " + herbGallery(h)[0][1], herbGallery(h)[0][1])}
   ${h.danger ? `<div class="alert stop"><b class="lvl">⛔ DANGER WITH ODEFSEY</b>${esc(h.odefsey)}</div>` : ""}
   <h1>${esc(h.name)}</h1>
   <p><i>${esc(h.sci)}</i> <button class="small-btn noread" id="sayName">🔊 Say it</button><br><span class="muted">Say: ${esc(h.say)}</span></p>
   <p>${evBadge(h.ev)} <span class="muted">${esc(h.evNote)}</span></p>
   <div class="noread"><button class="btn primary howto-btn" data-go="/howto/${h.id}">🥄 HOW TO USE IT</button>
   <div class="row"><button class="btn gold" id="favBtn">${fav ? "⭐ SAVED" : "☆ SAVE"}</button><button class="btn red" id="chk">🛡️ Is this safe with my medicine?</button></div></div>
   <div id="chkOut"></div>
   <dl class="fact">
    <dt>Part used</dt><dd>${esc(h.part)}</dd>
    <dt>Traditional use</dt><dd>${evBadge("traditional")} ${esc(h.traditional)}</dd>
    <dt>Human clinical evidence</dt><dd>${esc(h.evidence)}</dd>
    <dt>Limits of the evidence</dt><dd>${esc(h.limits)}</dd>
    <dt>Forms</dt><dd>${esc(h.forms.join(", "))}</dd>
    <dt>Side effects</dt><dd>${esc(h.side)}</dd>
    <dt>Liver and kidney</dt><dd>${esc(h.liverKidney)}</dd>
    <dt>Bleeding risk</dt><dd>${esc(h.bleeding)}</dd>
    <dt>Medicine interactions</dt><dd>${esc(h.interactions)}</dd>
    <dt>Odefsey: what we do not know</dt><dd>${esc(h.odefsey)}</dd>
    <dt>Growing near Lampasas</dt><dd>${growLabel(t.grow)}. ${esc(t.season)} Sun: ${esc(t.sun)}. Water: ${esc(t.water)} <a class="noread" href="#/texas">More</a></dd>
    <dt>Buying tips</dt><dd>${esc(h.buy)}</dd>
   </dl>
   ${herbGallery(h).length > 1 ? `<h2>More pictures</h2>${moreImgs(herbGallery(h).slice(1), h.name)}` : ""}
   ${srcList(h.sources)}
   <div class="noread row"><button class="btn" data-go="/herbs">📖 Back to My Book</button><button class="btn" data-go="/herb/${nxt}">Next herb ➡️</button></div>
  </article>`;
  bindGo();
  $("#sayName").onclick = () => speak(h.name + ". " + h.say.replace(/[()]/g, ", "));
  $("#favBtn").onclick = (e) => { e.currentTarget.textContent = toggleFav("herbs", h.id) ? "⭐ SAVED" : "☆ SAVE"; };
  $("#chk").onclick = () => { const a = safetyCheck(h); $("#chkOut").innerHTML = `<h2>Safety check: ${esc(h.name)}</h2>` + renderAlerts(a); speak(a.map((x) => x.t).join(" ")); };
}

/* ----- HOW TO USE IT + step reader ----- */
function stepReader(container, steps, title) {
  let i = -1; const lis = $$(".steps li", container);
  const show = () => { lis.forEach((l, j) => l.classList.toggle("now", j === i)); if (lis[i]) lis[i].scrollIntoView({ block: "center", behavior: settings.anim ? "smooth" : "auto" }); };
  const sayStep = () => { show(); speak("Step " + (i + 1) + ". " + steps[i] + (i === steps.length - 1 ? " That was the last step." : "")); };
  $("[data-step=next]", container).onclick = () => { if (i < steps.length - 1) { i++; sayStep(); } else { speak("All done. That was the last step."); } };
  $("[data-step=repeat]", container).onclick = () => { if (i < 0) i = 0; sayStep(); };
  $("[data-step=prev]", container).onclick = () => { if (i > 0) i--; else i = 0; sayStep(); };
  const all = $("[data-step=all]", container); if (all) all.onclick = () => { i = -1; show(); speak(title + ". " + steps.map((s, j) => "Step " + (j + 1) + ". " + s).join(" ")); };
  container.__step = () => i;
}
const stepsHTML = (steps) => `<ol class="steps">${steps.map((s) => `<li><span>${esc(s)}</span></li>`).join("")}</ol>
  <div class="stepper noread"><button class="btn" data-step="prev">⬅️ BACK STEP</button><button class="btn gold" data-step="repeat">🔁 REPEAT</button><button class="btn primary" data-step="next">NEXT STEP ➡️</button></div>`;
function vHowto(id) {
  const h = herbById(id); if (!h) return vHerbs();
  nextRoute = "/herb/" + h.id; const hw = h.howto;
  main.innerHTML = `<article data-read>${heroImg(herbGallery(h)[0][0], "Photo of " + h.name, herbGallery(h)[0][1])}<h1>🥄 How to use: ${esc(h.name)}</h1>
   ${h.danger ? `<div class="alert stop"><b class="lvl">⛔ DO NOT USE</b>${esc(h.odefsey)}</div>` : ""}
   <div class="alert ask"><b class="lvl">Dose rule</b>${esc(hw.dose)}</div>
   <h2>What studies used (research, not advice for you)</h2><p>${esc(hw.study)}</p>
   <h2>Ways it is prepared</h2><p>${esc(h.forms.join(", "))}.</p>
   ${hw.forms.map((f, k) => `<div class="card" id="form${k}"><h2>${esc(f.name)}</h2><p><b>Time:</b> ${esc(f.time)}</p>
     <p><b>Tools:</b> ${esc(f.tools.join(", "))}</p><p><b>You need:</b> ${esc(f.ingredients.join(", "))}</p>
     <div class="noread"><button class="btn gold" data-step="all">🔊 READ ALL STEPS</button></div>${stepsHTML(f.steps)}</div>`).join("") || `<p class="alert info">No home preparation is given here. Ask your pharmacist.</p>`}
   <h2>Traditional use</h2><p>${esc(h.traditional)}</p>
   <h2>Possible side effects</h2><p>${esc(h.side)}</p>
   <h2>Do not use if / ask first</h2><p>${esc(hw.contra)}</p>
   <h2>Safety check</h2>${renderAlerts(safetyCheck(h))}
   ${srcList(h.sources)}
   <div class="noread"><button class="btn" data-go="/herb/${h.id}">⬅️ Back to ${esc(h.name)}</button></div></article>`;
  bindGo();
  hw.forms.forEach((f, k) => stepReader($("#form" + k), f.steps, f.name));
}

/* ----- symptoms ----- */
const SYMS = [
  { id: "neck", name: "Neck pain", icon: "🦴", keys: ["neck", "cervical", "disc", "disk", "behind my ears", "behind ears"], herbs: ["neck pain"], cats: ["neck", "massage"],
    note: "No herb is proven to fix a compressed disc or pinched nerve in the neck. Gentle warmth and massage may give short-term comfort. Your doctor or a physical therapist can guide treatment." },
  { id: "nerve", name: "Nerve pain", icon: "⚡", keys: ["nerve", "tingl", "numb", "shooting", "burning pain", "radiat"], herbs: [], cats: ["nerve"],
    note: "No herb in this book is proven to relieve nerve pain. Nerve pain needs a doctor's care." },
  { id: "back", name: "Back pain", icon: "🧍", keys: ["back pain", "lower back", "my back", "backache"], herbs: ["back pain"], cats: ["neck", "massage"],
    note: "A Cochrane review found some evidence for standardized devil's claw and willow bark extracts for short-term low-back pain. Both need safety checks with Odefsey." },
  { id: "joint", name: "Joint pain / arthritis", icon: "🦵", keys: ["joint", "arthritis", "knee", "hand pain", "psoriatic", "stiff"], herbs: ["joint pain", "arthritis", "knee pain"], cats: ["joint", "psa", "meals"],
    note: "No natural remedy is proven to prevent psoriatic joint damage. Keep your rheumatology care." },
  { id: "skin", name: "Skin / psoriasis", icon: "🧴", keys: ["skin", "psoriasis", "itch", "rash", "dry skin", "scal"], herbs: ["skin", "psoriasis", "dry skin"], cats: ["skin"],
    note: "Moisturizing helps dry skin. Psoriasis treatment should be planned with your doctor." },
  { id: "sleep", name: "Sleep / stress", icon: "🌙", keys: ["sleep", "insomnia", "stress", "anxi", "relax", "worry", "calm"], herbs: ["sleep", "anxiety", "stress", "relax"], cats: ["sleep"],
    note: "Odefsey can cause trouble sleeping and depression (FDA label). Tell your doctor." },
  { id: "stomach", name: "Upset stomach", icon: "🤢", keys: ["stomach", "nausea", "heartburn", "ibs", "indigestion"], herbs: ["upset stomach", "nausea", "ibs"], cats: ["everyday"],
    note: "On Odefsey: do NOT use omeprazole-type acid pills (PPIs). Space antacids 2 hours before or 4 hours after Odefsey." },
  { id: "cold", name: "Colds / immune", icon: "🤧", keys: ["cold", "flu", "immune", "cough"], herbs: ["cold", "immune", "cough"], cats: ["immune"],
    note: "No herb treats HIV or replaces Odefsey." }
];
function findSym(q) { q = norm(q); return SYMS.filter((s) => s.keys.some((k) => q.includes(k)) || q.includes(norm(s.name))); }
const recipeLinks = (rs) => `<ul class="list">${rs.map((r) => `<li><a class="list-btn" href="#/recipe/${r.id}">${recipeThumb(r)}<span>${esc(r.title)}<span class="sci">${esc(r.time)}</span></span></a></li>`).join("")}</ul>`;
function vSymptoms() {
  main.innerHTML = `<section data-read><h1>🩹 What Helps My Pain?</h1>${guide("Tap where it hurts, or say it. Example: neck pain.")}
   ${searchBox("sq", "Search by pain or symptom")}
   <div class="home-grid noread">${SYMS.map((s) => `<button class="big-btn" data-go="/symptom/${s.id}"><span class="ico">${s.icon}</span>${esc(s.name.toUpperCase())}</button>`).join("")}</div>
   <div class="alert stop"><b class="lvl">Get help right away if:</b>you have new weakness in an arm or leg, trouble walking, loss of bladder or bowel control, or sudden severe pain. Call 911 or go to the ER.</div></section>`;
  bindGo();
  const inp = $("#sq"); inp.addEventListener("change", () => { const m = findSym(inp.value); if (m.length) go("/symptom/" + m[0].id); else toast("Try words like neck, back, joint, skin, sleep."); });
  nextRoute = "/symptom/neck";
}
function vSymptom(id) {
  const s = SYMS.find((x) => x.id === id); if (!s) return vSymptoms();
  const hs = HERBS.filter((h) => !h.danger && h.symptoms.some((k) => s.herbs.includes(k)));
  const rs = RECIPES.filter((r) => r.cats.some((c) => s.cats.includes(c)));
  const i = SYMS.indexOf(s); nextRoute = "/symptom/" + SYMS[(i + 1) % SYMS.length].id;
  main.innerHTML = `<section data-read><h1>${s.icon} ${esc(s.name)}</h1><div class="alert info">${esc(s.note)}</div>
   <h2>Herbs people use (check safety first)</h2>${hs.length ? herbListHTML(hs) : "<p>None in this book have good evidence.</p>"}
   <h2>Comfort recipes</h2>${recipeLinks(rs)}
   <p class="noread"><button class="btn" data-go="/diary">📝 Write it in my Symptom Diary</button></p></section>`;
  bindGo();
}

/* ----- Texas: wild plants near Lampasas ----- */
const WILD = window.WILD || [], DANGER = window.DANGER || [], WUSES = window.WILD_USES || [], WPH = window.WILD_PHOTOS || {}, WSRC = window.WILD_SRC || {};
const wildById = (id) => WILD.find((w) => w.id === id);
const dangerById = (id) => DANGER.find((d) => d.id === id);
const wCredit = (f) => { const c = WPH[f]; return c ? `<span class="credit noread">Photo: ${esc(c.artist)} · ${esc(c.license)} · <a href="${esc(c.page)}" target="_blank" rel="noopener">Wikimedia Commons</a></span>` : ""; };
const wFig = (ph, alt) => `<figure class="wfig"><img src="${ph[0]}" alt="${esc(alt + ": " + ph[1])}" loading="lazy" width="440" height="330"><figcaption>${esc(ph[1])}<br>${wCredit(ph[0])}</figcaption></figure>`;
const TOP_RULE = "Never eat a wild plant unless you are 100% sure what it is.";
const FORAGE_RULES = [
  "Ask the landowner before you pick anything. Pick only where you have a yes.",
  "Do not pick plants in state parks.",
  "Do not pick on roadsides, in ditches or in yards that may have weed spray.",
  "Pick from big patches only. Leave at least 9 out of every 10 plants.",
  "Look at the plant 3 times: the whole plant, the leaf, and the flower or fruit. Match all 3 to the pictures.",
  "Check the DO NOT PICK pictures every time.",
  "Wash every plant in clean water before you use it.",
  "Try only 1 new plant on a day. Then you will know which plant caused a problem."
];
function wildGrid(list) {
  if (!list.length) return `<p>No plants found. Try another word.</p>`;
  return `<div class="pic-grid">${list.map((w) => `<a class="pic" href="#/wild/${w.id}"><img src="${w.photos[0][0]}" alt="${esc(w.name)} photo" loading="lazy" width="140" height="140">${esc(w.name)}</a>`).join("")}</div>`;
}
function matchWild(q) {
  q = norm(q); if (!q) return WILD.slice();
  return WILD.filter((w) => norm([w.name, w.sci, w.does, w.part, w.uses.map((u) => (WUSES.find((x) => x.id === u) || {}).name).join(" ")].join(" ")).includes(q));
}
function vTexas() {
  const groups = ["yes", "pot", "maybe", "no"];
  main.innerHTML = `<section data-read><h1>🌵 Plants That Grow Near Lampasas</h1>
   <div class="alert stop"><b class="lvl">⛔ RULE NUMBER 1</b>${esc(TOP_RULE)}</div>
   ${guide("These " + WILD.length + " plants grow wild in and around Lampasas County. Tap a picture to see the plant and how to use it.")}
   <div class="card"><h2>Before you pick</h2><ol>${FORAGE_RULES.map((r) => `<li>${esc(r)}</li>`).join("")}</ol></div>
   <h2>What do you need help with?</h2>
   <div class="chips noread" role="group" aria-label="Pick a use"><button class="chip" data-use="" aria-pressed="true">All plants</button>${WUSES.map((u) => `<button class="chip" data-use="${u.id}" aria-pressed="false">${u.icon} ${esc(u.name)}</button>`).join("")}</div>
   ${searchBox("wq", "Find a wild plant")}
   <div id="wres">${wildGrid(WILD)}</div>
   <h2>⛔ DO NOT PICK</h2><p>These poisonous plants grow here too. They look like some of the good plants.</p>
   <div class="pic-grid">${DANGER.map((d) => `<a class="pic dnp" href="#/danger/${d.id}"><img src="${d.photos[0][0]}" alt="${esc(d.name)}, poisonous, do not pick" loading="lazy" width="140" height="140">⛔ ${esc(d.name)}</a>`).join("")}</div>
   <div class="noread row"><button class="btn red" data-go="/danger">⛔ See all DO NOT PICK plants</button><button class="btn" data-go="/dogbugs">🐶 Fleas and ticks on my dog</button></div>
   <details class="card"><summary>🌱 Growing herbs in my garden</summary>
   <p><b>Your zone:</b> Lampasas County is USDA zone 8b on the 2023 map (winter lows about 15 to 20°F).</p>
   <p><b>Frost:</b> Average last spring frost is around late March. First fall frost is around mid-November (NOAA 1991–2020 normals). Check each year.</p>
   <p><b>Soil:</b> Herbs must have good drainage. Use raised beds if water sits. Ask your county AgriLife Extension office about a soil test.</p>
   <p><b>Sun and water:</b> Herbs like sun but welcome afternoon shade in summer. In a garden, soak about once a week; pots may need water daily in extreme heat (AgriLife).</p>
   ${groups.map((g) => `<h3>${growLabel(g)}</h3><ul class="list">${HERBS.filter((h) => h.texas.grow === g).map((h) => `<li class="card"><b>${esc(h.name)}</b><br>
     Season: ${esc(h.texas.season)}<br>Soil: ${esc(h.texas.soil)}<br>Sun: ${esc(h.texas.sun)}<br>Water: ${esc(h.texas.water)}<br>Invasive? ${esc(h.texas.invasive)}<br><b>Lookalikes:</b> ${esc(h.texas.lookalike)}</li>`).join("")}</ul>`).join("")}
   ${srcList([SRC.usdaZone, SRC.agrilifeHerbs, SRC.agrilifeLandscape, SRC.agrilifeTips, { t: "Lampasas frost dates (NOAA 1991–2020 normals, summarized by zipfrostdates.com)", u: "https://zipfrostdates.com/texas/lampasas/" }])}</details>
   <p class="muted">Where the plant facts come from: Lady Bird Johnson Wildflower Center, USDA PLANTS county records, USDA plant guides, iNaturalist sightings, NCCIH, the European Medicines Agency and PubMed. Each plant page lists its sources.</p></section>`;
  bindGo();
  let use = ""; const inp = $("#wq");
  const upd = () => { let l = matchWild(inp.value); if (use) l = l.filter((w) => w.uses.includes(use)); $("#wres").innerHTML = wildGrid(l); };
  $$(".chip", main).forEach((c) => c.addEventListener("click", () => { use = c.dataset.use; $$(".chip", main).forEach((x) => x.setAttribute("aria-pressed", String(x === c))); upd(); }));
  inp.addEventListener("input", upd); inp.addEventListener("change", upd);
  nextRoute = "/wild/" + WILD[0].id;
}
function wildSafety(w) {
  const p = profile(); const f = w.flags || {}; const out = [];
  const add = (lvl, t) => out.push({ lvl, t });
  if (w.safe) add("info", w.safe);
  if (w.pharm && (!p || p.odefsey)) add("ask", "Ask your pharmacist first. " + w.pharmWhy);
  if (p) {
    if (f.salicylate && p.aspirinAllergy) add("stop", "You listed an aspirin allergy. Do not use this bark.");
    if (f.bleeding && (p.bloodThinner || p.aspirin || p.nsaid)) add("ask", "You listed a blood thinner, aspirin or a pain pill like ibuprofen. Ask your pharmacist first.");
    if (f.kidney && p.kidney && p.kidney !== "normal") add("ask", "Your kidney status is " + labelOf("kidney", p.kidney) + ". Ask your doctor first.");
    if (f.asteraceae && p.ragweed) add("ask", "You listed a ragweed or daisy allergy. " + w.name + " is in the daisy family.");
    if (f.sedative && (p.sedatives || (p.alcohol && p.alcohol !== "none"))) add("ask", "This plant can make you sleepy. Do not mix it with alcohol or sleep pills.");
  } else add("info", "Your private health profile is not set up. Set it up in MY HEALTH SAFETY for a personal check.");
  if (f.dog) add("info", "Keep it away from your dog.");
  if (!out.length) add("info", "No special warning for this plant. Be 100% sure of the plant first.");
  return out;
}
const lookPairs = (w) => w.look.map(dangerById).filter(Boolean).map((d) => { const sp = w.photos[w.photos.length >= 3 ? 2 : 0][0]; return `<div class="pair">
  <figure class="wfig ok"><div class="tag ok">✅ ${esc(w.name)}</div><img src="${sp}" alt="${esc(w.name)}, the safe plant" loading="lazy" width="440" height="330"><figcaption>${wCredit(sp)}</figcaption></figure>
  <figure class="wfig bad"><div class="tag bad">⛔ DO NOT PICK: ${esc(d.name)}</div><img src="${d.photos[0][0]}" alt="${esc(d.name)}, poisonous, do not pick" loading="lazy" width="440" height="330"><figcaption>${wCredit(d.photos[0][0])}</figcaption></figure>
  <p class="pair-tell"><b>${esc(d.name)}:</b> ${esc(d.tell)} <a class="noread" href="#/danger/${d.id}">More</a></p></div>`; }).join("");
function vWild(id) {
  const w = wildById(id); if (!w) return vTexas();
  const i = WILD.indexOf(w); const nxt = WILD[(i + 1) % WILD.length].id; nextRoute = "/wild/" + nxt;
  const uses = w.uses.map((u) => WUSES.find((x) => x.id === u)).filter(Boolean);
  main.innerHTML = `<article data-read>
   ${heroImg(w.photos[0][0], w.name + ": " + w.photos[0][1], w.photos[0][1])}
   ${w.photos.length > 1 ? `<div class="gallery">${w.photos.slice(1).map((ph) => wFig(ph, w.name)).join("")}</div>` : ""}
   <h1>${esc(w.name)}</h1>
   <p><i>${esc(w.sci)}</i> <button class="small-btn noread" id="sayName">🔊 Say it</button><br><span class="muted">Say: ${esc(w.say)}</span></p>
   <p class="uses">${uses.map((u) => `<span class="badge">${u.icon} ${esc(u.name)}</span>`).join(" ")}</p>
   <p>${esc(w.does)}</p>
   <div class="noread"><button class="btn primary howto-btn" data-go="/wildhow/${w.id}">🥄 HOW TO USE IT</button>
   <div class="row"><button class="btn gold" id="favBtn">${isFav("wild", w.id) ? "⭐ SAVED" : "☆ SAVE"}</button><button class="btn red" id="chk">🛡️ Is it safe for me?</button></div></div>
   <div id="chkOut"></div>
   ${w.safe ? `<p class="oneline">⚠️ ${esc(w.safe)}</p>` : ""}
   ${w.pharm ? `<p class="oneline">💊 Ask your pharmacist first.</p>` : ""}
   <h2>Where to find it</h2><p>${esc(w.where)}</p>
   <h2>When to pick it</h2><p>${esc(w.when)}</p>
   <h2>How to spot it</h2><ul>${w.spot.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
   <h2>Part to use</h2><p>${esc(w.part)}</p>
   ${w.look.length ? `<h2>⛔ Do not mix it up</h2>${lookPairs(w)}<p>${esc(w.lookTell)}</p>` : w.lookTell ? `<h2>Do not mix it up</h2><p>${esc(w.lookTell)}</p>` : ""}
   <details class="card more"><summary>ℹ️ More info</summary>
    <p>${evBadge(w.ev)} <span class="muted">${esc(w.evNote)}</span></p>
    <p>${esc(w.more)}</p>
    ${w.pharm ? `<p><b>Why ask the pharmacist:</b> ${esc(w.pharmWhy)}</p>` : ""}
    <p><b>Found near Lampasas:</b> ${esc(w.local)}</p>
    ${srcList(w.sources)}
   </details>
   <div class="noread row"><button class="btn" data-go="/texas">🌵 All Lampasas plants</button><button class="btn" data-go="/wild/${nxt}">Next plant ➡️</button></div>
  </article>`;
  bindGo();
  $("#sayName").onclick = () => speak(w.name + ". " + w.say);
  $("#favBtn").onclick = (e) => { e.currentTarget.textContent = toggleFav("wild", w.id) ? "⭐ SAVED" : "☆ SAVE"; };
  $("#chk").onclick = () => { const a = wildSafety(w); $("#chkOut").innerHTML = `<h2>Safety check: ${esc(w.name)}</h2>` + renderAlerts(a); speak(a.map((x) => x.t).join(" ")); };
}
function vWildHow(id) {
  const w = wildById(id); if (!w) return vTexas();
  nextRoute = "/wild/" + w.id;
  main.innerHTML = `<article data-read>${heroImg(w.photos[0][0], "Photo of " + w.name, w.photos[0][1])}<h1>🥄 How to use: ${esc(w.name)}</h1>
   <div class="alert stop"><b class="lvl">⛔ RULE NUMBER 1</b>${esc(TOP_RULE)}</div>
   ${w.howto.map((f, k) => `<div class="card" id="form${k}"><h2>${esc(f.name)}</h2><p><b>Time:</b> ${esc(f.time)}</p>
     <p><b>Tools:</b> ${esc(f.tools.join(", "))}</p><p><b>You need:</b> ${esc(f.need.join(", "))}</p>
     <div class="noread"><button class="btn gold" data-step="all">🔊 READ ALL STEPS</button></div>${stepsHTML(f.steps)}</div>`).join("")}
   <div class="noread row"><button class="btn gold" id="favBtn">${isFav("wild", w.id) ? "⭐ SAVED" : "☆ SAVE"}</button></div>
   <h2>Safety check</h2>${renderAlerts(wildSafety(w))}
   <div class="noread"><button class="btn" data-go="/wild/${w.id}">⬅️ Back to ${esc(w.name)}</button></div></article>`;
  bindGo();
  $("#favBtn").onclick = (e) => { e.currentTarget.textContent = toggleFav("wild", w.id) ? "⭐ SAVED" : "☆ SAVE"; };
  w.howto.forEach((f, k) => stepReader($("#form" + k), f.steps, f.name));
}
function dangerCard(d, skipHero) {
  const safe = WILD.filter((w) => w.look.includes(d.id));
  return `<div class="card dnp-card" id="d-${d.id}"><h2>⛔ DO NOT PICK: ${esc(d.name)}</h2><p><i>${esc(d.sci)}</i></p>
   ${skipHero ? "" : heroImg(d.photos[0][0], d.name + ", poisonous, do not pick: " + d.photos[0][1], "⛔ " + d.photos[0][1])}
   ${d.photos.length > 1 ? `<div class="gallery">${d.photos.slice(1).map((ph) => wFig(ph, d.name + ", poisonous")).join("")}</div>` : ""}
   <p><b>Why:</b> ${esc(d.bad)}</p><p><b>How to tell:</b> ${esc(d.tell)}</p><p><b>Where:</b> ${esc(d.where)}</p>
   ${safe.length ? `<p class="noread">It looks like: ${safe.map((w) => `<a href="#/wild/${w.id}">${esc(w.name)}</a>`).join(", ")}</p>` : ""}
   <details class="more"><summary>ℹ️ Sources</summary>${srcList(d.sources)}</details></div>`;
}
function vDanger(id) {
  const one = id && dangerById(id);
  main.innerHTML = `<section data-read>${one ? heroImg(one.photos[0][0], one.name + ", poisonous, do not pick", "⛔ DO NOT PICK: " + one.name) : ""}<h1>⛔ DO NOT PICK</h1>
   <div class="alert stop"><b class="lvl">⛔ RULE NUMBER 1</b>${esc(TOP_RULE)}</div>
   <p>These plants are poisonous. They grow near Lampasas. Do not touch them, pick them or eat them.</p>
   <div class="alert info"><b class="lvl">If someone eats a poisonous plant</b>Call Poison Control at 1-800-222-1222. If the person cannot breathe or is shaking, call 911.</div>
   ${(one ? [one] : DANGER).map((d) => dangerCard(d, !!one)).join("")}
   ${one ? `<div class="noread"><button class="btn red" data-go="/danger">See all DO NOT PICK plants</button></div>` : ""}
   <div class="noread"><button class="btn" data-go="/texas">🌵 All Lampasas plants</button></div></section>`;
  bindGo();
  nextRoute = "/texas";
}
const DOG_STEPS = [
  "Buy a metal flea comb at a pet store.",
  "Comb your dog 1 time every day. Comb the neck and the base of the tail most.",
  "After each pass, dip the comb in a cup of soapy water. This drowns the fleas.",
  "Vacuum the floors, rugs and couch every day when there are fleas.",
  "Wash the dog bed and any blanket your dog sleeps on in hot, soapy water every 2 to 3 weeks.",
  "After a walk in tall grass, run your hands over your dog's whole body. Feel for small bumps.",
  "Look in the ears, between the toes and under the collar for ticks.",
  "Ask your vet which flea and tick medicine is safe for your dog."
];
function vDogBugs() {
  main.innerHTML = `<section data-read><h1>🐶 Fleas and Ticks on My Dog</h1>
   ${guide("I like a clean bed and a good brushing!")}
   <div class="alert stop"><b class="lvl">⛔ NEVER put these on your dog</b>Tea tree oil. Pennyroyal oil. Other essential oils. They have poisoned dogs.</div>
   <div class="card" id="form0"><h2>Daily flea and tick care</h2><p><b>Time:</b> 15 minutes a day</p><p><b>Tools:</b> Metal flea comb, cup of soapy water, vacuum, washing machine</p>
   <div class="noread"><button class="btn gold" data-step="all">🔊 READ ALL STEPS</button></div>${stepsHTML(DOG_STEPS)}</div>
   <div class="card"><h2>What about plants?</h2><p>Beautyberry and lemon beebalm leaves are for people. They have not been tested on dogs. Do not rub them on your dog.</p>
   <p>Keep moldy black walnuts away from your dog. Do not feed your dog onions, wild onions or garlic.</p>
   <div class="noread row"><a class="btn" href="#/wild/beautyberry">Beautyberry</a><a class="btn" href="#/wild/lemon-beebalm">Lemon beebalm</a></div></div>
   ${srcList([WSRC.EPA_FLEAS, { t: "Tea tree oil toxicosis in dogs and cats (PubMed 24344857)", u: "https://pubmed.ncbi.nlm.nih.gov/24344857/" }, { t: "Pennyroyal oil poisoning in a dog (PubMed 1568929)", u: "https://pubmed.ncbi.nlm.nih.gov/1568929/" }, WSRC.WALNUT_DOG, WSRC.ASPCA_FOODS].filter(Boolean))}
   <div class="noread"><button class="btn" data-go="/texas">🌵 All Lampasas plants</button></div></section>`;
  bindGo();
  stepReader($("#form0"), DOG_STEPS, "Daily flea and tick care");
  nextRoute = "/texas";
}

/* ----- Order / buying ----- */
function vOrder() {
  main.innerHTML = `<section data-read><h1>🛒 Herbs I Can Order</h1>${guide("Before you buy, check these things on the label.")}
   <div class="card"><ol><li>The Latin (scientific) name.</li><li>The plant part (root, leaf, bark).</li><li>Plain powder or standardized extract. They are not the same strength.</li><li>A lot number and a "best by" date.</li><li>Third-party testing seals (like USP or NSF) if offered.</li><li>No St. John's wort (Hypericum) in any blend.</li></ol>
   <p>The FDA does not approve dietary supplements before they are sold. Makers are responsible for safety and labels.</p></div>
   <ul class="list">${HERBS.filter((h) => !h.danger).map((h) => `<li><a class="list-btn" href="#/herb/${h.id}"><img src="${imgFor(h)}" alt="" loading="lazy" width="64" height="64"><span>${esc(h.name)}<span class="sci">${esc(h.buy)}</span></span></a></li>`).join("")}</ul>
   ${srcList([SRC.fdaSupp, SRC.odsWise, SRC.nccihWise])}</section>`;
  nextRoute = "/safety";
}

/* ----- My Four Herbs ----- */
const FOUR = ["devils-claw", "white-willow", "turmeric", "ginger"];
function vFour() {
  const hs = FOUR.map(herbById);
  main.innerHTML = `<section data-read><div class="four-pics">${hs.map((h) => `<figure><img src="${herbGallery(h)[0][0]}" alt="Photo of ${esc(h.name)}" width="140" height="105"><figcaption>${esc(h.name)}</figcaption></figure>`).join("")}</div><h1>🫙 My Four Herbs</h1>${guide("These are the four powders on your shelf. We look at each one alone.")}
   <div class="alert ask"><b class="lvl">Do not combine automatically</b>No study tested these four together. No combined dose exists. Ask your pharmacist before mixing any of them.</div>
   <div class="card"><h2>1. Devil's Claw Root Powder</h2><div class="four-pics">${herbGallery(herbById("devils-claw")).map((ph) => `<figure><img src="${ph[0]}" alt="${esc(ph[1])}" loading="lazy" width="140" height="105"><figcaption>${esc(ph[1])}</figcaption></figure>`).join("")}</div><p>Monterey Bay Herb Co. · <i>Harpagophytum procumbens</i> · wildcrafted · lot 26B048-457</p><p>Plain root powder (not a standardized extract).</p><button class="btn noread" data-go="/herb/devils-claw">Open</button></div>
   <div class="card"><h2>2. White Willow Bark Powder</h2><div class="four-pics">${herbGallery(herbById("white-willow")).map((ph) => `<figure><img src="${ph[0]}" alt="${esc(ph[1])}" loading="lazy" width="140" height="105"><figcaption>${esc(ph[1])}</figcaption></figure>`).join("")}</div><p>Plain bark powder.</p><button class="btn noread" data-go="/herb/white-willow">Open</button></div>
   <div class="card"><h2>3. Turmeric Powder</h2><div class="four-pics">${herbGallery(herbById("turmeric")).map((ph) => `<figure><img src="${ph[0]}" alt="${esc(ph[1])}" loading="lazy" width="140" height="105"><figcaption>${esc(ph[1])}</figcaption></figure>`).join("")}</div><p>Plain powder.</p><button class="btn noread" data-go="/herb/turmeric">Open</button></div>
   <div class="card"><h2>4. Ginger Powder</h2><div class="four-pics">${herbGallery(herbById("ginger")).map((ph) => `<figure><img src="${ph[0]}" alt="${esc(ph[1])}" loading="lazy" width="140" height="105"><figcaption>${esc(ph[1])}</figcaption></figure>`).join("")}</div><p>Plain powder.</p><button class="btn noread" data-go="/herb/ginger">Open</button></div>
   <h2>Side by side</h2><div style="overflow-x:auto"><table class="cmp"><tr><th></th>${hs.map((h) => `<th>${esc(h.name)}</th>`).join("")}</tr>
    <tr><th>Evidence</th>${hs.map((h) => `<td>${evBadge(h.ev)}<br>${esc(h.evNote)}</td>`).join("")}</tr>
    <tr><th>Dose for your powder</th>${hs.map((h) => `<td>${esc(h.howto.dose)}</td>`).join("")}</tr>
    <tr><th>Liver / kidney</th>${hs.map((h) => `<td>${esc(h.liverKidney)}</td>`).join("")}</tr>
    <tr><th>Bleeding</th>${hs.map((h) => `<td>${esc(h.bleeding)}</td>`).join("")}</tr>
    <tr><th>Odefsey</th>${hs.map((h) => `<td>${esc(h.odefsey)}</td>`).join("")}</tr></table></div>
   <h2>Combination check</h2><p>Pick two or more to see shared warnings.</p>
   <div class="noread">${hs.map((h) => `<label class="check"><input type="checkbox" value="${h.id}" class="cmb"> ${esc(h.name)}</label>`).join("")}<button class="btn red" id="cmbBtn">🛡️ Check combination</button></div><div id="cmbOut"></div></section>`;
  bindGo();
  $("#cmbBtn").onclick = () => {
    const sel = $$(".cmb", main).filter((c) => c.checked).map((c) => herbById(c.value));
    if (sel.length < 2) { toast("Pick two or more."); return; }
    const out = [{ lvl: "stop", t: "There is no verified safe dose for combining " + sel.map((h) => h.name).join(" + ") + ". Do not combine without your pharmacist or doctor." }];
    const w = (f) => sel.filter((h) => h.flags[f]);
    if (w("liver").length) out.push({ lvl: "ask", t: "Liver: " + w("liver").map((h) => h.name).join(", ") + " carry liver cautions. Your liver status needs checking first." });
    if (w("kidney").length) out.push({ lvl: "ask", t: "Kidneys: " + w("kidney").map((h) => h.name).join(", ") + " carry kidney cautions." });
    if (w("bleeding").length) out.push({ lvl: "ask", t: "Bleeding: " + w("bleeding").map((h) => h.name).join(", ") + " may affect bleeding." });
    if (w("stomach").length >= 2) out.push({ lvl: "ask", t: "Stomach: more than one of these can upset the stomach. Together the effect may add up." });
    if (w("cyp").length) out.push({ lvl: "ask", t: "Drug processing: effects on how your body handles rilpivirine are not studied for these herbs, alone or together." });
    out.push({ lvl: "info", t: "No documented interaction is not proof of safety." });
    $("#cmbOut").innerHTML = renderAlerts(out); speak(out.map((o) => o.t).join(" "));
  };
  nextRoute = "/herb/devils-claw";
}

/* ----- Safety & meds ----- */
const ODE_FACTS = [
  "Take Odefsey once a day WITH A MEAL. Do not skip doses. Missed doses can lead to drug resistance.",
  "Never stop Odefsey or swap it for herbs. If you also have hepatitis B, stopping can cause a serious liver flare (boxed warning).",
  "St. John's wort is CONTRAINDICATED. It can make Odefsey stop working.",
  "Rilpivirine needs stomach acid to be absorbed well. Omeprazole-type pills (proton pump inhibitors) are CONTRAINDICATED.",
  "Antacids (like calcium carbonate, aluminum or magnesium hydroxide) must be taken at least 2 hours before or at least 4 hours after Odefsey.",
  "Acid blockers like famotidine (H2 blockers) must be taken at least 12 hours before or at least 4 hours after Odefsey.",
  "Rilpivirine is broken down mainly by the liver enzyme CYP3A. Things that speed up CYP3A can lower its level.",
  "Some seizure medicines (carbamazepine, oxcarbazepine, phenobarbital, phenytoin), rifampin, rifapentine, and more than one dose of dexamethasone are contraindicated.",
  "NSAIDs (like ibuprofen or naproxen) raise the risk of kidney problems with tenofovir. Your doctor should check your kidneys.",
  "Liver problems and depression have been reported with rilpivirine. Report yellow skin, dark urine, or very low mood.",
  "The label lists acetaminophen as having no clinically significant interaction with Odefsey."
];
function vSafety() {
  const p = profile();
  main.innerHTML = `<section data-read><h1>🛡️ My Health and Medication Safety</h1>${guide("Safety first. We never tell you to stop or replace your HIV medicine.")}
   <div class="noread home-grid"><button class="big-btn green" data-go="/profile"><span class="ico">🔒</span>MY PRIVATE PROFILE</button><button class="big-btn red" data-go="/meds"><span class="ico">💊</span>CHECK MY MEDICINES</button></div>
   ${p ? `<div class="alert info">Your private profile is on. Herb safety checks use it.</div>` : `<div class="alert ask">Your private profile is off. Checks show general warnings only.</div>`}
   <h2>Odefsey facts from the FDA label (general information)</h2><ul>${ODE_FACTS.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
   <h2>Rules this book follows</h2><ul><li>No herb cures HIV.</li><li>No herb reverses a compressed disc.</li><li>No herb is proven to prevent psoriatic joint damage.</li><li>No documented interaction does not mean safe.</li></ul>
   <h2>Herbs with a known Odefsey problem</h2><p><a class="list-btn" href="#/herb/st-johns-wort"><img src="img/herbs/st-johns-wort.jpg" alt="" loading="lazy" width="64" height="64"><span>⛔ St. John's Wort — CONTRAINDICATED</span></a></p>
   ${srcList([SRC.odefsey, SRC.liverpool, SRC.odsBot])}</section>`;
  bindGo(); nextRoute = "/profile";
}
const MED_RULES = [
  { re: /omeprazole|esomeprazole|lansoprazole|dexlansoprazole|pantoprazole|rabeprazole|prilosec|nexium|prevacid|protonix|aciphex|dexilant/i, lvl: "stop", t: "Proton pump inhibitor: CONTRAINDICATED with Odefsey (FDA label)." },
  { re: /famotidine|pepcid|cimetidine|tagamet|nizatidine|ranitidine/i, lvl: "ask", t: "H2 blocker: take at least 12 hours before or at least 4 hours after Odefsey (FDA label)." },
  { re: /antacid|tums|calcium carbonate|maalox|mylanta|rolaids|magnesium hydroxide|aluminum hydroxide|milk of magnesia/i, lvl: "ask", t: "Antacid: take at least 2 hours before or at least 4 hours after Odefsey (FDA label)." },
  { re: /carbamazepine|tegretol|oxcarbazepine|trileptal|phenobarbital|phenytoin|dilantin/i, lvl: "stop", t: "Anticonvulsant: CONTRAINDICATED with Odefsey (FDA label)." },
  { re: /rifampin|rifampicin|rifapentine|priftin/i, lvl: "stop", t: "CONTRAINDICATED with Odefsey (FDA label)." },
  { re: /rifabutin/i, lvl: "stop", t: "Rifabutin: not recommended with Odefsey (FDA label)." },
  { re: /dexamethasone/i, lvl: "stop", t: "Dexamethasone (more than a single dose): CONTRAINDICATED (FDA label)." },
  { re: /st\.? ?john|hypericum/i, lvl: "stop", t: "St. John's wort: CONTRAINDICATED (FDA label)." },
  { re: /clarithromycin|erythromycin|telithromycin/i, lvl: "ask", t: "Raises rilpivirine levels. The label suggests alternatives like azithromycin where possible." },
  { re: /fluconazole|itraconazole|ketoconazole|posaconazole|voriconazole/i, lvl: "info", t: "Azole antifungal: no dose change needed per the label; your doctor should monitor for infection." },
  { re: /methadone/i, lvl: "ask", t: "Methadone: the label recommends clinical monitoring." },
  { re: /ibuprofen|advil|motrin|naproxen|aleve|diclofenac|meloxicam|celecoxib|celebrex|indomethacin|ketorolac|nsaid/i, lvl: "ask", t: "NSAID: raises kidney risk with tenofovir (FDA label). Ask your doctor about kidney checks." },
  { re: /aspirin/i, lvl: "ask", t: "Aspirin: willow bark is aspirin-like; do not combine without medical advice (EMA)." },
  { re: /warfarin|coumadin|apixaban|eliquis|rivaroxaban|xarelto|clopidogrel|plavix/i, lvl: "ask", t: "Blood thinner: willow bark, garlic supplements, chamomile and others may add bleeding risk." },
  { re: /acetaminophen|tylenol|paracetamol/i, lvl: "info", t: "Acetaminophen: the label lists no clinically significant interaction with Odefsey. Ask your doctor about a safe daily total for your liver." },
  { re: /zolpidem|ambien|alprazolam|xanax|lorazepam|ativan|diazepam|valium|clonazepam|gabapentin|pregabalin|lyrica|cyclobenzaprine|trazodone/i, lvl: "ask", t: "Can cause sleepiness. Calming herbs (valerian, lemon balm, chamomile, lavender) and alcohol may add to this." }
];
function vMeds() {
  const p = profile();
  main.innerHTML = `<section data-read><h1>💊 Check My Medicines</h1>${guide("Type or say your medicines and supplements. Separate them with commas.")}
   <div class="card"><label for="medIn">My medicines and supplements</label><textarea id="medIn" placeholder="Example: Odefsey, famotidine, Tums">${esc(p ? p.meds || "" : "")}</textarea>
   <div class="row noread"><button class="btn gold mic" data-mic="medIn">🎤</button><button class="btn red" id="medGo">🛡️ CHECK</button></div></div>
   <div id="medOut"></div>
   <p class="muted">This checker matches words against the Odefsey FDA label and a few herb facts. It is not complete. Show the result to your pharmacist.</p>
   ${srcList([SRC.odefsey, SRC.liverpool])}</section>`;
  $("#medGo").onclick = () => {
    const txt = $("#medIn").value; const out = [];
    MED_RULES.forEach((r) => { const m = txt.match(r.re); if (m) out.push({ lvl: r.lvl, t: m[0] + ": " + r.t }); });
    HERBS.forEach((h) => { if (!h.danger && aliasHit(h, norm(txt))) out.push({ lvl: "ask", t: h.name + ": " + h.odefsey }); });
    if (!out.length) out.push({ lvl: "info", t: "No matches in this app's list. That does NOT mean safe. Ask your pharmacist or use the Liverpool checker." });
    $("#medOut").innerHTML = renderAlerts(out); speak(out.map((o) => o.t).join(" "));
  };
}
function vProfile() {
  const p = store.get("profile", null);
  if (!p || !p.consent) {
    main.innerHTML = `<section data-read><h1>🔒 My Private Health Profile</h1>${guide("Your health facts stay on this phone only.")}
     <div class="card"><h2>Before you start</h2><ul>
      <li>This profile is saved ONLY on this phone, inside this app.</li>
      <li>It is never sent anywhere. There is no account and no server.</li>
      <li>Anyone who can open this phone can see it.</li>
      <li>You can change or delete it at any time.</li>
      <li>It is used only to show safety warnings. It is not medical advice.</li>
      <li>Mark anything you are not sure about as UNCONFIRMED.</li></ul>
      <label class="check noread"><input type="checkbox" id="cons"> I am Jason, and I agree to store my health facts on this phone.</label>
      <button class="btn primary block noread" id="consGo">I AGREE — SET UP MY PROFILE</button>
      <button class="btn block noread" data-go="/safety">No thanks</button></div></section>`;
    bindGo();
    $("#consGo").onclick = () => { if (!$("#cons").checked) { toast("Please tick the box first."); return; } store.set("profile", { consent: true, consentDate: new Date().toISOString().slice(0, 10) }); vProfile(); wireMics(); };
    return;
  }
  const sel = (k, label) => `<label for="p_${k}">${label}</label><select id="p_${k}" data-k="${k}">${OPTS[k].map(([v, l]) => `<option value="${v}" ${p[k] === v ? "selected" : ""}>${l}</option>`).join("")}</select>`;
  const chk = (k, label) => `<label class="check"><input type="checkbox" id="p_${k}" data-k="${k}" ${p[k] ? "checked" : ""}> ${label}</label>`;
  const txt = (k, label, ph) => `<label for="p_${k}">${label}</label><input type="text" id="p_${k}" data-k="${k}" value="${esc(p[k] || "")}" placeholder="${esc(ph)}">`;
  main.innerHTML = `<section data-read><h1>🔒 My Private Health Profile</h1><p class="muted">Saved only on this phone. Consent given ${esc(p.consentDate)}. Leave anything blank you do not want to enter.</p>
   <div class="card"><h2>About me</h2>${txt("about", "Who I am", "Example: adult male")}</div>
   <div class="card"><h2>HIV treatment</h2>${chk("odefsey", "I take Odefsey (rilpivirine / emtricitabine / tenofovir alafenamide)")}
    ${sel("missed", "Missed doses or breaks in therapy")}${sel("viral", "Current viral load")}${txt("viralDate", "Date of last viral load test", "Example: not sure")}</div>
   <div class="card"><h2>Conditions</h2>${sel("psa", "Psoriatic arthritis")}${sel("neck", "Neck disc compression / nerve pain")}${txt("painNotes", "Where the pain goes", "Example: neck, behind the ears")}
    ${sel("liver", "Liver")}${sel("kidney", "Kidneys")}${sel("alcohol", "Alcohol")}</div>
   <div class="card"><h2>Other medicines</h2>${chk("bloodThinner", "I take a blood thinner")}${chk("aspirin", "I take aspirin")}${chk("nsaid", "I take ibuprofen, naproxen, or other NSAIDs")}
    ${chk("sedatives", "I take sleep, nerve-pain, or calming medicines")}${chk("acid", "I take heartburn or acid medicine")}
    <label for="p_meds">All my medicines and supplements</label><textarea id="p_meds" data-k="meds" placeholder="Type, or tap the keyboard microphone">${esc(p.meds || "")}</textarea><button class="btn gold mic noread" data-mic="p_meds">🎤</button></div>
   <div class="card"><h2>Allergies</h2>${chk("ragweed", "Allergic to ragweed, daisies, marigolds or chrysanthemums")}${chk("aspirinAllergy", "Allergic or sensitive to aspirin or NSAIDs")}${txt("allergies", "Other allergies", "")}</div>
   <div class="card"><h2>Reading help</h2>${txt("reading", "What helps me read", "Example: big text, read aloud")}</div>
   <div class="card"><h2>My care team</h2>${txt("pharmacist", "Pharmacist name and phone", "")}${txt("doctor", "HIV doctor name and phone", "")}</div>
   <div class="noread"><button class="btn primary block" id="pSave">💾 SAVE MY PROFILE</button><button class="btn block" id="pExport">📋 Copy my profile (to show my doctor)</button><button class="btn red block" id="pDel">🗑️ DELETE MY PROFILE</button></div></section>`;
  $("#pSave").onclick = () => {
    const np = Object.assign({}, p);
    $$("[data-k]", main).forEach((el) => { np[el.dataset.k] = el.type === "checkbox" ? el.checked : el.value.trim(); });
    store.set("profile", np); toast("Saved on this phone ✔");
  };
  $("#pExport").onclick = async () => {
    const q = store.get("profile", {}); const lines = Object.entries(q).filter(([k, v]) => k !== "consent" && v !== "" && v !== false).map(([k, v]) => k + ": " + (OPTS[k] ? labelOf(k, v) : v));
    try { await navigator.clipboard.writeText(lines.join("\n")); toast("Copied. Paste it in a message to your doctor."); } catch (e) { toast("Copy is not allowed here."); }
  };
  $("#pDel").onclick = () => { if (confirm("Delete your private health profile from this phone?")) { store.del("profile"); toast("Deleted"); vProfile(); } };
  nextRoute = "/meds";
}

/* ----- preparations / research ----- */
function vPreps() {
  const P = [["Tea (infusion)", "Hot water poured over leaves or flowers. Steep 5 to 10 minutes."], ["Decoction", "Roots, bark or seeds simmered in water, often 10 to 20 minutes."], ["Powder", "Dried plant ground fine. A spoon of one powder does not weigh the same as a spoon of another."], ["Capsule", "Powder or extract in a shell. Check what is inside and how much."], ["Standardized extract", "Concentrated. Made to contain a set amount of one chemical. Much stronger than plain powder."], ["Tincture", "Herb soaked in alcohol. It contains alcohol. That matters for the liver and with sleepy medicines."], ["Topical", "On the skin: creams, gels, oils. Test a small patch first. Not on broken skin unless the label says so."], ["Compress", "A cloth soaked in warm or cool water, laid on the skin."]];
  main.innerHTML = `<section data-read><h1>⚗️ Herbal Preparations</h1>${guide("Here is what each word means.")}
   ${P.map(([a, b]) => `<div class="card"><h2>${a}</h2><p>${b}</p></div>`).join("")}
   <div class="alert ask"><b class="lvl">Dose rules in this book</b>We give amounts only for food recipes, or when a trusted source gives a number for that exact product. Otherwise we say NO VERIFIED DOSE. Research doses are labeled as research, not advice for you.</div></section>`;
  nextRoute = "/research";
}
function vResearch() {
  main.innerHTML = `<section data-read><h1>🔬 Research and Evidence</h1>${guide("Colored labels tell you how strong the proof is.")}
   <div class="card"><p>${evBadge("human")} Studies in people show a benefit.</p><p>${evBadge("limited")} Some studies in people, but small or weak.</p><p>${evBadge("traditional")} Used for a long time. Not proven by studies.</p><p>${evBadge("insufficient")} Not enough research to say.</p><p>${evBadge("danger")} A known danger or serious interaction.</p></div>
   <h2>Where facts come from</h2><ul><li>NIH NCCIH herb fact sheets</li><li>NIH Office of Dietary Supplements</li><li>PubMed research summaries</li><li>The FDA label for Odefsey (on DailyMed)</li><li>Liverpool HIV Drug Interactions</li><li>European Medicines Agency herbal pages</li><li>Texas A&amp;M AgriLife Extension</li></ul>
   ${srcList(Object.values(SRC))}</section>`;
  nextRoute = "/favorites";
}

/* ----- favorites ----- */
function vFavs() {
  const f = favs(); const hs = f.herbs.map(herbById).filter(Boolean); const rs = f.recipes.map(recipeById).filter(Boolean); const ws = f.wild.map(wildById).filter(Boolean);
  main.innerHTML = `<section data-read><h1>⭐ My Favorites</h1>${guide("Tap SAVE on any herb, plant or recipe to keep it here.")}
   <h2>Herbs</h2>${hs.length ? herbListHTML(hs) : "<p>No saved herbs yet.</p>"}
   <h2>Recipes</h2>${rs.length ? recipeLinks(rs) : "<p>No saved recipes yet.</p>"}
   <h2>Lampasas plants</h2>${ws.length ? wildGrid(ws) : "<p>No saved plants yet.</p>"}</section>`;
  nextRoute = "/recipes";
}

/* ----- recipes ----- */
function vRecipes(cat) {
  const list = cat ? RECIPES.filter((r) => r.cats.includes(cat)) : RECIPES;
  main.innerHTML = `<section data-read><h1>🍲 The Farmhouse Recipe Book</h1><p><i>Simple Recipes for Comfort, Pain Relief &amp; Everyday Wellness</i></p>${guide("Pick a recipe. Tap READ RECIPE ALOUD, or NEXT STEP for one step at a time.")}
   <label for="rcat" class="noread">Pick a kind of recipe</label><select id="rcat" class="noread"><option value="">All recipes</option>${CATS.map((c) => `<option value="${c.id}" ${cat === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
   ${recipeLinks(list)}${animals()}</section>`;
  $("#rcat").onchange = (e) => go(e.target.value ? "/recipes/" + e.target.value : "/recipes");
  nextRoute = "/recipe/" + (list[0] || RECIPES[0]).id;
}
function recipeSafety(r) {
  const out = [{ lvl: "info", t: r.safety }];
  const p = profile();
  r.herbs.map(herbById).forEach((h) => {
    if (!h || !p) return;
    if (h.flags.asteraceae && p.ragweed) out.push({ lvl: "ask", t: h.name + ": you listed a ragweed/daisy-family allergy." });
    if (h.flags.bleeding && (p.bloodThinner || p.aspirin)) out.push({ lvl: "info", t: h.name + ": food amounts differ from supplements, but tell your pharmacist you take a blood thinner or aspirin." });
    if (h.flags.liver && p.liver && p.liver !== "normal") out.push({ lvl: "info", t: h.name + ": cooking amounts are food use. Avoid concentrated supplements until your liver is checked." });
  });
  if (p && p.odefsey) out.push({ lvl: "info", t: "Keep taking Odefsey with a meal every day. This recipe does not replace it." });
  if (!p) out.push({ lvl: "info", t: "Set up your private profile for a personal check." });
  return out;
}
function vRecipe(id) {
  if (!recipeById(id) && CATS.some((c) => c.id === id)) return vRecipes(id);
  const r = recipeById(id); if (!r) return vRecipes();
  const i = RECIPES.indexOf(r); nextRoute = "/recipe/" + RECIPES[(i + 1) % RECIPES.length].id;
  const rp = recipePhoto(r);
  main.innerHTML = `<article data-read>${rp ? heroImg(rp[0], "Photo: " + rp[1], rp[1]) : `<div class="art">${ART[r.art]}</div>`}<h1>${esc(r.title)}</h1>
   <p><b>For:</b> ${esc(r.purpose)}</p><p><b>Time:</b> ${esc(r.time)}</p>
   <div class="row noread"><button class="btn gold" data-step="all">🔊 READ RECIPE ALOUD</button><button class="btn" id="favR">${isFav("recipes", r.id) ? "⭐ SAVED" : "☆ SAVE RECIPE"}</button></div>
   <h2>Ingredients</h2><ul>${r.ingredients.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
   <h2>Steps</h2>${stepsHTML(r.steps)}
   <h2>Traditional use</h2><p>${evBadge("traditional")} ${esc(r.traditional)}</p>
   <h2>What the evidence says</h2><p>${esc(r.evidence)}</p>
   <h2>Possible side effects</h2><p>${esc(r.side)}</p>
   <h2>My safety check</h2>${renderAlerts(recipeSafety(r))}
   ${r.wild && wildById(r.wild) ? `<p class="noread">Plant: <a href="#/wild/${r.wild}">${esc(wildById(r.wild).name)}</a> (pictures and how to spot it)</p>` : ""}
   ${r.herbs.length ? `<p class="noread">Herbs in this recipe: ${r.herbs.map((hid) => `<a href="#/herb/${hid}">${esc(herbById(hid).name)}</a>`).join(", ")}</p>` : ""}
   ${srcList(r.sources)}</article>`;
  stepReader(main, r.steps, r.title + ". Ingredients: " + r.ingredients.join(", ") + ". Steps");
  $("#favR").onclick = (e) => { e.currentTarget.textContent = toggleFav("recipes", r.id) ? "⭐ SAVED" : "☆ SAVE RECIPE"; };
}

/* ----- diary + voice notes ----- */
function vDiary() {
  const d = store.get("diary", []); const notes = store.get("notes", []);
  main.innerHTML = `<section data-read><h1>📝 Symptom Diary &amp; Notes</h1>${guide("Write how you feel each day. It stays on this phone.")}
   <div class="card noread"><h2>New diary entry</h2><label for="dPain">Pain today (0 = none, 10 = worst)</label><input id="dPain" type="range" min="0" max="10" value="5" style="width:100%;min-height:44px"><p>Pain: <b id="dPv">5</b></p>
    <label for="dWhere">Where</label><input id="dWhere" type="text" placeholder="Example: neck, behind the ears">
    <label for="dNote">Notes (what helped, what you tried)</label><textarea id="dNote"></textarea><button class="btn gold mic" data-mic="dNote">🎤 Talk</button>
    <button class="btn primary block" id="dSave">💾 SAVE ENTRY</button></div>
   <div class="card noread"><h2>Voice note</h2><label for="nTxt">Say or type a note</label><textarea id="nTxt"></textarea><button class="btn gold mic" data-mic="nTxt">🎤 Talk</button><button class="btn primary block" id="nSave">💾 SAVE NOTE</button></div>
   <h2>My diary</h2>${d.length ? d.map((e, k) => ({ e, k })).reverse().map(({ e, k }) => `<div class="card diary-entry"><b>${esc(e.date)}</b> — Pain ${esc(e.pain)}/10 ${e.where ? "— " + esc(e.where) : ""}<p>${esc(e.note)}</p><button class="small-btn noread" data-deld="${k}">Delete</button></div>`).join("") : "<p>No entries yet.</p>"}
   <h2>My notes</h2>${notes.length ? notes.map((e, k) => ({ e, k })).reverse().map(({ e, k }) => `<div class="card"><b>${esc(e.date)}</b><p>${esc(e.text)}</p><button class="small-btn noread" data-deln="${k}">Delete</button></div>`).join("") : "<p>No notes yet.</p>"}</section>`;
  const again = () => { vDiary(); wireMics(); };
  $("#dPain").oninput = (e) => { $("#dPv").textContent = e.target.value; };
  const now = () => new Date().toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
  $("#dSave").onclick = () => { d.push({ date: now(), pain: $("#dPain").value, where: $("#dWhere").value.trim(), note: $("#dNote").value.trim() }); store.set("diary", d); toast("Saved ✔"); again(); };
  $("#nSave").onclick = () => { const t = $("#nTxt").value.trim(); if (!t) { toast("Type or say a note first."); return; } notes.push({ date: now(), text: t }); store.set("notes", notes); toast("Saved ✔"); again(); };
  $$("[data-deld]", main).forEach((b) => b.onclick = () => { d.splice(+b.dataset.deld, 1); store.set("diary", d); again(); });
  $$("[data-deln]", main).forEach((b) => b.onclick = () => { notes.splice(+b.dataset.deln, 1); store.set("notes", notes); again(); });
}

/* ----- settings ----- */
function vSettings() {
  if (TTS_OK && !voices.length) loadVoices();
  const range = (id, label, val, min, max, step) => `<label for="${id}">${label}: <span id="${id}v">${val}</span></label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}" style="width:100%;min-height:44px">`;
  main.innerHTML = `<section data-read><h1>⚙️ Text Size &amp; Voice</h1>
   <div class="card">${range("sFs", "Text size", settings.fs, 16, 34, 1)}${range("sLh", "Line spacing", settings.lh, 1.3, 2.4, 0.1)}${range("sLs", "Letter spacing", settings.ls, 0, 3, 0.5)}${range("sWs", "Word spacing", settings.ws, 0, 10, 1)}
   <label class="check"><input type="checkbox" id="sDys" ${settings.dys ? "checked" : ""}> Easy-read font (Atkinson Hyperlegible: clear letter shapes that are hard to mix up)</label>
   <label class="check"><input type="checkbox" id="sHc" ${settings.hc ? "checked" : ""}> Extra high contrast</label>
   <label class="check"><input type="checkbox" id="sAnim" ${settings.anim ? "checked" : ""}> Page-turn animation</label>
   <label class="check"><input type="checkbox" id="sList" ${settings.view === "list" ? "checked" : ""}> Simple list view (instead of book pages and pictures)</label></div>
   <div class="card"><h2>Voice</h2>${TTS_OK ? `<label for="sVoice">Reading voice</label><select id="sVoice"><option value="">Default</option>${voices.map((v) => `<option ${v.name === settings.voice ? "selected" : ""}>${esc(v.name)}</option>`).join("")}</select>
   ${range("sRate", "Reading speed", settings.rate, 0.6, 1.3, 0.05)}<button class="btn gold" id="sTest">🔊 Test voice</button>` : "<p>This browser cannot read aloud.</p>"}
   <p class="muted">${IS_IOS ? "On iPhone, reading starts when you tap a button. For more voices: iPhone Settings → Accessibility → Spoken Content → Voices." : ""}</p>
   <p class="muted">Voice typing: ${SR ? "the 🎤 buttons try the browser's speech recognition. If it does not work, use the microphone on your keyboard." : "the 🎤 buttons are not supported in this browser. Use the microphone on your keyboard."}</p></div>
   <div class="card"><h2>My data</h2><p>Favorites, diary, notes and profile are saved only on this phone.</p><button class="btn red" id="sWipe">🗑️ Delete ALL my data</button></div></section>`;
  const bind = (id, key) => { $("#" + id).oninput = (e) => { settings[key] = +e.target.value; $("#" + id + "v").textContent = e.target.value; saveSettings(); }; };
  bind("sFs", "fs"); bind("sLh", "lh"); bind("sLs", "ls"); bind("sWs", "ws");
  $("#sDys").onchange = (e) => { settings.dys = e.target.checked; saveSettings(); };
  $("#sHc").onchange = (e) => { settings.hc = e.target.checked; saveSettings(); };
  $("#sAnim").onchange = (e) => { settings.anim = e.target.checked; saveSettings(); };
  $("#sList").onchange = (e) => { settings.view = e.target.checked ? "list" : "book"; saveSettings(); };
  if (TTS_OK) { bind("sRate", "rate"); $("#sVoice").onchange = (e) => { settings.voice = e.target.value; saveSettings(); }; $("#sTest").onclick = () => speak("Hello Jason. This is your apothecary reading voice."); }
  $("#sWipe").onclick = () => { if (confirm("Delete ALL data in this app on this phone?")) { ["profile", "favs", "diary", "notes", "settings", "bookpage"].forEach((k) => store.del(k)); toast("All data deleted"); setTimeout(() => location.reload(), 600); } };
}

/* ----- book mode ----- */
function bookPages() {
  const pages = [
    { t: "Welcome", h: `<div class="cover"><img class="coverimg" src="img/cover.jpg" alt="A taupe (greyish-brown) French Bulldog in a farmhouse apothecary" width="640" height="853"><div class="title">JASON'S FARMHOUSE APOTHECARY</div><div class="sub">Nature, Knowledge &amp; Healing</div></div><p>This is your herbal book. Turn the pages with NEXT PAGE, or swipe. Tap READ to hear a page.</p>` },
    { t: "How this book works", h: `<h1>How this book works</h1><ul><li>Each herb has a colored evidence label.</li><li>HOW TO USE IT shows steps.</li><li>A safety check looks at your medicines.</li><li>This book never says to stop your HIV medicine.</li></ul>${guide("I'm your Frenchie guide. I will help you on every page.")}` },
    { t: "Safety first", h: `<h1>🛡️ Safety first</h1><ul>${ODE_FACTS.slice(0, 6).map((f) => `<li>${esc(f)}</li>`).join("")}</ul><button class="btn red noread" data-go="/safety">More safety</button>` },
    { t: "My Four Herbs", h: `<div class="four-pics">${FOUR.map((id) => { const h = herbById(id); const g = herbGallery(h)[0]; return `<figure><img src="${g[0]}" alt="Photo of ${esc(h.name)}" loading="lazy" width="140" height="105"><figcaption>${esc(h.name)}</figcaption></figure>`; }).join("")}</div><h1>🫙 My Four Herbs</h1><p>Devil's claw, white willow bark, turmeric and ginger. Look at each one alone. Do not combine them without your pharmacist.</p><button class="btn noread" data-go="/four">Open My Four Herbs</button>` }
  ];
  HERBS.forEach((h) => pages.push({ t: h.name, h: `<img class="herb-photo" src="${herbGallery(h)[0][0]}" alt="Photo of ${esc(h.name)}" loading="lazy">${h.danger ? `<div class="alert stop"><b class="lvl">⛔ CONTRAINDICATED WITH ODEFSEY</b>Do not use.</div>` : ""}<h1>${esc(h.name)}</h1><p><i>${esc(h.sci)}</i></p><p>${evBadge(h.ev)}</p><p>${esc(h.traditional)}</p><p>${esc(h.evidence)}</p><div class="noread row"><button class="btn primary" data-go="/howto/${h.id}">🥄 HOW TO USE IT</button><button class="btn" data-go="/herb/${h.id}">Learn more</button></div>` }));
  pages.push({ t: "Wild plants near Lampasas", h: `<div class="four-pics">${WILD.slice(0, 6).map((w) => `<figure><img src="${w.photos[0][0]}" alt="Photo of ${esc(w.name)}" loading="lazy" width="140" height="105"><figcaption>${esc(w.name)}</figcaption></figure>`).join("")}</div><h1>🌵 Wild Plants Near Lampasas</h1><div class="alert stop"><b class="lvl">⛔ RULE NUMBER 1</b>${esc(TOP_RULE)}</div><ol>${FORAGE_RULES.map((r) => `<li>${esc(r)}</li>`).join("")}</ol><button class="btn noread" data-go="/texas">Open the plant pictures</button>` });
  pages.push({ t: "DO NOT PICK", h: `<div class="pic-grid">${DANGER.map((d) => `<a class="pic dnp" href="#/danger/${d.id}"><img src="${d.photos[0][0]}" alt="${esc(d.name)}, poisonous, do not pick" loading="lazy" width="140" height="140">⛔ ${esc(d.name)}</a>`).join("")}</div><h1>⛔ DO NOT PICK</h1><p>These plants are poisonous. They grow near Lampasas.</p>` });
  WILD.forEach((w) => pages.push({ t: w.name, h: `<img class="herb-photo" src="${w.photos[0][0]}" alt="Photo of ${esc(w.name)}" loading="lazy"><h1>${esc(w.name)}</h1><p><i>${esc(w.sci)}</i></p><p>${esc(w.does)}</p><p><b>Where:</b> ${esc(w.where)}</p><p><b>When:</b> ${esc(w.when)}</p>${w.safe ? `<p class="oneline">⚠️ ${esc(w.safe)}</p>` : ""}<div class="noread row"><button class="btn primary" data-go="/wildhow/${w.id}">🥄 HOW TO USE IT</button><button class="btn" data-go="/wild/${w.id}">Learn more</button></div>` }));
  pages.push({ t: "Farm friends", h: `<h1>🐓 Farm Friends</h1><img class="farmimg" src="img/farm.jpg" alt="Texas farm animals: a taupe French Bulldog, chickens, goats, a horse and a cow" loading="lazy"><p>Chickens, goats, horses, cows and our Frenchie keep us company on the farm.</p>` });
  RECIPES.forEach((r) => pages.push({ t: r.title, h: `${recipePhoto(r) ? `<img class="herb-photo" src="${recipePhoto(r)[0]}" alt="Photo: ${esc(recipePhoto(r)[1])}" loading="lazy">` : `<div class="art">${ART[r.art]}</div>`}<h1>${esc(r.title)}</h1><p>${esc(r.purpose)}</p><p><b>Time:</b> ${esc(r.time)}</p><button class="btn primary noread" data-go="/recipe/${r.id}">Open recipe</button>` }));
  pages.push({ t: "The End", h: `<h1>The End</h1><p>Come back any time. Ask your pharmacist before trying any herb.</p>${guide("Thanks for reading with us!")}` });
  return pages;
}
function tocHTML(pages) { return `<section data-read><h1>📖 My Herbal Book — Contents</h1><ol class="list">${pages.map((p, k) => `<li><a class="list-btn" href="#/book/${k}">${k + 1}. ${esc(p.t)}</a></li>`).join("")}</ol></section>`; }
function vBook(n) {
  const pages = bookPages();
  if (settings.view === "list" && n == null) { main.innerHTML = tocHTML(pages).replace("</h1>", `</h1><p class="muted">Simple list view is on. You can turn it off in Text Size &amp; Voice.</p>`); nextRoute = "/book/0"; return; }
  const i = Math.max(0, Math.min(pages.length - 1, n == null ? store.get("bookpage", 0) : +n || 0));
  const dir = vBook.last == null ? "" : i > vBook.last ? "turn-next" : i < vBook.last ? "turn-prev" : "";
  vBook.last = i; store.set("bookpage", i);
  main.innerHTML = `<div class="book"><div class="page ${dir}" data-read>${pages[i].h}</div></div>
   <p class="pagenum">Page ${i + 1} of ${pages.length}</p>
   <div class="stepper noread"><button class="btn" id="bPrev">⬅️ PAGE</button><button class="btn gold" id="bRead">🔊 READ</button><button class="btn primary" id="bNext">NEXT PAGE ➡️</button></div>
   <p class="noread" style="text-align:center"><button class="btn" id="bToc">📃 Contents</button></p>`;
  bindGo();
  nextRoute = i < pages.length - 1 ? "/book/" + (i + 1) : null;
  $("#bPrev").onclick = () => { if (i > 0) go("/book/" + (i - 1)); else toast("This is the first page."); };
  $("#bNext").onclick = () => { if (i < pages.length - 1) go("/book/" + (i + 1)); else toast("This is the last page."); };
  $("#bRead").onclick = () => speak(pageText());
  $("#bToc").onclick = () => { main.innerHTML = tocHTML(pages); };
  let sx = null; const pg = $(".page", main);
  pg.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  pg.addEventListener("touchend", (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (dx < -70) $("#bNext").click(); else if (dx > 70) $("#bPrev").click(); sx = null; });
}

/* ----- global search ----- */
function vSearch() {
  main.innerHTML = `<section data-read><h1>🔍 Search</h1>${searchBox("q", "Search herbs, plants, pain, recipes")}<div id="sres"></div></section>`;
  const inp = $("#q");
  const run = () => {
    const q = inp.value; if (!q.trim()) { $("#sres").innerHTML = ""; return; }
    const hs = matchHerbs(q); const nq = norm(q);
    const rs = RECIPES.filter((r) => norm(r.title + " " + r.ingredients.join(" ") + " " + r.purpose).includes(nq) || r.herbs.some((hid) => aliasHit(herbById(hid), nq)));
    const ss = findSym(q); const ws = nq ? matchWild(q) : [];
    $("#sres").innerHTML = `${ss.length ? `<h2>Pain &amp; symptoms</h2>${ss.map((s) => `<a class="list-btn" href="#/symptom/${s.id}">${s.icon} ${esc(s.name)}</a>`).join("")}` : ""}
      <h2>Herbs</h2>${herbListHTML(hs)}<h2>Plants near Lampasas</h2>${ws.length ? wildGrid(ws) : "<p>No Lampasas plants found.</p>"}<h2>Recipes</h2>${rs.length ? recipeLinks(rs) : "<p>No recipes found.</p>"}`;
  };
  inp.addEventListener("input", run); inp.addEventListener("change", run);
}

/* ----- About / honesty ----- */
function vAbout() {
  main.innerHTML = `<section data-read><h1>ℹ️ What this app can and cannot do</h1>
   <div class="card"><h2>Works on this phone, even offline</h2><ul><li>Herb dictionary, search, symptom search, Texas growing info</li><li>Recipe book with step-by-step reading</li><li>Favorites, diary, notes and private profile (saved only on this phone)</li><li>Safety checks based on the FDA Odefsey label and the listed sources</li><li>Text size, spacing, easy-read font, book pages or simple list</li></ul></div>
   <div class="card"><h2>Depends on your phone or browser</h2><ul><li>READ TO ME uses your phone's built-in voice. On iPhone, it starts when you tap a button.</li><li>The 🎤 buttons use browser speech recognition. On iPhone this is not reliable. Use the microphone on the keyboard instead.</li><li>Source links need the internet.</li><li>If you clear Safari's website data, saved notes and profile are erased.</li></ul></div>
   <div class="card"><h2>Ask My Apothecary is not a real AI</h2><p>It matches KEY WORDS, like herb names and "how do I make", to answers written in this book. It does not think, and it cannot answer questions outside this book.</p></div>
   <div class="card"><h2>Limits</h2><ul><li>This is not medical advice. It is not a doctor or pharmacist.</li><li>Herb research changes. Facts were checked in November 2026.</li><li>The medicine checker only knows a short list from the Odefsey label.</li><li>Plant photos are from Wikimedia Commons. The cover, Frenchie and farm pictures are illustrations.</li></ul></div>
   ${srcList([SRC.odefsey, SRC.liverpool, SRC.odsBot])}</section>`;
}

/* ----- Ask My Apothecary (simple keyword matching, NOT an AI) ----- */
function norm(s) { return String(s || "").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); }
const ALIAS = { "devils-claw": ["devils claw", "devil claw", "harpagophytum"], "white-willow": ["willow", "salix"], turmeric: ["turmeric", "curcumin", "tumeric"], ginger: ["ginger"],
  peppermint: ["peppermint", "mint"], chamomile: ["chamomile", "camomile"], lavender: ["lavender"], rosemary: ["rosemary"], thyme: ["thyme"], sage: ["sage"], calendula: ["calendula", "marigold"],
  "aloe-vera": ["aloe"], echinacea: ["echinacea", "coneflower"], garlic: ["garlic"], boswellia: ["boswellia", "frankincense"], nettle: ["nettle"], dandelion: ["dandelion"], "lemon-balm": ["lemon balm", "melissa"],
  valerian: ["valerian"], arnica: ["arnica"], "st-johns-wort": ["st johns wort", "saint johns wort", "st john", "saint john", "hypericum"] };
function aliasHit(h, q) { return !!h && (ALIAS[h.id] || []).some((a) => (" " + q + " ").includes(" " + a)); }
const BRIEF = {
  "devils-claw": "Devil's claw is traditionally used for joint and back pain. Some studies suggest modest benefit for certain back pain. It has not been proven to relieve compressed nerves in your neck.",
  "white-willow": "White willow bark is traditionally used for pain. It contains salicin, which is related to aspirin. Studies of standardized extracts suggest some short-term benefit for low-back pain. It has not been proven to relieve compressed nerves.",
  turmeric: "Turmeric is a spice traditionally used for arthritis and digestion. Early studies suggest it may help knee arthritis pain. It is not proven for psoriatic arthritis or neck nerve pain. High-absorption curcumin products have been linked to liver injury.",
  ginger: "Ginger is traditionally used for upset stomach and colds. It may help nausea. Ginger supplements might help knee arthritis, but the research is weak.",
  "st-johns-wort": "Stop. St. John's wort is contraindicated with Odefsey. It can make your HIV medicine stop working."
};
function answerFor(q) {
  const nq = norm(q); const p = profile(); const onOde = p && p.odefsey;
  const herb = HERBS.find((h) => aliasHit(h, nq));
  const wants = (re) => re.test(nq);
  const res = { text: [], actions: [], herb: null };
  const medLine = (h) => onOde ? `Because you take Odefsey, ask your pharmacist before using ${h.id === "devils-claw" ? "this powder" : h.name.toLowerCase()}.` : `If you take Odefsey or other medicines, ask your pharmacist before using ${h.name.toLowerCase()}.`;
  if (wants(/\brecipe|recipes|\bcook|make for|soup|stew|show me something|something for/)) {
    let list = [];
    if (herb) list = RECIPES.filter((r) => r.herbs.includes(herb.id));
    if (!list.length) { const s = findSym(q); if (s.length) list = RECIPES.filter((r) => r.cats.some((c) => s[0].cats.includes(c))); }
    if (list.length) {
      const read = wants(/\bread\b/);
      if (herb) { const k = norm(herb.name.split(" ")[0]); list.sort((a, b) => (norm(b.title).includes(k) ? 1 : 0) - (norm(a.title).includes(k) ? 1 : 0)); }
      res.text.push(`I found ${list.length} recipe${list.length > 1 ? "s" : ""}: ${list.map((r) => r.title).join(", ")}.`);
      const s = findSym(q); if (s.length && !herb) res.text.push(s[0].note);
      if (read) { res.text.push("Tap the first button to open " + list[0].title + ". Then tap READ RECIPE ALOUD, or NEXT STEP for one step at a time."); }
      list.forEach((r) => res.actions.push(["Open: " + r.title, "/recipe/" + r.id]));
      if (s.length && !herb) res.actions.push(["Show " + s[0].name, "/symptom/" + s[0].id]);
      return res;
    }
  }
  if (herb) {
    res.herb = herb;
    if (herb.danger) { res.text.push(BRIEF[herb.id]); res.actions.push(["Learn More", "/herb/" + herb.id], ["Check My Medicines", "/meds"]); return res; }
    if (wants(/teaspoon|tablespoon|spoon|how much|dose|dosage|grams|\bmg\b|milligram/)) {
      res.text.push(herb.howto.dose, "Research note: " + herb.howto.study, medLine(herb));
      res.actions.push(["How To Use It", "/howto/" + herb.id], ["Check My Medicines", "/meds"]); return res;
    }
    if (wants(/how do i (make|prepare|use|take)|how to (make|prepare|use)|prepare|instructions/)) {
      const f = herb.howto.forms[0];
      res.text.push(f ? "To prepare " + herb.name + ": " + f.name + ". Tap HOW TO USE IT for the steps, one at a time." : "There are no home steps for " + herb.name + " in this book.", herb.howto.dose, medLine(herb));
      res.actions.push(["How To Use It", "/howto/" + herb.id], ["Check My Medicines", "/meds"]); return res;
    }
    if (wants(/safe|medicine|medication|odefsey|interact|pharmac|hiv|liver|kidney|bleed/)) {
      const a = safetyCheck(herb); res.text.push(...a.map((x) => x.t)); res.actions.push(["Learn More", "/herb/" + herb.id], ["Check My Medicines", "/meds"]); return res;
    }
    res.text.push(BRIEF[herb.id] || `${herb.traditional} Evidence: ${herb.evNote}.`, medLine(herb));
    res.actions.push(["Learn More", "/herb/" + herb.id], ["Check My Medicines", "/meds"], ["Back to My Book", "/book"]); return res;
  }
  if (wants(/safe|odefsey|my medicine|interact/)) { res.text.push("Tap Check My Medicines and list what you take. I will match it against the Odefsey label. Or ask about one herb, like: Is ginger safe with my medicine?"); res.actions.push(["Check My Medicines", "/meds"], ["My Health Safety", "/safety"]); return res; }
  const s = findSym(q);
  if (s.length) { res.text.push(s[0].note); res.actions.push(["Show " + s[0].name, "/symptom/" + s[0].id], ["Recipe Book", "/recipes"]); return res; }
  res.text.push("Sorry, I do not know that one. I only know the herbs, pains and recipes in this book. Try: What is devil's claw good for? How do I make ginger tea? Show me something for neck pain.");
  res.actions.push(["Find an Herb", "/herbs"], ["What Helps My Pain?", "/symptoms"]);
  return res;
}
let lastHerb = null;
function vAsk() {
  main.innerHTML = `<section data-read><h1>💬 Ask My Apothecary</h1>${guide("Ask about an herb, a pain, or a recipe.")}
   <div class="alert info noread">This helper matches KEY WORDS to answers written in this book. It is not a real AI and not a doctor.</div>
   ${searchBox("aq", "Your question")}
   <button class="btn primary block noread" id="askGo">ASK</button>
   <div id="ansOut" aria-live="polite"></div>
   <div class="noread"><p class="muted">Try one of these:</p>${["What is devil's claw good for?", "How do I make ginger tea?", "Can I use a teaspoon?", "How do I prepare devil's claw?", "Is this safe with my medicine?", "Show me something for neck pain", "Read me a ginger tea recipe", "What can I make for my skin?", "Show recipes using turmeric"].map((x) => `<button class="btn" data-ex="${esc(x)}">${esc(x)}</button>`).join("")}</div></section>`;
  const inp = $("#aq");
  const ask = () => {
    let q = inp.value.trim(); if (!q) { toast("Type or say a question."); return; }
    let nq = norm(q);
    if (/make for my skin|for my skin/.test(nq) && !/recipe/.test(nq)) q += " recipe";
    // follow-ups like "Can I use a teaspoon?" use the last herb you asked about
    if (!HERBS.some((h) => aliasHit(h, nq)) && lastHerb && /teaspoon|spoon|this|\bit\b|how much|safe/.test(nq)) q += " " + herbById(lastHerb).name;
    const lh = HERBS.find((h) => aliasHit(h, norm(q))); if (lh) lastHerb = lh.id;
    const r = answerFor(q);
    $("#ansOut").innerHTML = `<div class="card answer">${r.herb ? `<img class="answer-pic" src="${herbGallery(r.herb)[0][0]}" alt="Photo of ${esc(r.herb.name)}" width="120" height="120">` : ""}<p><b>You asked:</b> ${esc(inp.value)}</p>${r.text.map((t) => `<p>${esc(t)}</p>`).join("")}<div class="row noread">${r.actions.map(([l, g]) => `<button class="btn" data-go="${g}">${esc(l)}</button>`).join("")}</div></div>`;
    bindGo(); speak(r.text.join(" "));
  };
  $("#askGo").onclick = ask; inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); ask(); } });
  $$("[data-ex]", main).forEach((b) => b.onclick = () => { inp.value = b.dataset.ex; ask(); });
}
window.__apothecary = { answerFor, safetyCheck };

/* ---------- start ---------- */
render();
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
})();
