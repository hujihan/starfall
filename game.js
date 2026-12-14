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

// ---------- 想调难度就改这几个数字 ----------
const BASKET_W = 74;           // 篮子宽度
const BASKET_H = 14;           // 篮子厚度
const BASKET_Y = H - 52;       // 篮子中心的 y

// ---------- 游戏里会变的东西 ----------
let basketX = W / 2;           // 篮子中心的 x
let clock = 0;

function drawBasket() {
  const x = basketX - BASKET_W / 2;
  const y = BASKET_Y - BASKET_H / 2;

  ctx.fillStyle = "#233650";
  ctx.fillRect(x, y, BASKET_W, BASKET_H);

  ctx.strokeStyle = "#7fd4ff";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, BASKET_W, BASKET_H);
}

function draw() {
  // 夜空底色
  ctx.fillStyle = "#080d1a";
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#ffd479";
  ctx.font = "bold 36px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Starfall", W / 2, H / 2);

  drawBasket();
}

function loop() {
  clock += 1;
  draw();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
