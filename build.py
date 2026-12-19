#!/usr/bin/env python3
"""Builds the AB Consulting website.

  python3 build.py              builds the live site into dist/ (published editions only)
  python3 build.py --drafts     also builds editions marked "status: draft", with a draft label
  python3 build.py --out DIR    builds into another folder

Pages live in src/pages. Each starts with a JSON block inside <!--meta ... -->.
Research editions live in content/clear-signal and content/beyond-the-model as .md files.
Every edition becomes its own page, a card on the homepage, a row in its archive
and an item in feed.xml. GitHub Actions runs this script on every push.
No packages beyond Python 3 are needed.
"""
import json, re, shutil, sys, html, os, math
from datetime import date, datetime, timezone
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / "src"
CONTENT = ROOT / "content"
ARGS = sys.argv[1:]
DRAFTS = "--drafts" in ARGS or os.environ.get("ABC_DRAFTS") == "1"
DIST = Path(ARGS[ARGS.index("--out") + 1]) if "--out" in ARGS else ROOT / "dist"
SITE = "https://abconsulting.ng"
BOOKING = "book.html"
FORMSPREE = "https://formspree.io/f/xrppqrej"
VERSION = "20261217k"

MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
ARROW_R = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
CHEVRON = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'
LOGO = (ROOT / "src" / "partials" / "logo.svg").read_text(encoding="utf-8").strip()
ICON = (ROOT / "src" / "partials" / "icon.svg").read_text(encoding="utf-8").strip()

AUTHORS = {
    "Dr Lilian Onose Okpeku": {"role": "Head of Research & Insight", "img": "team-lilian.jpg", "href": "dr-lilian-onose-okpeku.html"},
    "Dr Barnabas Amu": {"role": "Founder & Lead Consultant", "img": "dr-b-studio-closeup-sm.jpg"},
}
PUBS = {
    "clear-signal": {"name": "Clear Signal", "hub": "clear-signal.html", "short": "CS",
                     "desc": "A weekly written brief on the Nigerian economy, published every Friday."},
    "beyond-the-model": {"name": "Beyond the Model", "hub": "beyond-the-model.html", "short": "BTM",
                         "desc": "Our flagship report, founded by Dr Lilian Onose Okpeku, on how people and markets behave behind the numbers."},
}

# ?? Navigation ??
NAV = [
    {"key": "research", "label": "Research &amp; Insight", "type": "mega", "cols": [
        {"head": "Research &amp; Insight", "href": "research.html", "items": [
            ("research", "What we do", "Economic intelligence, policy and market research", "research.html"),
            ("services", "Research services", "Six ways we help you see the economy clearly", "research.html#services"),
            ("commission", "Commission a study", "Surveys, sector studies and impact evaluation", "contact.html?interest=research"),
            ("lilian", "Dr Lilian Onose Okpeku", "Head of Research &amp; Insight", "dr-lilian-onose-okpeku.html"),
        ]},
        {"head": "Publications", "href": "insights.html", "dark": True, "items": [
            ("btm", "Beyond the Model", "Our flagship report on behaviour behind the numbers", "beyond-the-model.html"),
            ("cs", "Clear Signal", "The weekly brief on the Nigerian economy", "clear-signal.html"),
            ("insights", "All insights", "Every edition in one place", "insights.html"),
        ]},
    ]},
    {"key": "advisory", "label": "Advisory &amp; Development", "type": "sub", "items": [
        ("advisory", "Overview", "How we strengthen leaders and organisations", "advisory.html"),
        ("dear-ceo", "Dear CEO", "Short leadership notes for business leaders", "advisory.html#dear-ceo"),
        ("training", "Corporate Training &amp; Development", "Surveys, diagnostics, training and retreats", "corporate-training.html"),
        ("coaching", "Executive Leadership Coaching", "For CEOs, the C-suite and senior executives", "executive-coaching.html"),
        ("consulting", "Business Consulting", "Find the gaps in performance and close them", "business-consulting.html"),
        ("development", "Business Development", "Models, valuation, accounting and staffing for new ventures", "business-development.html"),
        ("retreats", "Corporate and team retreats", "Facilitated time away for your people", "corporate-retreats.html"),
    ]},
    {"key": "better", "label": "Becoming Better", "type": "mega", "cols": [
        {"head": "Becoming Better with Dr B", "href": "becoming-better.html", "items": [
            ("clarity", "One on One Clarity Session", "A focused conversation with Dr B", "clarity-session.html"),
            ("pap", "Personal Accountability Program", "Thirty days built around one goal of yours", "personal-accountability-program.html"),
            ("cap", "Community Accountability Program", "A quarterly thirty-day challenge with a cohort", "community-accountability-program.html"),
        ]},
        {"head": "Community", "href": "community.html", "dark": True, "items": [
            ("community", "Community and lectures", "The monthly lecture series and WhatsApp community", "community.html"),
            ("scorecard", "Consistency Scorecard", "Eighteen questions, one score, a plan", "scorecard.html"),
            ("framework", "The BETTER Framework", "Six steps behind Dr B's work", "better-framework.html"),
            ("newsletter", "Becoming Better This Weekend", "Dr B's Friday letter", "newsletter.html"),
        ]},
    ]},
    {"key": "about", "label": "About", "type": "sub", "items": [
        ("about", "About AB Consulting", "Purpose, values and how we work", "about.html"),
        ("serve", "Who we serve", "The people and organisations we support", "about.html#who-we-serve"),
        ("careers", "Careers", "Build work that moves people forward", "careers.html"),
        ("approach", "Our approach: the 3 Cs", "Clarity, Connection, Commitment", "about.html#approach"),
        ("why", "Why AB Consulting", "Six reasons to work with us", "about.html#why"),
        ("team", "Our team", "The people behind the work", "about.html#team"),
        ("stories", "Client stories", "What people say after working with us", "testimonials.html"),
        ("work", "Speaking and media kit", "Invite Dr B, download bios and photos", "work-with-dr-b.html"),
        ("faq", "Questions", "Answers to what people ask most", "faq.html"),
    ]},
]

TICKER_ITEMS = ["Research &amp; Insight", "Gas Aggregation Company Nigeria", "Beyond the Model", "Nursing and Midwifery Council of Nigeria", "Clear Signal, every Friday", "National Emergency Management Agency", "Advisory &amp; Development", "Kingdom Business School", "BudgIT", "Becoming Better with Dr B", "Nigerian Economic Summit Group", "1,000+ people trained"]
THREE_CS = """<section class="section section--deep on-dark threec-sec" id="approach">
  <div class="container">
    <div class="section-head section-head--split">
      <div>
        <span class="label">Our approach</span>
        <h2>The 3 Cs</h2>
      </div>
      <p class="threec-sec__intro">Every engagement works on mindset first, is shaped around the client in front of us, and is tracked against real results. There are no generic solutions.</p>
    </div>
    <ol class="threec">
      <li class="threec__item glass"><span class="threec__no">01</span><span class="threec__ring" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="9"/><path d="M24 4v8M24 36v8M4 24h8M36 24h8"/></svg></span><h3>Clarity</h3><p>Knowing where you are going, what is in the way and the path forward.</p><b>Clarity is a decision.</b></li>
      <li class="threec__item glass"><span class="threec__no">02</span><span class="threec__ring" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="16" cy="24" r="9"/><circle cx="32" cy="24" r="9"/></svg></span><h3>Connection</h3><p>How people communicate, work together and support each other under pressure.</p><b>Less friction, more performance.</b></li>
      <li class="threec__item glass"><span class="threec__no">03</span><span class="threec__ring" aria-hidden="true"><svg viewBox="0 0 48 48"><rect x="8" y="30" width="8" height="10" rx="2"/><rect x="20" y="20" width="8" height="20" rx="2"/><rect x="32" y="8" width="8" height="32" rx="2"/></svg></span><h3>Commitment</h3><p>The habits, structures and accountability that turn intention into action.</p><b>Commitment is a system.</b></li>
    </ol>
  </div>
</section>"""

