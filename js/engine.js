// Talks to Stockfish in a worker, one search at a time.
export const LEVELS = [
  { name: 'Warm-up', note: 'Makes real mistakes. Good for trying an opening for the first time.', skill: 0, go: 'depth 2' },
  { name: 'Level 2', note: 'Set to about 1400.', elo: 1400, go: 'movetime 350' },
  { name: 'Level 3', note: 'Set to about 1600.', elo: 1600, go: 'movetime 400' },
  { name: 'Level 4', note: 'Set to about 1800.', elo: 1800, go: 'movetime 450' },
  { name: 'Level 5', note: 'Set to about 2000.', elo: 2000, go: 'movetime 500' },
  { name: 'Level 6', note: 'Set to about 2300.', elo: 2300, go: 'movetime 600' },
  { name: 'Full strength', note: 'Stockfish with no limits. Nobody beats this.', go: 'movetime 900' },
];

class Engine {
  constructor() { this.jobs = Promise.resolve(); this.epoch = 0; }

  load() {
    return this.ready ??= new Promise((resolve, reject) => {
      const fail = e => { this.ready = null; reject(e instanceof Error ? e : new Error('engine failed to load')); };
      const timer = setTimeout(() => fail(new Error('engine timed out')), 45000);
      try {
        const w = this.worker = new Worker(new URL('../vendor/stockfish/stockfish-19-lite-single.js', import.meta.url));
        w.onerror = e => { clearTimeout(timer); fail(e); };
        w.onmessage = ({ data }) => {
          if (typeof data !== 'string') return;
          if (data === 'uciok') { w.postMessage('isready'); return; }
          if (data === 'readyok' && !this.up) { this.up = true; clearTimeout(timer); resolve(); return; }
          this.listen?.(data);
        };
        w.postMessage('uci');
      } catch (e) { clearTimeout(timer); fail(e); }
    });
  }

  // Drops whatever is running or queued.
  stop() { this.epoch++; if (this.busy) this.worker.postMessage('stop'); }

  // Resolves to { best, score, mate, pv } from the mover's point of view, or null if stopped.
  search({ start, moves = [], go = 'movetime 500', level = null }) {
    const epoch = this.epoch;
    const run = async () => {
      await this.load();
      if (epoch !== this.epoch) return null;
      const say = s => this.worker.postMessage(s);
      say(`setoption name UCI_LimitStrength value ${!!level?.elo}`);
      if (level?.elo) say(`setoption name UCI_Elo value ${level.elo}`);
      say(`setoption name Skill Level value ${level?.skill ?? 20}`);
      say(`position fen ${start}${moves.length ? ' moves ' + moves.join(' ') : ''}`);
      this.busy = true;
      const out = await new Promise(done => {
        let info = {};
        this.listen = l => {
          const m = l.match(/ score (cp|mate) (-?\d+)(?! \w*bound).* pv (.+)/);
          if (m) info = { score: m[1] === 'cp' ? +m[2] : Math.sign(+m[2]) * (10000 - Math.abs(+m[2])), mate: m[1] === 'mate' ? +m[2] : null, pv: m[3].split(' ') };
          if (l.startsWith('bestmove')) done({ ...info, best: l.split(' ')[1] });
        };
        say(`go ${level?.go || go}`);
      });
      this.busy = false;
      this.listen = null;
      return epoch === this.epoch ? out : null;
    };
    const p = this.jobs.then(run, run);
    this.jobs = p.catch(() => {});
    return p;
  }
}

export const engine = new Engine();
