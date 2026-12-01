// @spec NFR-GAM-01
// Alea con semilla (ARCH-02, decisión 4). Contrato vacío: lo llena `build`.

/** El estado del generador: con él se sigue después, igual (ARCH-02). */
export interface AleaState {
  c: number;
  s0: number;
  s1: number;
  s2: number;
}

export interface Rng {
  /** Un número en [0, 1). */
  next(): number;
  /** Una copia del estado, para seguir después. */
  state(): AleaState;
}

/** Un generador con `seed`, o que sigue desde `from`. */
export function alea(seed: string, from?: AleaState): Rng {
  void seed;
  void from;
  throw new Error('not implemented');
}
