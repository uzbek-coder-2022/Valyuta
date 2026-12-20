// ===== Ma'lumotlar =====
const currencies = {
  UZS:["O'zbek so'mi","uzbekistan"], USD:["AQSh dollari","united-states"], EUR:["Yevro","european-union"],
  RUB:["Rossiya rubli","russia"], GBP:["Funt sterling","united-kingdom"], KZT:["Qozoq tengesi","kazakhstan"],
  KGS:["Qirg'iz somi","kyrgyzstan"], CNY:["Xitoy yuani","china"], TRY:["Turk lirasi","turkey"],
  AED:["BAA dirhami","united-arab-emirates"], KRW:["Koreya voni","south-korea"], JPY:["Yapon iyenasi","japan"]
};
let rates = { USD:1, UZS:12700, EUR:.92, RUB:90, GBP:.79, KZT:480, KGS:89, CNY:7.2, TRY:32, AED:3.67, KRW:1330, JPY:150 };
let rateDate = null, chart = null;
const $ = id => document.getElementById(id);
const page = document.body.dataset.page;

// ===== Animatsiyali ikonkalar (inline SVG) va Fluent Emoji =====
const ICONS = {
  swap:'<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>', copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="m21 16-5-5-8 8"/>', trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  back:'<path d="M15 5 8 12l7 7"/>', x:'<path d="M6 6l12 12M18 6 6 18"/>', sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',
  moon:'<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z"/>'
};
const icon = n => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + '</svg>';
const emoji = (n, cls) => '<img class="' + (cls || "emo") + '" alt="" loading="lazy" src="https://api.iconify.design/fluent-emoji-flat:' + n + '.svg" onerror="this.style.display=\'none\'">';
document.querySelectorAll("[data-icon]").forEach(el => el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon)));
document.querySelectorAll("[data-emoji]").forEach(el => el.insertAdjacentHTML("afterbegin", emoji(el.dataset.emoji)));

// ===== Toast: chetdan chiqib, o'zi yo'qoladi =====
function toast(msg, type, ms) {
  type = type || "error"; ms = ms || (type === "error" ? 6000 : 3000);
  let box = $("toasts");
  if (!box) { box = document.createElement("div"); box.id = "toasts"; box.setAttribute("aria-live", "polite"); document.body.appendChild(box); }
  while (box.children.length >= 3) box.firstChild.remove();
  const t = document.createElement("div");
  t.className = "toast " + (type === "error" ? "" : type);
  t.setAttribute("role", type === "error" ? "alert" : "status");
  t.style.setProperty("--t", ms + "ms");
  t.innerHTML = "<p></p><button type='button' aria-label='Yopish'>" + icon("x") + "</button>";
  t.querySelector("p").textContent = msg;
  const close = () => { if (t.classList.contains("out")) return; t.classList.add("out"); setTimeout(() => t.remove(), 380); };
  t.querySelector("button").onclick = close;
  box.appendChild(t);
  setTimeout(close, ms);
}

