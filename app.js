'use strict';
const $ = (q) => document.querySelector(q);
const all = (q) => [...document.querySelectorAll(q)];
const paths = {
  video: 'M3 5h18v14H3zM10 9l5 3-5 3z',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  moon: 'M20.8 14.2A9 9 0 0 1 9.8 3.2 9 9 0 1 0 20.8 14.2Z',
  pad: 'M6 6h12q2.5 0 3 3l1.4 8q0 4-3.6 2L16 16H8l-2.8 3q-3.6 2-3.6-2L3 9q.5-3 3-3ZM6 11h4m-2-2v4m8-1h.2M18 10h.2',
  chip: 'M6 5h12a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM9 9h6v6H9ZM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
  terminal: 'M3 4h18v16H3zM7 9l3 3-3 3m6 0h4',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5M14.5 4l-5 16',
  download: 'M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
  cart: 'M4 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3l-1 1v3l1 1v9H4v-9l1-1V8L4 7ZM8 2v8h8V2m-8 19v-5h8v5m-5-5v5m2-5v5',
  sound: 'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3Zm13 1 5 5m-5 0 5-5',
  expand: 'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5',
  shrink: 'M8 4v5H3m18 0h-5V4M8 20v-5H3m18 0h-5v5',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9.4 9a2.7 2.7 0 1 1 4.5 2q-2 1-2 2.8m0 3h.1',
  close: 'M6 6l12 12M6 18 18 6',
  copy: 'M9 9h12v12H9ZM15 6V3H3v12h3',
};
const icon = (n) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="' +
  paths[n] +
  '"/></svg>';
all('i[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
$('.speaker').innerHTML = '<i></i>'.repeat(6);
const readSaved = (key, d) => {
  try {
    return localStorage.getItem('ak10-' + key) ?? d;
  } catch {
    return d;
  }
};
const save = (key, value) => {
  try {
    localStorage.setItem('ak10-' + key, value);
  } catch {}
};
function paint(color) {
  $('#device').dataset.finish = color;
  all('[data-color]').forEach((el) => el.setAttribute('aria-pressed', el.dataset.color === color));
  save('finish', color);
}
all('[data-color]').forEach((el) => (el.onclick = () => paint(el.dataset.color)));
paint(readSaved('finish', 'tempe'));
const device = $('#device');
let origin;
device.onpointerdown = (e) => {
  if (e.target.closest('button')) return;
  device.setPointerCapture(e.pointerId);
  device.classList.add('drag');
  origin = [e.clientX, e.clientY, e.pointerId];
};
device.onpointermove = (e) => {
  if (origin?.[2] !== e.pointerId) return;
  const clamp = (n) => Math.max(-24, Math.min(n, 24));
  device.style.transform =
    'rotateX(' +
    clamp((origin[1] - e.clientY) * 0.22) +
    'deg) rotateY(' +
    clamp((e.clientX - origin[0]) * 0.15) +
    'deg)';
};
device.onlostpointercapture = (e) => {
  if (origin?.[2] !== e.pointerId) return;
  origin = null;
  device.classList.remove('drag');
  device.style.transform = '';
};
function tool(btn, name, label) {
  btn.innerHTML = icon(name);
  btn.title = label;
  btn.ariaLabel = label;
}
function applyTheme(theme) {
  const dark = theme === 'dark';
  document.documentElement.dataset.theme = theme;
  $('meta[name="theme-color"]').content = dark ? '#121216' : '#f9f8f6';
  tool($('#theme'), dark ? 'sun' : 'moon', dark ? 'Switch to light mode' : 'Switch to dark mode');
}
applyTheme(document.documentElement.dataset.theme);
$('#theme').onclick = (e) => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(theme);
  save('theme',theme);
  if (view === 'hardware') plot();
  if(e.detail) e.currentTarget.blur();
};
let muted = readSaved('muted', '0') === '1',
  audio;
