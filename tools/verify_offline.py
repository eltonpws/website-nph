#!/usr/bin/env python3
"""Offline verification: zero external runtime refs + all local assets resolve."""
import os, re, sys, json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RUNTIME_FILES = ["index.html"] + \
    [os.path.join("css", f) for f in os.listdir(os.path.join(ROOT, "css"))] + \
    [os.path.join("js", f) for f in os.listdir(os.path.join(ROOT, "js"))]

ALLOWED_EXTERNAL_CONTEXT = [
    # schema.org vocabulary identifiers are strings, never fetched
    "https://schema.org",
]

errors, warnings = [], []

# 1) external references
ext_re = re.compile(r"""(?:src|href)\s*=\s*["'](https?://[^"']+)|url\(\s*['"]?(https?://[^)"']+)""")
for rel in RUNTIME_FILES:
    path = os.path.join(ROOT, rel.replace("/", os.sep))
    with open(path, encoding="utf-8") as fh:
        text = fh.read()
    for m in ext_re.finditer(text):
        url = m.group(1) or m.group(2)
        if any(url.startswith(a) for a in ALLOWED_EXTERNAL_CONTEXT):
            continue
        errors.append(f"{rel}: EXTERNAL REF -> {url}")
    # also flag @import and fetch/XHR patterns
    for m in re.finditer(r"@import\s+(?:url\()?['\"]?(https?://\S+)", text):
        errors.append(f"{rel}: CSS @import -> {m.group(1)}")
    for pat in [r"fetch\(\s*['\"]https?://", r"XMLHttpRequest", r"new\s+WebSocket"]:
        if re.search(pat, text):
            errors.append(f"{rel}: network API pattern {pat}")

# 2) local asset references resolve
loc_re = re.compile(r"""(?:src|href)\s*=\s*["'](\./[^"']+)""")
css_url_re = re.compile(r"""url\(\s*['"]?(\./[^)"']+)""")
checked, missing = set(), []
for rel in RUNTIME_FILES:
    path = os.path.join(ROOT, rel.replace("/", os.sep))
    with open(path, encoding="utf-8") as fh:
        text = fh.read()
    refs = [m.group(1) for m in loc_re.finditer(text)] + [m.group(1) for m in css_url_re.finditer(text)]
    for ref in refs:
        if ref in checked:
            continue
        checked.add(ref)
        target = os.path.normpath(os.path.join(ROOT, rel.split("/")[0] if "/" in rel else ROOT, ref))
        # resolve relative to the file's dir (index.html & css/ & js/ all sit one level below root for ./assets)
        base = os.path.dirname(path)
        target = os.path.normpath(os.path.join(base, ref))
        if not os.path.isfile(target):
            missing.append(f"{rel} -> {ref}")

# 3) JS data references (assets built in data.js strings, incl. P + "file")
data_js = os.path.join(ROOT, "js", "data.js")
with open(data_js, encoding="utf-8") as fh:
    dtext = fh.read()
prefix = ""
pm = re.search(r'var\s+P\s*=\s*"([^"]+)"', dtext)
if pm:
    prefix = pm.group(1)
refs_data = set()
for m in re.finditer(r'"(\./assets/[^"]+)"', dtext):
    refs_data.add(m.group(1))
if prefix:
    for m in re.finditer(r'P\s*\+\s*"([^"]+)"', dtext):
        refs_data.add(prefix + m.group(1))
for ref in refs_data:
    if ref.endswith("/") or ref == prefix:
        continue  # directory prefix constant, not a file reference
    target = os.path.normpath(os.path.join(ROOT, ref))
    if ref not in checked:
        checked.add(ref)
        if not os.path.isfile(target):
            missing.append(f"js/data.js -> {ref}")

# 4) JS syntax check via node if available
import subprocess, shutil
try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass
node = shutil.which("node")
js_status = "node not found (skipped)"
if node:
    for f in os.listdir(os.path.join(ROOT, "js")):
        p = os.path.join(ROOT, "js", f)
        r = subprocess.run([node, "--check", p], capture_output=True, text=True)
        if r.returncode != 0:
            errors.append(f"js/{f}: SYNTAX ERROR\n{r.stderr[:400]}")
    js_status = "all js files pass node --check"

print("=" * 60)
print("OFFLINE VERIFICATION REPORT")
print("=" * 60)
print(f"Runtime files scanned : {len(RUNTIME_FILES)}")
print(f"Local refs checked    : {len(checked)}")
print(f"JS syntax             : {js_status}")
print()
if errors:
    print("ERRORS:")
    for e in errors: print("  ✗", e)
else:
    print("✓ No external runtime references found")
if missing:
    print("MISSING ASSETS:")
    for m in missing: print("  ✗", m)
else:
    print("✓ All local asset references resolve to real files")

sys.exit(1 if (errors or missing) else 0)
