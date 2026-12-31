// All distances are in a 320 x 192 logical playfield. Height is above ground.
// The CPU, physics and state machine share a clock and frame enable.
module runner(
  input wire clk, reset, frame_en,
  input wire [4:0] keys,  // {start, dash, jump, right, left}
  input wire [3:0] jump_power,
  output reg [2:0] state,
  output reg [9:0] player_x, height, obstacle_x, score, scroll,
  output reg signed [9:0] velocity,
  output reg [4:0] shield,
  output reg [6:0] cooldown,
  output wire [9:0] speed,
  output wire [5:0] pc,
  output wire [15:0] ir,
  output wire [9:0] r0, r1, cpu_out,
  output wire phase,
  output wire collision
);
  localparam TITLE=0, PLAY=1, PAUSE=2, CRASH=3, WIN=4;
  reg [4:0] previous;
  wire [4:0] pressed = keys & ~previous;
  wire start = pressed[4];
  wire restart = start && (state==CRASH || state==WIN || state==TITLE);
  wire dash = pressed[3] && cooldown==0;
  wire jump = pressed[2] && height==0;
  wire [15:0] word;
  cartridge rom(.address(pc), .word(word));
  ak10 #(.GAME(1)) cpu(
    .clk(clk), .reset(reset || (frame_en && restart)),
    .enable(frame_en && state==PLAY && !start),
    .game_score(score), .cartridge_word(word),
    .prog_we(1'b0), .prog_addr(6'b0), .prog_data(16'b0),
    .pc(pc), .ir(ir), .phase(phase), .out(cpu_out), .r0(r0), .r1(r1)
  );
  // Before the first OUT instruction, use the starting speed.
  assign speed = cpu_out < 2 ? 10'd2 : cpu_out;
  wire [9:0] next_x = keys[1] && !keys[0] && player_x<144 ? player_x+10'd2 :
                       keys[0] && !keys[1] && player_x>16 ? player_x-10'd2 : player_x;
  wire signed [9:0] dy = jump ? $signed({6'b0,jump_power}) : velocity;
  wire signed [10:0] next_y = $signed({1'b0,height}) + dy;
  wire [9:0] next_h = next_y>0 ? next_y[9:0] : 0;
  wire passed = obstacle_x <= speed;
  wire [9:0] next_obstacle = passed ? 10'd350 + {5'b0,score[1:0],3'b0}
                                      : obstacle_x-speed;
  // Test the next frame. The sprite's transparent border is outside the hitbox.
  assign collision = state==PLAY && !start && shield==0 && !dash &&
                     next_h<18 && next_x+15>next_obstacle && next_x+3<next_obstacle+13;
  always @(posedge clk) begin
    if (reset || (frame_en && restart)) begin
      state <= reset ? TITLE : PLAY;
      previous <= reset ? 5'b0 : keys;
      player_x <= 48; height <= 0; velocity <= 0;
      obstacle_x <= 284; score <= 0; scroll <= 0;
      shield <= 0; cooldown <= 0;
    end else if (frame_en) begin
      previous <= keys;
      if (start && state==PAUSE) state <= PLAY;
      if (state==PLAY) begin
        if (start) state <= PAUSE;
        else begin
          player_x <= next_x;
          height <= next_h;
          velocity <= next_y>0 ? dy-10'sd1 : 10'sd0;
          obstacle_x <= next_obstacle;
          scroll <= scroll+speed;
          if (dash) begin shield<=14; cooldown<=100; end
          else begin
            if (shield!=0) shield<=shield-1'b1;
            if (cooldown!=0) cooldown<=cooldown-1'b1;
          end
          if (collision) state <= CRASH;
          else if (passed) begin
            score <= score+10'd1;
            if (score==15) state <= WIN;
          end
        end
      end
    end
  end
endmodule
