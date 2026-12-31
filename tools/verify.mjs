import { compare } from './crosscheck.mjs';
import { simulate } from '@veriflow/iverilog-wasm';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import Circuit from '../engine.js';
import net from '../circuit.js';
import cpu from '../cpu.js';
import '../test-model.cjs';
const read = (n) => readFileSync('rtl/' + n, 'utf8');
const assembly = cpu.assemble(read('speed.asm'));
const rom = [...read('cartridge.v').matchAll(/(\d+): word = 16'h([\dA-F]+)/g)];
assert.equal(rom.length, assembly.rows.length);
for (const [, i, w] of rom) assert.equal(parseInt(w, 16), assembly.rom[Number(i)]);
let report = 'PASS: speed.asm matches all seven cartridge words\n';
for (const sources of [
  ['ak10.v', 'tb_ak10.v'],
  ['ak10.v', 'cartridge.v', 'runner.v', 'tb_runner.v'],
  ['video.v', 'tb_video.v'],
]) {
  const r = await simulate({
    files: sources.map((path) => ({ path, data: read(path) })),
    sources,
    generation: '2012',
    timeoutMs: 60000,
  });
  if (!r.success || !r.stdout.includes('PASS:')) throw Error(r.combinedOutput.slice(-800));
  const result = r.stdout.match(/PASS:.*/)[0];
  console.log(result);
  report += result + '\n';
  if (sources.includes('runner.v')) {
    const circuit = new Circuit(net);
    const keys =
      'state player_x height obstacle_x score scroll velocity shield cooldown speed pc ir r0 r1 cpu_out phase collision'.split(
        ' ',
      );
    const rows = r.stdout.split('\n').filter((s) => s.startsWith('T '));
    assert(rows.length > 1800);
    for (const [i, row] of rows.entries()) {
      const [input, reset, en, ...want] = row.slice(2).trim().split(/\s+/).map(Number);
      const v = circuit.tick(input, reset, en);
      assert.deepEqual(
        keys.map((k) => v[k]),
        want,
        'Frame ' + i + ' mismatch',
      );
    }
    report += 'PASS: ' + rows.length + ' edges x 17 output signals match Icarus RTL simulation\n';
  }
}
report += await compare();
writeFileSync('rtl/tests.txt', report);
console.log(report);