// ===== Yordamchilar =====
function parseAmount(text) {
  let s = text.replace(/\s/g, "");
  if (!/^[\d.,]+$/.test(s)) return NaN;
  const c = s.lastIndexOf(","), d = s.lastIndexOf(".");
  if (c > -1 && d > -1) s = c > d ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  else if (c > -1) s = (s.match(/,/g).length > 1) ? s.replace(/,/g, "") : s.replace(",", ".");
  else if (d > -1 && s.match(/\./g).length > 1) s = s.replace(/\./g, "");
  const n = /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
  return n <= 1e15 ? n : NaN;
}
const fmt = n => n.toLocaleString("en-US", { maximumFractionDigits: Math.abs(n) < 1 ? 6 : 2 }).replace(/,/g, " ");
const convert = (a, f, t) => a / rates[f] * rates[t];
const cssVar = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const dateStr = d => new Date(d).toLocaleDateString("uz-UZ", { day: "2-digit", month: "2-digit", year: "numeric" }).replace(/\//g, ".");

// ===== Mavzu =====
function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const b = $("themeBtn");
  b.innerHTML = icon(theme === "dark" ? "sun" : "moon");
  b.setAttribute("aria-label", theme === "dark" ? "Yorug' mavzuga o'tish" : "Qorong'i mavzuga o'tish");
  try { localStorage.setItem("theme", theme); } catch (e) {}
  if (chart) { applyChartColors(); chart.update(); }
}
let st = null; try { st = localStorage.getItem("theme"); } catch (e) {}
setTheme(st || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
$("themeBtn").onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");

// ===== Kurslarni yuklash (kesh + tekshiruv) =====
async function loadRates() {
  try { const c = JSON.parse(localStorage.getItem("rates")); if (c && c.rates) { Object.assign(rates, c.rates); rateDate = c.date; } } catch (e) {}
  render();
  try {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 8000);
    const res = await fetch("https://open.er-api.com/v6/latest/USD", { signal: ctl.signal });
    clearTimeout(to);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    if (data.result !== "success" || !data.rates || !data.rates.UZS) throw new Error("bad data");
    const fresh = {}; for (const c in currencies) if (data.rates[c]) fresh[c] = data.rates[c];
    Object.assign(rates, fresh); rateDate = data.time_last_update_utc;
    try { localStorage.setItem("rates", JSON.stringify({ rates: fresh, date: rateDate })); } catch (e) {}
    setStatus("Kurslar yangilandi: " + dateStr(rateDate));
  } catch (err) {
    const why = err.name === "AbortError" ? "Server javob bermadi" : "Kurslarni yuklab bo'lmadi";
    toast(why + ". " + (rateDate ? dateStr(rateDate) + " dagi saqlangan kurslar ko'rsatilmoqda." : "Taxminiy kurslar ko'rsatilmoqda."));
    setStatus(rateDate ? "Oxirgi yangilanish: " + dateStr(rateDate) : "Taxminiy kurslar");
  }
  render();
}
function setStatus(t) { const el = $("status") || $("tickerNote"); if (el) el.textContent = t; }
function render() { page === "home" ? renderTicker() : (update(), renderChart(), renderTable($("search").value)); }

// ===== Bosh sahifa =====
function renderTicker() {
  ["USD", "EUR", "RUB"].forEach(c => { $("t-" + c).textContent = fmt(convert(1, c, "UZS")); });
}

// ===== Konvertor =====
function update() {
  const raw = $("amount").value.trim(), from = $("from").value, to = $("to").value;
  if (!raw) { clearResult(); return null; }
  const amount = parseAmount(raw);
  if (isNaN(amount)) { clearResult(); return "bad"; }
  const result = convert(amount, from, to);
  $("resFrom").textContent = fmt(amount) + " " + from + " =";
  $("result").textContent = fmt(result) + " " + to;
  $("rateInfo").textContent = "1 " + from + " = " + fmt(convert(1, from, to)) + " " + to;
  renderMulti(amount, from);
  return fmt(amount) + " " + from + " → " + fmt(result) + " " + to;
}
function clearResult() { ["resFrom", "rateInfo", "multi"].forEach(i => $(i).textContent = ""); $("result").textContent = "—"; }
function renderMulti(amount, from) {
  $("multi").innerHTML = ["USD", "EUR", "RUB", "UZS", "GBP", "KZT", "CNY", "TRY"].filter(c => c !== from).map(c =>
    "<div><b>" + fmt(convert(amount, from, c)) + "</b><span>" + c + "</span></div>").join("");
}
function applyChartColors() {
  chart.data.datasets[0].backgroundColor = [cssVar("--lav"), cssVar("--mint"), cssVar("--peach"), cssVar("--pink"), cssVar("--sky"), cssVar("--lav")];
  chart.options.scales.x.ticks.color = cssVar("--muted"); chart.options.scales.x.grid.color = cssVar("--line"); chart.options.scales.y.ticks.color = cssVar("--ink");
}
function renderChart() {
  if (typeof Chart === "undefined") { $("chartNote").textContent = "Grafik uchun internet kerak"; return; }
  const codes = ["USD", "EUR", "GBP", "CNY", "TRY", "RUB"], values = codes.map(c => convert(1, c, "UZS"));
  if (!chart) {
    chart = new Chart($("chart"), { type: "bar", data: { labels: codes, datasets: [{ data: values, borderRadius: 8 }] },
      options: { indexAxis: "y", maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: {}, grid: {} }, y: { ticks: {}, grid: { display: false } } } } });
    applyChartColors();
  } else chart.data.datasets[0].data = values;
  chart.update();
}
function renderTable(filter) {
  const q = (filter || "").trim().toLowerCase();
  const rows = Object.keys(currencies).filter(c => !q || c.toLowerCase().includes(q) || currencies[c][0].toLowerCase().includes(q));
  $("tableBody").innerHTML = rows.map(c => '<tr data-code="' + c + '" tabindex="0"><td><span class="code">' + emoji("flag-" + currencies[c][1], "flag") + c +
    "</span></td><td>" + currencies[c][0] + '</td><td class="num">' + fmt(convert(1, c, "UZS")) + "</td></tr>").join("") ||
    '<tr><td colspan="3">Hech narsa topilmadi. Boshqa nom yoki kod yozing.</td></tr>';
}

