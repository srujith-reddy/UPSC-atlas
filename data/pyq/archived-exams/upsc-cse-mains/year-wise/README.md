# Mains GS • year-wise papers

Use these files for paper order. The older topic archive one folder up is a separate view with different IDs and duplicates. Do not concatenate the two datasets.

Each year lists papers in order. Each question has a stable ID and printed number within its paper. Subparts, options and case material stay together. Repeated wording is retained at every numbered position. The total is 1,202 questions across 60 papers. In 2011 and 2012 each printed question is a set of lettered items with a choice, so every lettered item is counted and has its own ID (`cse-mains-2011-gs1-01a`).

| Year | GS I | GS II | GS III | GS IV | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| [2026](2026.json) | 20 | 20 | 20 | 12 | 72 |
| [2025](2025.json) | 20 | 20 | 20 | 12 | 72 |
| [2024](2024.json) | 20 | 20 | 20 | 12 | 72 |
| [2023](2023.json) | 20 | 20 | 20 | 12 | 72 |
| [2022](2022.json) | 20 | 20 | 20 | 12 | 72 |
| [2021](2021.json) | 20 | 20 | 20 | 12 | 72 |
| [2020](2020.json) | 20 | 20 | 20 | 12 | 72 |
| [2019](2019.json) | 20 | 20 | 20 | 12 | 72 |
| [2018](2018.json) | 20 | 20 | 20 | 12 | 72 |
| [2017](2017.json) | 20 | 20 | 20 | 14 | 74 |
| [2016](2016.json) | 20 | 20 | 20 | 14 | 74 |
| [2015](2015.json) | 20 | 20 | 20 | 14 | 74 |
| [2014](2014.json) | 25 | 20 | 20 | 14 | 79 |
| [2013](2013.json) | 25 | 25 | 25 | 14 | 89 |
| [2012](2012.json) | 35 | 30 | — | — | 65 |
| [2011](2011.json) | 43 | 56 | — | — | 99 |

## Sources and verification

- 2013–2026 uses [WriteUPSC](https://www.writeupsc.app/upsc-mains-pyq) paper transcriptions. The importer checked continuous numbering and the listed order. Wording and order have not been independently verified against every official UPSC PDF.
- 2011–2012 follows the two-paper format. The text, tables, marks and word limits were typed from [Vasavi Academy's paper scans](https://vasaviacademy.com/upsc-previous-mains), page by page. `groups` holds the printed instruction of each question. Lines that start with `|` are table rows, the first one being the heading. The bar chart in 2012 Paper II Q6(c) is not redrawn: it repeats the table above it.
- 2023 GS IV Q4(b) was missing from the source and was added from two coaching sites that print the paper.
- Each paper includes its source URL. No inferred theme labels have been used to determine paper or position.

## Hindi

`hindi/<year>.json` holds the Hindi text of the same 1,202 questions, as UPSC printed it, by question ID (`questions`) and, for 2011–2012, the printed instruction of each question (`groups`). It is not a translation. `node scripts/mains.mjs` writes it to `public/data/mains/hindi.json`, which the page loads only when Hindi is chosen.

- 2011–2012 and 2014–2026 come from scans of the printed papers: Vasavi Academy for 2011–2012, the UPSC PDFs for the later years. Every page was read twice by OCR, the readings were compared with each other and with a typed copy where one exists (IAS Exam Portal to 2022, Drishti IAS for 2024 GS II–IV and 2026), and words that differed were settled on the page image.
- 2013 has no scan that could be found. The text follows IAS Exam Portal, with doubtful wording settled by two more typed copies (hindiarise.com, hktbharat.com). It has not been checked against the printed paper.
- Obvious printing slips (a wrong vowel sign, a repeated word) are corrected. Where the Hindi and English of a paper differ in meaning, the Hindi is left as printed, for example 2013 GS III Q13, which has no Hindi for the last English sentence.
- The "answer in 150 words" lines are left out because the word limit is shown separately.

## Topics

[tags.json](tags.json) gives the topic of every question, set by hand. `micro` lists micro-themes from `../syllabus-pointers.json`, closest first, and the first one decides the broad theme. `pointer` is used when a question fits a syllabus pointer but none of its micro-themes. 34 items from 2011–2012 (statistics, first aid, names in the news) have no topic because today's GS syllabus does not cover them. A topic may belong to another paper than the one that asked the question.

`node scripts/mains.mjs` stops if a question has no entry here, so add tags together with any new paper.

## Marks and word limits

[marks.json](marks.json) gives `[marks, words]` for every 2013–2026 question. Each paper adds up to 250 marks.

- 2016–2026: every question compared with [upsckata](https://upsckata.com/pyq-mains), which transcribes the official UPSC PDFs and links each one.
- 2013–2015 are not on that site. The figures come from published copies of the papers. The points on which copies differed (2013 GS III Q14–15, 2013 GS IV Q5–6, 2015 GS IV Q14) were settled by at least two copies that agree and by the 250 total.
