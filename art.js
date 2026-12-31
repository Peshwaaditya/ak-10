// Original 320 × 192 artwork. All motion and scoring use the circuit outputs.
function makeDisplay(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const ink = '#231437',
    white = '#fffada';
  const font = {
    A: '0e11111f111111',
    B: '1e11111e11111e',
    C: '0f10101010100f',
    D: '1e11111111111e',
    E: '1f10101e10101f',
    F: '1f10101e101010',
    G: '0e11101711110f',
    H: '1111111f111111',
    I: '0e04040404040e',
    J: '0702020212120c',
    K: '11121418141211',
    L: '1010101010101f',
    M: '111b1515111111',
    N: '11191915131311',
    O: '0e11111111110e',
    P: '1e11111e101010',
    Q: '0e11111115120d',
    R: '1e11111e141211',
    S: '0f10100e01011e',
    T: '1f040404040404',
    U: '1111111111110e',
    V: '111111110a0a04',
    W: '11111115151b11',
    X: '11110a040a1111',
    Y: '11110a04040404',
    Z: '1f01020408101f',
    0: '0e11131519110e',
    1: '040c040404040e',
    2: '0e11010204081f',
    3: '1e01010e01011e',
    4: '02060a121f0202',
    5: '1f10101e01011e',
    6: '0e10101e11110e',
    7: '1f010102040808',
    8: '0e11110e11110e',
    9: '0e11110f01010e',
    '/': '01010204081010',
    '-': '0000001f000000',
  };
  const rect = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
  };
  function letters(s, x, y, size, c) {
    for (const ch of s) {
      const glyph = font[ch];
      if (glyph)
        for (let j = 0; j < 7; j++) {
          const row = parseInt(glyph.slice(j * 2, j * 2 + 2), 16);
          for (let i = 0; i < 5; i++)
            if (row & (16 >> i)) rect(x + i * size, y + j * size, size, size, c);
        }
      x += 6 * size;
    }
  }
  function label(s, x, y, size = 1, c = white) {
    letters(s, x + size, y + size, size, ink);
    letters(s, x, y, size, c);
  }
  function logo() {
    const logoFont = {
      D: [62, 63, 51, 51, 51, 63, 62],
      U: [51, 51, 51, 51, 51, 63, 30],
      S: [31, 63, 48, 30, 3, 63, 62],
      E: [63, 63, 48, 62, 48, 63, 63],
      T: [63, 63, 12, 12, 12, 12, 12],
      R: [62, 63, 51, 63, 60, 54, 51],
      N: [51, 59, 59, 63, 55, 55, 51],
    };
    function stamp(y, stroke, fill) {
      let x = 28;
      for (const ch of 'DESERT RUN') {
        if (ch === ' ') {
          x += 10;
          continue;
        }
        for (let j = 0; j < 7; j++)
          for (let k = 0; k < 6; k++) {
            if (logoFont[ch][j] & (32 >> k)) {
              for (let i = 0; i < 5; i++)
                rect(
                  x + k * 4 + Math.floor((34 - j * 5 - i) / 5) - stroke,
                  y + j * 5 + i - stroke,
                  4 + 2 * stroke,
                  1 + 2 * stroke,
                  fill ||
                    (x < 194
                      ? [
                          '#fffef1',
                          '#fffef1',
                          '#fffef1',
                          '#fffef1',
                          '#fff5d8',
                          '#ffebbf',
                          '#ffa87a',
                        ][j]
                      : [
                          '#fff9a5',
                          '#ffec70',
                          '#ffe44b',
                          '#ffcb39',
                          '#ffb52a',
                          '#ff9629',
                          '#fa6a32',
                        ][j]),
                );
            }
          }
        x += 28;
      }
    }
    stamp(35, 3, '#370e22');
    stamp(32, 3, '#370e22');
    stamp(30, 3, '#370e22');
    stamp(34, 0, '#8c1d40');
    stamp(32, 0, '#d34142');
    stamp(29, 0);
  }
  let seed = 63;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const stars = Array.from({ length: 62 }, () => [
    Math.floor(rand() * 320),
    Math.floor(rand() * 76),
  ]);
  const ground = Array.from({ length: 370 }, () => [
    Math.floor(rand() * 320),
    Math.floor(rand() * 27),
    1 + Math.floor(rand() * 7),
  ]);
  function sky(t) {
    const grad = ctx.createLinearGradient(0, 0, 0, 148);
    ['#251832', '#5a1c49', '#9e294c', '#e55343', '#ff8c44', '#ffc627', '#ffe59d'].forEach((c, i) =>
      grad.addColorStop(i / 6, c),
    );
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 320, 160);
    for (let i = 0; i < stars.length; i++) {
      const [x, y] = stars[i];
      rect(x, y, 1, 1, i % 3 ? '#ffdcb8' : '#fa8bcc');
      if (i % 9 === 0 && (t + i * 2) % 85 < 60) {
        rect(x - 1, y, 3, 1, '#ffefbf');
        rect(x, y - 1, 1, 3, '#ffefbf');
      }
    }
    for (let y = -34; y <= 34; y++) {
      const w = Math.round(Math.sqrt(1156 - y * y));
      if (y > 4 && y % 6 === 0) continue;
      rect(222 - w, 108 + y, 2 * w + 1, 1, y < 0 ? '#ffefa3' : y < 14 ? '#ffe284' : '#ffca62');
    }
    for (const [x, y, w] of [
      [8, 82, 54],
      [110, 96, 47],
      [250, 92, 62],
      [183, 103, 24],
      [10, 29, 19],
      [276, 18, 30],
      [68, 75, 30],
      [-9, 47, 34],
      [296, 69, 27],
    ]) {
      const u = x + (Math.floor(t / 16) % 7);
      rect(u - 6, y, w + 14, 1, '#ffb288');
      rect(u, y - 2, w, 2, '#ff9281');
      rect(u + w * 0.3, y - 4, Math.floor(w * 0.53), 3, '#ff9281');
      rect(u + w * 0.53, y - 6, Math.floor(w * 0.21), 2, '#ff9281');
      rect(u + w + 11, y, 6, 1, '#ffb288');
    }
  }
  // Each skyline uses repeatable, stepped terrain with sunlit edges.
  function ridge(points, offset, c, light, shadow) {
    for (let i = 0; i < 320; i++) {
      const x = (i + offset) % 320;
      let n = 1;
      while (points[n][0] < x) n++;
      const [a, h] = points[n - 1],
        [b, k] = points[n];
      const y = Math.floor((h + ((k - h) * (x - a)) / (b - a)) / 2) * 2;
      rect(i, y, 1, 160 - y, c);
      if (h > k) rect(i, y, 1, Math.min(160 - y, 2 + (x % 4)), shadow);
      else if (h < k) rect(i, y, 1, Math.min(160 - y, 4 + (Math.floor(x / 4) % 8)), light);
      else if (x % 11 < 3) rect(i, y + 1, 1, (Math.floor(x / 7) % 5) + 2, light);
    }
  }
  function cactus(x, y, s, c, h) {
    let draw = (dx, dy, w, z, cl = c) => rect(x + dx * s, y + dy * s, w * s, z * s, cl);
    draw(5, -19, 4, 19);
    draw(6, -20, 2, 2);
    draw(1, -14, 3, 7);
    draw(2, -15, 1, 1);
    draw(2, -9, 4, 3);
    draw(8, -12, 5, 3);
    draw(11, -17, 3, 7);
    draw(12, -18, 1, 1);
    draw(7, -19, 1, 11, h);
    draw(2, -14, 1, 5, h);
    draw(12, -17, 1, 6, h);
    draw(5, -6, 1, 6, h);
  }
  // The summit stays in the distance while the foreground scrolls.
  function tempe(t) {
    // The skyline sits below the sunset so buildings are visible during a jump.
    const towers = [
      [98, 15, 23], [115, 12, 31], [130, 8, 16], [140, 17, 23],
      [159, 10, 20], [171, 17, 32], [190, 9, 24], [201, 14, 16],
      [217, 12, 20], [232, 16, 22], [251, 8, 30], [261, 15, 27]
    ];
    for (const [x, width, height] of towers) {
      const top = 146 - height;
      rect(x, top, width, height, '#592b51');
      rect(x, top, 3, height, '#9c4160');
      rect(x + 3, top - 2, width - 6, 2, '#693454');
      for (let i = 4; i < width - 1; i += 3)
        for (let j = 3; j < height; j += 4) {
          if ((x + j + i) % 5 < 3) rect(x + i, top + j, 2, 1, (i+j)%3 ? '#d37766' : '#ffca75');
        }
    }
    // Mill Avenue bridge and the last reflections on Tempe Town Lake.
    rect(105, 138, 165, 14, '#b85162');
    for (let n = 0; n < 27; n++) {
      const x = 108 + (n * 19 + Math.floor(t/14)) % 153;
      rect(x, 139 + (n * 5) % 9, 2 + n%6, 1, n%3 ? '#e88a64' : '#ffcb81');
    }
    for (let n = 0; n < 7; n++) {
      const x = 110 + 22*n;
      for (let i = 0; i < 22; i++)
        rect(x+i,133,1, 3 + Math.floor(Math.pow((i-11)/5,2)), '#40213e');
      rect(x-1,134,3,10,'#40213e');
      rect(x,129,1,5,'#40213e');
      rect(x-1,128,3,2,'#ffd585');
    }
    // A Mountain, with an original block letter in school colors.
    ridge([[0,142],[15,128],[30,124],[40,112],[49,110],[59,96],[67,93],
        [78,93],[85,99],[94,103],[102,116],[111,117],[127,137],[145,142],
        [190,150],[242,148],[320,142]],
        0,'#47203f','#9d3c4c','#572441');
    for (let x=48; x<102; x+=6) {
      rect(x,122+((x*3)%7),4,1,'#793045');
      rect(x-3,133+x%5,2,2,'#71304a');
    }
    const letter = ['001111100','000111000','001101100','001101100',
      '011111110','011000110','110000011','110000011'];
    letter.forEach((row,y)=>[...row].forEach((pixel,x)=>{
      if(pixel==='1')rect(63+x*2,101+y*2,2,2,y===0?'#ffea95':'#ffc627');
    }));
  }

  function terrain(scroll,t) {
    ridge(
      [
        [0, 110],
        [9, 102],
        [18, 105],
        [27, 96],
        [40, 103],
        [50, 99],
        [78, 116],
        [92, 104],
        [106, 116],
        [122, 108],
        [141, 116],
        [160, 108],
        [169, 110],
        [179, 102],
        [208, 122],
        [222, 116],
        [239, 123],
        [261, 103],
        [272, 108],
        [300, 97],
        [320, 110],
      ],
      (scroll >> 4) % 320,
      '#db6279',
      '#ff9676',
      '#c6597f',
    );
    ridge(
      [
        [0, 103],
        [14, 91],
        [40, 91],
        [43, 103],
        [54, 105],
        [58, 120],
        [65, 123],
        [69, 98],
        [76, 98],
        [80, 115],
        [98, 128],
        [126, 135],
        [149, 124],
        [162, 124],
        [172, 107],
        [175, 107],
        [178, 122],
        [189, 125],
        [206, 136],
        [222, 132],
        [246, 122],
        [251, 106],
        [269, 106],
        [275, 116],
        [300, 114],
        [314, 100],
        [320, 103],
      ],
      (scroll >> 3) % 320,
      '#a14675',
      '#f5756b',
      '#8f3971',
    );
    ridge(
      [
        [0, 124],
        [32, 134],
        [66, 128],
        [92, 138],
        [117, 136],
        [123, 117],
        [133, 117],
        [137, 128],
        [145, 130],
        [170, 144],
        [203, 140],
        [218, 145],
        [241, 136],
        [260, 132],
        [281, 116],
        [282, 98],
        [295, 98],
        [300, 115],
        [320, 124],
      ],
      (scroll >> 2) % 320,
      '#602d64',
      '#ba496e',
      '#4d275f',
    );
    tempe(t);
    for (const [p, y] of [
      [5, 152],
      [83, 151],
      [258, 154],
      [290, 149],
      [143, 157],
    ]) {
      const x = (p - (scroll >> 1) + 640) % 320;
      cactus(x, y, 1, '#582b60', '#993969');
    }
    ridge(
      [
        [0, 142],
        [36, 147],
        [60, 145],
        [117, 155],
        [165, 147],
        [192, 154],
        [232, 147],
        [251, 148],
        [303, 138],
        [320, 142],
      ],
      (scroll >> 1) % 320,
      '#3e2151',
      '#672755',
      '#321e50',
    );
    rect(0, 159, 320, 33, '#28163e');
    rect(0, 159, 320, 2, '#ffca67');
    rect(0, 161, 320, 3, '#f1794f');
    rect(0, 164, 320, 4, '#a23b58');
    for (const [x, y, w] of ground) {
      const u = (x - scroll + 1280) % 320;
      rect(
        u,
        161 + y,
        w,
        y > 6 ? 2 : 1,
        y < 3 ? '#ffab54' : y < 6 ? '#6d2650' : y < 12 ? '#68204b' : y < 20 ? '#421e4c' : '#341842',
      );
    }
  }

  const sprite = [
    '     #########    ',
    '    #ggggggggg#   ',
    '   #gwwgggggggg#  ',
    '   #go##########  ',
    '   #go#bbbbbbbbb# ',
    '  #gg#bcccbccbbb# ',
    '  #go#bcttbttbbp# ',
    '  #go#bbbbbbbppp# ',
    '   #go##########  ',
    '   #llwwwwwwww#   ',
    '  ##ppllllllll#   ',
    ' #rr#rrrrrrrr#    ',
    ' #or#mrrm##mw#    ',
    ' #rr#mrrm#mw#w#   ',
    ' #pp#mmmp##p##    ',
    '  ##wwwwwlll#     ',
    '    #l#####w#     ',
    '    #w#   #wl#    ',
    '   #pp#   #ppp#   ',
    '   ####   #####   ',
  ];
  const palette = {
    '#': ink,
    w: '#fffbe8',
    l: '#d4c6f9',
    m: '#8c1d40',
    g: '#ffc627',
    p: '#72152e',
    b: '#261b54',
    c: '#86fff5',
    t: '#2caddb',
    r: '#c53050',
    o: '#e88425',
  };
  function player(x, h, shield, t) {
    const y = 159 - h;
    rect(x - 2, 157, 23, 2, '#231531');
    if (shield) {
      for (let n = 0; n < 4; n++) rect(x - 3 - (n % 2) * 6, y - 3 - 4 * n, 12, 2, '#5eeded');
    }
    const stride = h ? 1 : (Math.floor(t / 5) % 3) - 1;
    const scarf = Math.round(Math.sin(t * 0.15));
    rect(x - 7, y - 10 + scarf, 12, 3, '#8c1d40');
    rect(x - 4, y - 11 + scarf, 6, 2, '#ffcc45');
    sprite.forEach((line, j) => {
      for (let i = 0; i < line.length; i++) {
        const key = line[i];
        if (key === ' ') continue;
        const leg = j > 15 ? (i < 9 ? -stride : stride) : 0;
        rect(
          x + i + leg,
          y - 20 + j - (j >= 17 && leg > 0 ? 1 : 0),
          1,
          1,
          shield && key === '#' ? '#37faff' : palette[key],
        );
      }
    });
  }
  function prompt(s, t, y) {
    const w = s.length * 6 + 24,
      x = (320 - w) / 2;
    rect(x + 2, y + 2, w - 4, 18, ink);
    rect(x, y + 4, w, 14, ink);
    rect(x + 2, y + 3, w - 4, 1, '#86568a');
    letters(s, x + 16, y + 7, 1, white);
    if (t % 66 < 52)
      for (let j = 0; j < 4; j++) rect(x + 6 + j, y + 7 + j, 1, 7 - j * 2, '#ffd447');
  }
  return (v, t, best = 0) => {
    sky(t);
    terrain(v.scroll,t);
    const title = v.state === 0;
    if (title) {
      cactus(1, 159, 3, ink, '#76275d');
      cactus(290, 159, 2, ink, '#862e60');
      cactus(251, 159, 1, ink, '#a94670');
      player(64, 0, 0, t);
      logo();
      prompt('PRESS START', t, 87);
    } else {
      cactus(v.obstacle_x, 159, 1, '#321437', '#fa4b5b');
      player(v.player_x, v.height, v.shield, t);
      label('SCORE ' + String(v.score).padStart(2, '0') + '/16', 10, 10);
      label('BEST ' + String(best).padStart(2, '0'), 269, 10);
      label('PHASE', 10, 178);
      rect(46, 179, 51, 5, '#141631');
      rect(47, 180, Math.round((100 - v.cooldown) * 0.49), 3, '#62f4ff');
      label('SPD ' + v.speed, 278, 178);
      if (v.state > 1) {
        rect(0, 0, 320, 192, '#1b0d3577');
        const s = ['', '', 'PAUSED', 'CRASHED', 'FORKS UP'][v.state];
        label(s, 160 - (s.length * 6 - 1) * 1.5, 57, 3, v.state === 3 ? '#ffcf79' : white);
        prompt(v.state === 2 ? 'RESUME' : 'PLAY AGAIN', t, 91);
      }
    }
  };
}
