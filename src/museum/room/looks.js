// How each hall is built: its wall, floor, paint, the warmth of its lamps and the metal or wood of its frames.
// wall and floor name a scanned material in public/museum/tex (Poly Haven, CC0).
// paint: the colour of a painted plaster wall, or a tint over a scanned stone. frame: [colour, roughness, metalness]
const BRASS = ['#9a7440', 0.38, 1], OAK = ['#5a3c25', 0.55, 0], BLACK = ['#1b1a19', 0.45, 0.5], WALNUT = ['#38241a', 0.5, 0], STEEL = ['#6c6a66', 0.4, 1]
const plaster = (paint, floor, frame, warm = '#ffd9ae') => ({ wall: 'plastered_wall_04', paint, floor, frame, warm })
const LOOKS = {
  lobby: { wall: 'marble_01', paint: '#d8cbb6', floor: 'granite_tile_03', frame: BRASS, warm: '#ffd6a6' },
  prehistoric: { wall: 'rock_face_03', paint: '#fff0e2', floor: 'clay_floor_001', frame: BLACK, warm: '#ffc78e', rock: true },
  harappan: { wall: 'brick_wall_09', paint: '#ffd9be', floor: 'clay_floor_001', frame: WALNUT, warm: '#ffcf9c' },
  mauryan: { wall: 'sandstone_blocks_08', paint: '#fff0dc', floor: 'granite_tile_03', frame: BLACK, warm: '#ffdcb0' },
  stupas: { wall: 'sandstone_blocks_08', paint: '#f8dcc4', floor: 'granite_tile_03', frame: WALNUT, warm: '#ffd6a6' },
  buddhism: plaster('#8f4a36', 'herringbone_parquet', BRASS),
  jainism: { wall: 'marble_01', paint: '#fff6ea', floor: 'granite_tile', frame: BLACK, warm: '#ffe9cf' },
  iconography: plaster('#4a6d6a', 'herringbone_parquet', BRASS),
  faiths: plaster('#686a8c', 'herringbone_parquet', OAK),
  temples: { wall: 'sandstone_blocks_08', paint: '#f6e3cd', floor: 'granite_tile_03', frame: BLACK, warm: '#ffd3a0' },
  murals: plaster('#a2604a', 'granite_tile_03', WALNUT),
  bronzes: plaster('#3f6f64', 'granite_tile', BRASS),
  bhakti: plaster('#94602c', 'herringbone_parquet', WALNUT),
  'indo-islamic': { wall: 'marble_01', paint: '#f6d8c6', floor: 'granite_tile', frame: BLACK, warm: '#ffe2c0' },
  miniatures: plaster('#6e4a6c', 'herringbone_parquet', BRASS),
  revolt: { wall: 'brick_wall_09', paint: '#c9bdb2', floor: 'granite_tile', frame: STEEL, warm: '#ffd9b0' },
  stage: plaster('#8f3542', 'herringbone_parquet', BRASS),
  words: plaster('#7d7550', 'herringbone_parquet', OAK),
  living: plaster('#8c4a30', 'herringbone_parquet', OAK),
  screen: plaster('#506078', 'granite_tile', STEEL, '#fff0dd'),
}
export const lookOf = (id) => LOOKS[id] || LOOKS.lobby
