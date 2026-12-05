"""Submit SkillPrep URLs to IndexNow (Bing, Yandex, Seznam, Naver, Yep share submissions).

Usage: python3 tools/indexnow.py [--all]
  default: only URLs that are new or whose <lastmod> changed since the previous commit's sitemap.xml
  --all:   every URL in sitemap.xml (use sparingly, e.g. the first submission)
  --dry-run: print the URLs that would be submitted, send nothing
No secrets needed: the key is public by design and proven by <key>.txt at the site root.
"""
import json, re, subprocess, sys, urllib.request, glob, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HOST = "skillsprep.github.io"
keys = [os.path.basename(p)[:-4] for p in glob.glob(os.path.join(ROOT, "*.txt")) if re.fullmatch(r"[0-9a-f]{32}\.txt", os.path.basename(p))]
if len(keys) != 1:
    sys.exit("Expected exactly one IndexNow key file (<32 hex>.txt) at the repo root, found %d" % len(keys))
KEY = keys[0]

def entries(xml):
    return dict(re.findall(r"<loc>([^<]+)</loc><lastmod>([^<]+)</lastmod>", xml))

now = entries(open(os.path.join(ROOT, "sitemap.xml"), encoding="utf8").read())
# First deploy of a key (key file absent in the previous commit): submit everything once.
key_is_new = subprocess.run(["git", "cat-file", "-e", "HEAD~1:%s.txt" % KEY], cwd=ROOT, capture_output=True).returncode != 0
if "--all" in sys.argv or key_is_new:
    urls = list(now)
else:
    try:
        old = entries(subprocess.run(["git", "show", "HEAD~1:sitemap.xml"], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    except subprocess.CalledProcessError:
        old = {}
    urls = [u for u, d in now.items() if old.get(u) != d]

if not urls:
    print("No new or changed URLs in sitemap.xml; nothing to submit.")
    sys.exit(0)

if "--dry-run" in sys.argv:
    print("Would submit %d URL(s) with key %s:" % (len(urls), KEY)); print("\n".join("  " + u for u in urls)); sys.exit(0)

body = json.dumps({"host": HOST, "key": KEY, "keyLocation": "https://%s/%s.txt" % (HOST, KEY), "urlList": urls}).encode()
req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers={"Content-Type": "application/json; charset=utf-8"})
try:
    with urllib.request.urlopen(req, timeout=30) as r:
        print("IndexNow HTTP %s for %d URL(s):" % (r.status, len(urls)))
except urllib.error.HTTPError as e:
    sys.exit("IndexNow rejected the submission: HTTP %s %s" % (e.code, e.read().decode(errors="replace")[:300]))
except urllib.error.URLError as e:
    sys.exit("Could not reach IndexNow: %s" % e.reason)
for u in urls:
    print("  " + u)
