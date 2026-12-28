// Starfall —— 接星星小游戏
//
// 玩法：← → 或 A D 移动篮子，接住掉下来的星星，躲开炸弹。
// 直接双击 index.html 就能玩，不用安装，也不用联网。

// 找到画布，拿到 2D 画笔
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// ---------- 想调难度就改这几个数字 ----------
const BEST_KEY = "starfall.best";
const W = canvas.width;        // 画面宽 400
const H = canvas.height;       // 画面高 600
const BASKET_W = 74;           // 篮子宽度
const BASKET_H = 14;           // 篮子厚度
const BASKET_Y = H - 52;       // 篮子中心的 y
const MOVE_SPEED = 6.5;        // 篮子每帧移动几像素
const FALL_SPEED = 2.6;        // 掉落物的基础速度
const BOMB_RATE = 0.25;        // 25% 掉下来的是炸弹
const START_LIVES = 3;

// ---------- 游戏里会变的东西 ----------
let basketX = W / 2;           // 篮子中心的 x
let goLeft = false;            // 是否按着左键
let goRight = false;           // 是否按着右键
let things = [];               // 所有正在往下掉的东西
let score = 0;
let lives = START_LIVES;
let spawnTimer = 45;           // 再等几帧生成下一个
let clock = 0;                 // 累计帧数，背景和闪烁文字用它
let state = "ready";           // ready 准备 / playing 在玩 / paused 暂停 / over 结束
let best = Number(localStorage.getItem(BEST_KEY)) || 0;

// 背景里慢慢往下飘的小星星，一开始先生成好
const bgStars = [];
for (let i = 0; i < 60; i++) {
  bgStars.push({
    x: Math.random() * W,
    y: Math.random() * H,
    r: Math.random() * 1.4 + 0.4,
    v: Math.random() * 0.45 + 0.1,
  });
}

// ---------------- 开始、生成、结束 ----------------

function reset() {
  basketX = W / 2;
  things = [];
  score = 0;
  lives = START_LIVES;
  spawnTimer = 45;
  state = "playing";
}

function spawn() {
  things.push({
    x: 26 + Math.random() * (W - 52),
    y: -24,
    bomb: Math.random() < BOMB_RATE,
    speed: FALL_SPEED + Math.random() * 1.6 + Math.min(score * 0.02, 1.2),
  });
  // 分越高，掉得越勤；最快 20 帧一个
  spawnTimer = Math.max(20, 46 - score * 1.5);
}

function endGame() {
  state = "over";
  goLeft = false;
  goRight = false;
  if (score > best) {
    best = score;
    localStorage.setItem(BEST_KEY, String(best));
  }
}

// ---------------- 每一帧算一次 ----------------

function update(step) {
  // 1. 篮子跟着按键走，不许跑出画面
  if (goLeft) basketX -= MOVE_SPEED * step;
  if (goRight) basketX += MOVE_SPEED * step;
  if (basketX < BASKET_W / 2) basketX = BASKET_W / 2;
  if (basketX > W - BASKET_W / 2) basketX = W - BASKET_W / 2;

  // 2. 到时间了就生成一个新东西
  spawnTimer -= step;
  if (spawnTimer <= 0) spawn();

  // 3. 每个东西往下掉，看有没有接到
  for (let i = things.length - 1; i >= 0; i--) {
    const it = things[i];
    it.y += it.speed * step;

    // 篮子是一个长方形，东西当成 22x22 的小方块，重叠就算接到
    const hit =
      it.y + 11 > BASKET_Y - BASKET_H / 2 &&
      it.y - 11 < BASKET_Y + BASKET_H / 2 &&
      it.x + 11 > basketX - BASKET_W / 2 &&
      it.x - 11 < basketX + BASKET_W / 2;

    if (hit) {
      if (it.bomb) lives -= 1;
      else score += 1;
      things.splice(i, 1);
      if (lives <= 0) {
        endGame();
        return;
      }
      continue;
    }

    // 掉出画面：星星漏了扣一条命，炸弹漏了没事
    if (it.y > H + 30) {
      if (!it.bomb) {
        lives -= 1;
        if (lives <= 0) {
          endGame();
          return;
        }
      }
      things.splice(i, 1);
    }
  }
}

// ---------------- 把画面画出来 ----------------

function drawBasket() {
  const x = basketX - BASKET_W / 2;
  const y = BASKET_Y - BASKET_H / 2;

  ctx.fillStyle = "#233650";
  ctx.fillRect(x, y, BASKET_W, BASKET_H);

  ctx.strokeStyle = "#7fd4ff";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, BASKET_W, BASKET_H);
}

function drawThings() {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "24px system-ui, sans-serif";
  for (const it of things) {
    ctx.fillText(it.bomb ? "💣" : "⭐", it.x, it.y);
  }
}

