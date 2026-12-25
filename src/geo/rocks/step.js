// Short ways to write a step of a rock story
export const stepOn = (X) => (scene, o) => ({ scene, at: [X[scene] + (o?.x ?? 0), o?.y ?? 0, o?.z ?? 0], turn: .22, tilt: .16, far: 22, track: 'go', go: 1, ...o })
export const pt = (d, text, sub, more, c = '#ffd21f') => ({ d, kind: 'point', text, sub, c, more })
export const HOT = '#ffa04a', COOL = '#9fd0ff', ROSE = '#ffb3a0', PALE = '#e8dcc4', GREEN = '#a8e08a'
