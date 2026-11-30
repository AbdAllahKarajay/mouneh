"""Generate docs/api/ENDPOINTS.md — a compact index of swagger.yaml.

Usage (from admin/):  python -I docs/api/gen-endpoints-index.py
Re-run whenever swagger.yaml changes. Never edit swagger.yaml or ENDPOINTS.md by hand.
"""
import re
import sys
from pathlib import Path

import yaml

HERE = Path(__file__).resolve().parent
SRC = HERE / "swagger.yaml"
OUT = HERE / "ENDPOINTS.md"
METHODS = ("get", "post", "put", "patch", "delete")


def line_index(text):
    """Map path keys and schema keys to their line numbers in swagger.yaml."""
    paths, schemas = {}, {}
    section = None
    for no, line in enumerate(text.splitlines(), 1):
        if re.match(r"^paths:", line):
            section = "paths"
        elif re.match(r"^components:", line):
            section = "components"
        elif section == "components" and re.match(r"^  schemas:", line):
            section = "schemas"
        elif section == "schemas" and re.match(r"^  \S", line):
            section = "other"
        m = re.match(r"^  (/\S*):\s*$", line)
        if section == "paths" and m:
            paths[m.group(1)] = no
        m = re.match(r"^    ([A-Za-z0-9_]+):\s*$", line)
        if section == "schemas" and m:
            schemas[m.group(1)] = no
    return paths, schemas


def perm(op):
    p = op.get("x-required-permission")
    if p is None:
        role = op.get("x-required-role")
        return f"role:{role}" if role else ""
    return " \\| ".join(p) if isinstance(p, list) else str(p)


def main():
    text = SRC.read_text(encoding="utf-8")
    spec = yaml.safe_load(text)
    path_lines, schema_lines = line_index(text)

    rows = []
    for path, item in spec.get("paths", {}).items():
        for method in METHODS:
            op = item.get(method)
            if not op:
                continue
            tag = ", ".join(op.get("tags", []))
            summary = (op.get("summary") or "").replace("|", "\\|").strip()
            sec = op.get("security")
            auth = "public" if sec == [] else ""
            rows.append((tag, path, method.upper(), perm(op), auth, summary, path_lines.get(path, "")))

    perms = sorted({p for r in rows for p in r[3].split(" \\| ") if p})

    out = [
        "# ENDPOINTS.md — فهرس swagger.yaml (مولَّد)",
        "",
        f"> مولَّد من `swagger.yaml` (v{spec['info']['version']}) عبر `python -I docs/api/gen-endpoints-index.py`. لا تعدّله يدوياً.",
        "> `L` = رقم سطر الـ path في swagger.yaml. اقرأ التفاصيل بـ `sed -n 'L,+60p' docs/api/swagger.yaml`.",
        "",
        f"**{len(rows)} operations · {len(path_lines)} paths · {len(perms)} permission keys**",
        "",
    ]
    current = None
    for tag, path, method, p, auth, summary, line in sorted(rows, key=lambda r: (r[0], r[1], METHODS.index(r[2].lower()))):
        if tag != current:
            current = tag
            out += ["", f"## {tag}", "", "| Method | Path | Permission | Summary | L |", "|---|---|---|---|---|"]
        out.append(f"| {method} | `{path}` | {p or auth} | {summary} | {line} |")

    out += ["", "## Permission keys (x-required-permission)", ""]
    out += [f"- `{k}`" for k in perms]
    out += ["", "## Schemas (components.schemas)", "", "| Schema | L |", "|---|---|"]
    out += [f"| {name} | {line} |" for name, line in schema_lines.items()]
    OUT.write_text("\n".join(out) + "\n", encoding="utf-8")
    print(f"wrote {OUT} ({len(rows)} operations)")


if __name__ == "__main__":
    sys.exit(main())