ORGS = [
    ("GACN", "Gas Aggregation Company Nigeria", "logo-gacn.png"),
    ("NMCN", "Nursing and Midwifery Council of Nigeria", "logo-nmcn.png"),
    ("NEMA", "National Emergency Management Agency", "logo-nema.png"),
    ("KBS Academy", "Kingdom Business School", "logo-kbs.png"),
    ("BudgIT", "BudgIT Foundation", "logo-budgit.png"),
    ("NESG", "Nigerian Economic Summit Group", "logo-nesg.png"),
]
COUNTERS = [("7", "+", "Years developing people"), ("1000", "+", "People trained"), ("7", "+", "Organisations served"), ("6", "", "Monthly lectures in the Becoming Better series")]
LECTURES = [
    ("WhFAOCErNYs", "October 2026", "Compound Effect", "https://www.youtube.com/live/WhFAOCErNYs"),
    ("B-c87_eANTY", "September 2026", "No Excuses", "https://www.youtube.com/live/B-c87_eANTY"),
    ("heluvFRGSW4", "August 2026", "Lessons From A Recovering Procrastinator", "https://www.youtube.com/live/heluvFRGSW4"),
]
SOCIAL = [
    ("Instagram", "https://www.instagram.com/abconsulting.ng/", '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6"/>'),
    ("LinkedIn", "https://www.linkedin.com/in/barnabasamu", '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7.5 10.5v6M7.5 7.5v.01M11.5 16.5v-6M11.5 13a2.5 2.5 0 0 1 5 0v3.5"/>'),
    ("YouTube", "https://youtube.com/@drbarnabasamu", '<rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z"/>'),
    ("TikTok", "https://www.tiktok.com/@drbarnabas", '<path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/>'),
]


def esc(s):
    return html.escape(str(s), quote=True)


def nice_date(d):
    return f"{d.day} {MONTHS[d.month - 1]} {d.year}"


# ?? Small Markdown reader for editions ??
def inline(t):
    t = esc(t).replace("&#x27;", "&rsquo;").replace("'", "&rsquo;")
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?!\w)", r"<em>\1</em>", t)
    t = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", lambda m: f'<a href="{m.group(2)}"' + (' target="_blank" rel="noopener"' if m.group(2).startswith("http") else "") + f'>{m.group(1)}</a>', t)
    return t


def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def markdown(text, chart_counter):
    lines = text.strip("\n").split("\n")
    out, i, toc = [], 0, []
    while i < len(lines):
        ln = lines[i]
        if not ln.strip():
            i += 1; continue
        if ln.startswith("```chart"):
            block = []
            i += 1
            while i < len(lines) and not lines[i].startswith("```"):
                block.append(lines[i]); i += 1
            i += 1
            chart_counter[0] += 1
            out.append(chart(block, chart_counter[0]))
            continue
        m = re.match(r"(#{2,4})\s+(.*)", ln)
        if m:
            lvl = len(m.group(1)); txt = m.group(2).strip()
            sid = slugify(re.sub(r"^\d+\.\s*", "", txt))
            if lvl == 2:
                toc.append((sid, txt))
            out.append(f'<h{lvl} id="{sid}">{inline(txt)}</h{lvl}>'); i += 1; continue
        if re.match(r"\s*[-*]\s+", ln):
            items = []
            while i < len(lines) and re.match(r"\s*[-*]\s+", lines[i]):
                items.append(re.sub(r"^\s*[-*]\s+", "", lines[i])); i += 1
            out.append("<ul>" + "".join(f"<li>{inline(x)}</li>" for x in items) + "</ul>"); continue
        if re.match(r"\s*\d+\.\s+", ln):
            items = []
            while i < len(lines) and re.match(r"\s*\d+\.\s+", lines[i]):
                items.append(re.sub(r"^\s*\d+\.\s+", "", lines[i])); i += 1
            out.append("<ol>" + "".join(f"<li>{inline(x)}</li>" for x in items) + "</ol>"); continue
        if ln.startswith(">"):
            q = []
            while i < len(lines) and lines[i].startswith(">"):
                q.append(lines[i].lstrip("> ")); i += 1
            out.append(f'<blockquote><p>{inline(" ".join(q))}</p></blockquote>'); continue
        para = []
        while i < len(lines) and lines[i].strip() and not re.match(r"(#{2,4}\s|```|\s*[-*]\s+|\s*\d+\.\s+|>)", lines[i]):
            para.append(lines[i].strip()); i += 1
        out.append(f"<p>{inline(' '.join(para))}</p>")
    return "\n".join(out), toc


# ?? Charts drawn as SVG at build time ??
def num(v):
    return float(str(v).replace(",", "").strip())


def fmt(v, unit=""):
    a = abs(v)
    if a >= 1000:
        s = f"{v:,.0f}"
    elif a >= 100:
        s = f"{v:,.1f}".rstrip("0").rstrip(".")
    else:
        s = f"{v:.2f}".rstrip("0").rstrip(".")
    if unit in ("%",):
        return s + "%"
    if unit in ("?", "$"):
        return unit + s
    return s


def nice_ticks(lo, hi, n=5):
    if hi == lo:
        hi = lo + 1
    span = hi - lo
    raw = span / n
    mag = 10 ** math.floor(math.log10(raw))
    step = min((s * mag for s in (1, 2, 2.5, 5, 10) if s * mag >= raw), default=10 * mag)
    start = math.floor(lo / step) * step
    end = math.ceil(hi / step) * step
    ticks, t = [], start
    while t <= end + step * 0.001:
        ticks.append(round(t, 6)); t += step
    return ticks


