// La música y los efectos, sintetizados con Web Audio (ADR-09): sin archivos. El contexto de audio
// se crea con el primer toque del jugador (NFR-SET-01) y la música se pausa si la pestaña no se ve.
// @spec FR-SET-03 FR-SET-04 FR-SET-05 NFR-SET-01 NFR-SET-02

export type Sfx = 'deal' | 'pick' | 'capture' | 'escoba' | 'drop' | 'rival' | 'buy' | 'win' | 'lose' | 'tap' | UiSfx;
/** Los de la interfaz: pasar el mouse (hover*) y apretar (press*, on, off, nope). Los dispara ui-sound.ts. */
export type UiSfx = 'hover' | 'hoverGold' | 'hoverMult' | 'hoverCard' | 'hoverTile' | 'pressInk' | 'pressQuiet' | 'pressGold' | 'pressMult' | 'on' | 'off' | 'nope';

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
const TEMPO = 100; // negras por minuto
const SIXTEENTH = 60 / TEMPO / 4;

// Una milonga corta en La menor: ocho compases de 2/4, en semicorcheas. null es silencio.
const MELODY: [number | null, number][][] = [
  [[69, 3], [72, 1], [76, 2], [74, 2]],
  [[72, 2], [71, 2], [69, 4]],
  [[68, 3], [71, 1], [76, 2], [74, 2]],
  [[71, 4], [null, 4]],
  [[74, 3], [77, 1], [81, 2], [77, 2]],
  [[76, 2], [72, 2], [69, 4]],
  [[71, 3], [74, 1], [68, 2], [71, 2]],
  [[69, 6], [null, 2]],
];
// El bajo de habanera: la fundamental, otra vez, la quinta y la fundamental (3 + 1 + 2 + 2).
const ROOTS = [45, 45, 40, 40, 38, 45, 40, 45];
const HABANERA: [number, number][] = [[0, 3], [0, 1], [7, 2], [0, 2]];

class AudioEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private music = 0.6;
  private sfx = 0.85;
  private muted = false;
  private timer: number | null = null;
  private nextBar = 0;
  private bar = 0;
  private wantMusic = false;

  constructor() {
    if (typeof window === 'undefined') return;
    const unlock = () => {
      this.start();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    document.addEventListener('visibilitychange', () => this.sync());
  }

  /** Volúmenes de 0 a 100; `muted` apaga solo la música, los efectos van por su volumen (FR-SET-03 a FR-SET-05). */
  configure({ music, sfx, muted }: { music: number; sfx: number; muted: boolean }) {
    this.music = music / 100;
    this.sfx = sfx / 100;
    this.muted = muted;
    this.wantMusic = true;
    this.applyGains();
    this.sync();
  }

  /** Si ya hubo un toque y el contexto existe: la página puede sonar. */
  get unlocked() {
    return this.ctx !== null;
  }

  private start() {
    if (this.ctx) return;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    this.ctx = new Ctor();
    this.musicGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();
    this.musicGain.connect(this.ctx.destination);
    this.sfxGain.connect(this.ctx.destination);
    const len = this.ctx.sampleRate * 0.5;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.applyGains();
    void this.ctx.resume();
    this.sync();
  }

  private applyGains() {
    if (!this.ctx || !this.musicGain || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    this.musicGain.gain.setTargetAtTime(this.muted ? 0 : this.music * 0.22, t, 0.05);
    this.sfxGain.gain.setTargetAtTime(this.sfx * 0.35, t, 0.02);
  }

  /** Prende o apaga el secuenciador según volumen, silencio y si la pestaña se ve. */
  private sync() {
    const play = this.ctx && this.wantMusic && !this.muted && this.music > 0 && document.visibilityState === 'visible';
    if (play && this.timer === null) {
      void this.ctx!.resume();
      this.nextBar = this.ctx!.currentTime + 0.1;
      this.timer = window.setInterval(() => this.schedule(), 100);
    } else if (!play && this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  /** Agenda los compases que entran en el próximo medio segundo. */
  private schedule() {
    const ctx = this.ctx!;
    while (this.nextBar < ctx.currentTime + 0.5) {
      const i = this.bar % MELODY.length;
      let at = this.nextBar;
      for (const [note, len] of MELODY[i]!) {
        if (note !== null) this.tone(this.musicGain!, 'square', hz(note), at, len * SIXTEENTH * 0.9, 0.5);
        at += len * SIXTEENTH;
      }
      at = this.nextBar;
      for (const [step, len] of HABANERA) {
        this.tone(this.musicGain!, 'triangle', hz(ROOTS[i]! + step), at, len * SIXTEENTH * 0.95, 0.9);
        at += len * SIXTEENTH;
      }
      for (let k = 1; k < 8; k += 2) this.hit(this.musicGain!, this.nextBar + k * SIXTEENTH, 0.03, 0.12, 7000);
      this.nextBar += 8 * SIXTEENTH;
      this.bar += 1;
    }
  }

  private tone(out: AudioNode, type: OscillatorType, freq: number, at: number, dur: number, level: number, slideTo?: number) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + dur);
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(level, at + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(env).connect(out);
    osc.start(at);
    osc.stop(at + dur + 0.02);
  }

  private hit(out: AudioNode, at: number, dur: number, level: number, cutoff: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();
    src.buffer = this.noise;
    filter.type = 'highpass';
    filter.frequency.value = cutoff;
    env.gain.setValueAtTime(level, at);
    env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(filter).connect(env).connect(out);
    src.start(at);
    src.stop(at + dur + 0.02);
  }

  /** Un efecto, de jugada o de la interfaz: suena con la música prendida o apagada (FR-SET-04). */
  play(name: Sfx) {
    if (!this.ctx || !this.sfxGain || this.sfx === 0) return;
    // Sin música nadie más lo reanuda si el navegador lo suspendió.
    if (this.ctx.state !== 'running') void this.ctx.resume();
    const out = this.sfxGain;
    const t = this.ctx.currentTime + 0.01;
    const arp = (notes: number[], step: number, dur: number, type: OscillatorType = 'square', level = 0.6) =>
      notes.forEach((n, i) => this.tone(out, type, hz(n), t + i * step, dur, level));
    switch (name) {
      case 'deal': this.hit(out, t, 0.06, 0.5, 2500); break;
      case 'tap': this.tone(out, 'square', 1200, t, 0.03, 0.25); break;
      case 'pick': this.tone(out, 'square', 880, t, 0.05, 0.4); break;
      case 'capture': arp([72, 76, 79], 0.05, 0.09); break;
      case 'escoba': arp([72, 76, 79, 84, 88], 0.07, 0.16); this.hit(out, t + 0.3, 0.3, 0.4, 4000); break;
      case 'drop': this.tone(out, 'triangle', 160, t, 0.14, 0.8, 60); break;
      case 'rival': arp([64, 60], 0.06, 0.08, 'triangle'); break;
      case 'buy': arp([83, 88], 0.06, 0.12); break;
      case 'win': arp([67, 72, 76, 79, 84], 0.09, 0.22); break;
      case 'lose': arp([67, 63, 60, 55], 0.14, 0.25, 'triangle'); break;
      // La interfaz: cortos y bajos los de pasar el mouse, para que barrer diez botones no canse.
      case 'hover': this.tone(out, 'square', hz(84), t, 0.018, 0.12); break;
      case 'hoverGold': this.tone(out, 'square', hz(88), t, 0.018, 0.12); break;
      case 'hoverMult': this.tone(out, 'triangle', hz(72), t, 0.025, 0.18); break;
      case 'hoverCard': this.tone(out, 'triangle', hz(81), t, 0.02, 0.15); break;
      case 'hoverTile': this.tone(out, 'square', hz(79), t, 0.016, 0.1); break;
      case 'pressInk': arp([72, 79], 0.035, 0.05, 'square', 0.4); break;
      case 'pressQuiet': this.tone(out, 'triangle', hz(64), t, 0.06, 0.5, 220); break;
      case 'pressGold': arp([79, 84, 88], 0.04, 0.07, 'square', 0.4); break;
      case 'pressMult': this.tone(out, 'square', hz(55), t, 0.12, 0.35, 98); break;
      case 'on': arp([72, 79], 0.04, 0.06, 'triangle', 0.5); break;
      case 'off': arp([79, 72], 0.04, 0.06, 'triangle', 0.5); break;
      case 'nope': this.tone(out, 'triangle', hz(45), t, 0.07, 0.3); break;
    }
  }
}

export const audio = new AudioEngine();
