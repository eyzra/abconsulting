(() => {
  const config = window.AB_CMS_CONFIG || {};
  if (!config.supabaseUrl || !config.supabaseAnonKey) return;

  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const publicationName = (kind) => kind === "clear-signal" ? "Clear Signal" : "Beyond the Model";
  const articleHref = (item) => `/read/?publication=${encodeURIComponent(item.publication)}&slug=${encodeURIComponent(item.slug)}`;
  const dateLabel = (date) => {
    if (!date) return "";
    const parsed = new Date(`${date}T12:00:00`);
    return Number.isNaN(parsed.valueOf()) ? date : new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "long", year: "numeric" }).format(parsed);
  };

  async function getRows(table, query) {
    const url = new URL(`${config.supabaseUrl.replace(/\/$/, "")}/rest/v1/${table}`);
    Object.entries(query).forEach(([key, value]) => url.searchParams.set(key, value));
    const response = await fetch(url, { headers: {
      apikey: config.supabaseAnonKey,
      Authorization: `Bearer ${config.supabaseAnonKey}`,
      Accept: "application/json"
    } });
    if (!response.ok) throw new Error(`CMS request failed (${response.status})`);
    return response.json();
  }

  function cleanText(value) { return esc(value).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>"); }
  function markdownToHtml(markdown) {
    const lines = String(markdown || "").split(/\r?\n/);
    const html = [];
    let paragraph = [], list = [], code = [], inCode = false;
    const flushParagraph = () => { if (paragraph.length) { html.push(`<p>${cleanText(paragraph.join(" "))}</p>`); paragraph = []; } };
    const flushList = () => { if (list.length) { html.push(`<ul>${list.map((item) => `<li>${cleanText(item)}</li>`).join("")}</ul>`); list = []; } };
    for (const line of lines) {
      if (line.trim().startsWith("```")) {
        flushParagraph(); flushList();
        if (inCode) { html.push(`<pre><code>${esc(code.join("\n"))}</code></pre>`); code = []; }
        inCode = !inCode; continue;
      }
      if (inCode) { code.push(line); continue; }
      const heading = line.match(/^(#{1,3})\s+(.+)$/);
      if (heading) { flushParagraph(); flushList(); const level = heading[1].length; html.push(`<h${level + 1}>${cleanText(heading[2])}</h${level + 1}>`); continue; }
      const bullet = line.match(/^\s*[-*]\s+(.+)$/);
      if (bullet) { flushParagraph(); list.push(bullet[1]); continue; }
      if (!line.trim()) { flushParagraph(); flushList(); continue; }
      flushList(); paragraph.push(line.trim());
    }
    if (inCode) html.push(`<pre><code>${esc(code.join("\n"))}</code></pre>`);
    flushParagraph(); flushList();
    return html.join("\n");
  }

  function readLink(item) { return `<a href="${articleHref(item)}">Read ${esc(publicationName(item.publication))}</a>`; }
  function card(item, size = "sm") {
    const tags = (item.tags || []).slice(0, 3).map((tag) => `<li>${esc(tag)}</li>`).join("");
    const no = item.issue ? ` &middot; No. ${esc(item.issue)}` : "";
    const search = esc([item.title, item.dek, ...(item.tags || []), publicationName(item.publication)].join(" ").toLowerCase());
    const image = size === "lg" && item.metadata?.image ? `<span class="ecard__img reveal-img"><img src="/asset/img/${encodeURIComponent(item.metadata.image)}" alt="" loading="lazy"></span>` : "";
    return `<a class="ecard ecard--${size} ecard--${esc(item.publication)} glass-hover" href="${articleHref(item)}" data-kind="${esc(item.publication)}" data-search="${search}">${image}<span class="ecard__body"><span class="ecard__kicker">${esc(publicationName(item.publication))}${no}</span><strong class="ecard__title">${esc(item.title)}</strong><span class="ecard__dek">${esc(item.dek)}</span><span class="ecard__foot"><time datetime="${esc(item.published_on || "")}">${esc(dateLabel(item.published_on))}</time><ul class="tags">${tags}</ul></span><span class="ecard__go">Read<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></span></a>`;
  }

  function archiveItem(item) {
    const tags = (item.tags || []).map((tag) => `<li>${esc(tag)}</li>`).join("");
    return `<li><a href="${articleHref(item)}"><span class="arch__no">${item.issue ? `No. ${esc(item.issue)}` : ""}</span><time datetime="${esc(item.published_on || "")}">${esc(dateLabel(item.published_on))}</time><span class="arch__main"><strong>${esc(item.title)}</strong><span>${esc(item.dek)}</span><ul class="tags">${tags}</ul></span><span class="arch__go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a></li>`;
  }

  function updateArchives(publications) {
    document.querySelectorAll("[data-cms-archive]").forEach((container) => {
      const items = publications.filter((item) => item.publication === container.dataset.cmsArchive);
      if (items.length) container.outerHTML = `<ol class="archive" data-cms-archive="${esc(container.dataset.cmsArchive)}">${items.map(archiveItem).join("")}</ol>`;
    });
    const list = document.querySelector("[data-cms-insights-list]");
    if (list && publications.length) list.innerHTML = publications.map((item) => card(item, item.publication === "beyond-the-model" ? "lg" : "sm")).join("");
    const home = document.querySelector("[data-cms-home-insights]");
    if (home && publications.length) {
      const btm = publications.find((item) => item.publication === "beyond-the-model");
      const cs = publications.filter((item) => item.publication === "clear-signal").slice(0, 3);
      const feature = btm || cs.shift();
      const rest = [...cs, ...publications.filter((item) => item !== feature && item.publication !== "clear-signal").slice(0, 2)];
      home.outerHTML = `<div class="insight-grid" data-cms-home-insights>${feature ? card(feature, "lg") : ""}<div class="insight-side">${rest.map((item) => card(item)).join("")}</div></div>`;
    }
    const latest = publications.find((item) => item.publication === "clear-signal");
    if (latest) {
      document.querySelectorAll("[data-cms-latest-clear]").forEach((chip) => {
        const panel = chip.querySelector(".cschip__panel");
        if (panel) panel.innerHTML = `<span class="cschip__label"><i class="dot"></i>Clear Signal${latest.issue ? ` &middot; No. ${esc(latest.issue)}` : ""}${latest.published_on ? ` &middot; ${esc(dateLabel(latest.published_on))}` : ""}</span><strong class="cschip__title">${esc(latest.title)}</strong><p class="cschip__dek">${esc(latest.dek)}</p><div class="cschip__links"><a class="btn btn--ember btn--sm" href="${articleHref(latest)}">Read the brief</a><a class="btn btn--glass btn--sm" href="/clear-signal/#subscribe">Subscribe free</a></div>`;
        const label = chip.querySelector(".cschip__btn span"); if (label) label.textContent = `${latest.title} � New Clear Signal`;
      });
    }
  }

  function tone(item) {
    if (item.direction === "flat") return "flat";
    return item.direction === item.good_direction ? "pos" : "neg";
  }
  function directionIcon(direction) {
    const paths = { up: "M12 19V5M6 11l6-6 6 6", down: "M12 5v14M6 13l6 6 6-6", flat: "M5 12h14" };
    return `<svg class="dir dir--${esc(direction)}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[direction] || paths.flat}"/></svg>`;
  }
  function sparkline(series, width = 220, height = 56, className = "spark", fill = true) {
    const nums = (series || []).map(Number).filter(Number.isFinite); if (!nums.length) return "";
    const low = Math.min(...nums), high = Math.max(...nums), span = high - low || 1, pad = 4;
    const points = nums.map((value, index) => [pad + (width - 2 * pad) * index / Math.max(1, nums.length - 1), pad + (height - 2 * pad) * (1 - (value - low) / span)]);
    const path = `M${points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" L")}`;
    const [lastX, lastY] = points.at(-1); const area = `${path} L${lastX.toFixed(1)},${height} L${points[0][0].toFixed(1)},${height} Z`;
    return `<svg class="${className}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">${fill ? `<path class="spark__area" d="${area}"/>` : ""}<path class="spark__line" d="${path}" pathLength="1"/><circle class="spark__dot" cx="${lastX.toFixed(1)}" cy="${lastY.toFixed(1)}" r="3.2"/></svg>`;
  }
  function updateIndicators(items) {
    if (!items.length) return;
    const itemByKey = new Map(items.map((item) => [item.key, item]));
    document.querySelectorAll("[data-cms-ticker]").forEach((ticker) => {
      const lis = items.map((item) => `<li class="t-${tone(item)}"><span>${esc(item.label)}</span><b>${esc(item.value)}</b>${directionIcon(item.direction)}<em>${esc(item.as_of)}</em></li>`).join("");
      const lists = ticker.querySelectorAll(".signal__track ul"); lists.forEach((ul) => { ul.innerHTML = lis; });
    });
    document.querySelectorAll("[data-cms-indicators]").forEach((board) => {
      board.innerHTML = items.map((item, index) => `<article class="tile glass glass-hover t-${tone(item)}${index === 0 ? " tile--big" : ""}" data-tilt data-indicator-key="${esc(item.key)}"><header><span class="tile__label">${esc(item.label)}</span><span class="tile__src">${esc(item.source)}</span></header><p class="tile__value"><span data-scramble>${esc(item.value)}</span>${directionIcon(item.direction)}</p><span class="tile__asof">${esc(item.as_of)}</span>${item.note ? `<span class="tile__note">${esc(item.note)}</span>` : ""}${sparkline(item.series, index === 0 ? 320 : 220, index === 0 ? 90 : 52)}<footer><span>${esc(item.labels?.[0] || "")}</span><span>${esc(item.labels?.at(-1) || "")}</span></footer></article>`).join("");
    });
    document.querySelectorAll("[data-indicator-key]").forEach((widget) => {
      const item = itemByKey.get(widget.dataset.indicatorKey); if (!item || widget.matches("[data-cms-indicators]")) return;
      const label = widget.querySelector(".hw__label"); if (label) label.textContent = item.label;
      const value = widget.querySelector(".hw__value"); if (value) value.textContent = item.value;
      const meta = widget.querySelector(".hw__meta"); if (meta) meta.textContent = item.as_of;
      const axis = widget.querySelector(".hw__axis"); if (axis) axis.innerHTML = `<span>${esc(item.labels?.[0] || "")}</span><span>${esc(item.labels?.at(-1) || "")}</span>`;
    });
  }

  async function renderArticle() {
    const container = document.querySelector("[data-cms-article]"); if (!container) return;
    const params = new URLSearchParams(location.search);
    const publication = params.get("publication"), slug = params.get("slug");
    const title = container.querySelector("[data-article-title]");
    if (!publication || !slug) { title.textContent = "Article not found"; return; }
    try {
      const rows = await getRows("cms_publications", { select: "publication,slug,title,dek,body_markdown,issue,published_on,reading_minutes,tags,metadata,status", status: "eq.published", publication: `eq.${publication}`, slug: `eq.${slug}`, limit: "1" });
      const article = rows[0];
      if (!article) { title.textContent = "This article is unavailable."; return; }
      const name = publicationName(article.publication);
      title.textContent = article.title; document.title = `${article.title} | ${name} | AB Consulting`;
      const desc = document.querySelector('meta[name="description"]'); if (desc) desc.content = article.dek || "Research from AB Consulting.";
      container.querySelector("[data-article-publication]").textContent = name;
      container.querySelector("[data-article-kicker]").textContent = article.issue ? `${name} � No. ${article.issue}` : name;
      const date = container.querySelector("[data-article-date]"); date.textContent = dateLabel(article.published_on); date.dateTime = article.published_on || "";
      container.querySelector("[data-article-dek]").textContent = article.dek || "";
      container.querySelector("[data-article-body]").innerHTML = markdownToHtml(article.body_markdown);
      const canonical = document.querySelector('link[rel="canonical"]'); if (canonical) canonical.href = `${location.origin}${location.pathname}${location.search}`;
    } catch (error) { title.textContent = "We couldn't load this article. Please try again shortly."; console.warn("CMS article could not be loaded", error); }
  }

  async function init() {
    try {
      const [publicationsResult, indicatorsResult] = await Promise.allSettled([
        getRows("cms_publications", { select: "publication,slug,title,dek,issue,published_on,reading_minutes,tags,metadata,status", status: "eq.published", order: "published_on.desc.nullslast" }),
        getRows("cms_indicators", { select: "key,label,value,as_of,direction,good_direction,labels,series,source,note", order: "key.asc" })
      ]);
      if (publicationsResult.status === "fulfilled") updateArchives(publicationsResult.value);
      else console.warn("CMS publications unavailable; keeping the built-in publication content.", publicationsResult.reason);
      if (indicatorsResult.status === "fulfilled") updateIndicators(indicatorsResult.value);
      else console.warn("CMS indicators unavailable; keeping the built-in indicator content.", indicatorsResult.reason);
    } catch (error) { console.warn("CMS content unavailable; keeping the built-in site content.", error); }
    await renderArticle();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else void init();
})();

