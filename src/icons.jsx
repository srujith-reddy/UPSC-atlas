// Small line icons used on cards and in the footer (24px grid, stroke = currentColor).
const PATHS = {
  home: <path d="M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  questions: <><rect x="4" y="3" width="16" height="18" rx="2.5" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
  book: <><path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z" /><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20" /></>,
  recall: <><path d="M12 3a7 7 0 0 0-4 12.7V19h8v-3.3A7 7 0 0 0 12 3Z" /><path d="M9.5 22h5" /></>,
  // India's outline, printed by scripts/build-essentials-art.mjs
  map: <path strokeWidth="0.5" fill="currentColor" d="M4.6 12.9l.2 .7-.2 .5 .6 3 .7 1.1 .3 1.4 .7 1.3 .5 1.8 .7 .6 .4-.2 .1-.6 .7-.1-.2-.2 .3-.6 .4 0-.1-1.2 .4-1.2-.1-1.7 .2-.3 .4 .1 .2-.5 .7-.1 0-.4 1.3-1 .6-.7 1.1-.6 .5-.5-.2-.1 .1-.4 .9-.6-.2-.3 .2 .6 .3-.5 .2 .1-.2-.3 .2 0 .1-.5-.4-.3 .2-.5-.6-.3 .4-.5 .4 0-.7-.4 .2-.7 .7 .5 .3-.1 .1 .7 1.8 .2-.9 1.1 .3 .5 .3-.6 .2 0 .3 1.4 .2 0 .3-.9 0-.8 .6 .2 .7-2.1 .8-.6 .6 .2-.2-.4 .4-.5-.8-.1 .2-.3 0-.3-.3 .2 .2-.3-.2-.2-.5 .4-.6-.3-1.5 1.2-.7 0 .4 .4 0 .4-2.1 0-.3-.3 0-.6-.5 0 0 1.3-2.1-.4-.7-.6-1 .1-2-1.1 .2-.7 .5-.4-1.3-.9-.2 .1-.3-.7 0-.3 .2-.1 .1 .3 .5-.3-.1-.4-.4-.1 0-.5 .4 0 0-.4 .4-.2 .2-.7-.7-.3-1.4 .5-1.5-1.3-1.2 .1 .2 .2-.6 0-.4 .6 .4 0 .8 .6-.6 .6 .2 1 .8 .2-.1 .3 .5 .2-.5 .2 .1 .7-2.1 2.4-.7 .2-.4-.2-.5 .6-.1 .3 .5 .2-.1 .5 .5 .2 .3 1-1.7 0-.2 .6 .5 .6 .9-.2-.2 .4-.9 .2 1.1 1.1 .4 .1 .8-.3 .2-.9 .4 0-.3 .1z" />,
  timeline: <><path d="M3 12h18" /><circle cx="7" cy="12" r="2" /><circle cx="14" cy="12" r="2" /><path d="M7 5v3M14 16v3M19 5v4" /></>,
  pen: <><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" /><path d="m13.5 6.5 4 4" /></>,
  essay: <><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 12h7M9 16h7" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5z" /><path d="m3 13 9 5 9-5" /></>,
  mountain: <path d="m2.5 19 6.5-11 4 6.5 2.5-3.5 6 8z" />,
  target: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r="0.5" /></>,
  compass: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  coffee: <><path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z" /><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 3v2.5M12 3v2.5" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" /></>,
  scale: <><path d="M12 3v18M7 21h10M5 7h14" /><path d="m5 7-3 7a3.5 3.5 0 0 0 6 0zM19 7l-3 7a3.5 3.5 0 0 0 6 0z" /></>,
  play: <path d="M7 4.5v15l12.5-7.5z" />,
  telegram: <><path d="M21 4 3 11l5.5 2L17 7.5 10.8 14l6.7 5.2z" /><path d="M8.5 13v6l3-4.4" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8" /></>,
  lock: <><rect x="5" y="10.5" width="14" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></>,
  chart: <path d="M4 20h16M7 16v-4M12 16V6M17 16v-7" />,
  bell: <><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z" /><path d="M10 21.2h4" /></>,
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  shuffle: <path d="M3 7h3.5c2 0 3.2 1 4.3 2.6l2.4 4.8c1.1 1.6 2.3 2.6 4.3 2.6H21m0 0-3-3m3 3-3 3M3 17h3.5c1.4 0 2.4-.5 3.2-1.3M21 7h-3.5c-1.4 0-2.4.5-3.2 1.3M21 7l-3-3m3 3-3 3" />,
}

export default function Icon({ name, size = 20, ...rest }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden {...rest}>
      {PATHS[name]}
    </svg>
  )
}
