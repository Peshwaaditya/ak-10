# AK-10 Pocket Arcade

Created by Aaditya Kulkarni

AK-10 is a browser simulation of a handheld game console with a custom 10-bit processor written in Verilog.

[Watch the one-minute demo](media/AK-10-Desert-Run.mp4) · [Project poster](media/AK-10.png) · [CPU source](rtl/ak10.v) · [Game logic](rtl/runner.v)

![Desert Run gameplay walkthrough](media/preview.jpg)

Desert Run is a short game set in Tempe. Clear 16 cacti to finish. The gold A on the mountain and the maroon shell are a nod to ASU. The sun button switches the site between dark and light mode.

The 10-bit CPU has one job during the game. It reads the score, shifts it right twice to divide by four, then adds two to get the speed. To see a change, try scores 3 and 4 in CPU Lab and watch the output go from 2 to 3. The [hardware reference](rtl/README.txt) covers the instruction set, I/O and clock timing.

## Website

GitHub Pages can serve this folder directly from the repository root. Keep index.html at the top level and preserve the fonts, media, rtl and tools directories. No build step is required to play.

## Run locally

Open index.html in a modern browser or open the project folder in VS Code. The Demo tab contains a narrated video with captions. The smaller AK-10.zip download contains the console source and tests without the demo media. The bundled circuit is ready to play. For a live view of edits to the Verilog source files, use the VS Code terminal in this folder with Node.js 20 or newer.

```sh
npm start
```

Open http://127.0.0.1:8080/ and press Ctrl+C in the terminal to stop. The preview command uses only Node's built-in modules. It runs even before installing the verification tools.

## Controls

Press Enter or tap the screen to start, pause or retry. Use the left and right arrows to move, Z to jump, X to phase through a cactus and R to return to the title screen. A point is counted when the cactus leaves the left edge. Try jumping about one character width before the obstacle reaches your character. The first level has a short timing window. You can raise jump power in Hardware and return to the console.

In Hardware, select Motion and press Jump to freeze at the first airborne frame. Step through it. The game clock stops when you leave Console and resumes when you return. In CPU Lab, open the Desert Run example to use the real speed program with a simulated score. CPU Lab edits stay separate from the playable circuit.

## Reproduce the build

Node.js 20+ and npm are required. The first command downloads the locked development dependencies. They run locally with WebAssembly. Neither an FPGA nor a native Verilog installation is required.

```sh
npm ci
npm run check
```

- `npm run synth` reads the RTL with Yosys, checks the design, writes generic synthesis statistics and regenerates circuit.js from the runner gate graph. Never hand-edit circuit.js.
- `npm test` runs the CPU model tests, assembler checks, Icarus simulations and cross-checks. Results are written to rtl/tests.txt on success. Rebuild after RTL changes before testing.
- `npm run model` runs the software model tests alone.
- The generated file rtl/synthesis.txt lists generic logic counts. Physical timing and resource use depend on the target device and implementation tools.

To change the cartridge, update rtl/speed.asm, the matching words in rtl/cartridge.v and the example in cpu.js. Rebuild and retest. The exported HEX file is a 64-word program image for the general-purpose CPU. The game is wired to its dedicated cartridge ROM.

## Files

| Location | Purpose |
| --- | --- |
| rtl/ak10.v | Two-edge CPU with 10-bit datapath and 16-bit instructions |
| rtl/cartridge.v and rtl/speed.asm | Cartridge ROM and matching assembly |
| rtl/runner.v | Game registers, movement, collision and state transitions |
| rtl/video.v and rtl/board.v | VGA timing, basic pixel output, button synchronization and system integration |
| rtl/tb_*.v | CPU, game and video testbenches |
| tools/ | Synthesis, cross-checks and local preview |
| engine.js and circuit.js | Two-state simulator and generated logic |
| cpu.js | Assembler and behavioral CPU model |
| app.js, art.js, index.html and style.css | Interactive console, browser graphics and labs |

## Optional native waveform inspection

In the rtl folder with Icarus Verilog and GTKWave installed, run these commands.

```sh
iverilog -g2012 -s tb_ak10 -o cpu_sim ak10.v tb_ak10.v
vvp cpu_sim
gtkwave ak10.vcd
```

Inspect clk, phase, pc, ir, r0, r2, out and halted. The arithmetic example ends with 84 in the output latch.

## Scope

The project has been simulated and synthesized to generic logic. The full-screen desert art and sound effects are browser features. The board wrapper outputs simpler 12-bit RGB graphics. No physical board has been built or tested. For FPGA use, supply board-specific clocking, constraints, electrical interfaces, and input conditioning. Refer to rtl/README.txt before targeting hardware.

Inter and IBM Plex Mono are bundled with their licenses in fonts/. The build tools are separate npm dependencies, with versions and licenses recorded in package-lock.json.
