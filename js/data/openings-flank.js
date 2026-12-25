// Flank and system openings. See openings-e4.js for the line format.

export const FLANK = [
{
  id: 'boring', name: 'Boring Opening', alt: 'Reversed London System', eco: 'A07–A11', page: 15, side: 'b', family: 'flank',
  intro: 'The London setup with the black pieces. When White opens quietly with Nf3, g3 or c4, Black builds ...d5, ...Nf6, ...Bf5, ...e6, ...c6 and ...h6 and dares White to do something about it.',
  white: ['Get e4 or a queenside pawn break in, or the solid black setup just stands there.'],
  black: ['Bishop to f5 before ...e6, and ...h6 so it can retreat to h7.', 'Then develop simply and pick a break: ...e5 or ...c5.'],
  key: 'Same six moves against nearly every quiet opening. Good when you want a playable middlegame without theory.',
  lines: [
    { id: 'kia', name: "Against the King's Indian Attack", pgn: `1. Nf3 d5 2. g3 Nf6 3. Bg2 c6 {[c6d5] A sturdy wall against the g2 bishop.} 4. O-O Bf5 {[f5d3 f5e4] The London bishop, outside the pawns.} 5. d3 h6 {[f5h7] A house for the bishop on h7.} 6. Nbd2 e6 {Only now.} 7. Qe1 {[e2e4] White prepares e4.} Be7 8. e4 Bh7 {Calmly out of the way.} 9. Qe2 O-O 10. e5 Nfd7 {White has kingside space. Black plays on the queenside with ...c5, ...b5 and ...a5.}` },
    { id: 'reti', name: 'Against the Réti and English', pgn: `1. Nf3 d5 2. c4 c6 3. b3 Nf6 4. g3 Bf5 {[f5]} 5. Bg2 e6 6. O-O Nbd7 7. Bb2 h6 8. d3 Be7 9. Nbd2 O-O {Lasker used this setup against Réti at New York 1924. Nothing in Black's position can be attacked.} 10. a3 a5 {[a5a4] Taking queenside space.}` },
    { id: 'london-white', name: 'The mirror: White plays the London', you: 'w', pgn: `1. d4 d5 2. Bf4 {The same setup with an extra move, so you can see where the name comes from.} Nf6 3. e3 c5 4. c3 Nc6 5. Nd2 {Delaying Nf3 so the b2 pawn can be guarded easily.} e6 6. Ngf3 Bd6 7. Bg3 {[g3d6] Letting Black trade and open the h-file.} O-O 8. Bd3 {[d3h7 f3e5] Every piece on a natural square. Ne5 and f4 come next.} b6 9. Ne5` },
  ],
},
{
  id: 'botvinnik-formation', name: 'Botvinnik Formation', eco: 'A25–A36', page: 18, side: 'w', family: 'flank',
  intro: 'Pawns on c4, d3 and e4 with a bishop on g2 and the knight on e2. It gives White an iron grip on d5. The hole on d4 is the price, and usually an affordable one.',
  white: ['Clamp d5, castle, then choose a break: f4 on the kingside, b4 on the queenside.', 'Keep the knight on e2 so the f-pawn can move.'],
  black: ['Use the d4 hole with a knight.', 'Break with ...f5, ...b5 or ...d5 if it can be arranged.'],
  key: 'The knight goes to e2, not f3. That is what makes f4 possible.',
  lines: [
    { id: 'vs-e5', name: 'Against ...e5', pgn: `1. c4 e5 2. Nc3 Nc6 3. g3 g6 4. Bg2 Bg7 5. e4 {[c4d5 e4d5] The formation. d5 is locked down.} d6 6. Nge2 {Leaving the f-pawn free.} Nge7 7. d3 O-O 8. O-O Be6 9. Nd5 {[d5] Using the square.} Qd7 10. Be3 f5 {[f5e4] Black's main break. White can answer with Qd2 and Rae1, or f4.} 11. Qd2` },
    { id: 'vs-kid', name: "Against a King's Indian setup", pgn: `1. c4 Nf6 2. Nc3 g6 3. g3 Bg7 4. Bg2 O-O 5. e4 d6 6. Nge2 c5 {[c5d4] Black grabs d4.} 7. O-O Nc6 8. d3 a6 9. h3 {Preparing Be3 without being bothered by ...Ng4.} Rb8 {[b7b5]} 10. a4 {Slowing ...b5.} Ne8 {[e8c7 c7e6] The knight heads for c7, e6 and then d4.} 11. Be3 Nd4` },
    { id: 'black', name: 'Black uses it too', you: 'b', pgn: `1. c4 c5 2. Nc3 Nc6 3. g3 g6 4. Bg2 Bg7 5. Nf3 e5 {[c5d4 e5d4] The mirror image: Black clamps d4.} 6. O-O Nge7 {To e7, so that ...f5 stays possible.} 7. d3 O-O 8. a3 {[b2b4]} d6 9. Rb1 a5 {Stopping b4.} 10. Ne1 {[e1c2 c2e3] White reroutes the knight toward e3 and d5.} Be6` },
  ],
},
{
  id: 'english', name: 'English Opening', eco: 'A10–A39', page: 35, side: 'w', family: 'flank',
  intro: 'White takes d5 from the side and keeps the center flexible. It can become a reversed Sicilian, or slide into Queen\'s Gambit and King\'s Indian positions.',
  white: ['Fianchetto on g2 and press on the light squares, d5 above all.', 'Expand on the queenside with a3 and b4.'],
  black: ['Take the center with ...e5, or mirror with ...c5.'],
  key: 'White\'s light-squared control is the theme. If you are unsure what to do, look at d5.',
  lines: [
    { id: 'reversed-sicilian', name: 'Reversed Sicilian', pgn: `1. c4 {[c4d5]} e5 {A Sicilian with colors reversed and White a move ahead.} 2. Nc3 Nf6 3. Nf3 Nc6 4. g3 d5 {Black opens the game.} 5. cxd5 Nxd5 6. Bg2 {[g2d5] A reversed Dragon.} Nb6 {Avoiding pressure on d5.} 7. O-O Be7 8. d3 O-O 9. a3 {[b2b4] Queenside expansion.} Be6 10. b4 {White has the long diagonal and a queenside initiative. Black has space in the center.} f6` },
    { id: 'four-knights', name: 'Four Knights 4...Bb4', pgn: `1. c4 e5 2. Nc3 Nf6 3. Nf3 Nc6 4. g3 Bb4 {[b4c3] Fighting for e4 and d5 by removing the knight.} 5. Bg2 O-O 6. O-O e4 {[e4f3]} 7. Ng5 {[g5e4]} Bxc3 8. bxc3 Re8 9. f3 {[f3e4] Opening the center for the two bishops. Kasparov used this against Karpov.} exf3 10. Nxf3 d5 {Dynamic and balanced.}` },
    { id: 'symmetrical', name: 'Symmetrical: Rubinstein', pgn: `1. c4 c5 2. Nf3 Nf6 3. Nc3 Nc6 4. g3 d5 5. cxd5 Nxd5 6. Bg2 Nc7 {[e7e5] Black wants a grip on d4 with ...e5, a Maroczy Bind with colors reversed.} 7. O-O e5 8. a3 {[b2b4] Breaking up the bind.} Rb8 {[g2b7] Getting off the diagonal.} 9. d3 Be7 10. Nd2 {[d2c4 g2c6] The knight heads for c4 and the bishop opens up.} Bd7 11. Nc4` },
  ],
},
{
  id: 'grob', name: 'Grob', eco: 'A00', page: 45, side: 'w', family: 'flank',
  intro: 'White throws the g-pawn forward on move one. It is objectively poor, and that is worth knowing, because the best way to face it is to stay calm and take the center.',
  white: ['Bishop on g2, then hit d5 and b7 with c4 and Qb3.', 'Hope Black gets greedy.'],
  black: ['Take the center with ...d5, ...e5 and ...c6.', 'Do not grab on g4 unless you know what comes next.'],
  key: 'Against odd openings, normal moves in the center are the refutation.',
  lines: [
    { id: 'greedy', name: 'Black grabs the pawn', you: 'w', pgn: `1. g4 d5 2. Bg2 {[g2d5]} Bxg4 {Accepting. It is playable, but White gets what White wants.} 3. c4 {[c4d5 d1b3 b3b7] Now the c8 bishop has left, so b7 is loose.} dxc4 $6 {Natural and risky.} 4. Bxb7 {[b7a8] Hitting the rook.} Nd7 5. Bxa8 Qxa8 6. f3 {White has won a rook for a bishop and pawn, though Black gets light-square play in return.}` },
    { id: 'solid', name: 'How to meet it', you: 'b', pgn: `1. g4 d5 2. Bg2 c6 {[c6d5] Shutting the diagonal. The most sensible reply.} 3. h3 e5 {Black takes the whole center for free.} 4. c4 {White hits at it from the side.} dxc4 {Taking, now that c6 is covered.} 5. Nc3 {[d1a4 a4c4] White will win the pawn back later.} Nf6 6. Nf3 Nbd7 {Black is already a little better, with normal development and a safe king.}` },
  ],
},
{
  id: 'hedgehog', name: 'Hedgehog Formation', eco: 'A30', page: 48, side: 'b', family: 'flank',
  intro: 'Black puts pawns on a6, b6, d6 and e6 and keeps everything behind them. White gets lots of space. Then, when White overreaches, the spines come out with ...b5 or ...d5.',
  white: ['Hold c4 and e4, and prevent both breaks.', 'Do not rush. The space is only useful if Black stays bottled up.'],
  black: ['Setup: ...Bb7, ...Be7, ...Nbd7, ...Qc7, rooks to c8 and e8.', 'Wait for the right moment for ...d5 or ...b5.'],
  key: 'Black\'s position is coiled, not passive. The whole point is the timing of ...d5 and ...b5.',
  lines: [
    { id: 'english', name: 'From the English', pgn: `1. c4 c5 2. Nf3 Nf6 3. g3 b6 {[c8b7]} 4. Bg2 Bb7 {[b7g2]} 5. O-O e6 6. Nc3 Be7 7. d4 cxd4 8. Qxd4 {Keeping the queen central so White avoids an early knight trade on d4.} d6 9. Rd1 {[d1d6] Pressure on d6.} a6 {[b5] The hedgehog is formed: a6, b6, d6, e6.} 10. b3 Nbd7 11. e4 Qc7 12. Bb2 O-O {[d6d5 b6b5] Now both sides shuffle. Black is waiting for the moment.}` },
    { id: 'kan', name: 'From the Sicilian', pgn: `1. e4 c5 2. Nf3 e6 3. d4 cxd4 4. Nxd4 a6 5. c4 {[c4d5 e4d5] The Maroczy Bind. Black answers with the hedgehog.} Nf6 6. Nc3 Qc7 {[c7c4] Eyeing the c4 pawn.} 7. a3 {Ruling out ...Bb4.} b6 {[c8b7]} 8. Be3 Bb7 {[b7e4]} 9. f3 d6 10. Be2 Be7 11. O-O Nbd7 {[d6d5 b6b5] The same four spines: a6, b6, d6, e6. The same two breaks to wait for.} 12. Qd2 O-O 13. Rfd1 Rac8` },
    { id: 'polugaevsky-ftacnik', name: 'Model game: Polugaevsky–Ftáčnik, 1982', pgn: `1. Nf3 Nf6 2. c4 c5 3. Nc3 e6 4. g3 b6 5. Bg2 Bb7 6. O-O Be7 7. d4 cxd4 8. Qxd4 d6 9. Rd1 a6 10. b3 Nbd7 11. e4 Qb8 12. Bb2 O-O {The spines are in place.} 13. Nd2 Rd8 14. a4 Qc7 15. Qe3 Rac8 16. Qe2 Ne5 17. h3 {White thinks there is time.} h5 {[h5h4] Softening the dark squares around the king.} 18. f4 Ng6 19. Nf3 d5 {[d5e4 d5c4] The break! Every black piece wakes up at once.} 20. cxd5 $2 h4 {[h4g3]} 21. Nxh4 Nxh4 22. gxh4 Qxf4 {[f4h4 e7c5]} 23. dxe6 fxe6 24. e5 $2 Bc5+ 25. Kh1 Nh5 {[h5g3] Ignoring everything: the threat is ...Ng3+.} 26. Qxh5 Qg3 {[g3g2 b7g2]} 27. Nd5 Rxd5 28. Rf1 Qxg2+ {The queen goes too.} 29. Kxg2 Rd2+ {[b7g2 d2h2] White resigned. The bishop on b7 finally has the diagonal, and mate follows.}` },
  ],
},
{
  id: 'kia', name: "King's Indian Attack", eco: 'A07–A08', page: 52, side: 'w', family: 'flank',
  intro: 'A King\'s Indian Defense with the white pieces and an extra move. You can use the same setup against the French, the Caro-Kann, the Sicilian and more. Fischer played it often in his early years.',
  white: ['Setup: Nf3, g3, Bg2, O-O, d3, Nbd2, e4.', 'Push e5 and attack the king with h4, Nf1 and Bf4.'],
  black: ['Expand on the queenside with ...b5, ...a5 and ...b4.', 'Open lines there before White\'s attack lands.'],
  key: 'The pawn on e5 is the wedge that splits Black\'s position. Everything goes to the kingside behind it.',
  lines: [
    { id: 'fischer', name: 'Model game: Fischer–Myagmarsuren, 1967', pgn: `1. e4 e6 2. d3 {Avoiding all the main-line French.} d5 3. Nd2 Nf6 4. g3 c5 5. Bg2 Nc6 6. Ngf3 Be7 7. O-O O-O 8. e5 {[e5f6] The wedge.} Nd7 9. Re1 b5 {Black goes for the queenside.} 10. Nf1 {[f1h2 h2g4 f1e3] The knight travels to the kingside.} b4 11. h4 {[h4h5]} a5 12. Bf4 a4 13. a3 {A pause to stop ...a3, which would pry open the dark squares.} bxa3 14. bxa3 Na5 15. Ne3 Ba6 16. Bh3 {[h3e6] Eyeing sacrifices on e6.} d4 17. Nf1 Nb6 18. Ng5 Nd5 19. Bd2 Bxg5 20. Bxg5 {The dark squares around Black's king are now bare.} Qd7 21. Qh5 Rfc8 22. Nd2 Nc3 23. Bf6 {[f6g7 h5h6] Threatening Qg5 and mate.} Qe8 24. Ne4 g6 25. Qg5 Nxe4 26. Rxe4 {[e4h4]} c4 27. h5 cxd3 28. Rh4 {[h4h7]} Ra7 29. Bg2 {[g2e4] A quiet move in the middle of the attack. The bishop needs the e4 square.} dxc2 $2 30. Qh6 Qf8 31. Qxh7+ {[h4h7] Black resigned. 31...Kxh7 32. hxg6+ Kxg6 33. Be4 is checkmate.}` },
    { id: 'reversed-kid', name: 'Reversed Classical', pgn: `1. Nf3 d5 2. g3 c5 3. Bg2 Nc6 4. O-O e5 {Black takes the full center, just as White does in the King's Indian.} 5. d3 Nf6 6. Nbd2 Be7 7. e4 {[e4d5] The same break as Black's ...e5 in the real King's Indian.} O-O 8. Re1 d4 {Closing. Now White plays a kingside attack with an extra move.} 9. a4 {Securing c4 for the knight.} Ne8 10. Nc4 f6 {[h2h4 f2f4] White follows up with f4 or h4.}` },
  ],
},
{
  id: 'larsen', name: "Larsen's Opening", eco: 'A01', page: 55, side: 'w', family: 'flank',
  intro: 'White fianchettoes the queen\'s bishop on move one and attacks the center from long range. Bent Larsen won many good games with it, and one very famous game against it is a warning about careless development.',
  white: ['Pressure e5 with Bb2, e3 and Bb5.', 'Add f4 or c4 to undermine the center.'],
  black: ['Take the center with ...e5 and ...d5 and support it with pieces.'],
  key: 'The b2 bishop needs the e5 pawn gone. Every White idea tries to remove or undermine it.',
  lines: [
    { id: 'e5', name: 'Against ...e5', pgn: `1. b3 e5 {Blocking the diagonal in advance.} 2. Bb2 Nc6 3. e3 d5 4. Bb5 {[b5c6 b2e5] Attacking the defender of e5.} Bd6 5. f4 {[f4e5] The ambitious way: hit e5 again.} Qe7 6. Nf3 f6 {Black props up the center.} 7. Nc3 {[c3d5] Keeping the tension. Taking on e5 right away only helps Black.} Be6 8. O-O O-O-O {White has pressure on both center pawns; Black has space and an open game ahead.}` },
    { id: 'd5', name: 'Against ...d5', pgn: `1. b3 d5 2. Bb2 c5 3. e3 Nc6 4. Bb5 {[b5c6] A Nimzo-Indian with an extra move for White.} Bd7 5. Nf3 e6 6. O-O Nf6 7. d3 Be7 8. Bxc6 {White gives up a bishop to control e5.} Bxc6 9. Ne5 {[e5c6] The outpost.} Rc8 10. Nd2 O-O {f4 comes next, with a pleasant position to play.} 11. f4` },
    { id: 'spassky', name: 'Warning: Larsen–Spassky, 1970', you: 'b', pgn: `1. b3 e5 2. Bb2 Nc6 3. c4 Nf6 4. Nf3 $6 {Provocative. It invites the pawn forward.} e4 5. Nd4 Bc5 6. Nxc6 dxc6 {[c8f5 d8d1] Black recaptures to open lines.} 7. e3 Bf5 8. Qc2 Qe7 9. Be2 O-O-O 10. f4 $2 {White has not moved the kingside pieces and weakens the king.} Ng4 {[g4e3 e7h4]} 11. g3 h5 {[h5h4] Straight at it.} 12. h3 h4 {Offering the knight.} 13. hxg4 hxg3 {[h8h1]} 14. Rg1 Rh1 $1 {[h1g1] A whole rook, to win one move for the pawn.} 15. Rxh1 g2 {[g2h1 g2g1] The pawn cannot be stopped.} 16. Rf1 Qh4+ 17. Kd1 gxf1=Q+ {Larsen resigned after 17 moves, on board one of USSR against the Rest of the World in 1970.}` },
  ],
},
{
  id: 'orangutan', name: 'Orangutan', eco: 'A00', page: 59, side: 'w', family: 'flank',
  intro: 'Also called the Sokolsky or Polish. Tartakower named it in New York in 1924 after a visit to the zoo. White grabs queenside space and offers the b-pawn for a center pawn.',
  white: ['Bishop on b2, trade the b-pawn for Black\'s e-pawn, then use the extra center pawn.'],
  black: ['Take the center. ...e5 is direct, ...d5 is solid.'],
  key: 'A wing pawn for a center pawn is a good trade. If Black takes on b4, White takes on e5.',
  lines: [
    { id: 'exchange', name: 'Exchange 2...Bxb4', pgn: `1. b4 {[b4b5]} e5 {[f8b4 e7e5] Taking the center and hitting b4.} 2. Bb2 {[b2e5] Hitting back.} Bxb4 3. Bxe5 {A flank pawn for a center pawn.} Nf6 {Black gets quick development.} 4. c4 O-O 5. e3 d5 6. cxd5 Nxd5 7. Nf3 Nc6 {[c6e5] Gaining time on the bishop.} 8. Bb2 Re8 9. Be2 {White has more center pawns, Black has a lead in development. Castle before doing anything clever.} Bf5 10. O-O` },
    { id: 'd5', name: 'Solid 1...d5', pgn: `1. b4 d5 2. Bb2 Nf6 3. e3 e6 {[f8b4]} 4. b5 {Avoiding trouble and gaining space.} c5 {Black uses the c5 square while it is available.} 5. Nf3 Be7 6. Be2 O-O 7. O-O a6 {[a6b5] Challenging the advanced pawn.} 8. a4 b6 {A calm, original middlegame. White has queenside space, Black has the center.}` },
    { id: 'f6', name: 'Gambit against 2...f6', pgn: `1. b4 e5 2. Bb2 f6 {Protecting e5, but the king's diagonal is weakened.} 3. e4 {[f1c4 c4g8] White gives the b-pawn to open lines toward f7 and g8.} Bxb4 4. Bc4 {[c4g8]} Ne7 5. Qh5+ {[h5e8]} Ng6 6. f4 {[f4e5 f4f5] More fuel.} exf4 {White has a wild attack for two pawns. Fun, but not something to trust in a serious game.} 7. a3` },
  ],
},
{
  id: 'reti', name: 'Réti Opening', eco: 'A04–A09', page: 76, side: 'w', family: 'flank',
  intro: 'Named after Richard Réti, who ended Capablanca\'s eight-year unbeaten run with it in 1924. White controls the center with pieces and flank pawns first, and occupies it later.',
  white: ['Pressure d5 with c4 and Bg2.', 'Double fianchetto and pick the right moment for d4 or e4.'],
  black: ['Choose: hold d5, push ...d4, or take on c4.'],
  key: 'You do not have to put a pawn in the center to control it. You do have to attack it.',
  lines: [
    { id: 'e6', name: 'Classical ...e6', pgn: `1. Nf3 d5 2. c4 {[c4d5] The Réti move.} e6 3. g3 Nf6 4. Bg2 Be7 5. O-O O-O 6. b3 {[c1b2] Both bishops on long diagonals.} c5 7. Bb2 Nc6 8. e3 b6 9. Nc3 Bb7 {Almost symmetrical.} 10. cxd5 Nxd5 11. Nxd5 Qxd5 {White has an easy game and plays d4 next.} 12. d4` },
    { id: 'd4', name: 'Advance 2...d4', pgn: `1. Nf3 d5 2. c4 d4 {Black takes space. This is a Benoni with colors reversed.} 3. g3 Nc6 4. Bg2 e5 5. d3 Nf6 6. O-O {White will break with e3 or b4.} Be7 7. e3 {[e3d4]} O-O 8. exd4 exd4 {[e1e8] A reversed Modern Benoni with an extra move.} 9. Re1 Re8` },
    { id: 'dxc4', name: 'Accepted 2...dxc4', pgn: `1. Nf3 d5 2. c4 dxc4 3. Na3 {[a3c4] Taking back with the knight, which then eyes e5.} c5 4. Nxc4 Nc6 5. b3 f6 {[e7e5] Building a big center and blunting the coming b2 bishop.} 6. Bb2 e5 {Black has the center. White will try to undermine it with e3 and d4.} 7. g3 Nge7 8. Bg2` },
  ],
},
];
