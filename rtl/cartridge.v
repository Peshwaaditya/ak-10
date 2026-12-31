// Desert Run cartridge. speed = 2 + floor(score / 4).
module cartridge(input wire [5:0] address, output reg [15:0] word);
  always @* begin
    case (address)
      0: word = 16'hA03F; // LD R0,63
      1: word = 16'h9000; // SHR R0
      2: word = 16'h9000; // SHR R0
      3: word = 16'h1402; // LDI R1,2
      4: word = 16'h3001; // ADD R0,R1
      5: word = 16'hE000; // OUT R0
      6: word = 16'hC000; // JMP 0
      default: word = 16'hF000;
    endcase
  end
endmodule
