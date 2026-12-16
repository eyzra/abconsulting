#!/usr/bin/env python3
"""Export the current research editions and indicator board as idempotent seed SQL."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "content"
OUTPUT = Path(__file__).with_name("seed_existing_content.sql")


def sql_text(value):
    return "'" + str(value).replace("'", "''") + "'"


def parse_edition(path, publication):
    raw = path.read_text(encoding="utf-8")
    match = re.match(r"---\s*\n(.*?)\n---\s*\n", raw, re.S)
    if not match:
        raise ValueError(f"Missing frontmatter in {path}")
    metadata = {}
    figures = []
    for line in match.group(1).splitlines():
        if ":" not in line:
            continue
        key, value = line.split(":", 1)
        key, value = key.strip().lower(), value.strip()
        if key == "figure":
            parts = [part.strip() for part in value.split("|")]
            figures.append(dict(zip(("label", "value", "when", "dir"), (parts + [""] * 4)[:4])))
        else:
            metadata[key] = value
    for required in ("title", "date", "dek"):
        if not metadata.get(required):
            raise ValueError(f"{path.name} is missing {required}")
    slug = re.sub(r"^\d{4}-\d{2}-\d{2}-", "", path.stem)
    read_minutes_match = re.search(r"\d+", metadata.get("reading", ""))
    reading_minutes = int(read_minutes_match.group()) if read_minutes_match else None
    tags = [tag.strip() for tag in metadata.get("tags", "").split(",") if tag.strip()]
    extras = {key: value for key, value in metadata.items() if key not in {
        "title", "date", "dek", "issue", "reading", "tags", "status"
    }}
    if figures:
        extras["figures"] = figures
    body = raw[match.end():].strip()
    return publication, slug, metadata["title"], metadata["dek"], body, metadata.get("issue"), metadata["date"], reading_minutes, tags, extras, metadata.get("status", "draft").lower()


def main():
    statements = [
        "-- Seed the existing AB Consulting research editions and indicators.",
        "-- Safe to rerun: existing CMS records are left unchanged.",
        "begin;",
    ]
    for publication in ("clear-signal", "beyond-the-model"):
        folder = CONTENT / publication
        if not folder.exists():
            continue
        for path in sorted(folder.glob("*.md")):
            if path.name.startswith("_"):
                continue
            pub, slug, title, dek, body, issue, published_on, minutes, tags, extras, status = parse_edition(path, publication)
            tag_sql = "array[" + ", ".join(sql_text(tag) for tag in tags) + "]::text[]" if tags else "'{}'::text[]"
            minutes_sql = str(minutes) if minutes is not None else "null"
            issue_sql = sql_text(issue) if issue else "null"
            metadata_sql = sql_text(json.dumps(extras, ensure_ascii=False)) + "::jsonb"
            statements.append(
                "insert into public.cms_publications "
                "(publication, slug, title, dek, body_markdown, issue, published_on, reading_minutes, tags, metadata, status) values ("
                + ", ".join((sql_text(pub), sql_text(slug), sql_text(title), sql_text(dek), sql_text(body), issue_sql,
                             sql_text(published_on), minutes_sql, tag_sql, metadata_sql, sql_text(status)))
                + ") on conflict (publication, slug) do nothing;"
            )

    indicators = json.loads((CONTENT / "indicators.json").read_text(encoding="utf-8"))["indicators"]
    for item in indicators:
        values = (
            item["key"], item["label"], item["value"], item.get("as_of", ""), item.get("dir", "flat"),
            item.get("good", "up"), json.dumps(item.get("labels", [])), json.dumps(item.get("series", [])),
            item.get("source", ""), item.get("note", ""),
        )
        statements.append(
            "insert into public.cms_indicators "
            "(key, label, value, as_of, direction, good_direction, labels, series, source, note) values ("
            + ", ".join((sql_text(values[0]), sql_text(values[1]), sql_text(values[2]), sql_text(values[3]),
                         sql_text(values[4]), sql_text(values[5]), sql_text(values[6]) + "::jsonb",
                         sql_text(values[7]) + "::jsonb", sql_text(values[8]), sql_text(values[9])))
            + ") on conflict (key) do nothing;"
        )

    statements.append("commit;")
    OUTPUT.write_text("\n\n".join(statements) + "\n", encoding="utf-8")
    print(f"Wrote {OUTPUT.name}: {sum(1 for line in statements if line.startswith('insert'))} records")


if __name__ == "__main__":
    main()

