// Maia-3 in the browser. Encoding ported from CSSLab/maia-platform-frontend (GPL-3.0)
// via jlcuadros/maia-stockfish-analysis (AGPL-3.0).
const Maia = (() => {
  let session, moves;
  const flipSq = s => s[0] + (9 - s[1]);
  const flipMove = u => flipSq(u.slice(0,2)) + flipSq(u.slice(2,4)) + u.slice(4);
  const swap = t => t.replace(/[a-z]/gi, c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase());
  function mirror(fen) {
    const [b,t,c,ep] = fen.split(' ');
    const sc = c === '-' ? '-' : [...'KQkq'].filter(x => swap(c).includes(x)).join('');
    return `${b.split('/').reverse().map(swap).join('/')} ${t === 'w' ? 'b' : 'w'} ${sc} ${ep === '-' ? '-' : flipSq(ep)} 0 1`;
  }
  function tokens(fen) {
    const out = new Float32Array(768);
    fen.split(' ')[0].split('/').forEach((row, r) => {
      let file = 0;
      for (const ch of row) {
        if (+ch) file += +ch;
        else out[((7 - r) * 8 + file++) * 12 + 'PNBRQKpnbrqk'.indexOf(ch)] = 1;
      }
    });
    return out;
  }
  async function load() {
    ort.env.wasm.wasmPaths = new URL('ort/', location.href).href;
    ort.env.wasm.numThreads = 1;
    const get = async u => { const r = await fetch(u); if (!r.ok) throw Error(u + ' ' + r.status); return r; };
    moves = await (await get('maia-moves.json')).json();
    session = await ort.InferenceSession.create(new Uint8Array(await (await get('engine/maia3.onnx')).arrayBuffer()));
  }
  // returns { uciMove: probability } for a player of the given rating
  async function predict(fen, elo) {
    const black = fen.split(' ')[1] === 'b', f = black ? mirror(fen) : fen;
    const legal = new Chess(f).moves({verbose: true}).map(m => m.from + m.to + (m.promotion || ''));
    const e = () => new ort.Tensor('float32', Float32Array.of(elo), [1]);
    const out = await session.run({tokens: new ort.Tensor('float32', tokens(f), [1,64,12]), elo_self: e(), elo_oppo: e()});
    const logits = legal.map(u => out.logits_move.data[moves[u]]);
    const max = Math.max(...logits), ex = logits.map(v => Math.exp(v - max)), sum = ex.reduce((a,b) => a + b, 0);
    return Object.fromEntries(legal.map((u,i) => [black ? flipMove(u) : u, ex[i] / sum]));
  }
  return {load, predict};
})();
