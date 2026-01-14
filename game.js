const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const mouse = { x: 0, y: 0 };
const balls = [];

const BALL_RADIUS = 10;
const MAX_BALLS = 40;

let gameOver = false;
let gameWon = false;

// -------------------- DIRECTIONS --------------------
const DIRECTIONS = [
  { vx: 1, vy: 0 },   // right
  { vx: -1, vy: 0 },  // left
  { vx: 0, vy: 1 },   // down
  { vx: 0, vy: -1 }   // up
];

function randomDirection(speed) {
  const d = DIRECTIONS[Math.floor(Math.random() * 4)];
  return { vx: d.vx * speed, vy: d.vy * speed };
}

// -------------------- BALL FACTORY --------------------
function createBall(x, y, color, isTarget = false) {
  const speed = 2 + Math.random();
  const dir = randomDirection(speed);

  return {
    x,
    y,
    radius: BALL_RADIUS,
    vx: dir.vx,
    vy: dir.vy,
    speed,
    color,
    isTarget,        // 🟡 true only for yellow ball
    dodgeCooldown: false
  };
}

// -------------------- CORE MECHANICS --------------------
function updateBall(ball) {
  ball.x += ball.vx;
  ball.y += ball.vy;
}

function handleWallCollision(ball) {
  if (ball.x - ball.radius <= 0 || ball.x + ball.radius >= canvas.width) {
    ball.vx *= -1;
  }
  if (ball.y - ball.radius <= 0 || ball.y + ball.radius >= canvas.height) {
    ball.vy *= -1;
  }
}

function isHovered(ball) {
  const dx = mouse.x - ball.x;
  const dy = mouse.y - ball.y;
  return Math.sqrt(dx * dx + dy * dy) <= ball.radius;
}

function handleHover(ball) {
  if (isHovered(ball) && !ball.dodgeCooldown) {
    const dir = randomDirection(ball.speed);
    ball.vx = dir.vx;
    ball.vy = dir.vy;

    ball.dodgeCooldown = true;
    setTimeout(() => (ball.dodgeCooldown = false), 150);
  }
}

function drawBall(ball) {
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fillStyle = ball.color;
  ctx.fill();
}

// -------------------- GAME LOOP --------------------
function gameLoop() {
  if (gameOver || gameWon) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  balls.forEach(ball => {
    updateBall(ball);
    handleWallCollision(ball);
    handleHover(ball);
    drawBall(ball);
  });

  requestAnimationFrame(gameLoop);
}

// -------------------- EVENTS --------------------
canvas.addEventListener("mousemove", e => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
});

canvas.addEventListener("click", e => {
  if (gameOver || gameWon) return;

  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  let clickedYellow = false;

  balls.forEach(ball => {
    const dx = x - ball.x;
    const dy = y - ball.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist <= ball.radius && ball.isTarget) {
      clickedYellow = true;
    }
  });

  if (clickedYellow) {
    gameWon = true;
    setTimeout(() => alert("🎉 YOU CAUGHT THE YELLOW BALL!"), 50);
  } else {
    spawnRedBall();
  }
});

// -------------------- SPAWN LOGIC --------------------
function spawnRedBall() {
  if (balls.length >= MAX_BALLS) {
    gameOver = true;
    setTimeout(() => alert("💀 PIPELINE FULL – GAME OVER"), 50);
    return;
  }

  balls.push(
    createBall(
      Math.random() * (canvas.width - 40) + 20,
      Math.random() * (canvas.height - 40) + 20,
      "red",
      false
    )
  );
}

// -------------------- START GAME --------------------
balls.push(
  createBall(
    canvas.width / 2,
    canvas.height / 2,
    "yellow",
    true
  )
);

gameLoop();

