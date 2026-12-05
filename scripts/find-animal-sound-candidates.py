"""Discover audio candidates, not approved assets. Run with network access."""
import json
import pathlib
import urllib.parse
import urllib.request
import time

batch = json.loads(pathlib.Path("docs/content-review/object-sound-batch-01.json").read_text())
out = pathlib.Path("audio-audit")
out.mkdir(exist_ok=True)
results = {}
for item in batch["items"]:
    params = {"action":"query","format":"json","generator":"search","gsrnamespace":6,
              "gsrsearch":item["searchTerms"]+" filetype:audio","gsrlimit":8,
              "prop":"imageinfo","iiprop":"url|mime|extmetadata"}
    req = urllib.request.Request("https://commons.wikimedia.org/w/api.php?"+urllib.parse.urlencode(params),
                                 headers={"User-Agent":"BlomkampenAudioReview/1.0 (github.com/JGrunander/blomkampen)"})
    try:
        with urllib.request.urlopen(req, timeout=30) as response:
            data = json.load(response)
        candidates = []
        for page in data.get("query",{}).get("pages",{}).values():
            info = page.get("imageinfo",[{}])[0]
            meta = info.get("extmetadata",{})
            license = meta.get("LicenseShortName",{}).get("value","")
            if not (license in ("CC0","Public domain") or license.startswith("CC BY ") or license.startswith("CC BY-SA ")):
                continue
            candidates.append({"title":page["title"],"url":info.get("url"),
                "source":info.get("descriptionurl"),"mime":info.get("mime"),
                "license":license,"licenseUrl":meta.get("LicenseUrl",{}).get("value"),
                "author":meta.get("Artist",{}).get("value"),"approved":False})
        results[item["id"]] = candidates
    except Exception as exc:
        results[item["id"]] = {"error":str(exc)}
    time.sleep(1)
(out/"animal-source-candidates.json").write_text(json.dumps(results,ensure_ascii=False,indent=2))
print(json.dumps(results,ensure_ascii=False,indent=2))
