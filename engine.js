// Two-state simulator for a synchronous circuit flattened by Yosys.
class Circuit {
  constructor(net) {
    this.net = net;
    this.wire = new Uint8Array(net.size);
    this.wire[1] = 1;
    this.gates = Int32Array.from(net.gates);
    this.updates = Int32Array.from(net.updates);
    this.power = 10;
    this.reset();
  }
  evaluate() {
    let p = this.net.start;
    const g = this.gates,
      w = this.wire;
    for (let i = 0; i < g.length; i += 2) {
      const a = w[g[i]],
        b = g[i + 1];
      w[p++] = b < 0 ? a ^ 1 : a & w[b];
    }
  }
  read() {
    const v = {};
    for (const [key, bits] of Object.entries(this.net.outputs)) {
      let x = 0;
      for (let i = 0; i < bits.length; i++) x |= this.wire[bits[i]] << i;
      v[key] = x;
    }
    if (v.velocity >= 512) v.velocity -= 1024;
    return (this.value = v);
  }
  tick(keys = 0, reset = false, en = true) {
    const w = this.wire,
      pins = this.net.inputs;
    w[pins.reset[0]] = +reset;
    w[pins.frame_en[0]] = +en;
    pins.keys.forEach((p, i) => (w[p] = (keys >> i) & 1));
    pins.jump_power.forEach((p, i) => (w[p] = (this.power >> i) & 1));
    this.evaluate();
    // Sample all D inputs before committing any Q update.
    const u = this.updates;
    this.pending ??= new Uint8Array(u.length / 2);
    for (let i = 0; i < u.length; i += 2) this.pending[i / 2] = w[u[i + 1]];
    for (let i = 0; i < u.length; i += 2) w[u[i]] = this.pending[i / 2];
    this.evaluate();
    return this.read();
  }
  reset() {
    return this.tick(0, true);
  }
}
if (typeof module !== 'undefined') module.exports = Circuit;
