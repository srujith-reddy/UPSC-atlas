// How the labels of a cinema story move. A layer of the stage: it needs only the tools that the stage gives to every layer.
export const labels = ({ find, size, marks: all_, step, touched, spot, speed }) => {
  // the labels of a cinema story: only real names, one idea at a time. The old name draws back, the camera settles, and then the line of the new one is drawn and the name rises from it.
  // Every name looks for a free side once and keeps it, so it never jumps; it follows its thing softly.
  let cueAge = 0, cueRoot = null, cueStep = null
  return (dt, on, fresh) => {
    const box = find('.geo-cues'); if (!box) return
    const [W, H] = size(), marks = all_(), shown = step(), els = box.children, to = shown.chain[on][3], lastBeat = on === shown.chain.length - 1, all = marks.filter((m) => !m.once), roll = shown.roll && lastBeat, crowd = Math.ceil(all.length * (W < 700 ? 82 : 104) / W), phone = W < 700
    if (box.dataset.title !== shown.title) return // the page is already at the next step, the stage is still loading it
    if (cueRoot !== box || cueStep !== shown) { cueRoot = box; cueStep = shown; cueAge = 0; marks.forEach((m) => { m.cue = null }); for (const el of els) el.classList.remove('is-on') }
    if (fresh) cueAge = 0; cueAge += dt
    const want = roll ? all : [to].flat().map((n) => marks.find((m) => m.text === n)).filter(Boolean), v_ = speed(), calmed = v_ < 9 && (cueAge > .55 && v_ < .10 || cueAge > 2.2), low = H - (phone ? 84 : 100)
    marks.forEach((m, i) => {
      const el = els[i]; if (!el) return
      const c = (m.cue ??= { on: false, age: 9, x: null }), n = want.indexOf(m), [px, py, seen] = spot(m)
      c.age += dt; const k = c.x == null || !c.on && c.age > .5 ? 1 : 1 - Math.exp(-dt * (touched() ? 40 : 16)); c.x = (c.x ?? px) + (px - (c.x ?? px)) * k; c.y = (c.y ?? py) + (py - (c.y ?? py)) * k
      const style = roll ? 'roll' : 'line', b = el.lastChild
      if (c.on && (n < 0 || !seen || c.style !== style || c.bad > .5)) { c.on = false; c.age = 0; c.bad = 0; el.classList.remove('is-on') }
      else if (!c.on && n >= 0 && seen && calmed && c.age > .55 && cueAge > .55 + n * (roll ? .16 : .45) && !(roll && phone && crowd > 3)) {
        c.on = true; c.age = 0; c.bad = 0; c.style = style; el.classList.toggle('is-roll', !!roll); const w = b.offsetWidth, h = b.offsetHeight
        if (roll) { const lift = 26 + (n % Math.max(1, crowd)) * (phone ? 25 : 34); c.way = [0, -lift, 1] }
        else { // a side with room, away from the middle of the picture, and clear of the other names
          const cap = find('[data-keep] .is-now'), others = marks.filter((o) => o !== m && o.cue?.on).map((o) => o.cue.box).concat(cap ? [[cap.offsetLeft, cap.offsetTop, cap.offsetLeft + cap.offsetWidth, cap.offsetTop + cap.offsetHeight]] : []), reach = phone ? 26 : 46, options = []
          for (const s of [1, -1]) for (const v of [-1, 1]) for (const far of [1, 1.8]) { const ex = c.x + s * reach * far, ey = c.y + v * reach * far, a = [s > 0 ? ex : ex - w, ey - 32, s > 0 ? ex + w : ex, ey + 26], out = Math.max(0, 12 - a[0]) + Math.max(0, a[2] - (W - (a[3] > H - 250 && !phone || phone && a[1] < 66 ? 76 : 12))) + Math.max(0, 12 - a[1]) + Math.max(0, a[3] - low), hit = others.some((o) => o && a[0] < o[2] + 8 && a[2] > o[0] - 8 && a[1] < o[3] + 8 && a[3] > o[1] - 8); const right = W - (a[3] > H - 250 && !phone ? 76 : phone && a[1] < 66 ? 66 : 10), push = a[0] < 10 ? 10 - a[0] : a[2] > right ? right - a[2] : 0; options.push([out * (phone ? 1.2 : 20) + (hit ? 900 : 0) + (v > 0 ? 60 : 0) + (far > 1 ? 25 : 0) + (m.side ? (s === m.side ? 0 : 90) : s * (c.x - W / 2) < -60 ? 45 : 0), [s * reach * far + push, v * reach * far, s]]) }
          c.way = options.sort((a, b) => a[0] - b[0])[0][1]
        }
        const [dx, dy, s] = c.way; for (const [name, v] of [['--x', `${dx}px`], ['--y', `${dy}px`], ['--long', `${Math.hypot(dx, dy)}px`], ['--angle', `${Math.atan2(dy, dx)}rad`], ['--w', `${w}px`]]) el.style.setProperty(name, v)
        el.classList.toggle('is-left', s < 0); void el.offsetWidth; el.classList.add('is-on')
      }
      if (c.on) { const [dx, dy, s] = c.way, w = b.offsetWidth, l = roll ? c.x - w / 2 : s < 0 ? c.x + dx - w : c.x + dx; c.box = [l, c.y + dy - 32, l + w, c.y + dy + 26]; c.bad = !roll && (l < 0 || l + w > W || c.box[1] < 0 || c.box[3] > H - 60) ? c.bad + dt : 0 }
      el.style.transform = `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px, 0)`
    })
  }
}
