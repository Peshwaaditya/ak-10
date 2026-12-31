const assert = require('node:assert/strict');
const { CPU, assemble, examples } = require('./cpu.js');
const run = (s) => {
  let c = new CPU(assemble(s));
  for (let i = 0; i < 1000 && !c.halted; i++) c.step();
  assert(c.halted);
  return c;
};
assert.deepEqual(run(examples.counter.source).outputs, [1, 2, 3, 4, 5]);
const m = run(examples.arithmetic.source);
assert.equal(m.out, 84);
assert.equal(m.ram[12], 84);
const ov = run(examples.overflow.source);
assert.equal(ov.out, 0);
assert.equal(ov.c, 1);
assert.equal(ov.z, 1);
assert.equal(run(examples.logic.source).out, 10);
let s = run('LDI R0, 0\nLDI R1, 1\nSUB R0,R1\nOUT R0\nHLT');
assert.equal(s.out, 1023);
assert.equal(s.c, 1);
assert.equal(s.n, 1);
assert.throws(() => assemble('LDI R0,1024'));
assert.throws(() => assemble('JMP nonexistent'));
let c = new CPU(assemble('LDI R0, 2\nHLT'));
c.tick();
assert.equal(c.regs[0], 0);
assert.equal(c.phase, 'EXECUTE');
c.tick();
assert.equal(c.regs[0], 2);
assert.equal(c.cycles, 2);
console.log(
  'PASS: examples, branch loop, RAM, overflow, subtraction, input validation, clock phases',
);
for (let score = 0; score < 16; score++) {
  const cartridge = new CPU(assemble(examples.cartridge.source));
  cartridge.gameScore = score;
  for (let i = 0; i < 14; i++) cartridge.tick();
  assert.equal(cartridge.out, 2 + Math.floor(score / 4));
  assert.equal(cartridge.pc, 0);
}
console.log('PASS: 16 score inputs, seven-instruction speed loop');