function drawHud() {
  ctx.textBaseline = "top";

  ctx.textAlign = "left";
  ctx.fillStyle = "#eef3fb";
  ctx.font = "bold 22px ui-monospace, Consolas, monospace";
  ctx.fillText("得分 " + score, 16, 14);

  ctx.fillStyle = "#8b98a5";
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillText("最高 " + Math.max(best, score), 16, 44);

  // 生命画成一排爱心
  let hearts = "";
  for (let i = 0; i < lives; i++) hearts += "❤️";
  ctx.textAlign = "right";
  ctx.font = "16px system-ui, sans-serif";
  ctx.fillText(hearts, W - 16, 14);
}

function drawOverlay() {
  if (state === "playing") return;

  ctx.fillStyle = "rgba(6, 9, 17, 0.78)";
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (state === "ready") {
    ctx.fillStyle = "#ffd479";
    ctx.font = "bold 36px system-ui, sans-serif";
    ctx.fillText("Starfall", W / 2, H / 2 - 80);

    ctx.fillStyle = "#9fb0c9";
    ctx.font = "15px system-ui, sans-serif";
    ctx.fillText("接住星星，躲开炸弹", W / 2, H / 2 - 22);
    ctx.fillText("方向键或鼠标移动篮子", W / 2, H / 2 + 8);

    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(clock / 12);
    ctx.fillStyle = "#ffd479";
    ctx.fillText("按空格开始", W / 2, H / 2 + 74);
    ctx.globalAlpha = 1;
  } else if (state === "paused") {
    ctx.fillStyle = "#eef3fb";
    ctx.font = "bold 30px system-ui, sans-serif";
    ctx.fillText("暂停中", W / 2, H / 2 - 14);

    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(clock / 12);
    ctx.fillStyle = "#ffd479";
    ctx.font = "15px system-ui, sans-serif";
    ctx.fillText("按空格继续", W / 2, H / 2 + 46);
    ctx.globalAlpha = 1;
  } else {
    ctx.fillStyle = "#ff8b7d";
    ctx.font = "bold 30px system-ui, sans-serif";
    ctx.fillText("游戏结束", W / 2, H / 2 - 84);

    ctx.fillStyle = "#eef3fb";
    ctx.font = "bold 26px ui-monospace, Consolas, monospace";
    ctx.fillText(score + " 分", W / 2, H / 2 - 34);

    ctx.fillStyle = "#8b98a5";
    ctx.font = "14px system-ui, sans-serif";
    ctx.fillText("最高 " + best, W / 2, H / 2 + 4);

    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(clock / 12);
    ctx.fillStyle = "#ffd479";
    ctx.fillText("按空格再来一局", W / 2, H / 2 + 64);
    ctx.globalAlpha = 1;
  }
}

function draw() {
  // 夜空底色
  ctx.fillStyle = "#080d1a";
  ctx.fillRect(0, 0, W, H);

  // 慢慢往下飘的小星星：每颗的位置 = 初始位置 + 时间 x 速度
  ctx.fillStyle = "#cfe0ff";
  for (const s of bgStars) {
    const y = (s.y + clock * s.v) % H;
    ctx.globalAlpha = 0.25 + s.r / 3;
    ctx.beginPath();
    ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 地面这条线只是好看
  ctx.strokeStyle = "rgba(127, 212, 255, 0.25)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, H - 22);
  ctx.lineTo(W, H - 22);
  ctx.stroke();

  drawThings();
  drawBasket();
  drawHud();
  drawOverlay();
}

// ---------------- 键盘、鼠标、主循环 ----------------

function toggle() {
  if (state === "ready" || state === "over") reset();
  else if (state === "playing") state = "paused";
  else state = "playing";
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
  if (e.key === " ") {
    e.preventDefault();
    if (!e.repeat) toggle();
  }
});

window.addEventListener("keyup", function (e) {
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") goLeft = false;
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") goRight = false;
});

// 鼠标或手指：篮子直接跟到指针下面
canvas.addEventListener("pointermove", function (e) {
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * W;
  if (x < BASKET_W / 2) basketX = BASKET_W / 2;
  else if (x > W - BASKET_W / 2) basketX = W - BASKET_W / 2;
  else basketX = x;
});

canvas.addEventListener("pointerdown", function () {
  if (state !== "playing") toggle();
});

// 切到别的窗口就自动暂停，免得白丢一条命
window.addEventListener("blur", function () {
  goLeft = false;
  goRight = false;
  if (state === "playing") state = "paused";
});

let lastTime = 0;

function loop(now) {
  if (!lastTime) lastTime = now;
  // 这一帧过了多久，换算成“相当于几个 60 帧的帧”
  const step = Math.min((now - lastTime) / 16.67, 2);
  lastTime = now;
  clock += step;

  if (state === "playing") update(step);
  draw();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

// 手感想调的话，改最上面那几个常量就行。
