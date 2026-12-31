`timescale 1ns/1ps
// Created by Aaditya Kulkarni
// AK-10: 10-bit data, 16-bit instructions, 64-word Harvard memories.
// One FETCH clock and one EXECUTE clock per instruction.
module ak10 #(parameter GAME = 0)(
  input wire enable,
  input wire [9:0] game_score,
  input wire [15:0] cartridge_word,
  input wire clk, reset,
  input wire prog_we,
  input wire [5:0] prog_addr,
  input wire [15:0] prog_data,
  output reg [5:0] pc,
  output reg [15:0] ir,
  output reg [9:0] out,
  output reg z, c, n, halted,
  output reg phase,
  output wire [9:0] r0, r1, r2, r3
);
  reg [15:0] rom [0:63];
  reg [9:0] ram [0:63];
  reg [9:0] regs [0:3];
  integer i;
  wire [3:0] opcode = ir[15:12];
  wire [1:0] dst = ir[11:10];
  wire [9:0] arg = ir[9:0];
  wire [9:0] x = regs[dst];
  wire [9:0] b = regs[arg[1:0]];
  reg [10:0] result;
  reg carry, writeback;
  assign r0=regs[0]; assign r1=regs[1];
  assign r2=regs[2]; assign r3=regs[3];
  always @* begin
    result={1'b0,x}; carry=0; writeback=1;
    case(opcode)
      4'h1: result={1'b0,arg};
      4'h2: result={1'b0,b};
      4'h3: begin result={1'b0,x}+{1'b0,b}; carry=result[10]; end
      4'h4: begin result={1'b0,x}-{1'b0,b}; carry=(x<b); end
      4'h5: result={1'b0,(x & b)};
      4'h6: result={1'b0,(x | b)};
      4'h7: result={1'b0,(x ^ b)};
      4'h8: begin result={x,1'b0}; carry=x[9]; end
      4'h9: begin result={2'b00,x[9:1]}; carry=x[0]; end
      4'hA: result={1'b0, (GAME && arg[5:0]==63) ? game_score : ram[arg[5:0]]};
      default: writeback=0;
    endcase
  end
  always @(posedge clk) begin
    if(prog_we) rom[prog_addr] <= prog_data;
    if(reset) begin
      pc<=0; ir<=0; out<=0; z<=0; c<=0; n<=0;
      halted<=0; phase<=0;
      for(i=0;i<4;i=i+1) regs[i]<=0;
      for(i=0;i<64;i=i+1) ram[i]<=0;
    end else if(enable && !prog_we && !halted) begin
      if(!phase) begin
        ir<=GAME ? cartridge_word : rom[pc]; pc<=pc+6'd1; phase<=1;
      end else begin
        phase<=0;
        if(writeback) begin
          regs[dst]<=result[9:0];
          z<=(result[9:0]==0); n<=result[9]; c<=carry;
        end else case(opcode)
          4'hB: ram[arg[5:0]]<=x;
          4'hC: pc<=arg[5:0];
          4'hD: if(z) pc<=arg[5:0];
          4'hE: out<=x;
          4'hF: halted<=1;
          default: ;
        endcase
      end
    end
  end
endmodule