def chart(block, idx):
    spec = {"series": []}
    for ln in block:
        if ":" not in ln:
            continue
        k, v = ln.split(":", 1)
        k, v = k.strip().lower(), v.strip()
        if k == "series":
            name, vals = v.split("|", 1)
            spec["series"].append((name.strip(), [num(x) for x in vals.split(",")]))
        else:
            spec[k] = v
    kind = spec.get("type", "line")
    unit = spec.get("unit", "")
    labels = [x.strip() for x in spec.get("labels", "").split(",")]
    series = spec["series"]
    W, H, L, R, T, B = 720, 360, 64, 24, 30, 56
    pw, ph = W - L - R, H - T - B
    allv = [v for _, vals in series for v in vals]
    lo, hi = min(allv), max(allv)
    if kind == "bar":
        lo = min(0, lo)
        hi = hi * 1.12
    else:
        pad = (hi - lo) * 0.18 or abs(hi) * 0.1 or 1
        lo, hi = lo - pad, hi + pad
    ticks = nice_ticks(lo, hi)
    lo, hi = ticks[0], ticks[-1]

    def y(v):
        return T + ph - (v - lo) / (hi - lo) * ph

    n = len(labels)
    g = []
    for t in ticks:
        g.append(f'<line class="ch-grid" x1="{L}" x2="{W - R}" y1="{y(t):.1f}" y2="{y(t):.1f}"/>'
                 f'<text class="ch-tick" x="{L - 10}" y="{y(t) + 4:.1f}" text-anchor="end">{esc(fmt(t, unit))}</text>')
    marks = []
    if kind == "bar":
        group = pw / n
        k = len(series)
        bw = min(64, group * 0.62 / k)
        for si, (name, vals) in enumerate(series):
            for li, v in enumerate(vals):
                x = L + group * li + (group - bw * k) / 2 + bw * si
                y0, y1 = y(max(v, 0)), y(min(v, 0))
                marks.append(f'<rect class="ch-bar s{si}" x="{x:.1f}" y="{y0:.1f}" width="{bw - 4:.1f}" height="{max(1, y1 - y0):.1f}" style="--i:{li * k + si}"/>'
                             f'<text class="ch-val s{si}" x="{x + (bw - 4) / 2:.1f}" y="{y0 - 8:.1f}" text-anchor="middle" style="--i:{li * k + si}">{esc(fmt(v, unit))}</text>')
        xs = [L + group * (li + 0.5) for li in range(n)]
    else:
        step_x = pw / max(1, n - 1)
        xs = [L + step_x * li for li in range(n)]
        for si, (name, vals) in enumerate(series):
            pts = [(xs[li], y(v)) for li, v in enumerate(vals)]
            if kind == "step":
                d = f"M{pts[0][0]:.1f},{pts[0][1]:.1f}"
                for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
                    d += f" H{x1:.1f} V{y1:.1f}"
            else:
                d = "M" + " L".join(f"{x:.1f},{yy:.1f}" for x, yy in pts)
            area = d + f" L{pts[-1][0]:.1f},{T + ph} L{pts[0][0]:.1f},{T + ph} Z"
            if len(series) == 1:
                marks.append(f'<path class="ch-area s{si}" d="{area}"/>')
            marks.append(f'<path class="ch-line s{si}" d="{d}" pathLength="1"/>')
            show_all = n <= 7
            for li, (x, yy) in enumerate(pts):
                last = li == len(pts) - 1
                changed = kind == "step" and li > 0 and vals[li] != vals[li - 1]
                marks.append(f'<circle class="ch-dot s{si}{" is-last" if last else ""}" cx="{x:.1f}" cy="{yy:.1f}" r="{5 if last else 3.5}" style="--i:{li}"/>')
                if show_all or last or li == 0 or changed:
                    marks.append(f'<text class="ch-val s{si}" x="{x:.1f}" y="{yy - 12:.1f}" text-anchor="middle" style="--i:{li}">{esc(fmt(vals[li], unit))}</text>')
    xl = "".join(f'<text class="ch-x" x="{x:.1f}" y="{H - B + 24}" text-anchor="middle">{esc(lab)}</text>' for x, lab in zip(xs, labels))
    legend = ""
    if len(series) > 1:
        legend = '<div class="chart__legend">' + "".join(f'<span class="s{si}"><i></i>{esc(nm)}</span>' for si, (nm, _) in enumerate(series)) + "</div>"
    title = spec.get("title", "")
    table = ('<table class="visually-hidden"><caption>' + esc(title) + "</caption><tr><th>Period</th>" + "".join(f"<th>{esc(nm)}</th>" for nm, _ in series) + "</tr>"
             + "".join("<tr><td>" + esc(lab) + "</td>" + "".join(f"<td>{esc(fmt(vals[i], unit))}</td>" for _, vals in series) + "</tr>" for i, lab in enumerate(labels)) + "</table>")
    note = f'<p class="chart__note">{inline(spec["note"])}</p>' if spec.get("note") else ""
    src = f'<p class="chart__src">Source: {inline(spec["source"])}</p>' if spec.get("source") else ""
    return (f'<figure class="chart chart--{kind}" data-chart><div class="chart__head"><span class="chart__num">Figure {idx}</span>'
            f'<figcaption class="chart__title">{esc(title)}</figcaption>{legend}</div>'
            f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="{esc(title)}" preserveAspectRatio="xMidYMid meet">'
            f'<g class="ch-axes">{"".join(g)}<line class="ch-base" x1="{L}" x2="{W - R}" y1="{T + ph}" y2="{T + ph}"/></g>'
            f'<g class="ch-marks">{"".join(marks)}</g>{xl}</svg>{table}{note}{src}</figure>')


# ?? Editions ??
def read_edition(path, kind):
    raw = path.read_text(encoding="utf-8")
    m = re.match(r"---\s*\n(.*?)\n---\s*\n", raw, re.S)
    if not m:
        raise SystemExit(f"{path}: the file must start with a --- block")
    meta = {"figures": [], "kind": kind}
    for ln in m.group(1).split("\n"):
        if ":" not in ln:
            continue
        k, v = ln.split(":", 1)
        k, v = k.strip().lower(), v.strip()
        if k == "figure":
            parts = [p.strip() for p in v.split("|")] + ["", "", "", ""]
            meta["figures"].append({"label": parts[0], "value": parts[1], "when": parts[2], "dir": parts[3] or "flat"})
        else:
            meta[k] = v
    for need in ("title", "date", "dek"):
        if not meta.get(need):
            raise SystemExit(f"{path.name}: add a '{need}:' line to the top block")
    try:
        meta["d"] = date.fromisoformat(meta["date"])
    except ValueError:
        raise SystemExit(f"{path.name}: date must look like 2026-11-13")
    body = raw[m.end():]
    meta["status"] = meta.get("status", "draft").lower()
    meta["slug"] = re.sub(r"^\d{4}-\d{2}-\d{2}-", "", path.stem)
    meta["file"] = f"{kind}-{meta['slug']}.html"
    meta["tags"] = [t.strip() for t in meta.get("tags", "").split(",") if t.strip()]
    counter = [0]
    meta["html"], meta["toc"] = markdown(body, counter)
    words = len(re.findall(r"\w+", body))
    meta.setdefault("reading", f"{max(2, round(words / 220))} min read")
    meta["pub"] = PUBS[kind]
    return meta


def load_editions():
    eds = []
    for kind in PUBS:
        folder = CONTENT / kind
        if not folder.exists():
            continue
        for p in sorted(folder.glob("*.md")):
            if p.name.startswith("_"):
                continue
            e = read_edition(p, kind)
            if e["status"] == "published" or DRAFTS:
                eds.append(e)
    eds.sort(key=lambda e: (e["d"], e["kind"] == "beyond-the-model"), reverse=True)
    return eds


def arrow(direction):
    paths = {"up": "M12 19V5M6 11l6-6 6 6", "down": "M12 5v14M6 13l6 6 6-6", "flat": "M5 12h14"}
    return f'<svg class="dir dir--{direction}" viewBox="0 0 24 24" aria-hidden="true"><path d="{paths.get(direction, paths["flat"])}"/></svg>'


def draft_badge(e):
    return '<span class="draft-badge">Draft for review</span>' if e["status"] != "published" else ""


def kpis(e):
    if not e["figures"]:
        return ""
    cells = "".join(
        f'<div class="kpi"><span class="kpi__label">{esc(f["label"])}</span><span class="kpi__value" data-scramble>{esc(f["value"])}</span>'
        f'<span class="kpi__when">{arrow(f["dir"])}{esc(f["when"])}</span></div>' for f in e["figures"])
    return f'<div class="kpis">{cells}</div>'


def byline(e, light=False):
    a = e.get("author", "AB Consulting Research")
    info = AUTHORS.get(a, {})
    role = e.get("role") or info.get("role", "Research & Insight")
    img = f'<img src="asset/img/{info["img"]}" alt="" width="48" height="48">' if info.get("img") else f'<span class="byline__init">{esc(a[:1])}</span>'
    return (f'<div class="byline"><span class="byline__img">{img}</span><span><strong>{esc(a)}</strong>'
            f'<span>{esc(role)}</span></span><span class="byline__meta"><time datetime="{e["date"]}">{nice_date(e["d"])}</time><span>{esc(e["reading"])}</span></span></div>')


def edition_card(e, size="sm"):
    img = ""
    cover_copy = ""
    if e["kind"] == "beyond-the-model" and e.get("image"):
        subtitle = esc(e.get("subtitle") or e.get("dek", ""))
        img = (f'<span class="ecard__img ecard__cover"><img src="asset/img/{e["image"]}" alt="" loading="lazy">'
               f'<span class="ecard__cover-copy"><strong>{esc(e["title"])}</strong><small>{subtitle}</small></span></span>')
    else:
        cover_copy = f'<strong class="ecard__title">{esc(e["title"])}</strong><span class="ecard__dek">{esc(e["dek"])}</span>'
    tags = "".join(f"<li>{esc(t)}</li>" for t in e["tags"][:3])
    no = f' &middot; No. {esc(e["issue"])}' if e.get("issue") else ""
    hay = esc(" ".join([e["title"], e["dek"], " ".join(e["tags"]), e["pub"]["name"]]).lower())
    return (f'<a class="ecard ecard--{size} ecard--{e["kind"]} glass-hover" href="{e["file"]}" data-kind="{e["kind"]}" data-search="{hay}">{img}'
            f'<span class="ecard__body"><span class="ecard__kicker">{e["pub"]["name"]}{no}{draft_badge(e)}</span>'
            f'{cover_copy}'
            f'<span class="ecard__foot"><time datetime="{e["date"]}">{nice_date(e["d"])}</time><ul class="tags">{tags}</ul></span>'
            f'<span class="ecard__go">Read{ARROW_R}</span></span></a>')


