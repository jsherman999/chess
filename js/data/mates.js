// The mating patterns. Each line starts from a position (fen) and ends in checkmate.
// Same comment markup as the openings; `lead` is shown before the first move.

export const MATES = [
{
  id: 'anastasia', name: "Anastasia's Mate", page: 154,
  intro: 'A knight on e7 takes g8 and g6 away from a king on the h-file. Then a rook slides over and gives mate down the file. The name comes from a novel published in 1803.',
  see: 'Knight can reach e7 with check, the king is stuck on h8 or h7, and a rook can get to the h-file.',
  lines: [
    { id: 'pattern', name: 'The pattern', fen: 'r4rk1/pb3ppp/8/3N3Q/8/4R3/Pq3PPP/6K1 w - - 0 1', lead: 'White is down material and the black queen is close to home. You have three moves.', pgn: `1. Ne7+ {[e7g8 e7g6] The knight gives check and quietly seals g8 and g6.} Kh8 2. Qxh7+ {[h7h8 e3h3] The queen drags the king onto the file.} Kxh7 3. Rh3# {The g7 pawn blocks its own king, and the knight guards everything else.}` },
    { id: 'black', name: 'Your turn, as Black', fen: 'r5k1/pp3ppp/8/4r3/3n3q/1QP5/PP3PPP/R4RK1 b - - 0 1', lead: 'Same idea from the other side of the board. Look for the square that matches e7.', pgn: `1... Ne2+ {[e2g1 e2g3] e2 is the mirror image of e7.} 2. Kh1 Qxh2+ {[h2h1 e5h5]} 3. Kxh2 Rh5# {The knight covers g1 and g3, the g2 pawn blocks the rest.}` },
  ],
},
{
  id: 'back-rank', name: 'Back Rank Mate', page: 155,
  intro: 'A rook or queen lands on the last rank and the king is boxed in by its own pawns. It is the most common mate in real games, usually set up by luring away a defender.',
  see: 'No escape square for the king, and only one piece guarding the back rank.',
  lines: [
    { id: 'pattern', name: 'The pattern', fen: '3r2k1/5ppp/p7/8/4Q3/8/Pq3PPP/4R1K1 w - - 0 1', lead: 'The rook on d8 is the only defender of the back rank.', pgn: `1. Qe8+ {[e8g8 e1e8] The queen offers itself on the square the rook has to guard.} Rxe8 2. Rxe8# {[f7 g7 h7] Three healthy pawns, one dead king. A single move like ...h6 earlier would have saved the game.}` },
    { id: 'black', name: 'Your turn, as Black', fen: '3rr1k1/Q4ppp/8/1q6/8/2P5/5PPP/5RK1 b - - 0 1', lead: 'White has a rook at home, so a plain check on d1 does not work. Yet.', pgn: `1... Qxf1+ {[f1g1] Remove the defender.} 2. Kxf1 Rd1# {[d1f1 e8e2] The other rook covers e2, so the king cannot run.}` },
  ],
},
{
  id: 'blackburne', name: "Blackburne's Mate", page: 157,
  intro: 'Two bishops and a knight finish the job against a castled king. One bishop mates on h7, the knight protects it, and the other bishop covers the dark squares.',
  see: 'Bishops raking toward the king, a knight on g5, and a pawn on g6 that can be pulled away.',
  lines: [
    { id: 'pattern', name: 'The pattern', fen: 'r4rk1/pb3p2/1p1qp1p1/6Nn/8/1P1B4/PB3PPP/3Q2K1 w - - 0 1', lead: 'The pawn on g6 blocks your light-squared bishop. How do you make it move?', pgn: `1. Qxh5 {[h5h7 h5h8] Threatening mate on h7 and h8. The queen cannot be ignored.} gxh5 {Black can last a move longer with ...Qxh2+, but the result is the same.} 2. Bh7# {[g5h7 b2h8 b2g7] The knight protects the bishop, and the bishop on b2 owns g7 and h8.}` },
    { id: 'black', name: 'Your turn, as Black', fen: 'r2q1rk1/pb3ppp/1p1b4/8/2PP2nN/1PQ1N1P1/PB3P2/R4RK1 b - - 0 1', lead: 'Your bishops are pointing at the king. The g3 pawn is in the way.', pgn: `1... Qxh4 {[h4h2 h4h1] Threatening mate on h2 and h1.} 2. gxh4 Bh2# {[g4h2 b7h1 b7g2] Knight, bishop, bishop.}` },
  ],
},
{
  id: 'boden', name: "Boden's Mate", page: 158,
  intro: 'Two bishops cross their diagonals on a king that has castled long. Samuel Boden showed it off in London in 1853. A queen sacrifice on the c-file usually opens the way.',
  see: 'The king has castled queenside, your bishops have open crossing diagonals, and its own pieces block d1 and d2 (or d8 and d7).',
  lines: [
    { id: 'schulder', name: 'Schulder–Boden, 1853', fen: '2k1rb1r/ppp3pp/2n2q2/3B1b2/5P2/2P1BQ2/PP1N1P1P/2KR3R b - - 0 14', lead: 'Boden is Black here. The bishop on f5 already covers b1 and c2.', pgn: `14... Qxc3+ {[c3c1 f8a3] The pawn on b2 must capture, and that opens a3.} 15. bxc3 Ba3# {[a3c1 f5b1 f5c2] Two diagonals cross, and White's own rook and knight close the door.}` },
    { id: 'canal', name: "Canal's queen sacrifice, 1934", fen: '2kr2nr/pp1n1ppp/2p1p3/q7/1b1P1B2/P1N2Q1P/1PP1BPP1/R3K2R w KQ - 1 11', lead: 'Esteban Canal played this in a simultaneous display in Budapest. White gives up both rooks and the queen. The opening was a Center-Counter.', pgn: `11. axb4 {[b4a5] Leaving the rook hanging on purpose.} Qxa1+ 12. Kd2 {And the second one.} Qxh1 13. Qxc6+ {[c6c8 e2a6] Now the queen.} bxc6 14. Ba6# {[a6c8 f4b8 f4c7] The two bishops cross on Black's king. It became known as the Peruvian Immortal.}` },
  ],
},
{
  id: 'damiano', name: "Damiano's Mate", page: 160,
  intro: 'A pawn on g6 locks in the king, and the queen mates on h7. The trick is getting the queen to the h-file with check, by sacrificing one or two rooks on h8. Pedro Damiano published it in 1512.',
  see: 'Your pawn is on g6, the h-file is open, and a rook is standing where the queen would like to be.',
  lines: [
    { id: 'pattern', name: 'The pattern', fen: 'r4rk1/pp1b2p1/6P1/8/3q4/7R/PP2QPP1/6K1 w - - 0 1', lead: 'The queen wants h7. Getting it to the h-file without giving Black a free move is the problem.', pgn: `1. Rh8+ {[h8g8] A rook to pull the king onto the h-file.} Kxh8 2. Qh5+ {[h5h8] The queen arrives with check, so Black has no time to defend.} Kg8 3. Qh7# {[g6h7 g6f7] The pawn protects the queen and covers f7.}` },
    { id: 'two-rooks', name: 'Your turn: two rooks', fen: 'r4rk1/1b4p1/pq4P1/1p6/3p4/3P1P2/PPP5/1K1QR2R w - - 0 1', lead: 'The queen has no diagonal this time. It needs the whole first rank cleared. Five moves.', pgn: `1. Rh8+ Kxh8 2. Rh1+ {[h1h8] The second rook steps in with check.} Kg8 3. Rh8+ {[h8g8] And gives itself up too.} Kxh8 4. Qh1+ {[h1h8] The first rank is clear at last.} Kg8 5. Qh7# {Two rooks for one tempo each. This is almost exactly how Damiano showed it five hundred years ago.}` },
  ],
},
{
  id: 'greco', name: "Greco's Mate", page: 162,
  intro: 'A bishop on the a2-g8 diagonal keeps the king in the corner, and a queen or rook mates on the h-file. A knight sacrifice on g6 is the usual way to open the file.',
  see: 'The f-pawn is gone, your bishop controls g8, and the king is on h8 behind an h-pawn that can be lured away.',
  lines: [
    { id: 'pattern', name: 'The pattern', fen: 'r4r1k/pbq3pp/1p6/4N3/2B5/3Q4/PP3PPP/6K1 w - - 0 1', lead: 'The bishop on c4 already controls g8. Only the h-pawn is keeping the king alive.', pgn: `1. Ng6+ {[g6h8] The knight forces the h-pawn off its file.} hxg6 2. Qh3# {[h3h8 c4g8] The bishop holds g8, and the g7 pawn blocks the last way out.}` },
    { id: 'black', name: 'Your turn, as Black', fen: '3rr1k1/pp3ppp/8/2bq4/Q1B1n3/2N5/PP4PP/R4R1K b - - 0 1', lead: 'Your queen is attacked twice. Good thing you do not need to save it.', pgn: `1... Ng3+ {[g3h1 c5g1] The bishop on c5 covers g1, so White must capture.} 2. hxg3 Qh5# {[h5h1 c5g1] The queen was under attack a moment ago. Now it is over.}` },
  ],
},
{
  id: 'legal', name: "Légal's Mate", page: 163,
  intro: 'White lets the queen go and mates with three minor pieces. The Sire de Légal played it in Paris around 1750. It punishes an early ...Bg4 pin that is not properly backed up.',
  see: 'Your f3 knight is pinned to the queen by a bishop, and your bishop on c4 and knight on c3 are ready.',
  lines: [
    { id: 'pattern', name: 'The original idea', pgn: `1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 {[g4f3 g4d1] The pin. It looks as if the knight cannot move.} 4. Nc3 g6 $2 {A wasted move, and Black needed that time.} 5. Nxe5 {[f3e5] The knight moves anyway! The queen is hanging.} Bxd1 $4 {5...dxe5 6. Qxg4 just costs a pawn. Greed costs the game.} 6. Bxf7+ {[f7e8 e5f7]} Ke7 7. Nd5# {[d5e7 e5d7 f7e6 f7e8] Three minor pieces cover every square.}` },
    { id: 'check-first', name: 'When it works, and when it does not', fen: 'r2qkbnr/ppp2ppp/2np4/4p2b/2B1P3/2N2N1P/PPPP1PP1/R1BQK2R w KQkq - 1 6', lead: 'Black has a knight on c6 this time. Does Nxe5 still work? With h3 and ...Bh5 thrown in, yes: after 6. Nxe5 Nxe5 7. Qxh5 Nxc4, White has 8. Qb5+ and wins the knight back with an extra pawn.', pgn: `6. Nxe5 {[d1h5] Now the bishop on h5 is loose as well.} Bxd1 $4 7. Bxf7+ Ke7 8. Nd5# {[d5e7 e5d7 f7e6 f7e8] Without h3 and ...Bh5, 6...Nxe5 would simply win a piece. Always check the capture on e5 before you try this.}` },
  ],
},
{
  id: 'morphy', name: "Morphy's Mate", page: 164,
  intro: 'A bishop mates on the long diagonal while a rook on the g-file cuts off g8. A queen sacrifice on f6 is the classic way to open the g-file.',
  see: 'A bishop on b2, a rook that can reach g3 or g1, and a knight on f6 that is the only thing plugging the diagonal.',
  lines: [
    { id: 'pattern', name: 'The pattern', fen: 'r4rk1/pp3ppp/q1b2n2/8/8/1P1R1Q2/PB3PPP/6K1 w - - 0 1', lead: 'Both your queen and your rook are attacked. Attack something bigger.', pgn: `1. Qxf6 {[f6g7] Threatening mate on g7 and opening the diagonal.} gxf6 2. Rg3+ {[g3g8] The g-file is open now.} Kh8 3. Bxf6# {[f6h8 g3g8] The bishop mates, the rook guards g8, the h7 pawn does the rest.}` },
    { id: 'paulsen', name: 'Paulsen–Morphy, New York 1857', fen: '4r1k1/p1pb1ppp/Qbp1r3/8/1P6/2Pq1B2/R2P1PPP/2B2RK1 b - - 0 17', lead: 'The game behind the name. Morphy is Black and thought for a long time before playing his next move.', pgn: `17... Qxf3 {[f3g1 e6g6] The queen for a bishop, to rip open the g-file.} 18. gxf3 Rg6+ 19. Kh1 Bh3 {[h3g2] Threatening ...Bg2+.} 20. Rd1 Bg2+ 21. Kg1 Bxf3+ 22. Kf1 Rg2 {[g2f2] Morphy played 22...Bg2+ here and won too. This move, found later by analysts, forces mate.} 23. Qd3 Rxf2+ 24. Kg1 Rg2+ 25. Kh1 Rg1# {[f3h1 g1h1] Double check and mate.}` },
  ],
},
{
  id: 'morphy-concealed', name: "Morphy's Concealed Mate", page: 165,
  intro: 'The same bishop and rook, but the mate comes from a discovered check. The rook has to take the f7 pawn first, so that Black cannot answer the discovery with ...f6.',
  see: 'A rook on g7 with a bishop behind it on the long diagonal. Every rook move is a discovered check.',
  lines: [
    { id: 'pattern', name: 'The pattern', fen: 'r4rk1/pp3ppp/1qb5/2p5/8/1P4R1/PB3PPP/6K1 w - - 0 1', lead: 'You are a queen down with only a rook and bishop attacking. That is enough, if you get the order right.', pgn: `1. Rxg7+ {[b2g7] The bishop protects the rook.} Kh8 {[g7g3 f7f6] Now 2. Rg3+ looks strong, but 2...f6 blocks and the attack is over.} 2. Rxf7+ {[b2h8] So take the f-pawn first, with discovered check.} Kg8 3. Rg7+ {Back again.} Kh8 4. Rg3+ {[b2h8 g3g8] Now the discovery works. There is no pawn left to block with.} Rf6 {The only block, and it does not help.} 5. Bxf6#` },
  ],
},
{
  id: 'pillsbury', name: "Pillsbury's Mate", page: 165,
  intro: 'Morphy\'s Mate with the roles swapped. The bishop covers h8 and g7, and the rook gives mate on the g-file. Harry Nelson Pillsbury used the idea against Lee in London in 1899.',
  see: 'Bishop on the long diagonal, one rook on the g-file, and a second rook ready to replace it.',
  lines: [
    { id: 'pattern', name: 'The pattern', fen: '3r1rk1/pp3ppp/8/8/4N3/1P4R1/PBq2P1P/3R3K w - - 0 1', lead: 'Black threatens nearly everything you have. Strike first.', pgn: `1. Rxg7+ {[b2g7]} Kh8 2. Rg8+ {[g8h8 b2h8] Double check! The king has to take.} Kxg8 3. Rg1# {[g1g8 b2h8 b2g7] The second rook arrives, and the bishop holds h8 and g7.}` },
  ],
},
{
  id: 'reti', name: "Réti's Mate", page: 167,
  intro: 'A queen sacrifice pulls the king into a double check, and a bishop mates in the open. Réti did it to Tartakower in Vienna in 1910, in eleven moves.',
  see: 'Rook and bishop lined up on the d-file, and a king that can be dragged to d8.',
  lines: [
    { id: 'game', name: 'Réti–Tartakower, 1910', pgn: `1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 Nf6 5. Qd3 e5 {Too eager. Black opens the center before developing.} 6. dxe5 Qa5+ 7. Bd2 Qxe5 8. O-O-O {[d1d8] The rook lines up on the d-file behind the bishop and queen.} Nxe4 $4 {[d3d8] It looks like Black has won a knight.} 9. Qd8+ {[d8e8 d2g5] Boom.} Kxd8 10. Bg5+ {[g5d8 d1d8] Double check from bishop and rook. Only a king move is legal.} Kc7 11. Bd8# {[d8c7 d1d8] The bishop mates, protected by the rook. Black's own pieces block b8, b7 and c6.}` },
    { id: 'other', name: 'If the king goes to e8', fen: 'rnb1kb1r/pp3ppp/2p5/4q3/4n3/3Q4/PPPB1PPP/2KR1BNR w kq - 0 9', lead: 'Same position. This time Black picks the other square after the double check.', pgn: `9. Qd8+ Kxd8 10. Bg5+ Ke8 11. Rd8# {[d8e8 g5d8] The rook mates instead, protected by the bishop. Both branches had to work before White could give up the queen.}` },
  ],
},
{
  id: 'rook-knight-pawn', name: 'Rook, Knight and Pawn Mate', page: 168,
  intro: 'No queen needed. The rook gives check while a knight and a pawn take away the flight squares between them.',
  see: 'An advanced pawn next to the enemy king, and a knight that covers exactly the squares the pawn does not.',
  lines: [
    { id: 'pattern', name: 'On the h-file', fen: 'r4r1k/pp2Np1p/4pP2/2b4Q/8/3R4/PPq2PP1/6K1 w - - 0 1', lead: 'The f6 pawn covers g7. The knight covers g8 and g6. You just need the h-file.', pgn: `1. Qxh7+ {[h7h8 d3h3]} Kxh7 2. Rh3# {[h3h7 e7g8 e7g6 f6g7] Rook, knight and pawn: each one is essential.}` },
    { id: 'endgame', name: 'In an endgame', fen: '5kr1/7R/p2p1P2/r7/2PN3P/2b3P1/P5K1/8 w - - 0 1', lead: 'Rooks are often traded in endgames, but three pieces next to a king can still mate.', pgn: `1. Ne6+ {[e6d8 e6f8] Taking d8 and f8.} Ke8 2. Re7# {[f6e7 e7d7 e7f7] The pawn protects the rook, the rook covers the seventh rank.}` },
  ],
},
{
  id: 'smothered', name: 'Smothered Mate', page: 169,
  intro: 'A lone knight mates a king that is buried by its own pieces. The full version, with a double check and a queen sacrifice, was already in Lucena\'s book of 1497.',
  see: 'Queen on the a2-g8 diagonal, knight that can reach f7, and a king with no air.',
  lines: [
    { id: 'pattern', name: "Philidor's Legacy", fen: 'r2r2k1/pp4pp/1q6/2b3N1/8/8/PP2QPPP/6K1 w - - 0 1', lead: 'Black is about to crash through on f2. You have a forced win, starting with a check.', pgn: `1. Qc4+ {[c4g8]} Kh8 {1...Kf8 allows 2. Qf7 mate. 1...Rd5 only delays things.} 2. Nf7+ Kg8 3. Nh6+ {[c4g8 h6g8] Double check from queen and knight. The king must move, and f8 loses to Qf7.} Kh8 4. Qg8+ {[g8h8] The most famous sacrifice in chess. The king cannot take because the knight protects g8.} Rxg8 5. Nf7# {[f7h8 g8 g7 h7] Smothered by its own rook and pawns.}` },
    { id: 'black', name: 'Your turn, as Black', fen: 'r4rk1/pQ3ppp/1pq5/8/6n1/2N2B2/PP4PP/R3R1K1 b - - 0 1', lead: 'Your queen is attacked. Find the same five moves with the black pieces.', pgn: `1... Qc5+ {[c5g1]} 2. Kh1 Nf2+ 3. Kg1 Nh3+ {[c5g1 h3g1] Double check.} 4. Kh1 Qg1+ {[g1h1]} 5. Rxg1 Nf2# {[f2h1 g1 g2 h2] Beautiful every time.}` },
  ],
},
{
  id: 'two-minor', name: 'Two Minor Piece Mate', page: 171,
  intro: 'Two bishops, or a bishop and a knight, can finish a king without help from the heavy pieces. The queen\'s only job is to disappear at the right moment.',
  see: 'Your minor pieces are close to the king and work on squares of different colors.',
  lines: [
    { id: 'bishop-knight', name: 'Bishop and knight', fen: '3r1rk1/pp3pqp/2n3pQ/2b3B1/6N1/8/PP3PPP/R5K1 w - - 0 1', lead: 'Black has just offered a queen trade on g7. Accept it.', pgn: `1. Qxg7+ {[g7g8] It looks like a routine trade.} Kxg7 2. Bf6+ {[f6g7 f6h8] The bishop takes over the dark squares.} Kg8 3. Nh6# {[h6g8 f6g7 f6h8] The knight mates and the bishop guards the corner. Also known as the suffocation mate.}` },
    { id: 'evergreen', name: 'Two bishops: the Evergreen Game, 1852', fen: '1r2k1r1/pbppnp1p/1b3P2/8/Q7/B1PB1q2/P4PPP/3R2K1 w - - 0 21', lead: 'Adolf Anderssen has already given a knight and a rook, and Black threatens mate on g2. The finish starts with the queen.', pgn: `21. Qxd7+ {[d7e8 d1d7] Pulling the king onto the open d-file.} Kxd7 22. Bf5+ {[f5d7 d1d7] Double check.} Ke8 {22...Kc6 23. Bd7 is also mate.} 23. Bd7+ {[d7e8]} Kf8 24. Bxe7# {[e7f8 d7e8 f6g7] Two bishops and a pawn. People have been enjoying this one since 1852.}` },
  ],
},
];
