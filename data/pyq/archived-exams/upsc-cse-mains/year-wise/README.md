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

## Checks

- 2013–2026: numbering is continuous and in printed order. The English wording has not been compared word by word with every official paper.
- 2011–2012 follow the two-paper format. Text, tables, marks and word limits were typed page by page. `groups` holds the printed instruction of each question. Lines that start with `|` are table rows, the first one being the heading. The bar chart in 2012 Paper II Q6(c) is not redrawn: it repeats the table above it.

## Hindi

`hindi/<year>.json` holds the Hindi text of the same 1,202 questions, as UPSC printed it, by question ID (`questions`) and, for 2011–2012, the printed instruction of each question (`groups`). It is not a translation.

- 2011–2012 and 2014–2026 were read from the printed pages twice, the readings compared, and words that differed settled on the page image. 2013 has not been checked against the printed paper.
- Obvious printing slips (a wrong vowel sign, a repeated word) are corrected. Where the Hindi and English of a paper differ in meaning, the Hindi is left as printed, for example 2013 GS III Q13, which has no Hindi for the last English sentence.
- The "answer in 150 words" lines are left out because the word limit is shown separately.

[../syllabus-hindi.json](../syllabus-hindi.json) holds the Hindi of everything else: the 60 syllabus pointers in UPSC's own Hindi wording, our Hindi names for the 301 micro-themes, 72 themes and their sections, the other lines of the full Mains syllabus, and the name and page of each optional subject. `node scripts/mains.mjs` writes both to `public/data/mains/hindi.json`, which the page loads only when Hindi is chosen, and stops if any topic has no Hindi name.

## Topics

[tags.json](tags.json) gives the topic of every question, set by hand. `micro` lists micro-themes from `../syllabus-pointers.json`, closest first, and the first one decides the broad theme. `pointer` is used when a question fits a syllabus pointer but none of its micro-themes. 34 items from 2011–2012 (statistics, first aid, names in the news) have no topic because today's GS syllabus does not cover them. A topic may belong to another paper than the one that asked the question.

`node scripts/mains.mjs` stops if a question has no entry here, so add tags together with any new paper.

## Marks and word limits

[marks.json](marks.json) gives `[marks, words]` for every 2013–2026 question. Each paper adds up to 250 marks. Where published copies differed (2013 GS III Q14–15, 2013 GS IV Q5–6, 2015 GS IV Q14), the figure is the one that at least two copies agree on and that fits the 250 total.
