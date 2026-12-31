AK-10 Pocket Arcade
===================

Design
------
AK-10 is a 10-bit Harvard CPU. Four 10-bit registers share an ALU. The
program counter is 6 bits, giving 64 addresses for 16-bit instructions.
There are 64 separate 10-bit words of data RAM. All registers sample on
the rising edge. The active-high synchronous reset clears the data RAM,
registers, output, flags, instruction register, phase and program counter.
Program memory retains its contents.

With GAME = 0, assert prog_we with prog_addr and prog_data to load one
instruction per clock. Hold reset high during loading, then release reset
and prog_we with enable high. Fill unused words with F000 (HLT).

With GAME = 1, cartridge.v supplies instructions. Address 63 reads the
obstacle count. The seven-instruction loop in speed.asm computes
2 + floor(score / 4). OUT drives the speed register. The first dozen
active frames use a minimum speed of 2 while the program starts. Changes
to score take effect only after the next LD and OUT pair. The CPU adjusts
difficulty. Dedicated logic updates the character, cacti and collisions.

Instruction format
------------------
15..12   Operation
11..10   Destination register, also the first operand
 9..0    Literal, source register index (low two bits) or address
         (low six bits)

Hex   Assembly        Operation
0     NOP             Advance without writing
1     LDI R0, 23      R0 gets an unsigned literal from 0 through 1023
2     MOV R0, R1      R0 gets R1
3     ADD R0, R1      R0 gets R0 + R1
4     SUB R0, R1      R0 gets R0 - R1
5     AND R0, R1      Bitwise AND
6     OR  R0, R1      Bitwise OR
7     XOR R0, R1      Bitwise exclusive OR
8     SHL R0          Logical left shift by one
9     SHR R0          Logical right shift by one
A     LD  R0, 12      R0 gets data word 12
B     ST  R0, 12      Store R0 in data word 12
C     JMP 0           Jump unconditionally
D     JZ  0           Jump if the zero flag is set
E     OUT R0          Copy R0 to the output latch
F     HLT             Halt until reset

Fetch latches the instruction and increments the program counter.
Execute applies the operation. Register writes update zero Z and sign N.
Results wrap modulo 1024. C records carry for ADD, borrow for SUB, the
shifted-out bit for SHL/SHR, and zero for the other register writes.
Other operations preserve flags. Labels are case insensitive. Use a
semicolon for comments in assembly. A HEX export has one word per line.

Game hardware
-------------
board.v connects a two-stage input synchronizer, runner.v and video.v.
All modules use one 25.2 MHz pixel clock. A frame enable occurs at the
start of vertical blanking, once per 800 x 525 pixel periods. During
active play one frame advances the CPU by one edge. With two enabled
edges per instruction, the CPU executes 30 instructions per second.

Buttons are active high, bit 0 left, 1 right, 2 jump, 3 phase and 4 start.
The title, play, pause, crash and win states use codes 0 through 4.
The player stays at ground level until a jump sets its upward velocity.
The default launch power is 10, with gravity of one unit per frame.
The circuit uses a signed 10-bit velocity. Phase bypasses collision on
the trigger frame and 14 following frames. The cooldown counter starts
at 100. Clear 16 obstacles to win.

The VGA block produces 12-bit RGB and active-low sync. Each logical
pixel is doubled horizontally and vertically in a centered 640 x 384
area. A white bar means ready, yellow means pause, red means crash and
green means win. The website adds sound effects, pixel art and text
using game outputs. It advances the synthesized logic on enabled edges
and does not run a software simulation of every intervening pixel clock.

Scope
-----
Icarus Verilog checks RTL simulation. Yosys performs generic synthesis.
The website runs the synthesized runner as a two-state gate model.
CPU Lab uses a separate software simulator and assembler. Its cartridge
example lets you set the test score independently from the actual game.
The hardware diagram groups related functions. It is a conceptual view,
not a pin-level netlist or board layout.

No target FPGA was specified. Before programming a board, supply its
clock generator and timing constraints, pin assignments, suitable video
output interface and any needed debouncing, input inversion and reset
synchronization. No board timing closure or physical measurements are
claimed. See README.md in the ZIP for reproducible commands.