def home_insights(eds):
    btm = [e for e in eds if e["kind"] == "beyond-the-model"]
    cs = [e for e in eds if e["kind"] == "clear-signal"]
    if not eds:
        return ('<div class="empty" data-cms-home-insights><strong>The first editions are on their way.</strong>'
                '<p>Clear Signal publishes every Friday. Subscribe and the first brief lands in your inbox the day it goes out.</p>'
                '<a class="btn btn--red" href="clear-signal.html#subscribe">Subscribe to Clear Signal</a></div>')
    feature = edition_card(btm[0] if btm else cs[0], "lg")
    rest = [e for e in cs if not (not btm and e is cs[0])][:3]
    side = "".join(edition_card(e) for e in rest)
    return f'<div class="insight-grid" data-cms-home-insights>{feature}<div class="insight-side">{side}</div></div>'


def signal_bar(eds):
    seen, items = set(), []
    for e in eds:
        for f in e["figures"]:
            key = f["label"].lower()
            if key in seen:
                continue
            seen.add(key)
            items.append(f'<li><span>{esc(f["label"])}</span><b>{esc(f["value"])}</b>{arrow(f["dir"])}<em>{esc(f["when"])}</em></li>')
    if not items:
        return ""
    li = "".join(items[:10])
    return (f'<section class="signal" aria-label="Latest economic indicators from Clear Signal"><a class="signal__tag" href="clear-signal.html">'
            f'<i aria-hidden="true"></i>Clear Signal</a><div class="signal__track"><ul>{li}</ul><ul aria-hidden="true">{li}</ul></div></section>')


def archive(eds, kind):
    rows = [e for e in eds if e["kind"] == kind]
    if not rows:
        return (f'<div class="empty" data-cms-archive="{kind}"><strong>No editions yet.</strong><p>The first edition publishes soon. '
                'Subscribe to Clear Signal and you will hear the day it does.</p></div>')
    out = []
    for e in rows:
        tags = "".join(f"<li>{esc(t)}</li>" for t in e["tags"])
        out.append(f'<li><a href="{e["file"]}"><span class="arch__no">{("No. " + esc(e["issue"])) if e.get("issue") else ""}</span>'
                   f'<time datetime="{e["date"]}">{nice_date(e["d"])}</time><span class="arch__main"><strong>{esc(e["title"])}{draft_badge(e)}</strong>'
                   f'<span>{esc(e["dek"])}</span><ul class="tags">{tags}</ul></span><span class="arch__go">{ARROW_R}</span></a></li>')
    return f'<ol class="archive" data-cms-archive="{kind}">{"".join(out)}</ol>'


def insights_all(eds):
    if not eds:
        return home_insights(eds)
    tags = sorted({t for e in eds for t in e["tags"]})
    filt = ('<div class="search glass"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>'
            '<label class="visually-hidden" for="insight-q">Search insights</label><input id="insight-q" type="search" placeholder="Search inflation, naira, policy rate..." data-insight-q autocomplete="off">'
            '<span class="search__count" data-insight-count aria-live="polite"></span></div>'
            '<div class="filters" role="group" aria-label="Filter insights">'
            '<button type="button" aria-pressed="true" data-filter="all">All</button>'
            '<button type="button" aria-pressed="false" data-filter="beyond-the-model">Beyond the Model</button>'
            '<button type="button" aria-pressed="false" data-filter="clear-signal">Clear Signal</button></div>')
    cards = "".join(edition_card(e, "lg" if e["kind"] == "beyond-the-model" else "sm") for e in eds)
    return f'{filt}<div class="insight-list" data-insight-list data-cms-insights-list>{cards}</div>'


def subscribe_box(source):
    return f'''<form class="subscribe glass" action="{FORMSPREE}" method="POST" data-subscribe>
  <input type="hidden" name="form_type" value="clear-signal-subscribe">
  <input type="hidden" name="_subject" value="New Clear Signal subscriber">
  <input type="hidden" name="source" value="{esc(source)}">
  <input type="text" name="_gotcha" tabindex="-1" autocomplete="off" class="visually-hidden" aria-hidden="true">
  <div class="subscribe__copy"><span class="label">Stay in the loop</span><h2>The week&rsquo;s economy, in five minutes</h2><p>Clear Signal lands every Friday. One written brief from Dr Lilian Onose Okpeku and the Research &amp; Insight team. Free.</p></div>
  <div class="subscribe__fields"><label class="visually-hidden" for="sub-{esc(source)}">Email address</label>
  <input id="sub-{esc(source)}" type="email" name="email" required placeholder="Your email address" autocomplete="email">
  <button class="btn btn--red" type="submit">Subscribe</button>
  <p class="subscribe__msg" data-subscribe-msg role="status"></p></div>
</form>'''


def edition_page(e, eds):
    is_btm = e["kind"] == "beyond-the-model"
    pub = e["pub"]
    toc = ""
    if e["toc"]:
        toc = '<nav class="toc" aria-label="In this edition"><span>In this edition</span><ol>' + "".join(f'<li><a href="#{sid}">{inline(t)}</a></li>' for sid, t in e["toc"]) + "</ol></nav>"
    url = f"{SITE}/{e['file']}"
    share = (f'<div class="share"><span>Share</span>'
             f'<a href="https://www.linkedin.com/sharing/share-offsite/?url={url}" target="_blank" rel="noopener">LinkedIn</a>'
             f'<a href="https://twitter.com/intent/tweet?url={url}&amp;text={esc(e["title"])}" target="_blank" rel="noopener">X</a>'
             f'<a href="https://wa.me/?text={esc(e["title"])}%20{url}" target="_blank" rel="noopener">WhatsApp</a>'
             f'<button type="button" data-copy-link="{url}">Copy link</button></div>')
    more = [x for x in eds if x is not e][:3]
    more_html = ""
    if more:
        more_html = ('<section class="section section--paper"><div class="container"><div class="section-head section-head--split"><div><span class="label">Keep reading</span>'
                     '<h2>More from Research &amp; Insight</h2></div><a class="text-link" href="insights.html">All insights</a></div>'
                     f'<div class="insight-row">{"".join(edition_card(x) for x in more)}</div></div></section>')
    hero_img = ""
    if is_btm and e.get("image"):
        hero_img = f'<div class="ed-hero__img"><img src="asset/img/{e["image"]}" alt="" fetchpriority="high"></div>'
    sub = f'<p class="ed-hero__sub">{esc(e["subtitle"])}</p>' if e.get("subtitle") else ""
    draft = ""
    if e["status"] != "published":
        draft = '<div class="draft-bar" role="note"><strong>Draft for review.</strong> This edition is waiting for sign-off from Research &amp; Insight. It will not appear on the live site until its status is set to published.</div>'
    no = f'No. {esc(e["issue"])}' if e.get("issue") else ""
    body = f'''<div class="progress" aria-hidden="true"><i data-progress></i></div>
{draft}
<article class="ed ed--{e["kind"]}">
  <header class="ed-hero{" ed-hero--dark on-dark" if is_btm else ""}">
    {hero_img}
    <div class="container ed-hero__inner">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="insights.html">Insights</a><span aria-hidden="true">/</span><a href="{pub["hub"]}">{pub["name"]}</a></nav>
      <p class="ed-hero__kicker"><span class="pubmark pubmark--{e["kind"]}">{pub["name"]}</span><span>{no}</span></p>
      <h1>{esc(e["title"])}</h1>
      {sub}
      <p class="ed-hero__dek">{esc(e["dek"])}</p>
      {byline(e)}
    </div>
  </header>
  <div class="container">{kpis(e)}</div>
  <div class="container ed-body">
    <aside class="ed-aside">{toc}{share}</aside>
    <div class="prose ed-prose">{e["html"]}
      <div class="ed-end">{share}<p class="fine">Clear Signal and Beyond the Model are produced by the Research &amp; Insight unit of AB Consulting. Our analysis is independent. Figures are drawn from the official sources listed in each edition. Nothing here is investment advice.</p></div>
    </div>
  </div>
</article>
<section class="section section--tight"><div class="container">{subscribe_box(e["file"])}</div></section>
{more_html}'''
    meta = {"title": e["title"] + f" | {pub['name']}", "description": e["dek"], "nav": "research",
            "sub": "btm" if is_btm else "cs", "og_image": e.get("image", "team-lilian.jpg"), "noindex": e["status"] != "published",
            "jsonld": {"@context": "https://schema.org", "@type": "Report" if is_btm else "NewsArticle", "headline": e["title"],
                       "datePublished": e["date"], "description": e["dek"],
                       "author": {"@type": "Person", "name": e.get("author", "AB Consulting")},
                       "publisher": {"@type": "Organization", "name": "AB Consulting", "logo": {"@type": "ImageObject", "url": f"{SITE}/asset/brand/icon-512.png"}},
                       "isPartOf": {"@type": "Periodical", "name": pub["name"]}}}
    return meta, body


