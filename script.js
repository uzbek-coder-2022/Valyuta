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

// ===== Tillar (uz / ru / en) =====
const T = {
uz:{tHome:"Valyuta konvertori: so'm, dollar, yevro",tConv:"Konvertor: valyutani hisoblash",h1Home:"Bugungi kurslar, bir qarashda",lead:"So'm, dollar, yevro va boshqa valyutalarni bir zumda hisoblang.",open:"Konvertorni ochish",loading:"Kurslar yuklanmoqda…",som:"so'm",f1h:"Jonli kurslar",f1p:"Kurslar internetdan olinadi. Internet uzilsa, oxirgi saqlangan kurs ishlatiladi.",f2h:"ta valyuta",f2p:"So'm, dollar, yevro, rubl, tenge, yuan, lira va boshqalar.",f3h:"Rasmga olish",f3p:"Hisob-kitob natijasini bitta bosish bilan rasm qilib yuklab oling.",credit:"Kurslar:",back:"Bosh sahifa",h1:"Valyuta konvertori",amount:"Miqdor",from:"Qaysi valyutadan",to:"Qaysi valyutaga",swap:"Valyutalarni almashtirish",copy:"Nusxalash",shot:"Rasm qilish",multi:"Boshqa valyutalarda",chartH:"1 birlik necha so'm?",histH:"So'nggi hisoblashlar",clear:"Tarixni tozalash",tableH:"Kurslar jadvali",search:"Qidirish",searchPh:"Masalan: dollar yoki EUR",thCode:"Kod",thName:"Nomi",thRate:"1 birlik = so'm",rowHint:"Qatorni bossangiz, valyuta konvertorga tanlanadi.",author:"Muallif: Ozodova Shodiyaxon",
 updated:"Kurslar yangilandi: {0}",lastUpd:"Oxirgi yangilanish: {0}",approx:"Taxminiy kurslar",errLoad:"Kurslarni yuklab bo'lmadi.",errTimeout:"Server javob bermadi.",cached:"{0} dagi saqlangan kurslar ko'rsatilmoqda.",approxShown:"Taxminiy kurslar ko'rsatilmoqda.",bad:"Miqdor noto'g'ri. Faqat raqam kiriting, masalan: 150, 1 500 yoki 99,5",copied:"Natija nusxalandi",copyFail:"Nusxalab bo'lmadi. Natijani qo'lda belgilab nusxalang.",shotLib:"Rasm kutubxonasi yuklanmadi. Internetni tekshiring.",shotDone:"Rasm yuklab olindi",shotFail:"Rasm yaratib bo'lmadi. Qayta urinib ko'ring.",cleared:"Tarix tozalandi",noRes:"Hech narsa topilmadi. Boshqa nom yoki kod yozing.",noHist:"Hozircha hisoblash yo'q",chartNet:"Grafik uchun internet kerak",close:"Yopish",toLight:"Yorug' mavzuga o'tish",toDark:"Qorong'i mavzuga o'tish",
 n:{UZS:"O'zbek so'mi",USD:"AQSh dollari",EUR:"Yevro",RUB:"Rossiya rubli",GBP:"Funt sterling",KZT:"Qozoq tengesi",KGS:"Qirg'iz somi",CNY:"Xitoy yuani",TRY:"Turk lirasi",AED:"BAA dirhami",KRW:"Koreya voni",JPY:"Yapon iyenasi"}},
ru:{tHome:"Конвертер валют: сум, доллар, евро",tConv:"Конвертер: расчёт валют",h1Home:"Курсы на сегодня одним взглядом",lead:"Мгновенно считайте сумы, доллары, евро и другие валюты.",open:"Открыть конвертер",loading:"Загрузка курсов…",som:"сум",f1h:"Живые курсы",f1p:"Курсы берутся из интернета. Без связи используется последний сохранённый курс.",f2h:"валют",f2p:"Сум, доллар, евро, рубль, тенге, юань, лира и другие.",f3h:"Сохранить как картинку",f3p:"Скачайте результат расчёта картинкой в одно нажатие.",credit:"Курсы:",back:"На главную",h1:"Конвертер валют",amount:"Сумма",from:"Из какой валюты",to:"В какую валюту",swap:"Поменять валюты местами",copy:"Копировать",shot:"В картинку",multi:"В других валютах",chartH:"Сколько сумов за 1 единицу?",histH:"Последние расчёты",clear:"Очистить историю",tableH:"Таблица курсов",search:"Поиск",searchPh:"Например: доллар или EUR",thCode:"Код",thName:"Название",thRate:"1 единица = сум",rowHint:"Нажмите на строку, чтобы выбрать валюту в конвертере.",author:"Автор: Озодова Шодияхон",
 updated:"Курсы обновлены: {0}",lastUpd:"Последнее обновление: {0}",approx:"Приблизительные курсы",errLoad:"Не удалось загрузить курсы.",errTimeout:"Сервер не отвечает.",cached:"Показаны сохранённые курсы от {0}.",approxShown:"Показаны приблизительные курсы.",bad:"Неверная сумма. Введите только цифры, например: 150, 1 500 или 99,5",copied:"Результат скопирован",copyFail:"Не удалось скопировать. Выделите результат и скопируйте вручную.",shotLib:"Библиотека для картинок не загрузилась. Проверьте интернет.",shotDone:"Картинка скачана",shotFail:"Не удалось создать картинку. Попробуйте ещё раз.",cleared:"История очищена",noRes:"Ничего не найдено. Введите другое название или код.",noHist:"Расчётов пока нет",chartNet:"Для графика нужен интернет",close:"Закрыть",toLight:"Включить светлую тему",toDark:"Включить тёмную тему",
 n:{UZS:"Узбекский сум",USD:"Доллар США",EUR:"Евро",RUB:"Российский рубль",GBP:"Фунт стерлингов",KZT:"Казахстанский тенге",KGS:"Киргизский сом",CNY:"Китайский юань",TRY:"Турецкая лира",AED:"Дирхам ОАЭ",KRW:"Южнокорейская вона",JPY:"Японская иена"}},
en:{tHome:"Currency converter: som, dollar, euro",tConv:"Converter: calculate currencies",h1Home:"Today's rates at a glance",lead:"Instantly convert som, dollars, euros and other currencies.",open:"Open converter",loading:"Loading rates…",som:"som",f1h:"Live rates",f1p:"Rates come from the internet. Offline, the last saved rate is used.",f2h:"currencies",f2p:"Som, dollar, euro, ruble, tenge, yuan, lira and more.",f3h:"Save as image",f3p:"Download your result as a picture with one tap.",credit:"Rates:",back:"Home",h1:"Currency converter",amount:"Amount",from:"From currency",to:"To currency",swap:"Swap currencies",copy:"Copy",shot:"Save image",multi:"In other currencies",chartH:"How many som per 1 unit?",histH:"Recent conversions",clear:"Clear history",tableH:"Rates table",search:"Search",searchPh:"For example: dollar or EUR",thCode:"Code",thName:"Name",thRate:"1 unit = som",rowHint:"Tap a row to select that currency in the converter.",author:"Author: Ozodova Shodiyaxon",
 updated:"Rates updated: {0}",lastUpd:"Last update: {0}",approx:"Approximate rates",errLoad:"Couldn't load rates.",errTimeout:"The server isn't responding.",cached:"Showing saved rates from {0}.",approxShown:"Showing approximate rates.",bad:"Invalid amount. Enter digits only, for example: 150, 1 500 or 99.5",copied:"Result copied",copyFail:"Couldn't copy. Select the result and copy it manually.",shotLib:"Image library failed to load. Check your connection.",shotDone:"Image downloaded",shotFail:"Couldn't create the image. Please try again.",cleared:"History cleared",noRes:"Nothing found. Try another name or code.",noHist:"No conversions yet",chartNet:"The chart needs an internet connection",close:"Close",toLight:"Switch to light theme",toDark:"Switch to dark theme",
 n:{UZS:"Uzbek som",USD:"US dollar",EUR:"Euro",RUB:"Russian ruble",GBP:"British pound",KZT:"Kazakhstani tenge",KGS:"Kyrgyz som",CNY:"Chinese yuan",TRY:"Turkish lira",AED:"UAE dirham",KRW:"South Korean won",JPY:"Japanese yen"}}
};
let lang = "uz"; try { lang = localStorage.getItem("lang") || ((navigator.language || "").startsWith("ru") ? "ru" : (navigator.language || "").startsWith("en") ? "en" : "uz"); } catch (e) {}
const t = (k, a) => { const s = T[lang][k] ?? T.uz[k] ?? k; return a === undefined ? s : s.replace("{0}", a); };
const cname = c => T[lang].n[c];
let sArgs = ["loading"];
function setStatus(...a) { sArgs = a; showStatus(); }
function showStatus() { const el = $("status") || $("tickerNote"); if (el) el.textContent = t(...sArgs); }
function applyLang() {
  document.documentElement.lang = lang;
  document.title = t(page === "home" ? "tHome" : "tConv");
  document.querySelectorAll("[data-i18n]").forEach(e => e.textContent = t(e.dataset.i18n));
  document.querySelectorAll("[data-ph]").forEach(e => e.placeholder = t(e.dataset.ph));
  document.querySelectorAll("[data-aria]").forEach(e => e.setAttribute("aria-label", t(e.dataset.aria)));
  $("langSel").value = lang; showStatus(); setTheme(document.documentElement.dataset.theme);
  if (page === "converter") { fillSelects(); update(); renderTable($("search").value); renderHistory(); }
}
function setLang(l) { lang = l; try { localStorage.setItem("lang", l); } catch (e) {} applyLang(); }
function fillSelects() {
  const f = $("from").value || "USD", to = $("to").value || "UZS";
  ["from", "to"].forEach(id => { $(id).innerHTML = ""; for (const c in currencies) $(id).add(new Option(c + " — " + cname(c), c)); });
  $("from").value = f; $("to").value = to;
}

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
  t.innerHTML = "<p></p><button type='button' aria-label='" + t("close") + "'>" + icon("x") + "</button>";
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
const dateStr = d => { const x = new Date(d), p = n => String(n).padStart(2, "0"); return p(x.getDate()) + "." + p(x.getMonth() + 1) + "." + x.getFullYear(); };

