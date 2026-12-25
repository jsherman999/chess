import { E4 } from './openings-e4.js';
import { D4 } from './openings-d4.js';
import { FLANK } from './openings-flank.js';

export const FAMILIES = [
  { id: 'open', name: '1. e4 e5' },
  { id: 'semi', name: '1. e4, other replies' },
  { id: 'closed', name: '1. d4 d5' },
  { id: 'indian', name: '1. d4, Indian and other replies' },
  { id: 'flank', name: 'Flank openings and systems' },
];

// The moves that define each opening, shown in the list with a small diagram.
const STEMS = {
  'four-knights': '1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6',
  'giuoco-piano': '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5',
  'kings-gambit': '1. e4 e5 2. f4',
  petroff: '1. e4 e5 2. Nf3 Nf6',
  'ruy-lopez': '1. e4 e5 2. Nf3 Nc6 3. Bb5',
  scotch: '1. e4 e5 2. Nf3 Nc6 3. d4',
  'two-knights': '1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6',
  alekhine: '1. e4 Nf6',
  'caro-kann': '1. e4 c6 2. d4 d5',
  'center-counter': '1. e4 d5',
  french: '1. e4 e6 2. d4 d5',
  pirc: '1. e4 d6 2. d4 Nf6 3. Nc3 g6',
  sicilian: '1. e4 c5',
  albin: '1. d4 d5 2. c4 e5',
  colle: '1. d4 d5 2. Nf3 Nf6 3. e3 e6 4. Bd3',
  chigorin: '1. d4 d5 2. c4 Nc6',
  qga: '1. d4 d5 2. c4 dxc4',
  qgd: '1. d4 d5 2. c4 e6',
  capablanca: '1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 Be7 5. e3 O-O 6. Nf3 Nbd7 7. Rc1 c6 8. Bd3 dxc4 9. Bxc4 Nd5',
  tarrasch: '1. d4 d5 2. c4 e6 3. Nc3 c5',
  'semi-slav': '1. d4 d5 2. c4 c6 3. Nf3 Nf6 4. Nc3 e6',
  slav: '1. d4 d5 2. c4 c6',
  'stonewall-attack': '1. d4 d5 2. e3 Nf6 3. Bd3 e6 4. f4',
  veresov: '1. d4 Nf6 2. Nc3 d5 3. Bg5',
  benko: '1. d4 Nf6 2. c4 c5 3. d5 b5',
  'bogo-indian': '1. d4 Nf6 2. c4 e6 3. Nf3 Bb4+',
  budapest: '1. d4 Nf6 2. c4 e5',
  'czech-benoni': '1. d4 Nf6 2. c4 c5 3. d5 e5',
  dutch: '1. d4 f5',
  grunfeld: '1. d4 Nf6 2. c4 g6 3. Nc3 d5',
  'kings-indian': '1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6',
  'modern-benoni': '1. d4 Nf6 2. c4 c5 3. d5 e6',
  'nimzo-indian': '1. d4 Nf6 2. c4 e6 3. Nc3 Bb4',
  'queens-indian': '1. d4 Nf6 2. c4 e6 3. Nf3 b6',
  torre: '1. d4 Nf6 2. Nf3 e6 3. Bg5',
  trompowski: '1. d4 Nf6 2. Bg5',
  boring: '1. Nf3 d5 2. g3 Nf6 3. Bg2 c6 4. O-O Bf5 5. d3 h6 6. Nbd2 e6',
  'botvinnik-formation': '1. c4 e5 2. Nc3 Nc6 3. g3 g6 4. Bg2 Bg7 5. e4 d6 6. Nge2',
  english: '1. c4',
  grob: '1. g4',
  hedgehog: '1. c4 c5 2. Nf3 Nf6 3. g3 b6 4. Bg2 Bb7 5. O-O e6 6. Nc3 Be7 7. d4 cxd4 8. Qxd4 d6 9. Rd1 a6',
  kia: '1. Nf3 d5 2. g3 c5 3. Bg2 Nc6 4. O-O e5 5. d3 Nf6 6. Nbd2 Be7 7. e4',
  larsen: '1. b3',
  orangutan: '1. b4',
  reti: '1. Nf3 d5 2. c4',
};

export const OPENINGS = [...E4, ...D4, ...FLANK].map(o => ({ ...o, stem: STEMS[o.id] }));
