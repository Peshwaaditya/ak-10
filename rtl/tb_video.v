`timescale 1ns/1ps
module tb_video;
  reg clk=0,reset=1;
  wire hsync,vsync,frame_en;
  wire [11:0] rgb;
  video dut(.clk(clk),.reset(reset),.hsync(hsync),.vsync(vsync),
    .frame_en(frame_en),.rgb(rgb),.player_x(10'd48),.height(10'd0),
    .obstacle_x(10'd284),.score(10'd0),.shield(5'd0),.state(3'd1));
  integer h=0,v=0,f=0,x,y;
  always #1 clk=~clk;
  initial begin
    @(negedge clk); reset=0;
    for(y=0;y<525;y=y+1) for(x=0;x<800;x=x+1) begin
      h=h+(!hsync); v=v+(!vsync); f=f+frame_en;
      if(hsync!==!(x>=656 && x<752) || vsync!==!(y>=490 && y<492))
        $fatal(1,"Sync offset");
      if((x>=640 || y>=480) && rgb!==0) $fatal(1,"Blanking failed");
      if(x==108 && y==344 && rgb!==12'hFFF) $fatal(1,"Player missing");
      @(negedge clk);
    end
    if(h!=96*525 || v!=2*800 || f!=1) $fatal(1,"Timing failed");
    $display("PASS: 420000 pixel clocks, sync, blanking, sprite and frame enable");
    $finish;
  end
endmodule