// ===== Mavzu =====
function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const b = $("themeBtn");
  b.innerHTML = icon(theme === "dark" ? "sun" : "moon");
  b.setAttribute("aria-label", t(theme === "dark" ? "toLight" : "toDark"));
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
    setStatus("updated", dateStr(rateDate));
  } catch (err) {
    toast(t(err.name === "AbortError" ? "errTimeout" : "errLoad") + " " + (rateDate ? t("cached", dateStr(rateDate)) : t("approxShown")));
    rateDate ? setStatus("lastUpd", dateStr(rateDate)) : setStatus("approx");
  }
  render();
}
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
  if (typeof Chart === "undefined") { $("chartNote").textContent = t("chartNet"); return; }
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
  const rows = Object.keys(currencies).filter(c => !q || c.toLowerCase().includes(q) || cname(c).toLowerCase().includes(q));
  $("tableBody").innerHTML = rows.map(c => '<tr data-code="' + c + '" tabindex="0"><td><span class="code">' + emoji("flag-" + currencies[c][1], "flag") + c +
    "</span></td><td>" + cname(c) + '</td><td class="num">' + fmt(convert(1, c, "UZS")) + "</td></tr>").join("") ||
    '<tr><td colspan="3">' + t("noRes") + "</td></tr>";
}

