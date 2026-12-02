import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(".vitepress/dist")
BASE = json.loads(Path("data/site.json").read_text())["base"]


class Document(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.links = []
        self.ids = set()
        self.feed(file.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.add(attrs["id"])
        field = {"a": "href", "link": "href", "img": "src", "script": "src"}.get(tag)
        if field and attrs.get(field):
            self.links.append(attrs[field])


docs = {path: Document(path) for path in ROOT.rglob("*.html")}
errors = []
for file, doc in docs.items():
    source = BASE + file.relative_to(ROOT).as_posix()
    for link in doc.links:
        if link.startswith(("http:", "https:", "//", "mailto:", "data:", "javascript:")):
            continue
        address = urlsplit(urljoin(source, link))
        if not address.path.startswith(BASE):
            errors.append(f"{source}: {link} (outside deployment path)")
            continue
        local = ROOT / unquote(address.path[len(BASE):])
        candidates = (local, local / "index.html", local.with_suffix(".html")) if local.name else (local / "index.html",)
        found = next((path for path in candidates if path.is_file()), None)
        if not found or (address.fragment and found in docs and unquote(address.fragment) not in docs[found].ids):
            errors.append(f"{source}: {link}")
if errors:
    raise SystemExit("\n".join(errors))
print(f"Internal links and assets verified across {len(docs)} HTML pages.")
