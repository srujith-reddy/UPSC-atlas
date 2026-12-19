"""Build the public subject/topic catalog and question tag index.

Edit data/pyq/tag-taxonomy.json to add stable IDs, stem rules, or reviewed
question overrides. Run python scripts/pyq_tags.py after importing papers.
"""
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TAXONOMY = ROOT / "data/pyq/tag-taxonomy.json"
STRUCTURE = ROOT / "data/pyq/topic-structure.json"
# Hand-reviewed sub-topics for the 1991-2010 archive questions: {question id: structured micro-topic id}
ARCHIVE_REVIEW = ROOT / "data/pyq/archive-review.json"
PUBLIC = ROOT / "public/data/pyq"


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path, data, *, indent=2):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=indent) + "\n", encoding="utf-8")


def question_text(question):
    options = question.get("options") or []
    return " ".join([question.get("stem", ""), *(o if isinstance(o, str) else str(o) for o in options)])


def apply_structure(subjects, assignments, texts):
    """Move GS questions from the classifier's micro-topics into the structured topics.

    See scripts/pyq_topic_structure.py for how the structure is written and matched.
    """
    structure = {s["id"]: s["topics"] for s in read_json(STRUCTURE)["gs"]}
    by_source = {}
    for topics in structure.values():
        for topic in topics:
            for micro in topic["microTopics"]:
                if "pattern" in micro:
                    micro["regex"] = re.compile(micro["pattern"], re.IGNORECASE)
            for source in topic["sources"]:
                by_source.setdefault(source, []).append(topic)
    for subject in subjects:
        if subject["id"] not in structure:
            continue
        for topic in subject["topics"]:
            for micro in topic["microTopics"]:
                topics = by_source.get(micro["id"])
                if not topics:
                    raise ValueError(f"No structured topic takes {micro['id']}")
                if not any("pattern" not in m for t in topics for m in t["microTopics"]):
                    raise ValueError(f"No catch-all sub-topic for {micro['id']}")
    for qid, assignment in assignments.items():
        topics = by_source.get(assignment["microTopicId"])
        if not topics:
            continue
        text = texts.get(qid, "")
        chosen = next(((t, m) for t in topics for m in t["microTopics"]
                       if "regex" in m and m["regex"].search(text)), None)
        chosen = chosen or next((t, m) for t in topics for m in t["microTopics"] if "regex" not in m)
        assignment["topicId"], assignment["microTopicId"] = chosen[0]["id"], chosen[1]["id"]
    for subject in subjects:
        if subject["id"] in structure:
            subject["topics"] = [
                {"id": t["id"], "label": t["label"],
                 "microTopics": [{"id": m["id"], "label": m["label"]} for m in t["microTopics"]]}
                for t in structure[subject["id"]]
            ]


def apply_archive_review(subjects, assignments, counts):
    """Overwrite archive questions' sub-topics with the hand-reviewed ones."""
    if not ARCHIVE_REVIEW.exists():
        return
    owner = {m["id"]: (s["id"], t["id"]) for s in subjects for t in s["topics"] for m in t["microTopics"]}
    for qid, micro in read_json(ARCHIVE_REVIEW).items():
        if qid not in assignments or micro not in owner:
            raise ValueError(f"Archive review refers to a missing question or sub-topic: {qid} ({micro})")
        counts[assignments[qid]["method"]] -= 1
        counts["reviewed"] += 1
        subject_id, topic_id = owner[micro]
        assignments[qid].update(subjectId=subject_id, topicId=topic_id, microTopicId=micro, method="reviewed")