function soundIcon() {
  tool($('#sound'), muted ? 'mute' : 'sound', muted ? 'Enable sound' : 'Mute sound');
}
function unlock() {
  try {
    if (!muted) {
      audio ??= new AudioContext();
      if (audio.state === 'suspended') audio.resume();
    }
  } catch {}
}
function blip(f, to, d = 0.11) {
  if (!audio || muted) return;
  const a = audio,
    o = a.createOscillator(),
    g = a.createGain(),
    t = a.currentTime;
  o.type = 'square';
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(0.035, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g);
  g.connect(a.destination);
  o.start();
  o.stop(t + d);
}
soundIcon();
$('#sound').onclick = () => {
  muted = !muted;
  save('muted', +muted);
  soundIcon();
  unlock();
  blip(530, 780);
};
const isFull = () => document.fullscreenElement || document.body.classList.contains('theatre');
function fullscreenIcon() {
  tool($('#expand'), isFull() ? 'shrink' : 'expand', isFull() ? 'Exit fullscreen' : 'Fullscreen');
}
$('#expand').onclick = async () => {
  if (document.fullscreenElement) await document.exitFullscreen();
  else if (isFull()) document.body.classList.remove('theatre');
  else
    try {
      await $('#console').requestFullscreen();
    } catch {
      document.body.classList.add('theatre');
    }
  fullscreenIcon();
};
document.addEventListener('fullscreenchange', fullscreenIcon);
const game = new Circuit(runnerNet),
  display = makeDisplay($('#game')),
  preview = makeDisplay($('#monitor'));
const states = ['Ready', 'Running', 'Paused', 'Crashed', 'Won'];
let view = '',
  held = 0,
  taps = 0,
  ticks = 0,
  frames = 0,
  labRunning = false,
  best = Number(readSaved('best', 0));
let samples = [],
  lastStatus = '',
  activeProbe = 2;
const guide = $('#guide');
for (const el of all('header a,#console button')) {
  el.addEventListener('click', (e) => {
    if (e.detail > 0) el.blur();
  });
}
$('#help').onclick = () => {
  $('#console').append(guide);
  guide.showModal();
};
$('#close').onclick = () => guide.close();
$('#playnow').onclick = () => {
  guide.close();
  if (game.value.state !== 1) pressStart();
};
guide.onclose = () => $('#screen').focus({ preventScroll: true });
function draw() {
  const s = game.value;
  if (view === 'console') {
    display(s, ticks, best);
    const next = ['Ready to play', 'Playing', 'Paused', 'Game over', 'Forks up!'][
      s.state
    ];
    if (lastStatus !== next) $('#status').textContent = lastStatus = next;
  } else if (view === 'hardware') preview(s, ticks, best);
}
function edge(input) {
  const prev = game.value;
  const v = game.tick(input);
  if (prev.state !== v.state && v.state === 1) blip(230, 460);
  if (!prev.height && v.height) blip(360, 1080, 0.16);
  if (!prev.shield && v.shield) blip(980, 190, 0.18);
  if (prev.state === 1 && v.state === 3) blip(220, 40, 0.35);
  if (prev.score < v.score) {
    blip(730, 1250);
    if (v.score > best) {
      best = v.score;
      save('best', best);
    }
  }
  if (v.state !== prev.state && v.state === 1 && prev.state !== 2) {
    samples = [];
    frames = 0;
  }
  if (prev.state === 1 || v.state === 1) {
    frames++;
    samples.push(v);
    if (samples.length > 48) samples.shift();
  }
  if (v.state === 3 || v.state === 4) labRunning = false;
}
function reset() {
  clearInput();
  game.reset();
  frames = 0;
  ticks = 0;
  samples = [];
  labRunning = false;
  draw();
  if (view === 'hardware') renderLab();
}
$('#reset').onclick = reset;
function pressStart() {
  unlock();
  taps |= 16;
}
$('#screen').onclick = pressStart;
const keys = {
  ArrowLeft: 1,
  KeyA: 1,
  ArrowRight: 2,
  KeyD: 2,
  KeyZ: 4,
  Space: 4,
  ArrowUp: 4,
  KeyX: 8,
  ArrowDown: 8,
  Enter: 16,
};
const fingers = new Map(),
  pads = all('[data-bit]');
