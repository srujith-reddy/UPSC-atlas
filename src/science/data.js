import { LIFE } from './life.js'
import { TECH } from './tech.js'
import { SIGNALS } from './signals.js'
import { SPACE } from './space.js'
import { ENERGY } from './energy.js'

// A topic: id, group, name, start (one or two lines), art (the picture), steps [title, text], can, cant, india [name, fact], trap,
// words [word, meaning], check [statement, true or false, why], pyq (question ids).
// The picture is a list of parts on a 400 × 240 board: [step, kind, ...]. A part shows from that step on, or for [first, last] only.
//   b x y w h label tone (box) · c x y r label tone (circle) · t x y label tone (text, centred) · a path tone (arrow) · l path tone (line)
//   f path tone n (n dots moving along the path) · p path tone (filled shape) · d x y length (DNA) · i name x y size tone (icon)
//   “|” starts a new line. Tones: a accent, b blue, g green, y amber, r red; none is grey.
export const GROUPS = [['life', 'Genes and medicine'], ['tech', 'Computers and AI'], ['signals', 'Signals and devices'], ['space', 'Space'], ['energy', 'Energy']]
export const TOPICS = [...LIFE, ...TECH, ...SIGNALS, ...SPACE, ...ENERGY]

// India’s projects: [name, what it is, who runs it, where it stands, topic to open]. Checked in December 2026
export const AS_ON = 'December 2026'
export const PROJECTS = [
  ['Gaganyaan', 'India’s own human spaceflight', 'ISRO', 'The first test flight without crew (G1, with the robot Vyommitra) had not flown in the latest reports we found', 'dock'],
  ['Bharatiya Antariksh Station', 'India’s space station', 'ISRO', 'First module planned for 2028, and the full station by 2035', 'dock'],
  ['SpaDeX', 'Joining two satellites in space', 'ISRO', 'Docked on 16 January 2025. India is the fourth country to do so', 'dock'],
  ['Chandrayaan-4', 'Bring Moon samples to Earth', 'ISRO', 'Planned for 2028', 'moon'],
  ['Aditya-L1', 'Watch the Sun from L1', 'ISRO', 'Working since January 2024', 'l1'],
  ['NISAR', 'Radar satellite that maps land and ice', 'ISRO and NASA', 'Launched on 30 July 2025. Data is open to all', 'radar'],
  ['NavIC', 'India’s regional navigation system', 'ISRO', 'Four working satellites after NVS-03 joined on 3 December 2026', 'navic'],
  ['LIGO-India', 'Detect gravitational waves', 'Atomic Energy and Science departments, with the US', 'Ground broken at Hingoli, Maharashtra, on 23 April 2026', 'waves'],
  ['Prototype Fast Breeder Reactor', 'Stage 2 of the nuclear plan', 'BHAVINI, Kalpakkam', 'Critical on 6 April 2026. We found no report yet that it is joined to the grid', 'stages'],
  ['National Green Hydrogen Mission', '5 million tonnes a year by 2030', 'Ministry of New and Renewable Energy', 'About 8,000 tonnes a year ready by February 2026', 'electro'],
  ['Hydrogen train', 'Runs on fuel cells, Jind to Sonipat', 'Indian Railways', 'Started on 17 July 2026', 'fuelcell'],
  ['India Semiconductor Mission', 'Chip plants in India', 'IT Ministry', 'Micron’s packing plant works since February 2026. The Tata fab is being built', 'chip'],
  ['DHRUV64', '64-bit processor on open RISC-V', 'C-DAC', 'Launched in December 2025', 'chip'],
  ['IndiaAI Mission', 'Cheap computing and Indian AI models', 'IT Ministry', 'Sarvam and BharatGen models released in February 2026', 'llm'],
  ['National Quantum Mission', 'Quantum computers, links, sensors and materials', 'Department of Science and Technology', '25-qubit computer in 2025, and a 1,000 km secure link in 2026', 'quantum'],
  ['GenomeIndia', 'Read 10,000 Indian genomes', 'Department of Biotechnology', 'Data released in January 2025', 'genome'],
  ['HPV vaccination', 'Prevent cervical cancer', 'Health Ministry', 'Started on 28 February 2026, for girls aged 14. Over 1 crore doses by November', 'vaccine'],
  ['NexCAR19', 'India’s first CAR-T cancer therapy', 'IIT Bombay, Tata Memorial, ImmunoACT', 'Approved in October 2023', 'antibody'],
  ['Genome-edited rice', 'Kamala and Pusa DST Rice 1', 'ICAR', 'Announced in May 2025', 'crispr'],
  ['Coal gasification scheme', '100 million tonnes a year by 2030', 'Ministry of Coal', '₹37,500 crore approved in May 2026', 'gasify'],
]
