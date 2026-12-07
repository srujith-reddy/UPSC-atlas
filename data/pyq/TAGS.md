# Prelims PYQ tags

`tag-taxonomy.json` is the maintained subject → topic → micro-topic hierarchy for GS and
CSAT. Keep IDs stable when changing display labels. Rules match question stems
and may be scoped to an imported topic. Use `overrides` for individually
reviewed corrections. Keys take the form `paper/question-id`.

Run `python scripts/pyq_tags.py` after editing the taxonomy or paper data. The
paper importer also regenerates both public files.

- `public/data/pyq/tags.json` lists subjects, topics, and micro-topics by paper.
- `public/data/pyq/question-tags.json` maps paper and question ID to subject,
  topic, and micro-topic IDs. To retrieve questions for a tag, find matching IDs in
  that paper's index and join them with the question IDs in its paper file.

Assignment methods are `reviewed` for a manual correction, `rule` for a
single stem-rule match, `source` for an imported classification, and
`review-needed` for conflicting rules or an unmapped source label. Conflicts
retain the imported mapping where available so the question remains browseable.
Review `review-needed` and `source` entries before treating this data as an
editorially verified question bank.
