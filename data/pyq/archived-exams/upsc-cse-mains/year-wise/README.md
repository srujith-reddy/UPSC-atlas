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

## Topics

[tags.json](tags.json) gives the topic of every question, set by hand. `micro` lists micro-themes from `../syllabus-pointers.json`, closest first, and the first one decides the broad theme. `pointer` is used when a question fits a syllabus pointer but none of its micro-themes. 34 items from 2011–2012 (statistics, first aid, names in the news) have no topic because today's GS syllabus does not cover them. A topic may belong to another paper than the one that asked the question.

`node scripts/mains.mjs` stops if a question has no entry here, so add tags together with any new paper.

## Marks and word limits

[marks.json](marks.json) gives `[marks, words]` for every 2013–2026 question. Each paper adds up to 250 marks. The official UPSC files could not be reached, so the figures come from published copies of the papers. These points are less certain than the rest:

- 2013 GS III Q14 and Q15: only one copy prints the 200-word limit.
- 2013 GS IV Q5 and Q6: read as 150 words for each part; the copy prints 150 words once for the question.
- 2015 GS IV Q14: one copy says 20 marks and another 25. 25 is used because the paper then adds up to 250.