def build_tags():
    taxonomy = read_json(TAXONOMY)
    overrides = taxonomy.get("overrides", {})
    used_overrides = set()
    catalog = {}
    assignments = {}
    exams = (
        "cds", "capf", "nda", "cisf", "geoscientist", "cso", "cbi", "uppsc-pcs",
        "uppsc-pcs-mains", "up-ro-aro", "up-lower-subordinate",
    )
    supplemental = [read_json(PUBLIC / f"{exam}.json")["papers"] for exam in exams]
    archive = read_json(PUBLIC / "cse-1995-2010.json")["questions"]
    for paper, subjects in taxonomy["papers"].items():
        catalog[paper] = []
        assignments[paper] = {}
        tags = {}
        parent_ids = set()
        subject_ids = {}
        source_tags = {}
        rules = []
        unclassified = taxonomy.get("unclassifiedTags", {}).get(paper)
        for subject in subjects:
            label = subject["label"]
            subject_id = subject["id"]
            if label in subject_ids or subject_id in subject_ids.values():
                raise ValueError(f"Duplicate subject in {paper}: {label}")
            subject_ids[label] = subject_id
            source_subject = subject.get("sourceSubject", label)
            subject_ids[source_subject] = subject_id
            public_topics = []
            for topic in subject["topics"]:
                topic_id = topic["id"]
                if topic_id in parent_ids or not topic_id.startswith(subject_id + "/topic/"):
                    raise ValueError(f"Duplicate or misplaced topic ID: {topic_id}")
                parent_ids.add(topic_id)
                micro_topics = []
                for micro in topic["microTopics"]:
                    tag = micro["id"]
                    if tag in tags or not tag.startswith(subject_id + "/"):
                        raise ValueError(f"Duplicate or misplaced micro-topic ID: {tag}")
                    tags[tag] = (subject_id, topic_id)
                    micro_topics.append({"id": tag, "label": micro["label"]})
                    if "sourceTopic" in micro:
                        key = (micro.get("sourceSubject", source_subject), micro["sourceTopic"])
                        if key in source_tags:
                            raise ValueError(f"Duplicate source mapping: {paper}/{key}")
                        source_tags[key] = tag
                    for rule in micro.get("rules", []):
                        rules.append((tag, label, rule.get("sourceTopic"),
                                      re.compile(rule["pattern"], re.IGNORECASE | re.DOTALL)))
                public_topics.append({"id": topic_id, "label": topic["label"], "microTopics": micro_topics})
            catalog[paper].append({"id": subject_id, "label": label, "topics": public_topics})

        if unclassified and unclassified not in tags:
            raise ValueError(f"Unknown unclassified tag in {paper}: {unclassified}")

        counts = Counter()
        texts = {}
        for question in read_json(PUBLIC / f"{paper}.json")["questions"]:
            qid = question["id"]
            texts[qid] = question_text(question)
            if qid in assignments[paper]:
                raise ValueError(f"Duplicate question ID in {paper}: {qid}")
            key = f"{paper}/{qid}"
            subject, topic = question.get("subject"), question.get("topic")
            is_passage = paper == "csat" and bool(question.get("passage"))
            matches = {
                tag for tag, target, scope, pattern in rules
                if (paper != "csat" or (target == "Comprehension") == is_passage)
                and (scope is None or (subject, topic) == (target, scope))
                and pattern.search(question["stem"])
            }
            if key in overrides:
                tag, method = overrides[key], "reviewed"
                if tag not in tags:
                    raise ValueError(f"Unknown tag for override {key}: {tag}")
                used_overrides.add(key)
            elif len(matches) == 1:
                tag, method = next(iter(matches)), "rule"
            else:
                tag = source_tags.get((subject, topic))
                method = "source" if tag and not matches else "review-needed"

            if not tag and unclassified and (
                subject not in subject_ids or subject_ids[subject] == tags[unclassified][0]
            ):
                tag = unclassified

            if tag:
                subject_id, topic_id = tags[tag]
            else:
                subject_id, topic_id = subject_ids.get(subject), None
                method = "review-needed"
            assignments[paper][qid] = {
                "subjectId": subject_id, "topicId": topic_id, "microTopicId": tag, "method": method
            }
            counts[method] += 1
        tagged_questions = [
            (question, question.get("tag_method", "reviewed"))
            for bank in supplemental for question in bank[paper]
        ]
        if paper == "gs":
            tagged_questions.extend((question, question.get("tag_method", "review-needed")) for question in archive)
        for question, method in tagged_questions:
            qid, tag = question["id"], question["microTopicId"]
            texts[qid] = question_text(question)
            if qid in assignments[paper] or tag not in tags:
                raise ValueError(f"Duplicate supplemental question or unknown tag: {qid} ({tag})")
            subject_id, topic_id = tags[tag]
            assignments[paper][qid] = {
                "subjectId": subject_id, "topicId": topic_id, "microTopicId": tag, "method": method
            }
            counts[method] += 1

        if paper == "gs":
            apply_structure(catalog[paper], assignments[paper], texts)
            apply_archive_review(catalog[paper], assignments[paper], counts)
        print(f"{paper}: {len(assignments[paper])} questions, {len(parent_ids)} topics, {len(tags)} micro-topics, {dict(counts)}")

    if unused := set(overrides) - used_overrides:
        raise ValueError(f"Overrides refer to missing questions: {sorted(unused)}")
    write_json(PUBLIC / "tags.json", {"version": taxonomy["version"], "papers": catalog})
    write_json(PUBLIC / "question-tags.json", {"version": taxonomy["version"], "papers": assignments}, indent=None)


if __name__ == "__main__":
    build_tags()