# ?? Shared fragments ??
def lectures():
    play = '<span class="lecture__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z"/></svg></span>'
    cards = "".join(
        f'<a class="lecture" href="{url}" target="_blank" rel="noopener">'
        f'<span class="lecture__thumb"><span class="lecture__fallback">{title}</span>'
        f'<img src="https://i.ytimg.com/vi/{vid}/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()">{play}</span>'
        f'<span class="lecture__meta"><span class="lecture__month">{month} lecture</span><span class="lecture__title">{title}</span></span></a>'
        for vid, month, title, url in LECTURES)
    return f'<div class="lectures">{cards}</div>'


def ticker():
    li = "".join(f"<li>{t}</li>" for t in TICKER_ITEMS)
    return (f'<section class="ticker" aria-label="What we do and who we have worked with"><div class="ticker__track">'
            f'<ul class="ticker__list">{li}</ul><ul class="ticker__list" aria-hidden="true">{li}</ul></div></section>')


def orgs():
    def mark(a, b, logo):
        return f'<img src="asset/img/{logo}" alt="{b} logo" loading="lazy">' if logo else f'<i class="org__mono" aria-hidden="true">{a[:2] if a != "BudgIT" else "B"}</i>'
    cells = "".join(f'<div class="org"><span class="org__logo">{mark(a, b, logo)}</span><strong>{a}</strong><span>{b}</span></div>' for a, b, logo in ORGS)
    return f'<div class="orgs">{cells}</div>'


def counters():
    def n(v, l):
        return f'<span class="count" data-lecture-count>{v}</span>' if "lectures" in l else f'<span class="count">{int(v):,}</span>'
    cells = "".join(f'<div class="counter"><span class="counter__num">{n(v, l)}<em>{plus}</em></span><span class="counter__label">{l}</span></div>' for v, plus, l in COUNTERS)
    return f'<div class="counters">{cells}</div>'


def social_list(extra_class=""):
    items = "".join(f'<li><a href="{u}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true">{p}</svg>{nm}</a></li>' for nm, u, p in SOCIAL)
    return f'<ul class="social {extra_class}">{items}</ul>'


def tally(title, done, modes, caption):
    done = int(done)
    modes = modes.split(",") if modes else []
    cls = "tally" + "".join(f" tally--{m}" for m in modes if m in ("flat", "dark"))
    live = ' data-tally-live' if "live" in modes else ""
    cells = "".join(f'<li class="tally__day{" is-done" if i < done else ""}"></li>' for i in range(30))
    return (f'<figure class="{cls}"{live} aria-label="{title}: {done} of 30 days marked">'
            f'<figcaption class="tally__title">{title}</figcaption>'
            f'<ul class="tally__grid" aria-hidden="true">{cells}</ul>'
            f'<div class="tally__meta" aria-hidden="true"><span>{caption}</span><span class="tally__count">Day {done} of 30</span></div></figure>')



# ?? Indicators: the live numbers behind the homepage dashboard ??
def load_indicators():
    p = CONTENT / "indicators.json"
    if not p.exists():
        return []
    data = json.loads(p.read_text(encoding="utf-8"))
    return data.get("indicators", [])


def sparkline(series, w=220, h=56, cls="spark", fill=True):
    if not series:
        return ""
    lo, hi = min(series), max(series)
    span = (hi - lo) or 1
    pad = 4
    n = len(series)
    pts = [(pad + (w - 2 * pad) * (i / max(1, n - 1)), pad + (h - 2 * pad) * (1 - (v - lo) / span)) for i, v in enumerate(series)]
    d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    area = d + f" L{pts[-1][0]:.1f},{h} L{pts[0][0]:.1f},{h} Z"
    lx, ly = pts[-1]
    a = f'<path class="spark__area" d="{area}"/>' if fill else ""
    return (f'<svg class="{cls}" viewBox="0 0 {w} {h}" preserveAspectRatio="none" aria-hidden="true">{a}'
            f'<path class="spark__line" d="{d}" pathLength="1"/><circle class="spark__dot" cx="{lx:.1f}" cy="{ly:.1f}" r="3.2"/></svg>')


def tone(ind):
    """good: the direction that is good news for this indicator."""
    if ind["dir"] == "flat":
        return "flat"
    return "pos" if ind["dir"] == ind.get("good", "up") else "neg"


def signal_bar(inds, sticky=False):
    if not inds:
        return ""
    items = "".join(
        f'<li class="t-{tone(i)}"><span>{esc(i["label"])}</span><b>{esc(i["value"])}</b>{arrow(i["dir"])}<em>{esc(i["as_of"])}</em></li>'
        for i in inds)
    klass = "signal signal--sticky" if sticky else "signal"
    return (f'<section class="{klass}" data-cms-ticker aria-label="Latest economic indicators"><a class="signal__tag" href="clear-signal.html">'
            f'<i aria-hidden="true"></i>Live signal</a><div class="signal__track"><ul>{items}</ul><ul aria-hidden="true">{items}</ul></div></section>')


def home_research(eds):
    reports = [e for e in eds if e["kind"] == "beyond-the-model"]
    if not reports:
        return ""
    latest = max(reports, key=lambda e: (e["d"], int(e.get("issue", 0))))
    dek = esc(latest.get("dek", ""))
    return (f'<section class="research-welcome" aria-label="Featured research"><div class="container">'
            f'<a class="research-welcome__card glass" href="{latest["file"]}">'
            f'<span class="research-welcome__label">Latest research <i></i> {nice_date(latest["d"])}</span>'
            f'<span class="research-welcome__copy"><strong>{esc(latest["title"])}</strong><span>{dek}</span></span>'
            f'<span class="research-welcome__action">Read the analysis {ARROW_R}</span>'
            f'</a></div></section>')


def signal_snapshot(inds):
    by_key = {i["key"]: i for i in inds}
    featured = [by_key[key] for key in ("inflation", "naira", "mpr", "reserves") if key in by_key]
    if not featured:
        return ""
    items = "".join(
        f'<article class="signal-snapshot__item"><span>{esc(i["label"])}</span>'
        f'<strong>{esc(i["value"])}</strong><small>As of {esc(i["as_of"])}</small></article>'
        for i in featured)
    return (f'<section class="signal-snapshot" aria-label="Key market numbers at a glance">'
            f'<div class="container"><div class="signal-snapshot__head"><span class="label">Market at a glance</span>'
            f'<a href="#signal-board">View all indicators <span aria-hidden="true">&rarr;</span></a></div>'
            f'<div class="signal-snapshot__grid">{items}</div></div></section>')


