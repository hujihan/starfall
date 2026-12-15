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
const MOVE_SPEED = 6.5;        // 篮子每帧移动几像素

// ---------- 游戏里会变的东西 ----------
let basketX = W / 2;           // 篮子中心的 x
let goLeft = false;            // 是否按着左键
let goRight = false;           // 是否按着右键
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

function update() {
  // 1. 篮子跟着按键走，不许跑出画面
  if (goLeft) basketX -= MOVE_SPEED;
  if (goRight) basketX += MOVE_SPEED;
  if (basketX < BASKET_W / 2) basketX = BASKET_W / 2;
  if (basketX > W - BASKET_W / 2) basketX = W - BASKET_W / 2;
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

window.addEventListener("keydown", function (e) {
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
    goLeft = true;
    e.preventDefault();
  }
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
    goRight = true;
    e.preventDefault();
  }
});

window.addEventListener("keyup", function (e) {
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") goLeft = false;
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") goRight = false;
});

function loop() {
  clock += 1;
  update();
  draw();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
