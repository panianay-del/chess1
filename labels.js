// Move labels: an approximation written for this site, not Chess.com's own method.
const Labels = (() => {
  const TYPES = [
    ['brilliant','!!','Brilliant','#0f9f94'], ['great','!','Great','#3f6fb5'], ['best','★','Best','#4c8c2b'],
    ['excellent','✓✓','Excellent','#5d9e3a'], ['good','✓','Good','#6f8f62'], ['book','📖','Book','#8a6a48'],
    ['inaccuracy','?!','Inaccuracy','#b89016'], ['mistake','?','Mistake','#d0741c'],
    ['miss','✕','Miss','#d4544c'], ['blunder','??','Blunder','#c02a22']
  ];
  const LINES = [
    'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7', 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6', 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5',
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6', 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6',
    'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4', 'e4 e6 d4 d5 Nc3 Nf6', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4', 'e4 d5 exd5 Qxd5 Nc3 Qa5',
    'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7', 'd4 d5 c4 c6 Nf3 Nf6 Nc3', 'd4 d5 Bf4 Nf6 e3 c5', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6',
    'd4 Nf6 c4 e6 Nc3 Bb4', 'c4 e5 Nc3 Nf6', 'Nf3 d5 g3 Nf6 Bg2'
  ];
  const key = fen => fen.split(' ').slice(0,3).join(' ');
  let book;
  function isBook(fen, san) {
    if (!book) {
      book = new Set();
      for (const line of LINES) {
        const g = new Chess();
        for (const m of line.split(' ')) { const k = key(g.fen()); g.move(m); book.add(k + '|' + m); }
      }
    }
    return book.has(key(fen) + '|' + san);
  }
  const VAL = {p:1, n:3, b:3, r:5, q:9, k:100};
  function isSacrifice(fen, m) {
    const g = new Chess(fen); g.move(m.san);
    return g.moves({verbose:true}).filter(r => r.to === m.to && r.captured).some(r => {
      if (VAL[m.piece] - (VAL[m.captured] || 0) < 2) return false;
      if (VAL[r.piece] < VAL[m.piece]) return true;
      const h = new Chess(g.fen()); h.move(r.san);
      return !h.moves({verbose:true}).some(x => x.to === m.to);
    });
  }
  // cands: [{u, info, cp}] ; bestU: engine's best move
  function classify(fen, cands, bestU, winPct) {
    const top = Math.max(...cands.map(c => c.cp));
    const bestWin = winPct(top);
    const others = cands.filter(c => c.u !== bestU).map(c => winPct(c.cp));
    const gap = others.length ? bestWin - Math.max(...others) : 0;
    for (const c of cands) {
      const win = winPct(c.cp), loss = c.u === bestU ? 0 : Math.max(0, bestWin - win);
      if (loss <= 2 && win >= 40 && winPct(top) < 97 && isSacrifice(fen, c.info)) c.type = 'brilliant';
      else if (isBook(fen, c.info.san) && loss <= 8) c.type = 'book';
      else if (c.u === bestU) c.type = gap >= 15 ? 'great' : 'best';
      else if (loss <= 2) c.type = 'excellent';
      else if (loss <= 5) c.type = 'good';
      else if (bestWin >= 70 && loss >= 15 && win >= 40) c.type = 'miss';
      else if (loss <= 10) c.type = 'inaccuracy';
      else if (loss <= 20) c.type = 'mistake';
      else c.type = 'blunder';
    }
  }
  return {TYPES, classify};
})();