def signal_board(inds):
    if not inds:
        return ""
    cells = []
    for k, i in enumerate(inds):
        big = " tile--big" if k == 0 else ""
        note = f'<span class="tile__note">{esc(i["note"])}</span>' if i.get("note") else ""
        cells.append(
            f'<article class="tile glass glass-hover t-{tone(i)}{big}" data-tilt data-indicator-key="{esc(i["key"])}">'
            f'<header><span class="tile__label">{esc(i["label"])}</span><span class="tile__src">{esc(i.get("source", ""))}</span></header>'
            f'<p class="tile__value"><span data-scramble>{esc(i["value"])}</span>{arrow(i["dir"])}</p>'
            f'<span class="tile__asof">{esc(i["as_of"])}</span>{note}'
            f'{sparkline(i["series"], 320 if big else 220, 90 if big else 52)}'
            f'<footer><span>{esc(i["labels"][0])}</span><span>{esc(i["labels"][-1])}</span></footer></article>')
    return f'<div class="board" data-cms-indicators>{"".join(cells)}</div>'


def hero_widgets(eds, inds):
    by = {i["key"]: i for i in inds}
    out = []
    infl = by.get("inflation")
    if infl:
        out.append(f'<div class="hw hw--a glass" data-depth="18" data-indicator-key="inflation"><div class="hw__top"><span class="hw__label"><i class="dot dot--live"></i>{esc(infl["label"])}</span>'
                   f'<span class="chip chip--{tone(infl)}">{arrow(infl["dir"])}{esc(infl["as_of"])}</span></div>'
                   f'<p class="hw__value" data-scramble>{esc(infl["value"])}</p>{sparkline(infl["series"], 300, 80, "spark spark--hero")}'
                   f'<div class="hw__axis"><span>{esc(infl["labels"][0])}</span><span>{esc(infl["labels"][-1])}</span></div></div>')
    fx = by.get("naira")
    if fx:
        out.append(f'<div class="hw hw--b glass" data-depth="30" data-indicator-key="naira"><span class="hw__label">{esc(fx["label"])}</span>'
                   f'<p class="hw__value hw__value--sm" data-scramble>{esc(fx["value"])}</p>{sparkline(fx["series"], 180, 44, "spark spark--alt", False)}'
                   f'<span class="hw__meta">{esc(fx["as_of"])}</span></div>')
    mpr = by.get("mpr")
    if mpr:
        out.append(f'<div class="hw hw--c glass" data-depth="10" data-indicator-key="mpr"><span class="hw__label">{esc(mpr["label"])}</span><p class="hw__value hw__value--sm">{esc(mpr["value"])}</p>'
                   f'<span class="hw__meta">{esc(mpr["as_of"])}</span></div>')
    latest = next((e for e in eds if e["kind"] == "clear-signal"), None)
    if latest:
        out.append(f'<a class="hw hw--d glass" data-depth="24" href="{latest["file"]}"><span class="hw__label"><i class="dot"></i>Clear Signal &middot; No. {esc(latest.get("issue", ""))}</span>'
                   f'<strong>{esc(latest["title"])}</strong><span class="hw__meta">{nice_date(latest["d"])} &middot; Read {ARROW_R}</span></a>')
    else:
        out.append(f'<a class="hw hw--d glass" data-depth="24" href="clear-signal.html#subscribe"><span class="hw__label"><i class="dot"></i>Clear Signal</span>'
                   f'<strong>The week&rsquo;s economy in five minutes, every Friday</strong><span class="hw__meta">Subscribe free {ARROW_R}</span></a>')
    return "".join(out)


def cs_chip(eds):
    latest = next((e for e in eds if e["kind"] == "clear-signal"), None)
    if latest:
        body = (f'<span class="cschip__label"><i class="dot"></i>Clear Signal &middot; No. {esc(latest.get("issue", ""))} &middot; {nice_date(latest["d"])}</span>'
                f'<strong class="cschip__title">{esc(latest["title"])}</strong>'
                + (f'<p class="cschip__dek">{esc(latest["dek"])}</p>' if latest.get("dek") else "")
                + f'<div class="cschip__links"><a class="btn btn--ember btn--sm" href="{latest["file"]}">Read the brief {ARROW_R}</a><a class="btn btn--glass btn--sm" href="clear-signal.html#subscribe">Subscribe free</a></div>')
    else:
        body = ('<span class="cschip__label"><i class="dot"></i>Clear Signal</span>'
                '<strong class="cschip__title">The week&rsquo;s economy in five minutes, every Friday</strong>'
                '<p class="cschip__dek">A written brief from Dr Lilian Onose Okpeku and the Research &amp; Insight team.</p>'
                f'<div class="cschip__links"><a class="btn btn--ember btn--sm" href="clear-signal.html#subscribe">Subscribe free {ARROW_R}</a></div>')
    return ('<div class="cschip" data-cschip data-cms-latest-clear>'
            '<div class="cschip__panel glass" id="cschip-panel" hidden>' + body + '</div>'
            '<button class="cschip__btn glass" type="button" aria-label="Open Clear Signal weekly brief" aria-expanded="false" aria-controls="cschip-panel">'
            '<b>New</b><span>Clear Signal lands every Friday</span><span class="cschip__mobile-label">Brief</span><i class="cschip__plus" aria-hidden="true"></i></button>'
            '</div>')


ASK_QUESTIONS = [
    "Why does lower inflation still feel expensive?",
    "What moved the naira this week?",
    "Will the CBN cut rates again?",
    "How much did petrol rise in November?",
    "What does an election year do to prices?",
]


def ask_bar():
    qs = esc(json.dumps(ASK_QUESTIONS))
    return (f'<form class="ask glass lg" action="insights.html" method="get" role="search" data-ask=\'{qs}\'>'
            f'<span class="ask__icon" aria-hidden="true">{ICON}</span>'
            f'<label class="visually-hidden" for="ask-q">Ask about the economy</label>'
            f'<input id="ask-q" name="q" type="search" autocomplete="off" placeholder="Ask about the Nigerian economy">'
            f'<button class="ask__go" type="submit" aria-label="Search our research">{ARROW_R}</button></form>')




def hero_shapes():
    paths = re.findall(r'd="([^"]+)"', ICON)
    boxes = ["0 0 59 59", "71 0 59 26", "71 33 59 26", "0 71 59 59"]
    out = []
    for k, (d, vb) in enumerate(zip(paths, boxes)):
        out.append(f'<span class="shape shape--{k + 1}" data-depth="{(k + 1) * 14}"><svg viewBox="{vb}" aria-hidden="true">'
                   f'<defs><linearGradient id="sg{k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF7A4D"/><stop offset=".55" stop-color="#E04217"/><stop offset="1" stop-color="#470912"/></linearGradient></defs>'
                   f'<path d="{d}" fill="url(#sg{k})"/><path class="shape__edge" d="{d}"/></svg></span>')
    return f'<div class="shapes" aria-hidden="true">{"".join(out)}</div>'


# ?? Header, footer and page shell ??
def header(meta):
    active, sub = meta.get("nav"), meta.get("sub")

    def link(it):
        key, title, desc, href = it
        aria = ' aria-current="page"' if sub == key else ""
        return f'<li><a href="{href}"{aria}><span>{title}</span><small>{desc}</small></a></li>'

    groups = []
    for n in NAV:
        if n["type"] == "mega":
            items = [i for c in n["cols"] for i in c["items"]]
            hub = n["cols"][0]["href"]
        else:
            items = n["items"]
            hub = items[0][3]
        cur = " is-current" if active == n["key"] else ""
        groups.append(f'<div class="sheet__group{cur}"><a class="sheet__head" href="{hub}">{n["label"]}{ARROW_R}</a><ul>{"".join(link(i) for i in items)}</ul></div>')
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="bar">
    <a class="logo" href="index.html" aria-label="AB Consulting home">{LOGO}</a>
    <div class="bar__right">
      <a class="bar__link" href="insights.html">Insights</a>
      <a class="btn btn--ember btn--sm bar__book" href="{BOOKING}">Book a session</a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-menu"><span class="menu-btn__label" data-open="Menu" data-close="Close">Menu</span><span class="menu-btn__icon" aria-hidden="true"><i></i><i></i></span></button>
    </div>
  </div>
