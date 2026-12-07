from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

class Entry(HTMLParser):
    def __init__(self):
        super().__init__()
        self.scripts = []
        self.ids = set()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.add(a["id"])
        if tag == "script":
            assert a.get("src") and "defer" in a, repr(a)
            source = urlsplit(a["src"])
            assert not source.netloc and "<" not in a["src"] and " " not in a["src"], a["src"]
            assert (Path("dist") / source.path).is_file(), source.path
            self.scripts.append(source.path)

p = Entry()
p.feed(Path("dist/index.html").read_text())
assert p.scripts == ["config.js", "sprites.js", "inventory.js", "social.js", "calendar-detail.js", "journal-sync.js", "daily-scenes.js", "app.js"], p.scripts
assert {"sync-start", "sync-status", "chart", "tasks", "people-list", "daily-banner", "choose-scene", "scene-gallery", "scene-auto", "scene-options"} <= p.ids
print("Verified all eight browser scripts load in order, with intact sync and journal controls.")
s = Path("dist/index.html").read_text()
assert 'class="journal-banner-art" src="/icons/sunny-oak-header.webp"' in s
assert 'alt="A sunny oak overlooking a distant castle." fetchpriority="high"' in s
assert '<p class="intro">Make everyday a new quest.</p>' in s
oak = Path("dist/icons/sunny-oak-header.webp").read_bytes()
assert oak[:4] == b"RIFF" and oak[8:12] == b"WEBP"

assert s.index('id="daily-banner"') < s.index('id="choose-scene"') < s.index('class="profile-box"')
assert 'aria-label="Choose scene" aria-describedby="scene-state"' in s
