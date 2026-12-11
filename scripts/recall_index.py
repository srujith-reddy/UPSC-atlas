"""Write public/data/recall/index.json: chapter and question counts per Active Recall subject.

The Active Recall index page reads it so it can show counts without loading every bank.
Run after editing any public/data/recall/<subject>.json.
"""
import json
from pathlib import Path

RECALL = Path(__file__).resolve().parent.parent / "public" / "data" / "recall"

index = {}
for path in sorted(RECALL.glob("*.json")):
    if path.name == "index.json":
        continue
    chapters = json.loads(path.read_text(encoding="utf-8"))["chapters"]
    index[path.stem] = {
        "chapters": len(chapters),
        "topics": sum(len(c["sections"]) for c in chapters),
        "questions": sum(len(s["cards"]) for c in chapters for s in c["sections"]),
    }
(RECALL / "index.json").write_text(json.dumps(index, indent=2) + "\n", encoding="utf-8")
print(index)
