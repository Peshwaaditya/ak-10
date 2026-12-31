// Minimal FPGA renderer. The website adds a richer pixel-art skin.
// 800 x 525 total at 25.2 MHz = 60 frames per second.
// A centered 640 x 384 viewport doubles each logical pixel both ways.
module video(input wire clk, reset,
  input wire [9:0] player_x, height, obstacle_x, score,
  input wire [4:0] shield, input wire [2:0] state,
  output wire frame_en, hsync, vsync, output reg [11:0] rgb);
  reg [9:0] hcount, vcount;
  always @(posedge clk) begin
    if(reset) begin hcount<=0; vcount<=0; end
    else if(hcount==799) begin
      hcount<=0;
      vcount<=vcount==524 ? 0 : vcount+1'b1;
    end else hcount<=hcount+1'b1;
  end
  assign hsync=!(hcount>=656 && hcount<752);
  assign vsync=!(vcount>=490 && vcount<492);
  assign frame_en=hcount==0 && vcount==480;
  wire [9:0] x={1'b0,hcount[9:1]};
  wire [9:0] y={1'b0,vcount[9:1]}-10'd24;
  wire [9:0] feet=10'd159-height;
  always @* begin
    rgb=12'h000;
    if (hcount<640 && vcount>=48 && vcount<432) begin
      rgb=y<64 ? 12'h634 : y<128 ? 12'hD56 : 12'hF94;
      if (y>=159) rgb=12'h212;
      if (y>=159 && y<162) rgb=12'hFA5;
      if (x>=obstacle_x && x<obstacle_x+13 && y>=141 && y<159) rgb=12'h502;
      if (x>=player_x+3 && x<player_x+15 && y+20>=feet && y<feet)
        rgb=shield!=0 ? 12'h0FF : 12'hFFF;
      if (x>=player_x+9 && x<player_x+15 && y+17>=feet && y+12<feet) rgb=12'h127;
      if (y>=8 && y<12 && x>=8 && x<8+{score[4:0],3'b000}) rgb=12'hFF0;
      if (y>=80 && y<88 && x>=108 && x<212) begin
        case(state)
          0: rgb=12'hFFF; // ready
          2: rgb=12'hFF0; // paused
          3: rgb=12'hF02; // crashed
          4: rgb=12'h0F2; // won
          default: ;
        endcase
      end
    end
  end
endmodule
