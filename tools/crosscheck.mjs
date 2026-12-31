// Check the CPU Lab software model against each clock edge of the programmable CPU.
import { simulate } from '@veriflow/iverilog-wasm';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import cpu from '../cpu.js';

export async function compare() {
  const program = cpu.assemble(
    [
      'NOP',
      'LDI R1, 1023',
      'LDI R2, 1',
      'MOV R0, R1',
      'ADD R0, R2',
      'JZ taken',
      'HLT',
      'taken: SUB R0, R2',
      'JZ fail',
      'SHR R0',
      'SHL R0',
      'OR R0, R2',
      'XOR R0, R2',
      'AND R0, R1',
      'ST R0, 63',
      'LD R3, 63',
      'OUT R3',
      'JMP done',
      'fail: LDI R3, 0',
      'done: HLT',
    ].join('\n'),
  );
  const model = new cpu.CPU(program);
  const tb = [
    '`timescale 1ns/1ps',
    'module tb_match;',
    'reg clk=0,reset=1,prog_we=1,enable=1;',
    'reg [5:0] prog_addr=0; reg [15:0] prog_data=0;',
    'wire [9:0] game_score=0; wire [15:0] cartridge_word=0;',
    'wire [5:0] pc; wire [15:0] ir; wire [9:0] out,r0,r1,r2,r3;',
    'wire z,c,n,phase,halted; ak10 dut(.*); always #5 clk=~clk;',
    'initial begin',
    ...[...program.rom].map((w, i) => '@(negedge clk); prog_addr=' + i + '; prog_data=' + w + ';'),
    '@(negedge clk); reset=0; prog_we=0;',
    'repeat(42) begin @(negedge clk);',
    '$display("P %0d %0d %0d %0d %0d %0d %0d %0d %0d %0d %0d %0d",pc,ir,r0,r1,r2,r3,out,z,c,n,phase,halted);',
    'end $finish; end endmodule',
  ].join('\n');
  const result = await simulate({
    generation: '2012',
    sources: ['ak10.v', 'tb_match.sv'],
    files: [
      { path: 'ak10.v', data: readFileSync('rtl/ak10.v', 'utf8') },
      { path: 'tb_match.sv', data: tb },
    ],
  });
  if (!result.success) throw Error(result.combinedOutput);
  const trace = result.stdout.split('\n').filter((s) => s.startsWith('P '));
  assert.equal(trace.length, 42);
  for (const line of trace) {
    model.tick();
    assert.deepEqual(line.slice(2).trim().split(/\s+/).map(Number), [
      model.pc,
      model.ir,
      ...model.regs,
      model.out,
      model.z,
      model.c,
      model.n,
      +(model.phase === 'EXECUTE'),
      +model.halted,
    ]);
  }
  assert.equal(new Set(model.log.map((r) => r.op)).size, 16);
  assert.equal(model.out, 1022);
  return 'PASS: all 16 opcodes, taken and untaken branches, 42 CPU edges match Icarus\n';
}
