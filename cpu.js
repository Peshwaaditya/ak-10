(function (root) {
  'use strict';
  const OPS = [
    'NOP',
    'LDI',
    'MOV',
    'ADD',
    'SUB',
    'AND',
    'OR',
    'XOR',
    'SHL',
    'SHR',
    'LD',
    'ST',
    'JMP',
    'JZ',
    'OUT',
    'HLT',
  ];
  const descriptions = [
    'No operation',
    'Load a 10-bit immediate',
    'Copy source register',
    'Add registers',
    'Subtract registers',
    'Bitwise AND',
    'Bitwise OR',
    'Bitwise XOR',
    'Shift left one bit',
    'Logical shift right',
    'Load from data RAM',
    'Store to data RAM',
    'Jump to address',
    'Jump if zero flag is set',
    'Copy register to output',
    'Halt execution',
  ];
  const examples = {
    cartridge: {
      name: 'Desert Run cartridge',
      source:
        '; Address 63 holds the score\nloop: LD R0, 63\nSHR R0\nSHR R0\nLDI R1, 2\nADD R0, R1\nOUT R0\nJMP loop',
    },
    counter: {
      name: 'Counting loop',
      source:
        '; Count from 1 to 5\nLDI R0, 0\nLDI R1, 1\nLDI R2, 5\nloop: ADD R0, R1\nOUT R0\nMOV R3, R0\nSUB R3, R2\nJZ done\nJMP loop\ndone: HLT',
    },
    arithmetic: {
      name: 'Arithmetic & memory',
      source:
        '; (23 + 19) x 2 = 84\nLDI R0, 23\nLDI R1, 19\nADD R0, R1\nSHL R0\nST R0, 12\nLD R2, 12\nOUT R2\nHLT',
    },
    overflow: {
      name: '10-bit overflow',
      source: '; 1023 + 1 wraps to zero\nLDI R0, 1023\nLDI R1, 1\nADD R0, R1\nOUT R0\nHLT',
    },
    logic: {
      name: 'Bitwise logic',
      source: '; Mask the low four bits\nLDI R0, 170\nLDI R1, 15\nAND R0, R1\nOUT R0\nHLT',
    },
  };
  function assemble(src) {
    const labels = {},
      rows = [];
    let pc = 0;
    for (const [i, raw] of src.split(/\r?\n/).entries()) {
      let s = raw.split(';')[0].trim();
      if (!s) continue;
      while (/^[a-zA-Z_]\w*\s*:/.test(s)) {
        let m = s.match(/^([a-zA-Z_]\w*)\s*:\s*/);
        const label = m[1].toUpperCase();
        if (Object.hasOwn(labels, label))
          throw Error('Line ' + (i + 1) + ': duplicate label ' + m[1]);
        labels[label] = pc;
        s = s.slice(m[0].length);
      }
      if (s) {
        if (pc >= 64) throw Error('Program exceeds 64 instructions');
        rows.push({ address: pc++, line: i + 1, text: s });
      }
    }
    const reg = (v) => {
      if (!/^R[0-3]$/i.test(v || '')) throw Error('Expected R0–R3');
      return Number(v[1]);
    };
    const number = (v, max) => {
      if (v === undefined) throw Error('Missing operand');
      let n = Object.hasOwn(labels, v.toUpperCase())
        ? labels[v.toUpperCase()]
        : /^(?:0x[0-9a-f]+|0b[01]+|\d+)$/i.test(v)
          ? Number(v)
          : NaN;
      if (!Number.isInteger(n) || n < 0 || n > max)
        throw Error('Operand must be 0–' + max + ' or a valid label');
      return n;
    };
    for (const row of rows) {
      try {
        const t = row.text.replace(/,/g, ' ').trim().split(/\s+/),
          op = t.shift().toUpperCase(),
          id = OPS.indexOf(op);
        if (id < 0) throw Error('Unknown instruction ' + op);
        let d = 0,
          a = 0;
        const count = [0, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 1, 1, 1, 0][id];
        if (t.length !== count) throw Error(op + ' expects ' + count + ' operand(s)');
        if ([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 14].includes(id)) d = reg(t[0]);
        if (id === 1) a = number(t[1], 1023);
        else if (id >= 2 && id <= 7) a = reg(t[1]);
        else if (id === 10 || id === 11) a = number(t[1], 63);
        else if (id === 12 || id === 13) a = number(t[0], 63);
        row.word = (id << 12) | (d << 10) | a;
        row.op = op;
      } catch (e) {
        throw Error('Line ' + row.line + ': ' + e.message);
      }
    }
    if (!rows.length) throw Error('Add at least one instruction');
    const rom = new Uint16Array(64);
    rom.fill(0xf000);
    rows.forEach((r) => (rom[r.address] = r.word));
    return { rom, rows };
  }
  class CPU {
    constructor(program) {
      this.load(program);
    }
    load(program) {
      this.program = program;
      this.reset();
    }
    reset() {
      this.regs = new Uint16Array(4);
      this.ram = new Uint16Array(64);
      this.pc = 0;
      this.ir = 0;
      this.out = 0;
      this.z = 0;
      this.c = 0;
      this.n = 0;
      this.phase = 'FETCH';
      this.halted = false;
      this.cycles = 0;
      this.retired = 0;
      this.address = 0;
      this.log = [];
      this.outputs = [];
      this.active = ['pc', 'rom'];
      this.last = 'Ready to fetch instruction 00';
    }
    tick() {
      if (this.halted) return false;
      this.cycles++;
      if (this.phase === 'FETCH') {
        this.address = this.pc;
        this.ir = this.program.rom[this.pc];
        this.pc = (this.pc + 1) & 63;
        this.phase = 'EXECUTE';
        this.active = ['pc', 'rom', 'control'];
        this.last = 'Fetched ' + OPS[this.ir >>> 12] + ' from ROM ' + this.address;
        return true;
      }
      const op = this.ir >>> 12,
        d = (this.ir >>> 10) & 3,
        a = this.ir & 1023,
        b = this.regs[a & 3],
        x = this.regs[d];
      let r = x,
        carry = 0,
        write = false;
      this.active = ['control'];
      let detail = '';
      switch (op) {
        case 0:
          break;
        case 1:
          r = a;
          write = true;
          this.active.push('regs');
          break;
        case 2:
          r = b;
          write = true;
          this.active.push('regs');
          break;
        case 3:
          r = x + b;
          carry = r > 1023 ? 1 : 0;
          write = true;
          break;
        case 4:
          r = x - b;
          carry = x < b ? 1 : 0;
          write = true;
          break;
        case 5:
          r = x & b;
          write = true;
          break;
        case 6:
          r = x | b;
          write = true;
          break;
        case 7:
          r = x ^ b;
          write = true;
          break;
        case 8:
          carry = (x >> 9) & 1;
          r = x << 1;
          write = true;
          break;
        case 9:
          carry = x & 1;
          r = x >>> 1;
          write = true;
          break;
        case 10:
          r = (a & 63) === 63 && this.gameScore != null ? this.gameScore : this.ram[a & 63];
          write = true;
          this.active.push('ram', 'regs');
          break;
        case 11:
          this.ram[a & 63] = x;
          this.active.push('ram', 'regs');
          detail = 'RAM[' + (a & 63) + '] ← ' + x;
          break;
        case 12:
          this.pc = a & 63;
          this.active.push('pc');
          detail = 'PC ← ' + this.pc;
          break;
        case 13:
          if (this.z) {
            this.pc = a & 63;
            detail = 'Taken → ' + this.pc;
          } else detail = 'Not taken';
          this.active.push('pc');
          break;
        case 14:
          this.out = x;
          this.outputs.push(x);
          if (this.outputs.length > 256) this.outputs.shift();
          this.active.push('out', 'regs');
          detail = 'OUT ← ' + x;
          break;
        case 15:
          this.halted = true;
          detail = 'Processor halted';
          break;
      }
      if (write) {
        this.regs[d] = r & 1023;
        this.z = +(this.regs[d] === 0);
        this.n = (this.regs[d] >>> 9) & 1;
        this.c = carry;
        detail = 'R' + d + ' ← ' + this.regs[d];
        if (op >= 3 && op <= 9) this.active.push('alu', 'regs');
      }
      this.retired++;
      this.last = OPS[op] + (detail ? ' · ' + detail : '');
      this.log.unshift({ cycle: this.cycles, address: this.address, op: OPS[op], detail });
      if (this.log.length > 200) this.log.pop();
      this.phase = 'FETCH';
      return true;
    }
    step() {
      if (this.halted) return;
      if (this.phase === 'FETCH') this.tick();
      if (!this.halted) this.tick();
    }
  }
  const api = { OPS, descriptions, examples, assemble, CPU };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AK10 = api;
})(typeof window !== 'undefined' ? window : globalThis);
