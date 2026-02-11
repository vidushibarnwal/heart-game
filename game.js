const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let gameState = "start";

let heart = {
  x: 100,
  y: 250,
  radius: 14,
  velocity: 0
};

const gravity = 0.45;   // slightly softer gravity
const jump = -8;

let flags = [];
let frame = 0;
let score = 0;
let highScore = localStorage.getItem("flappyHighScore") || 0;

let particles = [];
let startBuffer = 120; // SAFE TIME at beginning

/* Controls */
document.addEventListener("keydown", e => {
  if (e.code === "Space") handleInput();
});
canvas.addEventListener("click", handleInput);

function handleInput() {
  if (gameState === "start") gameState = "play";
  else if (gameState === "play") heart.velocity = jump;
  else if (gameState === "over") resetGame();
}

/* Draw Heart */
function drawHeart() {
  ctx.save();
  ctx.shadowColor = "#ff4d6d";
  ctx.shadowBlur = 20;
  ctx.fillStyle = "#ff4d6d";

  ctx.beginPath();
  let x = heart.x;
  let y = heart.y;
  let r = heart.radius;
  ctx.moveTo(x, y + r / 2);
  ctx.bezierCurveTo(x, y, x - r, y, x - r, y + r / 2);
  ctx.bezierCurveTo(x - r, y + r, x, y + r * 1.5, x, y + r * 2);
  ctx.bezierCurveTo(x, y + r * 1.5, x + r, y + r, x + r, y + r / 2);
  ctx.bezierCurveTo(x + r, y, x, y, x, y + r / 2);
  ctx.fill();
  ctx.restore();
}

/* Create Flags */
function createFlag() {
  const gap = 170; // bigger gap at start
  const topHeight = Math.random() * 140 + 60;

  flags.push({
    x: canvas.width,
    top: topHeight,
    bottom: topHeight + gap,
    width: 50,
    passed: false
  });
}

/* Draw Flags */
function drawFlags() {
  flags.forEach(flag => {
    let gradient = ctx.createLinearGradient(flag.x, 0, flag.x, canvas.height);
    gradient.addColorStop(0, "#ff006e");
    gradient.addColorStop(1, "#8338ec");

    ctx.fillStyle = gradient;
    ctx.fillRect(flag.x, 0, flag.width, flag.top);
    ctx.fillRect(flag.x, flag.bottom, flag.width, canvas.height - flag.bottom);
  });
}

/* Particles */
function createParticles() {
  for (let i = 0; i < 25; i++) {
    particles.push({
      x: heart.x,
      y: heart.y,
      size: Math.random() * 4,
      speedX: (Math.random() - 0.5) * 4,
      speedY: (Math.random() - 0.5) * 4
    });
  }
}

function drawParticles() {
  particles.forEach((p, i) => {
    p.x += p.speedX;
    p.y += p.speedY;
    ctx.fillStyle = "#fff";
    ctx.fillRect(p.x, p.y, p.size, p.size);
    p.size -= 0.05;
    if (p.size <= 0.2) particles.splice(i, 1);
  });
}

/* Collision */
function collision(flag) {
  return (
    heart.x + heart.radius > flag.x &&
    heart.x - heart.radius < flag.x + flag.width &&
    (heart.y - heart.radius < flag.top || heart.y + heart.radius > flag.bottom)
  );
}

/* Reset */
function resetGame() {
  if (score > highScore) {
    highScore = score;
    localStorage.setItem("flappyHighScore", highScore);
  }

  heart.y = 250;
  heart.velocity = 0;
  flags = [];
  score = 0;
  frame = 0;
  startBuffer = 120;
  gameState = "play";
}

/* Main Loop */
function update() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (gameState === "start") {
    ctx.fillStyle = "white";
    ctx.font = "26px Poppins";
    ctx.fillText("Avoid the Red Flags 🚩", 70, 230);
    ctx.font = "16px Poppins";
    ctx.fillText("Click or Press Space to Start", 85, 260);
  }

  if (gameState === "play") {

    heart.velocity += gravity;
    heart.y += heart.velocity;

    // SAFE START BUFFER
    if (startBuffer > 0) {
      startBuffer--;
    }

    // Dynamic difficulty
    let spawnRate = 160;
    let flagSpeed = 2;

    if (score > 5) {
      spawnRate = 140;
      flagSpeed = 2.5;
    }
    if (score > 12) {
      spawnRate = 120;
      flagSpeed = 3;
    }
    if (score > 20) {
      spawnRate = 100;
      flagSpeed = 3.5;
    }

    if (frame % spawnRate === 0 && startBuffer <= 0) {
      createFlag();
    }

    drawHeart();
    drawFlags();
    drawParticles();

    flags.forEach(flag => {
      flag.x -= flagSpeed;

      if (collision(flag)) {
        gameState = "over";
        createParticles();
        document.body.classList.add("shake");
        setTimeout(() => document.body.classList.remove("shake"), 300);
      }

      if (!flag.passed && flag.x + flag.width < heart.x) {
        score++;
        flag.passed = true;
      }
    });

    if (heart.y > canvas.height) gameState = "over";
    if (heart.y < 0) heart.y = 0;

    ctx.fillStyle = "white";
    ctx.font = "18px Poppins";
    ctx.fillText("Score: " + score, 10, 25);
    ctx.fillText("High Score: " + highScore, 10, 50);
  }

  if (gameState === "over") {
    ctx.fillStyle = "white";
    ctx.font = "28px Poppins";
    ctx.fillText("💔 You Lost!", 70, 230);
    ctx.font = "18px Poppins";
    ctx.fillText("Click to Restart", 140, 270);
  }

  frame++;
  requestAnimationFrame(update);
}

update();
