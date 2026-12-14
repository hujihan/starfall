// Starfall —— 接星星小游戏
//
// 玩法：← → 或 A D 移动篮子，接住掉下来的星星，躲开炸弹。
// 直接双击 index.html 就能玩，不用安装，也不用联网。

// 找到画布，拿到 2D 画笔
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// 画面宽 400，高 600
const W = canvas.width;
const H = canvas.height;

let clock = 0;

function draw() {
  // 夜空底色
  ctx.fillStyle = "#080d1a";
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#ffd479";
  ctx.font = "bold 36px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Starfall", W / 2, H / 2);
}

function loop() {
  clock += 1;
  draw();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
