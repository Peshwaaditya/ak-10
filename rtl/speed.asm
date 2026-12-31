; Address 63 holds the score
loop: LD R0, 63
SHR R0
SHR R0
LDI R1, 2
ADD R0, R1
OUT R0
JMP loop
