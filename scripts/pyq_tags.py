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
PUBLIC = ROOT / "public/data/pyq"


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path, data, *, indent=2):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=indent) + "\n", encoding="utf-8")


def build_tags():
    taxonomy = read_json(TAXONOMY)
    overrides = taxonomy.get("overrides", {})
    used_overrides = set()
    catalog = {}
    assignments = {}
    exams = (
        "cds", "capf", "nda", "cisf", "geoscientist", "cso", "uppsc-pcs",
        "uppsc-pcs-mains", "up-ro-aro", "up-lower-subordinate", "appsc-group-1",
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
        for question in read_json(PUBLIC / f"{paper}.json")["questions"]:
            qid = question["id"]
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
            if qid in assignments[paper] or tag not in tags:
                raise ValueError(f"Duplicate supplemental question or unknown tag: {qid} ({tag})")
            subject_id, topic_id = tags[tag]
            assignments[paper][qid] = {
                "subjectId": subject_id, "topicId": topic_id, "microTopicId": tag, "method": method
            }
            counts[method] += 1

        print(f"{paper}: {len(assignments[paper])} questions, {len(parent_ids)} topics, {len(tags)} micro-topics, {dict(counts)}")

    if unused := set(overrides) - used_overrides:
        raise ValueError(f"Overrides refer to missing questions: {sorted(unused)}")
    write_json(PUBLIC / "tags.json", {"version": taxonomy["version"], "papers": catalog})
    write_json(PUBLIC / "question-tags.json", {"version": taxonomy["version"], "papers": assignments}, indent=None)


if __name__ == "__main__":
    build_tags()