</header>
<div class="sheet" id="site-menu" role="dialog" aria-modal="true" aria-label="Site menu" hidden>
  <div class="sheet__bg" aria-hidden="true"><i></i><i></i></div>
  <div class="sheet__inner container">
    <nav class="sheet__nav" aria-label="Main">
      <div class="sheet__groups">{"".join(groups)}</div>
      <aside class="sheet__feature" aria-label="Featured">
        <span class="label">Keep exploring</span>
        <a class="sheet__feature-card" href="clear-signal.html"><small>Clear Signal</small><strong>The Nigerian economy, read with clarity.</strong><span>Read the latest brief {ARROW_R}</span></a>
        <a class="sheet__feature-card" href="careers.html"><small>Careers at AB Consulting</small><strong>Bring your ideas to work that matters.</strong><span>Explore opportunities {ARROW_R}</span></a>
      </aside>
    </nav>
    <div class="sheet__foot">
      <a class="sheet__card glass" href="clear-signal.html#subscribe"><span class="label">Clear Signal</span><strong>The week&rsquo;s economy in five minutes, every Friday</strong><em>Subscribe free {ARROW_R}</em></a>
      <div class="sheet__contact"><span class="label">Talk to us</span><a href="mailto:a.barnabas@abconsulting.ng">a.barnabas@abconsulting.ng</a><a href="tel:+2349069888620">+234 906 988 8620</a><a href="contact.html">Contact page</a></div>
      <div class="sheet__cta"><a class="btn btn--ember" href="{BOOKING}">Book a session</a><a class="btn btn--glass" href="contact.html?interest=research">Commission a study</a></div>
    </div>
  </div>
</div>'''


def footer():
    return f'''<footer class="site-footer on-dark">
  <div class="container">
    <div class="footer-cta">
      <p class="footer-cta__line">It all starts with <span class="grad">the mind</span>.</p>
      <div class="btn-row"><a class="btn btn--ember" href="contact.html">Start a conversation</a><a class="btn btn--glass" href="insights.html">Read our research</a></div>
    </div>
    <div class="footer-top">
      <div class="footer-brand">
        <a class="logo logo--lg" href="index.html" aria-label="AB Consulting home">{LOGO}</a>
        <p>A performance firm that starts with people. Research-led consulting, coaching and training, Nigeria-based and Pan-African in reach.</p>
        <p class="footer-contact"><a href="mailto:a.barnabas@abconsulting.ng">a.barnabas@abconsulting.ng</a><a href="tel:+2349069888620">+234 906 988 8620</a></p>
      </div>
      <div class="footer-col">
        <h2>Research &amp; Insight</h2>
        <ul>
          <li><a href="research.html">What we do</a></li>
          <li><a href="beyond-the-model.html">Beyond the Model</a></li>
          <li><a href="clear-signal.html">Clear Signal</a></li>
          <li><a href="insights.html">All insights</a></li>
          <li><a href="contact.html?interest=research">Commission a study</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h2>Advisory &amp; Development</h2>
        <ul>
          <li><a href="corporate-training.html">Corporate Training &amp; Development</a></li>
          <li><a href="executive-coaching.html">Executive Leadership Coaching</a></li>
          <li><a href="business-consulting.html">Business Consulting</a></li>
          <li><a href="business-development.html">Business Development</a></li>
          <li><a href="corporate-retreats.html">Corporate retreats</a></li>
          <li><a href="team-retreats.html">Team retreats</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h2>Becoming Better</h2>
        <ul>
          <li><a href="becoming-better.html">With Dr B</a></li>
          <li><a href="clarity-session.html">Clarity Session</a></li>
          <li><a href="personal-accountability-program.html">Personal Accountability Program</a></li>
          <li><a href="community-accountability-program.html">Community Accountability Program</a></li>
          <li><a href="community.html">Community and lectures</a></li>
          <li><a href="scorecard.html">Consistency Scorecard</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h2>Firm</h2>
        <ul>
          <li><a href="about.html">About us</a></li>
          <li><a href="about.html#team">Our team</a></li>
          <li><a href="testimonials.html">Client stories</a></li>
          <li><a href="work-with-dr-b.html">Speaking and media kit</a></li>
          <li><a href="faq.html">Questions</a></li>
          <li><a href="contact.html">Contact</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-mark" aria-hidden="true">{LOGO}</div>
    <div class="footer-bottom">
      <span>&copy; <span data-year>2026</span> AB Consulting. Abuja, Nigeria.</span>
      <ul>

        <li><a href="https://www.instagram.com/abconsulting.ng/" target="_blank" rel="noopener">Instagram</a></li>
        <li><a href="https://www.linkedin.com/in/barnabasamu" target="_blank" rel="noopener">LinkedIn</a></li>
        <li><a href="https://youtube.com/@drbarnabasamu" target="_blank" rel="noopener">YouTube</a></li>
        <li><a href="https://www.tiktok.com/@drbarnabas" target="_blank" rel="noopener">TikTok</a></li>
        <li><a href="https://barnabasamu.substack.com" target="_blank" rel="noopener">Substack</a></li>
      </ul>
    </div>
    <nav class="footer-legal" aria-label="Legal and accessibility">
      <a href="privacy.html">Privacy</a>
      <a href="terms.html">Terms</a>
      <a href="cookies.html">Cookies</a>
      <a href="accessibility.html">Accessibility</a>
      <a href="about.html#who-we-serve">Who we serve</a>
    </nav>
  </div>
</footer>
<a class="wa glass" href="https://wa.me/2349069888620?text=Hello%20AB%20Consulting%2C%20I%27d%20like%20to%20ask%20about%20working%20with%20you." target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.15h-.01a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.11-.22-.17-.47-.29z"/></svg><span>Chat with us</span></a>'''


GLASS_FILTER = '''<svg class="lg-defs" width="0" height="0" aria-hidden="true" focusable="false"><filter id="lg-refract" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="7" result="n"/><feGaussianBlur in="n" stdDeviation="2" result="nb"/><feDisplacementMap in="SourceGraphic" in2="nb" scale="38" xChannelSelector="R" yChannelSelector="G"/></filter></svg>'''


def head(meta, path):
    title = meta["title"]
    full_title = title if meta.get("raw_title") else f"{title} | AB Consulting"
    desc = esc(meta["description"])
    url = f"{SITE}/" if path == "index.html" else f"{SITE}/{path}"
    img_path = meta.get("og_image_path", f"asset/img/{meta.get('og_image', 'strategy-session-boardroom.jpg')}")
    img = f"{SITE}/{img_path.lstrip('/')}"
    img_alt = esc(meta.get("og_image_alt", full_title))
    img_type = "image/png" if img_path.lower().endswith(".png") else "image/jpeg"
    img_dimensions = ""
    if meta.get("og_image_width") and meta.get("og_image_height"):
        img_dimensions = (f'\n<meta property="og:image:width" content="{meta.get("og_image_width")}">'
                          f'\n<meta property="og:image:height" content="{meta.get("og_image_height")}">')
    robots = '<meta name="robots" content="noindex">' if meta.get("noindex") else ""
    if path == "404.html":
        robots += '\n<base href="/">'
    redirect = f'<meta http-equiv="refresh" content="0; url={meta["redirect"]}">' if meta.get("redirect") else ""
    jsonld = f'<script type="application/ld+json">{json.dumps(meta["jsonld"], ensure_ascii=False)}</script>' if meta.get("jsonld") else ""
    return f'''<!DOCTYPE html>
<html lang="en-NG">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(full_title)}</title>
<meta name="description" content="{desc}">
{robots}{redirect}
<link rel="canonical" href="{SITE + "/" + meta["redirect"] if meta.get("redirect") else url}">
<meta name="theme-color" content="#141110">
<meta name="color-scheme" content="dark light">
<script>document.documentElement.classList.add('js')</script>
<meta property="og:type" content="{"article" if meta.get("jsonld", {}).get("headline") else "website"}">
<meta property="og:site_name" content="AB Consulting">
<meta property="og:title" content="{esc(full_title)}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{img}">
<meta property="og:image:type" content="{img_type}">
<meta property="og:image:alt" content="{img_alt}">{img_dimensions}
<meta property="og:locale" content="en_NG">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(full_title)}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{img}">
<meta name="twitter:image:alt" content="{img_alt}">
<link rel="alternate" type="application/rss+xml" title="AB Consulting Research &amp; Insight" href="{SITE}/feed.xml">
<link rel="icon" type="image/png" href="asset/brand/favicon-64.png">
<link rel="apple-touch-icon" href="asset/brand/apple-touch-icon.png">
<link rel="preload" href="asset/fonts/CottorwayPro-SemiBold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@200..800&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="asset/css/site.css?v={VERSION}">
{jsonld}
</head>'''