function hold(id, b) {
  if (b) {
    fingers.set(id, b);
    taps |= b;
    unlock();
  } else fingers.delete(id);
  held = [...fingers.values()].reduce((a, v) => a | v, 0);
  pads.forEach((el) => el.classList.toggle('held', !!(Number(el.dataset.bit) & held)));
}
function clearInput() {
  fingers.clear();
  hold('', 0);
  taps = 0;
}
for (const el of pads) {
  el.onpointerdown = (e) => {
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    hold(e.pointerId, +el.dataset.bit);
  };
  el.onlostpointercapture = el.onpointercancel = el.onpointerup = (e) => hold(e.pointerId, 0);
  el.onclick = (e) => {
    if (e.detail === 0) {
      unlock();
      taps |= +el.dataset.bit;
    }
  };
  el.oncontextmenu = (e) => e.preventDefault();
}
window.addEventListener('keydown', (e) => {
  if (guide.open || view !== 'console' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Escape' && isFull()) {
    document.body.classList.remove('theatre');
    fullscreenIcon();
  }
  if (e.code === 'KeyR') {
    reset();
    return;
  }
  if (!keys[e.code]) return;
  if (
    ['Enter', 'Space'].includes(e.code) &&
    e.target.closest('a,button') &&
    e.target.matches(':focus-visible') &&
    e.target !== $('#screen')
  )
    return;
  e.preventDefault();
  if (!e.repeat) hold(e.code, keys[e.code]);
});
window.addEventListener('keyup', (e) => {
  if (fingers.has(e.code)) hold(e.code, 0);
});
window.addEventListener('blur', () => {
  clearInput();
  if (view === 'console' && game.value.state === 1) {
    edge(0);
    if (game.value.state === 1) edge(16);
    edge(0);
    draw();
  }
});
let stamp = 0,
  carry = 0,
  lastInput = 0;
function animate(now) {
  const dt = Math.min(80, now - stamp);
  stamp = now;
  if (
    !document.hidden &&
    !guide.open &&
    (view === 'console' || (view === 'hardware' && labRunning))
  ) {
    carry += dt;
    let changed = false;
    while (carry >= 1000 / 60) {
      carry -= 1000 / 60;
      ticks++;
      if (view === 'console' || labRunning) {
        // A waiting game only needs to see buttons change.
        if (game.value.state === 1 || held || taps || lastInput) edge(held | taps);
        lastInput = held | taps;
        taps = 0;
        changed = true;
      }
    }
    if (changed) {
      draw();
      if (view === 'hardware' && (!labRunning || ticks % 3 === 0)) renderLab();
    }
  }
  requestAnimationFrame(animate);
}