// ===== Tarix =====
const loadHistory = () => { try { return JSON.parse(localStorage.getItem("history")) || []; } catch (e) { return []; } };
const saveHistory = l => { try { localStorage.setItem("history", JSON.stringify(l)); } catch (e) {} };
function renderHistory() {
  const l = loadHistory(); const ul = $("history"); ul.textContent = "";
  (l.length ? l : [{ text: t("noHist"), time: "" }]).forEach(i => {
    const li = document.createElement("li"); [i.text, i.time].forEach(t => { const s = document.createElement("span"); s.textContent = t; li.appendChild(s); }); ul.appendChild(li);
  });
}
function remember() {
  const text = update();
  if (text === "bad") { toast(t("bad")); return; }
  if (!text) return;
  const l = loadHistory(); if (l[0] && l[0].text === text) return;
  l.unshift({ text, time: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) });
  saveHistory(l.slice(0, 5)); renderHistory();
}

// ===== Ishga tushirish =====
if (page === "converter") {
  fillSelects();
  let timer;
  $("amount").oninput = () => { const r = update(); clearTimeout(timer); timer = setTimeout(remember, 900); };
  $("from").onchange = $("to").onchange = remember;
  $("swapBtn").onclick = () => { const t = $("from").value; $("from").value = $("to").value; $("to").value = t; remember(); };
  $("copyBtn").onclick = async () => {
    try { await navigator.clipboard.writeText($("result").textContent); toast(t("copied"), "ok"); }
    catch (e) { toast(t("copyFail")); }
  };
  $("shotBtn").onclick = async () => {
    if (typeof snapdom === "undefined") { toast(t("shotLib")); return; }
    try { const r = await snapdom($("card"), { scale: 2 }); await r.download({ format: "png", filename: "kurs-natijasi" }); toast(t("shotDone"), "ok"); }
    catch (e) { toast(t("shotFail")); }
  };
  $("clearBtn").onclick = () => { saveHistory([]); renderHistory(); toast(t("cleared"), "info"); };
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
function setPal(p) {
  document.documentElement.dataset.pal = p;
  document.querySelectorAll("[data-pal]").forEach(b => b.setAttribute("aria-pressed", b.dataset.pal === p));
  try { localStorage.setItem("pal", p); } catch (e) {}
  if (chart) { applyChartColors(); chart.update(); }
}
let sp = null; try { sp = localStorage.getItem("pal"); } catch (e) {}
document.querySelectorAll("button[data-pal]").forEach(b => b.onclick = () => setPal(b.dataset.pal));
$("langSel").onchange = e => setLang(e.target.value);
setPal(sp || "ocean");
applyLang();
loadRates();
