`timescale 1ns/1ps
module tb_runner;
  reg clk=0, reset=1, frame_en=1;
  reg [4:0] keys=0;
  wire [2:0] state;
  wire [9:0] player_x,height,obstacle_x,score,scroll,speed,r0,r1,cpu_out;
  wire signed [9:0] velocity;
  wire [4:0] shield;
  wire [6:0] cooldown;
  wire [5:0] pc;
  wire [15:0] ir;
  wire phase,collision;
  wire [3:0] jump_power=10;
  runner dut(.*);
  always #5 clk=~clk;
  task tick(input [4:0] k);
    begin
      keys=k;
      @(negedge clk);
      $display("T %0d %0d %0d %0d %0d %0d %0d %0d %0d %0d %0d %0d %0d %0d %0d %0d %0d %0d %0d %0d",
      keys,reset,frame_en,state,player_x,height,obstacle_x,score,scroll,
      velocity,shield,cooldown,speed,pc,ir,r0,r1,cpu_out,phase,collision);
    end
  endtask
  integer i;
  initial begin
    tick(0); reset=0;
    if(state!==0) $fatal(1,"Reset failed");
    tick(16); tick(2);
    if(player_x!==50 || state!==1) $fatal(1,"Start/move failed");
    tick(4);
    if(height!==10 || velocity!==9) $fatal(1,"Jump failed");
    frame_en=0; tick(0); frame_en=1;
    if(height!==10) $fatal(1,"Enable failed");
    tick(16); tick(0);
    if(height!==10 || state!==2) $fatal(1,"Pause failed");
    tick(16); tick(8);
    if(shield!==14 || cooldown!==100) $fatal(1,"Dash failed");
    repeat(130) tick(0);
    if(state!==3) $fatal(1,"Missed collision");
    tick(16);
    for(i=0;i<2000 && state==1;i=i+1) begin
      if(height==0 && obstacle_x>player_x && obstacle_x<=player_x+11*speed+3)
        tick(4);
      else tick(0);
    end
    if(score!==16 || state!==4 || speed!==5) $fatal(1,"Win or speed failed");
    $display("PASS: controls, pause, crash, restart, CPU speed changes and win");
    $finish;
  end
endmodule