const hex = (n, length = 4) => n.toString(16).padStart(length, '0').toUpperCase();
const binary = (n) => n.toString(2).padStart(10, '0');
const fields = [
  [
    'Cartridge',
    'cartridge.v',
    (v) => 'PC ' + v.pc,
    'The cartridge stores the program that sets the game speed. PC is the address of the next instruction.',
    (v) => [
      'PC = ' + v.pc,
      'Word = 0x' + hex([0xa03f, 0x9000, 0x9000, 0x1402, 0x3001, 0xe000, 0xc000][v.pc] ?? 0xf000),
    ],
  ],
  [
    'AK-10 CPU',
    'ak10.v',
    (v) => (v.phase ? 'Execute' : 'Fetch'),
    'The CPU fetches an instruction on one clock edge and runs it on the next. OUT holds the speed sent to the game.',
    (v) => ['IR = 0x' + hex(v.ir), 'R0 = ' + v.r0, 'R1 = ' + v.r1, 'OUT = ' + v.cpu_out],
  ],
  [
    'Motion',
    'runner.v',
    (v) => v.speed + ' px/frame',
    'A jump gives the runner an upward velocity. Each frame adds that velocity to the height, then reduces the velocity by one.',
    (v) => ['X = ' + v.player_x, 'Height = ' + v.height, 'Velocity = ' + v.velocity],
  ],
  [
    'Game state',
    'runner.v',
    (v) => states[v.state],
    'The state register tracks whether the game is playing, paused or over. A restart resets the CPU and score.',
    (v) => ['State = ' + v.state, 'Score = ' + v.score, 'Cooldown = ' + v.cooldown],
  ],
  [
    'Collision',
    'runner.v',
    (v) => (v.shield ? 'Phasing' : v.state === 3 ? 'Hit' : 'Clear'),
    'The circuit checks whether the runner and a cactus will overlap in the next frame. A jump or a timed Phase press can avoid the hit.',
    (v) => ['Cactus X = ' + v.obstacle_x, 'Shield = ' + v.shield, 'Next hit = ' + v.collision],
  ],
  [
    'Video',
    'video.v',
    (v) => '320 × 192',
    'The Verilog video module draws simple blocks on a VGA display. The browser uses the same game positions to draw the Tempe skyline and the runner.',
    (v) => ['Scroll = ' + v.scroll, 'VGA target = 60 Hz'],
  ],
];
fields.forEach(([name], i) => {
  const b = document.createElement('button');
  b.innerHTML = '<strong>' + name + '</strong><span></span>';
  b.onclick = () => {
    activeProbe = i;
    renderLab();
  };
  $('#board').append(b);
});
const trace = $('#trace').getContext('2d');
function plot() {
  const dark = document.documentElement.dataset.theme === 'dark';
  const grid = dark ? '#39363d' : '#e9e7e3';
  const lines = dark ? ['#ffc627','#64debf','#ff817e','#9fbaff'] : ['#8c1d40','#007565','#ad4714','#3d55a7'];
  trace.clearRect(0, 0, 1100, 220);
  trace.font = '23px Plex,monospace';
  const tracks = [
    ['height', 110],
    ['shield', 14],
    ['phase', 1],
    ['speed', 6],
  ];
  for (let i = 0; i <= 48; i += 4) {
    trace.fillStyle = grid;
    trace.fillRect(162 + i * 19, 0, 2, 220);
  }
  tracks.forEach(([key, max], j) => {
    const y = 44 + j * 54;
    trace.fillStyle = dark ? '#dad8df' : '#565664';
    trace.fillText(key, 0, y - 6);
    trace.fillStyle = grid;
    trace.fillRect(162, y, 912, 1);
    trace.lineWidth = 3;
    trace.strokeStyle = lines[j];
    trace.beginPath();
    samples.forEach((v, i) => {
      const x = 162 + (48 - samples.length + i) * 19,
        f = y - (37 * v[key]) / max;
      trace.lineTo(x, f);
      trace.lineTo(x + 19, f);
    });
    trace.stroke();
  });
}
function renderLab() {
  const v = game.value;
  draw();
  $('#frame').textContent = 'Frame ' + frames;
  $('#mode').textContent = v.state === 1 && !labRunning ? 'Frame held' : states[v.state];
  $('#labrun').textContent = labRunning
    ? 'Freeze'
    : v.state === 0
      ? 'Start'
      : v.state > 2
        ? 'Retry'
        : 'Run';
  all('#board button').forEach((el, i) => {
    el.setAttribute('aria-pressed', i === activeProbe);
    el.lastChild.textContent = fields[i][2](v);
  });
  const [name, file, , desc, values] = fields[activeProbe];
  if ($('#probe').dataset.index !== String(activeProbe)) {
    $('#probe').dataset.index = activeProbe;
    $('#probe').innerHTML =
      '<div class="line"><h2>' +
      name +
      '</h2><a href="#source/' +
      file +
      '">' +
      file +
      '</a></div><p class="note">' +
      desc +
      '</p><div class="readouts"></div>';
  }
  $('.readouts').innerHTML = values(v)
    .map((s) => '<span>' + s + '</span>')
    .join('');
  plot();
}
function ready() {
  if (game.value.state !== 1) {
    edge(0);
    edge(16);
  }
}
$('#labrun').onclick = () => {
  unlock();
  if (!labRunning) ready();
  labRunning = !labRunning;
  renderLab();
};
$('#labstep').onclick = () => {
  labRunning = false;
  if (game.value.state === 1) edge(0);
  else ready();
  renderLab();
};
$('#labreset').onclick = reset;
all('[data-event]').forEach(
  (el) =>
    (el.onclick = () => {
      unlock();
      ready();
      if (+el.dataset.event === 8) activeProbe = 4;
      else activeProbe = 2;
      edge(+el.dataset.event);
      renderLab();
    }),
);
$('#impulse').oninput = (e) => {
  game.power = +e.target.value;
  $('#power').value = game.power;
};
const { assemble, CPU, examples, OPS, descriptions } = AK10;
const cpu = new CPU(assemble(examples.cartridge.source));
let timer = null;
const editor = $('#edit'),
  example = $('#example');
