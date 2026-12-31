`timescale 1ns/1ps
module tb_ak10;
 reg clk=0, reset=1, prog_we=0;
 reg [5:0] prog_addr=0;
 reg [15:0] prog_data=0;
 wire [5:0] pc; wire [15:0] ir;
 wire [9:0] out,r0,r1,r2,r3;
 wire z,c,n,halted,phase;
 ak10 dut(.enable(1'b1),.game_score(10'd0),.cartridge_word(16'd0),.clk(clk),.reset(reset),.prog_we(prog_we),
 .prog_addr(prog_addr),.prog_data(prog_data),.pc(pc),.ir(ir),
 .out(out),.z(z),.c(c),.n(n),.halted(halted),.phase(phase),
 .r0(r0),.r1(r1),.r2(r2),.r3(r3));
 always #5 clk=~clk;
 task load;
 input [5:0] addr;
 input [15:0] word;
 begin
 @(negedge clk); prog_we=1; prog_addr=addr; prog_data=word;
 end
 endtask
 initial begin
 $dumpfile("ak10.vcd"); $dumpvars(0,tb_ak10);
 load(0,16'h1017); // LDI R0,23
 load(1,16'h1413); // LDI R1,19
 load(2,16'h3001); // ADD R0,R1
 load(3,16'h8000); // SHL R0
 load(4,16'hB00C); // ST R0,12
 load(5,16'hA80C); // LD R2,12
 load(6,16'hE800); // OUT R2
 load(7,16'hF000); // HLT
 @(negedge clk); prog_we=0; reset=0;
 repeat(20) @(negedge clk);
 if(out!==10'd84 || r0!==10'd84 || r2!==10'd84 || halted!==1'b1)
   $fatal(1,"Arithmetic/memory test failed");
 $display("PASS: output 84, data RAM round trip, HALT");
 $finish;
 end
endmodule
