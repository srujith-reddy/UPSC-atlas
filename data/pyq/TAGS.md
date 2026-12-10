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

## Ordering and terminology

The catalog uses chronological periods for history and a syllabus or
prerequisite sequence for other subjects. Keep cross-period themes after
the historical sequence where they do not belong to a single era. Keep
broad sub-topics before named examples where dates do not determine order.
The catalog order drives the filters and the year-wise Analysis table.

The hierarchy is maintained for Prepverse. The references below inform its
terminology and scope.

- [UPSC Civil Services Examination notification and syllabus, 2026](https://www.upsc.gov.in/uploads/2026/05/Civil-Services-Preliminary-Examination-2026-Notice-E.pdf)
- [Drishti IAS Prelims syllabus](https://www.drishtiias.com/upsc-syllabus)
- [Drishti IAS Indus Valley Civilization notes](https://www.drishtiias.com/to-the-points/paper1/indus-valley-civilization)
- [ClearIAS Modern Indian History](https://www.clearias.com/modern-indian-history/)
- [ClearIAS CSAT](https://www.clearias.com/csat/)
- [ClearIAS Basic Numeracy](https://www.clearias.com/basic-numeracy/)

## CDS supplemental practice

`public/data/pyq/cds.json` contains selected CDS General Knowledge questions
for GS. Each question links to its original paper and carries a reviewed
micro-topic from the CSE taxonomy. The generator derives the topic and
subject from that micro-topic. CDS answers marked `reviewed` are editorial
answers.

Both CDS sittings from 2018–2026 include questions from
[Cavalier’s General Knowledge papers](https://www.cavalier.in/cds-pyq/).
Entries retain Cavalier’s question numbers and link to the paper. Booklet
order may differ from the existing CDS entries. Cavalier answers are marked
unofficial. Topic assignments awaiting editorial verification are marked
`review-needed` in the tag index. Earlier CDS selections remain available
from 2014–2017. Run `python scripts/pyq_tags.py` after editing the bank.

Both 2011–2013 sittings come from the typed papers on
[IASExamPortal](https://iasexamportal.com/cds/papers) and link to those
pages. The site's answer keys contain errors, so every answer from those
papers was re-checked and is marked `reviewed`. No CDS 2010 paper was
available as text.

## CAPF (AC) supplemental practice

`public/data/pyq/capf.json` contains selected questions from the 2026 General
Ability and Intelligence paper. General Studies questions go into GS and
aptitude questions go into CSAT. Each question links to the official paper,
uses a reviewed taxonomy micro-topic, and carries an editorial answer.

The 2011–2013 papers come from the typed versions on
[IASExamPortal](https://iasexamportal.com/capf) and link to those pages. None of
those papers has a source key, so their answers are editorial. No CAPF 2010
or 2025 paper was available as text.

## NDA & NA supplemental practice

`public/data/pyq/nda.json` contains CSE-relevant General Knowledge questions
from the General Ability Tests of both 2026 sessions. The questions retain
their original Series A numbers and link to their source papers. Session I
answers were checked against the [UPSC final answer key](https://www.upsc.gov.in/uploads/2026/12/AnsKey-NDANAExam-I-2026-GeneralAbilityTest-021226-1.pdf).
Session II answers are editorial.

Part B (General Knowledge) of both sittings from 2018–2022, plus 2025-II,
comes from [Cavalier's NDA papers](https://www.cavalier.in/). Each entry
links to the official UPSC booklet. Cavalier answers are marked
`archive`, and answers corrected on review are marked `reviewed`.
Numericals, world history, sports and other trivia are left out. Both 2017
sittings were transcribed from the official booklets. No key is used for
them, so their answers are editorial. NDA 2010–2016 papers were not
available from a source that permits reuse.

## CBI (DSP) LDCE supplemental practice

`public/data/pyq/cbi.json` contains CSE-relevant questions from Part A,
General Studies, of the 2023 CBI DSP LDCE General Aptitude paper. That is
the only sitting UPSC has published. The text was transcribed from the
[official booklet](https://www.upsc.gov.in/uploads/2026/07/general-aptitude-test-1.pdf).
No key has been published, so the answers are editorial.

## CISF LDCE supplemental practice

`public/data/pyq/cisf.json` contains CSE-relevant questions from Part A,
General Ability and Intelligence, of the 2026 CISF AC (EXE) LDCE paper.
General Studies questions go into GS and aptitude questions go into CSAT.
Each question keeps its original number and paper link, with a reviewed
micro-topic and an editorial answer. Earlier papers (2017–2025) are only
available as scanned booklets and have not been transcribed yet.

## Civil Services Prelims archive (1995–2010)

`public/data/pyq/cse-1995-2010.json` is loaded with the UPSC CSE GS bank.
The [Education Province archive](https://educationprovince.com/upsc-prelims-previous-year-question-papers/)
provides the original scans or transcribed papers and unofficial answers.
The bank records the source for each year and tracks missing question
numbers under `missingQuestions`. This includes incomplete entries excluded
from practice because the archive lacks a shared prompt or figure, or prints
unrelated options. A blank answer means the source did not supply a usable
answer or the answer was withheld for review.

Aptitude questions use the GS `BeforeCSAT` subject tag with topic and
sub-topic IDs derived from the CSAT taxonomy. Archive classifications
are marked `review-needed` in the tag index.
