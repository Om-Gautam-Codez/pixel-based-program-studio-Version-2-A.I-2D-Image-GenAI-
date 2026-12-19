/**
 * Deterministic seeded RNG (xorshift32).
 *
 * Every procedural operation (noise, future textures) MUST draw from this so
 * that `program + seed + renderer version` reproduces the exact same pixels.
 */
export class SeededRNG {
  private state: number;

  constructor(seed: number) {
    let s = seed | 0;
    if (s === 0) s = 0x1a2b3c4d;
    this.state = s;
    for (let i = 0; i < 3; i++) this.next();
  }

  /** Returns a float in [0, 1). */
  next(): number {
    let x = this.state;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.state = x | 0;
    return (x >>> 0) / 0x100000000;
  }
}