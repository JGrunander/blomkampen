import urllib.request
from html.parser import HTMLParser
from urllib.parse import urljoin
import json
from pathlib import Path

url = "https://eltrivia.com/credits/"
class Rows(HTMLParser):
    def __init__(self):
        super().__init__()
        self.rows = []
        self.row = None
    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self.row = {"text": [], "links": []}
        if self.row is not None and tag in ("a","audio","source"):
            attrs = dict(attrs)
            link = attrs.get("href") or attrs.get("src")
            if link:
                self.row["links"].append(urljoin(url,link))
    def handle_data(self, data):
        if self.row is not None and data.strip():
            self.row["text"].append(data.strip())
    def handle_endtag(self, tag):
        if tag == "tr" and self.row is not None:
            self.rows.append(self.row)
            self.row = None
parser = Rows()
with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"Blomkampen educational audio provenance review"}),timeout=30) as response:
    parser.feed(response.read(2000000).decode("utf-8"))
names = {"cat","cow","horse","sheep","pig","rooster","duck","chicken","frog","owl"}
rows = [r for r in parser.rows if r["text"] and r["text"][0].lower() in names]
Path("audio-source-discovery").mkdir(exist_ok=True)
Path("audio-source-discovery/links.json").write_text(json.dumps(rows,indent=2))
print(json.dumps(rows,indent=2))
