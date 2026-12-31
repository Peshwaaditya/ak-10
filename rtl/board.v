// Target-neutral FPGA wrapper. Supply a 25.2 MHz pixel clock externally.
// Active-high buttons in order {start, dash, jump, right, left}.
module board(input wire pixel_clk, reset, input wire [4:0] buttons,
             output wire hsync, vsync, output wire [11:0] rgb);
  reg [4:0] sync1, sync2;
  always @(posedge pixel_clk) begin
    if(reset) begin sync1<=0; sync2<=0; end
    else begin sync1<=buttons; sync2<=sync1; end
  end
  wire [9:0] x, h, obstacle, score, scroll;
  wire [2:0] state;
  wire [4:0] shield;
  wire frame_en;
  runner game(.clk(pixel_clk),.reset(reset),.frame_en(frame_en),
    .keys(sync2),.jump_power(4'd10),.state(state),.player_x(x),
    .height(h),.obstacle_x(obstacle),.score(score),.scroll(scroll),.shield(shield));
  video display(.clk(pixel_clk),.reset(reset),.frame_en(frame_en),
    .player_x(x),.height(h),.obstacle_x(obstacle),.score(score),
    .shield(shield),.state(state),.hsync(hsync),.vsync(vsync),.rgb(rgb));
endmodule