for (const key of ['cartridge', 'arithmetic', 'counter', 'overflow', 'logic'])
  example.add(new Option(examples[key].name, key));
editor.value = examples.cartridge.source;
function sampleScore() {
  $('#scoreInput').hidden = example.value !== 'cartridge';
  cpu.gameScore = $('#scoreInput').hidden ? null : Number($('#mockScore').value);
  $('#testScore').value = $('#mockScore').value;
}
$('#mockScore').oninput = () => {
  sampleScore();
  cpuRender();
};
function cpuRender() {
  const { ram, phase, pc, ir, out, regs, z, n, c, halted, cycles } = cpu;
  const pointer = phase === 'FETCH' ? pc : cpu.address;
  const next = cpu.program.rows[pointer]?.text ?? 'HLT';
  $('#phase').textContent = halted ? 'Halted' : phase + ' · ' + hex(pointer, 2);
  $('#cycles').textContent = cycles + ' edges';
  $('#instruction').textContent = halted ? 'Program halted' : (phase === 'FETCH' ? 'Fetch   ' : 'Execute   ') + next;
  $('#registers').innerHTML =
    [...regs, out]
      .map(
        (v, i) =>
          '<div><strong>' +
          (i === 4 ? 'OUT' : 'R' + i) +
          '</strong><span>' +
          binary(v) +
          '</span><b>' +
          v +
          '</b></div>',
      )
      .join('') +
    '<small>PC ' +
    hex(pc, 2) +
    ' · IR ' +
    hex(ir) +
    ' · Z ' +
    z +
    ' · C ' +
    c +
    ' · N ' +
    n +
    '</small>';
  $('#history').textContent =
    cpu.log
      .slice(0, 5)
      .map((e) => hex(e.address, 2) + '  ' + e.op.padEnd(4) + ' ' + e.detail)
      .join('\n') || 'Step to execute an instruction.';
  $('#memory').innerHTML = [...ram]
    .map(
      (r, i) =>
        '<span class="' +
        (r ? 'used' : '') +
        '">' +
        i +
        ' <b>' +
        (i === 63 && cpu.gameScore != null ? cpu.gameScore : r) +
        '</b></span>',
    )
    .join('');
  if (halted) stopCpu();
  for (const el of [$('#step'), $('#clock')]) el.disabled = halted;
  $('#run').textContent = timer ? 'Pause' : halted ? 'Replay' : 'Run';
}
function stopCpu() {
  clearInterval(timer);
  timer = null;
  $('#run').textContent = cpu.halted ? 'Replay' : 'Run';
}
function loadProgram() {
  stopCpu();
  try {
    cpu.load(assemble(editor.value));
    sampleScore();
    $('#build').textContent =
      'Step runs one instruction. Clock advances just the fetch or execute part.';
    $('#build').classList.remove('error');
    cpuRender();
    return true;
  } catch (e) {
    $('#build').textContent = e.message + '. Previous program kept.';
    $('#build').classList.add('error');
    return false;
  }
}
const drafts = {};
let currentProgram = example.value;
example.onchange = () => {
  drafts[currentProgram] = editor.value;
  currentProgram = example.value;
  editor.value = drafts[currentProgram] ?? examples[currentProgram].source;
  loadProgram();
};
editor.oninput = () => {
  stopCpu();
  $('#build').classList.remove('error');
  $('#build').textContent = 'Press Assemble & load to run your changes.';
};
$('#assemble').onclick = loadProgram;
$('#clear').onclick = () => {
  stopCpu();
  cpu.reset();
  cpuRender();
};
$('#clock').onclick = () => {
  stopCpu();
  cpu.tick();
  cpuRender();
};
$('#step').onclick = () => {
  stopCpu();
  cpu.step();
  cpuRender();
};
$('#run').onclick = () => {
  if (timer) {
    stopCpu();
    return;
  }
  if (cpu.halted) cpu.reset();
  timer = setInterval(() => {
    cpu.tick();
    cpuRender();
  }, 180);
  cpuRender();
};
$('#hex').onclick = () => {
  let program;
  try {
    program = assemble(editor.value);
  } catch (e) {
    $('#build').textContent = e.message;
    $('#build').classList.add('error');
    return;
  }
  const data = [...program.rom].map((w) => hex(w)).join('\n') + '\n';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], { type: 'text/plain' }));
  a.download = 'ak10.hex';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
};
$('#isa').innerHTML = OPS.map(
  (op, i) =>
    '<div><code>' +
    op +
    [
      '',
      ' R0, 42',
      ...Array(6).fill(' R0, R1'),
      ' R0',
      ' R0',
      ' R0, 12',
      ' R0, 12',
      ' 0',
      ' 0',
      ' R0',
      '',
    ][i] +
    '</code><span>' +
    descriptions[i] +
    '</span></div>',
).join('');
loadProgram();
const fileHints = {
  'ak10.v': 'The CPU fetches instructions, operates on registers and writes to the output port.',
  'runner.v': 'Start here to see how a button press turns into a jump.',
  'speed.asm': 'Reading address 63 gives the score. Shifting it right twice divides by four, then the program adds the starting speed.',
  'cartridge.v': 'This ROM holds the machine code for speed.asm.',
  'video.v': 'The VGA circuit draws a basic version of the game. The browser adds the pixel art.',
  'board.v': 'This connects the buttons, game and VGA output. The design has been simulated, but has yet to run on a physical board.',
  'tests.txt': 'These are simulation checks. The game model is compared with the Verilog one clock edge at a time.',
  'synthesis.txt': 'Yosys counted logic cells before mapping to any specific FPGA.',
  'README.txt': 'Processor instructions, game rules and hardware notes.'
};
const sources = [
  'ak10.v',
  'runner.v',
  'cartridge.v',
  'speed.asm',
  'video.v',
  'board.v',
  'tb_ak10.v',
  'tb_runner.v',
  'tb_video.v',
  'tests.txt',
  'synthesis.txt',
  'README.txt',
];
$('#list').innerHTML = sources.map((n) => '<a href="#source/' + n + '">' + n + '</a>').join('');
async function showFile(file) {
  if (!sources.includes(file)) file = 'runner.v';
  all('#list a').forEach((el) => el.classList.toggle('active', el.textContent === file));
  $('#filename').textContent = file;
  $('#fileHint').textContent = fileHints[file] || 'This testbench applies known inputs and checks the resulting signals.';
  $('#sourcecode').textContent = 'Loading…';
  $('#copy').disabled = true;
  try {
    if (location.protocol === 'file:' && window.offlineRTL?.[file]) {
      $('#sourcecode').textContent = window.offlineRTL[file];
      $('#copy').disabled = false;
      return;
    }
    const response = await fetch('rtl/' + file);
    if (!response.ok) throw Error();
    const content = await response.text();
    if ($('#filename').textContent === file) {
      $('#sourcecode').textContent = content;
      $('#copy').disabled = false;
    }
  } catch {
    if ($('#filename').textContent !== file) return;
    $('#sourcecode').textContent =
      'Download the ZIP to read this file offline, or serve the folder over HTTP.';
  }
}
$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('#sourcecode').textContent);
    $('#copy').textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents($('#sourcecode'));
    const sel = getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    $('#copy').textContent = 'Selected';
  }
  setTimeout(() => ($('#copy').innerHTML = icon('copy') + 'Copy'), 1600);
};
function route() {
  let [page, file] = location.hash.slice(1).split('/');
  view = ['console', 'demo', 'hardware', 'cpu', 'source'].includes(page) ? page : 'console';
  clearInput();
  labRunning = false;
  stopCpu();
  carry = 0;
  all('.page').forEach((p) => (p.hidden = p.id !== view));
  all('nav a').forEach((a) => {
    a.classList.toggle('active', a.hash === '#' + view);
    if (a.classList.contains('active')) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  if (view === 'hardware') renderLab();
  if (view === 'cpu' && file === 'cartridge' && example.value !== 'cartridge') {
    example.value = 'cartridge';
    example.onchange();
  }
  if (view !== 'demo') $('#demo video').pause();
  if (view === 'source') showFile(file);
  if (view === 'console') {
    draw();
    if (document.activeElement.closest('nav')) document.activeElement.blur();
  }
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();
requestAnimationFrame(animate);