// ===== Tarix =====
const loadHistory = () => { try { return JSON.parse(localStorage.getItem("history")) || []; } catch (e) { return []; } };
const saveHistory = l => { try { localStorage.setItem("history", JSON.stringify(l)); } catch (e) {} };
function renderHistory() {
  const l = loadHistory(); const ul = $("history"); ul.textContent = "";
  (l.length ? l : [{ text: "Hozircha hisoblash yo'q", time: "" }]).forEach(i => {
    const li = document.createElement("li"); [i.text, i.time].forEach(t => { const s = document.createElement("span"); s.textContent = t; li.appendChild(s); }); ul.appendChild(li);
  });
}
function remember() {
  const text = update();
  if (text === "bad") { toast("Miqdor noto'g'ri. Faqat raqam kiriting, masalan: 150, 1 500 yoki 99,5"); return; }
  if (!text) return;
  const l = loadHistory(); if (l[0] && l[0].text === text) return;
  l.unshift({ text, time: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) });
  saveHistory(l.slice(0, 5)); renderHistory();
}

// ===== Ishga tushirish =====
if (page === "converter") {
  for (const c in currencies) { const o = c + " — " + currencies[c][0]; $("from").add(new Option(o, c)); $("to").add(new Option(o, c)); }
  $("from").value = "USD"; $("to").value = "UZS";
  let timer;
  $("amount").oninput = () => { const r = update(); clearTimeout(timer); timer = setTimeout(remember, 900); };
  $("from").onchange = $("to").onchange = remember;
  $("swapBtn").onclick = () => { const t = $("from").value; $("from").value = $("to").value; $("to").value = t; remember(); };
  $("copyBtn").onclick = async () => {
    try { await navigator.clipboard.writeText($("result").textContent); toast("Natija nusxalandi", "ok"); }
    catch (e) { toast("Nusxalab bo'lmadi. Natijani qo'lda belgilab nusxalang."); }
  };
  $("shotBtn").onclick = async () => {
    if (typeof snapdom === "undefined") { toast("Rasm kutubxonasi yuklanmadi. Internetni tekshiring."); return; }
    try { const r = await snapdom($("card"), { scale: 2 }); await r.download({ format: "png", filename: "kurs-natijasi" }); toast("Rasm yuklab olindi", "ok"); }
    catch (e) { toast("Rasm yaratib bo'lmadi. Qayta urinib ko'ring."); }
  };
  $("clearBtn").onclick = () => { saveHistory([]); renderHistory(); toast("Tarix tozalandi", "info"); };
  $("search").oninput = () => renderTable($("search").value);
  const pick = row => {
    if (!row) return; const c = row.dataset.code;
    $("from").value = c; if ($("to").value === c) $("to").value = c === "UZS" ? "USD" : "UZS";
    $("amount").value = "1"; remember(); scrollTo({ top: 0, behavior: "smooth" });
  };
  $("tableBody").onclick = e => pick(e.target.closest("tr[data-code]"));
  $("tableBody").onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(e.target.closest("tr[data-code]")); } };
  renderHistory();
} else {
  $("count").textContent = Object.keys(currencies).length;
}
loadRates();