def render(meta, body, name):
    scripts = meta.get("scripts", [])
    theme = meta.get("theme", "light")
    return (head(meta, name) + f'\n<body class="page-{name[:-5]} theme-{theme}">\n{GLASS_FILTER}\n'
            + f'<div class="wipe" aria-hidden="true"><span>{ICON}</span></div>\n' + header(meta)
            + '\n<main id="main">\n' + body + "\n</main>\n" + footer()
            + f'\n<script src="asset/js/site.js?v={VERSION}" defer></script>\n'
            + "".join(f'<script src="{x}?v={VERSION}" defer></script>\n' for x in scripts)
            + '<script src="/cms/config.js"></script>\n'
            + f'<script src="/asset/js/cms-content.js?v={VERSION}" defer></script>\n'
            + "</body>\n</html>\n")


def clean_url(name):
    """Return the canonical directory URL for a generated HTML page."""
    return "/" if name == "index.html" else f"/{name[:-5]}/"


def publish_clean_urls(built):
    """Publish directory URLs and retain extension-based URLs as redirects."""
    pages = {name: meta for name, meta in built}
    url_map = {name: clean_url(name) for name in pages}
    url_pattern = re.compile(r"(?P<name>[A-Za-z0-9_-]+\.html)(?P<tail>[?#][^\"'<>\\s]*)?")

    for name, meta in built:
        source = DIST / name
        html_text = source.read_text(encoding="utf-8")

        def replace_page_url(match):
            target = url_map.get(match.group("name"))
            if not target:
                return match.group(0)
            if match.start() and html_text[match.start() - 1] == "/":
                target = target.lstrip("/")
            return target + (match.group("tail") or "")

        html_text = url_pattern.sub(replace_page_url, html_text)
        html_text = html_text.replace('href="asset/', 'href="/asset/').replace('src="asset/', 'src="/asset/')

        # Serve each page at /name/ while leaving /name.html available to old links.
        route = DIST if name == "index.html" else DIST / name[:-5]
        route.mkdir(parents=True, exist_ok=True)
        (route / "index.html").write_text(html_text, encoding="utf-8")

        if name != "index.html":
            target = meta.get("redirect")
            target_url = url_map.get(target, url_map[name])
            redirect = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<link rel="canonical" href="{SITE}{target_url}">
<meta http-equiv="refresh" content="0; url={target_url}">
<title>Page moved</title></head><body>
<p>This page has moved. <a href="{target_url}">Continue to the updated page</a>.</p>
<script>location.replace({json.dumps(target_url)} + location.search + location.hash)</script>
</body></html>'''
            source.write_text(redirect, encoding="utf-8")


def feed(eds):
    items = []
    for e in eds:
        if e["status"] != "published":
            continue
        pub = datetime(e["d"].year, e["d"].month, e["d"].day, 9, tzinfo=timezone.utc).strftime("%a, %d %b %Y %H:%M:%S +0000")
        item_url = f"{SITE}{clean_url(e['file'])}"
        items.append(f"<item><title>{esc(e['pub']['name'] + ': ' + e['title'])}</title><link>{item_url}</link>"
                     f"<guid>{item_url}</guid><pubDate>{pub}</pubDate><description>{esc(e['dek'])}</description></item>")
    return ('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>AB Consulting Research &amp; Insight</title>'
            f"<link>{SITE}{clean_url('insights.html')}</link><description>Clear Signal and Beyond the Model from AB Consulting</description><language>en-ng</language>"
            + "".join(items) + "</channel></rss>\n")


def build():
    if not FORMSPREE.startswith("https://formspree.io/f/"):
        raise SystemExit("Set FORMSPREE to your Formspree endpoint before building.")
    if DIST.exists():
        shutil.rmtree(DIST)
    shutil.copytree(SRC / "static", DIST)
    shutil.copytree(ROOT / "cms", DIST / "cms")
    eds = load_editions()
    inds = load_indicators()
    blocks = {
        "{{BOOKING}}": BOOKING, "{{SOCIAL}}": social_list(), "{{TICKER}}": ticker(), "{{ORGS}}": orgs(),
        "{{COUNTERS}}": counters(), "{{THREE_CS}}": THREE_CS, "{{LECTURES}}": lectures(), "{{FORM}}": FORMSPREE,
        "{{FORM_CONTACT}}": FORMSPREE, "{{FORM_BOOK}}": FORMSPREE, "{{FORM_SCORECARD}}": FORMSPREE,
        "{{HOME_INSIGHTS}}": home_insights(eds), "{{CS_CHIP}}": cs_chip(eds), "{{SIGNAL_BAR}}": signal_bar(inds),
        "{{SIGNAL_SNAPSHOT}}": signal_snapshot(inds),
        "{{HOME_RESEARCH}}": home_research(eds),
        "{{SIGNAL_BOARD}}": signal_board(inds), "{{INSIGHTS_SIGNAL_BAR}}": signal_bar(inds, sticky=True), "{{HERO_WIDGETS}}": hero_widgets(eds, inds),
        "{{ASK}}": ask_bar(), "{{SHAPES}}": hero_shapes(), "{{ICON}}": ICON, "{{LOGO}}": LOGO,
        "{{CS_ARCHIVE}}": archive(eds, "clear-signal"), "{{BTM_ARCHIVE}}": archive(eds, "beyond-the-model"),
        "{{INSIGHTS_ALL}}": insights_all(eds),
    }
    built = []
    for p in sorted((SRC / "pages").glob("*.html")):
        raw = p.read_text(encoding="utf-8")
        m = re.match(r"\s*<!--meta\s*(\{.*?\})\s*-->\s*", raw, re.S)
        if not m:
            raise SystemExit(f"{p.name}: missing meta block")
        meta = json.loads(m.group(1))
        body = raw[m.end():]
        body = re.sub(r"\{\{SUBSCRIBE\|([^}]*)\}\}", lambda mm: subscribe_box(mm.group(1)), body)
        for k, v in blocks.items():
            body = body.replace(k, v)
        body = re.sub(r"\{\{TALLY\|([^|]*)\|(\d+)\|([^|]*)\|([^}]*)\}\}", lambda mm: tally(*mm.groups()), body)
        if "{{" in body:
            raise SystemExit(f"{p.name}: unresolved placeholder {re.search(r'{{[^}]*}}', body).group(0)}")
        (DIST / p.name).write_text(render(meta, body, p.name), encoding="utf-8")
        built.append((p.name, meta))
    for e in eds:
        meta, body = edition_page(e, eds)
        (DIST / e["file"]).write_text(render(meta, body, e["file"]), encoding="utf-8")
        built.append((e["file"], meta))
    publish_clean_urls(built)
    (DIST / "feed.xml").write_text(feed(eds), encoding="utf-8")
    urls = []
    for name, meta in built:
        if meta.get("noindex") or meta.get("redirect"):
            continue
        loc = f"{SITE}{clean_url(name)}"
        urls.append(f"  <url><loc>{loc}</loc><priority>{'1.0' if name == 'index.html' else meta.get('priority', '0.7')}</priority></url>")
    (DIST / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(urls) + "\n</urlset>\n", encoding="utf-8")
    drafts = sum(1 for e in eds if e["status"] != "published")
    print(f"Built {len(built)} pages into {DIST} ({len(eds)} editions, {drafts} drafts{' shown' if DRAFTS else ''}, {len(inds)} indicators)")


if __name__ == "__main__":
    build()


