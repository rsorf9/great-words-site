const CATEGORIES = {
  fields: ["哲学者", "科学者", "経営者", "芸術家", "文学者", "政治家", "宗教家", "軍人", "スポーツ選手", "研究者"],
  themes: ["挑戦", "成長", "勇気", "失敗", "継続", "希望", "成功", "時間", "人間関係", "仕事", "学び", "幸福"],
  moods: ["元気", "疲れ気味", "不安", "集中したい", "やる気が出ない", "前向き", "落ち着きたい", "迷っている"],
  mornings: ["晴れ", "雨", "曇り", "寒い朝", "暑い朝", "早起き", "寝不足", "休日の朝", "仕事前", "通勤中"],
};

const CONFIG = {
  gasWebAppUrl: "",
  csvFallbackUrl: "./data/quotes.csv",
  ...(window.GREAT_WORDS_CONFIG || {}),
};

const state = {
  quotes: [],
  selected: {
    theme: "挑戦",
    mood: "前向き",
    morning: "仕事前",
  },
  activeQuote: null,
  search: "",
  field: "",
  tag: "",
  favorites: new Set(JSON.parse(localStorage.getItem("greatWordsFavorites") || "[]")),
};

const $ = (id) => document.getElementById(id);

function initEarthAnimation() {
  const canvas = $("earthStage");
  const context = canvas?.getContext("2d");
  if (!canvas || !context) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let scrollY = window.scrollY;
  let smoothScroll = scrollY;
  let lastTime = 0;

  const continents = [
    [[-128, 46], [-102, 58], [-74, 46], [-82, 28], [-99, 16], [-120, 25]],
    [[-78, 7], [-52, -7], [-45, -28], [-63, -55], [-76, -28], [-86, -8]],
    [[-12, 36], [24, 58], [64, 46], [92, 20], [52, 5], [18, 18]],
    [[16, 30], [42, 18], [34, -8], [22, -34], [5, -28], [-6, -2]],
    [[74, 24], [126, 42], [150, 18], [118, -8], [82, 0]],
    [[116, -20], [154, -28], [148, -42], [112, -40]],
  ];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function project(lon, lat, rotation, radius) {
    const lambda = ((lon + rotation + 540) % 360 - 180) * Math.PI / 180;
    const phi = lat * Math.PI / 180;
    const cosPhi = Math.cos(phi);
    return {
      x: radius * cosPhi * Math.sin(lambda),
      y: -radius * Math.sin(phi),
      z: cosPhi * Math.cos(lambda),
    };
  }

  function drawOrbit(cx, cy, radius, direction) {
    context.save();
    context.translate(cx, cy);
    context.rotate(direction * 0.08);
    context.strokeStyle = "rgba(215, 180, 106, 0.18)";
    context.lineWidth = 1;
    context.setLineDash([9, 18]);
    context.beginPath();
    context.ellipse(0, 0, radius * 2.28, radius * 0.74, 0, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
    context.restore();
  }

  function drawEarth(cx, cy, radius, rotation) {
    const glow = context.createRadialGradient(cx - radius * 0.25, cy - radius * 0.25, radius * 0.1, cx, cy, radius * 1.75);
    glow.addColorStop(0, "rgba(88, 184, 156, 0.24)");
    glow.addColorStop(0.62, "rgba(72, 134, 188, 0.11)");
    glow.addColorStop(1, "rgba(72, 134, 188, 0)");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(cx, cy, radius * 1.75, 0, Math.PI * 2);
    context.fill();

    context.save();
    context.beginPath();
    context.arc(cx, cy, radius, 0, Math.PI * 2);
    context.clip();

    const ocean = context.createRadialGradient(cx - radius * 0.35, cy - radius * 0.38, radius * 0.08, cx, cy, radius);
    ocean.addColorStop(0, "#8fd8d2");
    ocean.addColorStop(0.24, "#2d79b7");
    ocean.addColorStop(0.7, "#102a59");
    ocean.addColorStop(1, "#050915");
    context.fillStyle = ocean;
    context.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    context.strokeStyle = "rgba(245, 240, 232, 0.15)";
    context.lineWidth = 0.8;
    for (let lon = -150; lon <= 180; lon += 30) {
      context.beginPath();
      for (let lat = -70; lat <= 70; lat += 5) {
        const p = project(lon, lat, rotation, radius);
        if (p.z < -0.02) continue;
        const x = cx + p.x;
        const y = cy + p.y;
        if (lat === -70) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.stroke();
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      context.beginPath();
      for (let lon = -180; lon <= 180; lon += 5) {
        const p = project(lon, lat, rotation, radius);
        if (p.z < -0.02) continue;
        const x = cx + p.x;
        const y = cy + p.y;
        if (lon === -180) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.stroke();
    }

    context.fillStyle = "rgba(88, 184, 156, 0.78)";
    context.strokeStyle = "rgba(245, 240, 232, 0.16)";
    context.lineWidth = 1;
    continents.forEach((shape) => {
      context.beginPath();
      let visible = false;
      shape.forEach(([lon, lat], index) => {
        const p = project(lon, lat, rotation, radius);
        visible = visible || p.z > 0;
        const x = cx + p.x;
        const y = cy + p.y;
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
      context.closePath();
      if (visible) {
        context.fill();
        context.stroke();
      }
    });

    const shade = context.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
    shade.addColorStop(0, "rgba(255, 246, 218, 0.26)");
    shade.addColorStop(0.46, "rgba(255, 246, 218, 0)");
    shade.addColorStop(1, "rgba(0, 0, 0, 0.68)");
    context.fillStyle = shade;
    context.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    context.restore();

    context.strokeStyle = "rgba(215, 180, 106, 0.34)";
    context.lineWidth = 1;
    context.beginPath();
    context.arc(cx, cy, radius + 0.5, 0, Math.PI * 2);
    context.stroke();
  }

  function draw(time = 0) {
    smoothScroll += (scrollY - smoothScroll) * 0.08;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - height);
    const totalProgress = Math.min(1, Math.max(0, smoothScroll / maxScroll));
    const sectionProgress = (smoothScroll / Math.max(height, 1)) % 1;
    const sectionIndex = Math.floor(smoothScroll / Math.max(height, 1));
    const direction = sectionIndex % 2 === 0 ? 1 : -1;
    const sideProgress = direction === 1 ? sectionProgress : 1 - sectionProgress;
    const radius = Math.min(width, height) * (width < 760 ? 0.22 : 0.19);
    const cx = -radius * 0.2 + sideProgress * (width + radius * 0.4);
    const cy = height * (0.3 + totalProgress * 0.28) + Math.sin(time * 0.00035) * 22;
    const rotation = direction * (time * 0.014 + smoothScroll * 0.08);

    context.clearRect(0, 0, width, height);
    drawOrbit(cx, cy, radius, direction);
    drawEarth(cx, cy, radius, rotation);

    if (!reduceMotion) {
      requestAnimationFrame(draw);
    }
  }

  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", () => {
    scrollY = window.scrollY;
    if (reduceMotion) draw(lastTime);
  }, { passive: true });

  if (reduceMotion) {
    draw(0);
  } else {
    const loop = (time) => {
      lastTime = time;
      draw(time);
    };
    requestAnimationFrame(loop);
  }
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function setDataStatus(message, type = "") {
  const target = $("dataSourceStatus");
  if (!target) return;
  target.textContent = message;
  target.classList.toggle("is-live", type === "live");
  target.classList.toggle("is-fallback", type === "fallback");
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];
    if (char === '"' && quoted && next === '"') {
      cell += '"';
      i += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") i += 1;
      row.push(cell);
      if (row.some((value) => value.trim() !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  row.push(cell);
  if (row.some((value) => value.trim() !== "")) rows.push(row);

  const headers = rows.shift();
  return rows.map((values) => Object.fromEntries(headers.map((key, index) => [key, values[index] || ""])));
}

function splitTags(value) {
  return value ? String(value).split("|").map((tag) => tag.trim()).filter(Boolean) : [];
}

function tagValue(value) {
  return Array.isArray(value) ? value.join("|") : value || "";
}

function normalizeQuote(row, index) {
  return {
    id: String(row.id || index + 1),
    quote: row.quote || row.body || row.text || "",
    author: row.author || row.author_name || "",
    field: row.field || row.category || "",
    theme: tagValue(row.theme || row.themes),
    mood: tagValue(row.mood || row.moods),
    morning: tagValue(row.morning || row.mornings || row.morning_state),
    tone: tagValue(row.tone || row.tones),
    scene: tagValue(row.scene || row.scenes),
    display: tagValue(row.display || row.displays),
    explanation: row.explanation || row.commentary || "",
    source: row.source || row.source_info || "",
    related_ids: row.related_ids || row.relatedIds || "",
    profile: row.profile || row.author_profile || "",
  };
}

function loadJsonp(url) {
  return new Promise((resolve, reject) => {
    const callbackName = `greatWordsGas_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const script = document.createElement("script");
    const cleanup = () => {
      script.remove();
      delete window[callbackName];
    };
    window[callbackName] = (payload) => {
      cleanup();
      resolve(payload);
    };
    script.onerror = () => {
      cleanup();
      reject(new Error("GAS JSONP request failed"));
    };
    const nextUrl = new URL(url);
    nextUrl.searchParams.set("callback", callbackName);
    script.src = nextUrl.toString();
    document.head.append(script);
  });
}

async function loadQuotesFromGas() {
  if (!CONFIG.gasWebAppUrl) return null;
  let payload;
  try {
    const response = await fetch(CONFIG.gasWebAppUrl, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`GAS returned ${response.status}`);
    }
    payload = await response.json();
  } catch (error) {
    payload = await loadJsonp(CONFIG.gasWebAppUrl);
  }
  const rows = Array.isArray(payload) ? payload : payload.quotes;
  if (!Array.isArray(rows)) {
    throw new Error("GAS response must be an array or { quotes: [] }");
  }
  return rows.map(normalizeQuote).filter((quote) => quote.quote && quote.author);
}

async function loadQuotesFromCsv() {
  const response = await fetch(CONFIG.csvFallbackUrl);
  if (!response.ok) {
    throw new Error(`CSV returned ${response.status}`);
  }
  return parseCsv(await response.text()).map(normalizeQuote).filter((quote) => quote.quote && quote.author);
}

async function loadQuotes() {
  try {
    const gasQuotes = await loadQuotesFromGas();
    if (gasQuotes?.length) {
      setDataStatus(`GASから${gasQuotes.length}件を読み込みました。`, "live");
      return gasQuotes;
    }
  } catch (error) {
    console.warn(error);
  }
  const csvQuotes = await loadQuotesFromCsv();
  setDataStatus(CONFIG.gasWebAppUrl ? `GAS接続に失敗したためCSV ${csvQuotes.length}件を表示しています。` : `CSV ${csvQuotes.length}件を表示しています。`, CONFIG.gasWebAppUrl ? "fallback" : "");
  return csvQuotes;
}

function scoreQuote(quote) {
  const themes = splitTags(quote.theme);
  const moods = splitTags(quote.mood);
  const mornings = splitTags(quote.morning);
  let score = 0;
  if (themes.includes(state.selected.theme)) score += 5;
  if (moods.includes(state.selected.mood)) score += 4;
  if (mornings.includes(state.selected.morning)) score += 3;
  return score;
}

function selectQuote(excludeId = "") {
  const exact = state.quotes.filter((quote) => scoreQuote(quote) >= 12 && quote.id !== excludeId);
  const theme = state.quotes.filter((quote) => splitTags(quote.theme).includes(state.selected.theme) && quote.id !== excludeId);
  const mood = state.quotes.filter((quote) => splitTags(quote.mood).includes(state.selected.mood) && quote.id !== excludeId);
  const pool = exact.length ? exact : theme.length ? theme : mood.length ? mood : state.quotes.filter((quote) => quote.id !== excludeId);
  const sorted = [...pool].sort((a, b) => scoreQuote(b) - scoreQuote(a) || Number(a.id) - Number(b.id));
  state.activeQuote = sorted[0] || state.quotes[0];
  renderResult();
}

function matchLabel(quote) {
  const score = scoreQuote(quote);
  if (score >= 12) return "条件一致";
  if (splitTags(quote.theme).includes(state.selected.theme)) return "テーマ優先";
  if (splitTags(quote.mood).includes(state.selected.mood)) return "気分優先";
  return "ランダム";
}

function renderChips(targetId, items, key) {
  const target = $(targetId);
  target.innerHTML = "";
  items.forEach((item) => {
    const button = document.createElement("button");
    button.className = "chip";
    button.type = "button";
    button.textContent = item;
    button.setAttribute("aria-pressed", String(state.selected[key] === item));
    button.addEventListener("click", () => {
      state.selected[key] = item;
      renderSelectors();
      selectQuote();
      renderRecommendations();
    });
    target.append(button);
  });
}

function renderSelectors() {
  renderChips("themeChips", CATEGORIES.themes, "theme");
  renderChips("moodChips", CATEGORIES.moods, "mood");
  renderChips("morningChips", CATEGORIES.mornings, "morning");
}

function renderResult() {
  const quote = state.activeQuote;
  if (!quote) return;
  $("matchLabel").textContent = matchLabel(quote);
  $("resultField").textContent = quote.field;
  $("resultQuote").textContent = quote.quote;
  $("resultAuthor").textContent = `${quote.author} / ${quote.field} / ${quote.source}`;
  $("resultExplanation").textContent = quote.explanation;
  $("resultTags").innerHTML = [...splitTags(quote.theme), ...splitTags(quote.mood), ...splitTags(quote.morning), ...splitTags(quote.tone)]
    .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
    .join("");
  $("favoriteBtn").classList.toggle("is-saved", state.favorites.has(quote.id));
  $("favoriteBtn").textContent = state.favorites.has(quote.id) ? "★" : "☆";
  $("heroQuote").textContent = quote.quote;
  $("heroAuthor").textContent = `${quote.author} / ${quote.field}`;
}

function renderRecommendations() {
  const quotes = [...state.quotes]
    .filter((quote) => splitTags(quote.morning).includes(state.selected.morning))
    .sort((a, b) => scoreQuote(b) - scoreQuote(a))
    .slice(0, 3);
  $("recommendList").innerHTML = quotes.map((quote) => `
    <article class="recommend-card">
      <small>${escapeHtml(quote.morning)} / ${escapeHtml(quote.theme)}</small>
      <blockquote>${escapeHtml(quote.quote)}</blockquote>
      <p>${escapeHtml(quote.author)} - ${escapeHtml(quote.explanation)}</p>
    </article>
  `).join("");
}

function renderCategories() {
  const fieldSelect = $("fieldFilter");
  fieldSelect.innerHTML = '<option value="">偉人カテゴリすべて</option>' + CATEGORIES.fields.map((field) => `<option value="${escapeHtml(field)}">${escapeHtml(field)}</option>`).join("");
  renderCloud("fieldCloud", CATEGORIES.fields);
  renderCloud("themeCloud", CATEGORIES.themes);
  renderCloud("moodCloud", CATEGORIES.moods);
  renderQuoteGrid();
}

function renderCloud(targetId, items) {
  $(targetId).innerHTML = items.map((item) => `<button class="tag ${state.tag === item ? "is-active" : ""}" type="button" data-tag="${escapeHtml(item)}">${escapeHtml(item)}</button>`).join("");
  $(targetId).querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.tag = state.tag === button.dataset.tag ? "" : button.dataset.tag;
      renderCategories();
    });
  });
}

function quoteMatchesFilters(quote) {
  const text = [quote.quote, quote.author, quote.field, quote.theme, quote.mood, quote.morning, quote.tone, quote.explanation].join(" ");
  const tagMatch = !state.tag || text.includes(state.tag);
  const fieldMatch = !state.field || quote.field === state.field;
  const searchMatch = !state.search || text.toLowerCase().includes(state.search.toLowerCase());
  return tagMatch && fieldMatch && searchMatch;
}

function renderQuoteGrid() {
  const cards = state.quotes.filter(quoteMatchesFilters).slice(0, 12);
  $("quoteGrid").innerHTML = cards.map((quote) => quoteCard(quote)).join("");
  $("quoteGrid").querySelectorAll(".quote-card").forEach((card) => {
    card.addEventListener("click", () => {
      state.activeQuote = state.quotes.find((quote) => quote.id === card.dataset.id);
      renderResult();
      $("search").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function quoteCard(quote) {
  return `
    <article class="quote-card" data-id="${quote.id}">
      <small>${escapeHtml(quote.field)} / ${escapeHtml(quote.theme)}</small>
      <blockquote>${escapeHtml(quote.quote)}</blockquote>
      <p>${escapeHtml(quote.author)}</p>
    </article>
  `;
}

function renderProfiles() {
  const authors = [...new Map(state.quotes.map((quote) => [quote.author, quote])).values()].slice(0, 6);
  $("profileGrid").innerHTML = authors.map((quote) => `
    <article>
      <span>${escapeHtml(quote.field)}</span>
      <h3>${escapeHtml(quote.author)}</h3>
      <p>${escapeHtml(quote.profile)}</p>
      <p>代表的な方向性: ${escapeHtml(quote.theme)} / ${escapeHtml(quote.tone)}</p>
    </article>
  `).join("");
}

function renderFavorites() {
  const favorites = state.quotes.filter((quote) => state.favorites.has(quote.id));
  $("favoriteGrid").innerHTML = favorites.length
    ? favorites.map((quote) => quoteCard(quote)).join("")
    : '<p class="result__note">まだ保存された言葉はありません。</p>';
}

function toggleFavorite() {
  if (!state.activeQuote) return;
  if (state.favorites.has(state.activeQuote.id)) {
    state.favorites.delete(state.activeQuote.id);
  } else {
    state.favorites.add(state.activeQuote.id);
  }
  localStorage.setItem("greatWordsFavorites", JSON.stringify([...state.favorites]));
  renderResult();
  renderFavorites();
}

async function shareQuote() {
  const quote = state.activeQuote;
  const text = `「${quote.quote}」${quote.author}`;
  if (navigator.share) {
    await navigator.share({ title: "世界の偉人の言葉", text, url: location.href });
  } else {
    await navigator.clipboard.writeText(`${text}\n${location.href}`);
    $("shareBtn").textContent = "コピー済み";
    setTimeout(() => { $("shareBtn").textContent = "共有"; }, 1400);
  }
}

async function init() {
  state.quotes = await loadQuotes();
  renderSelectors();
  renderCategories();
  renderProfiles();
  selectQuote();
  renderRecommendations();
  renderFavorites();

  $("favoriteBtn").addEventListener("click", toggleFavorite);
  $("shareBtn").addEventListener("click", shareQuote);
  $("nextBtn").addEventListener("click", () => selectQuote(state.activeQuote?.id));
  $("tagSearch").addEventListener("input", (event) => {
    state.search = event.target.value;
    renderQuoteGrid();
  });
  $("fieldFilter").addEventListener("change", (event) => {
    state.field = event.target.value;
    renderQuoteGrid();
  });
}

initEarthAnimation();

init().catch(() => {
  setDataStatus("データを読み込めませんでした。GAS URLまたはCSVを確認してください。", "fallback");
  $("resultQuote").textContent = "データを読み込めませんでした。ローカルサーバー経由で開いてください。";
});
