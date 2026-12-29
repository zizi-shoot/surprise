const cover = document.querySelector('#cover');
const movie = document.querySelector('#movie');
const video = movie.querySelector('video');
const claim = document.querySelector('#claim');
const gift = document.querySelector('#gift');
const errorMessage = document.querySelector('#error');
const delaySeconds = 10;

function openCard() {
  cover.hidden = true;
  movie.hidden = false;
  video.focus({ preventScroll: true });
  // Keep play() inside the original tap so mobile browsers can start with sound.
  video.play().catch(() => {
    // Native controls remain available if the browser requires a second tap.
    errorMessage.hidden = !video.error;
  });
}

function checkPlayback() {
  // A seek can jump over seconds that have never been played.
  const ranges = video.played;
  let watched = 0;
  for (let i = 0; i < ranges.length; i++) {
    watched += ranges.end(i) - ranges.start(i);
  }
  if (watched >= delaySeconds) {
    claim.hidden = false;
    video.removeEventListener('timeupdate', checkPlayback);
  }
}

function showGift() {
  video.pause();
  movie.hidden = true;
  gift.hidden = false;
  gift.focus({ preventScroll: true });
  celebrate();
}

document.querySelector('#open').addEventListener('click', openCard);
claim.addEventListener('click', showGift);
video.addEventListener('timeupdate', checkPlayback);
video.addEventListener('error', () => { errorMessage.hidden = false; });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) video.pause();
});

const canvas = document.querySelector('#snow');
const ctx = canvas.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let width, height, flakes, stars, lastTime, frame;
let confetti = [];

function resize() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  const count = Math.min(170, Math.ceil(width * height / 4200));
  flakes = Array.from({ length: count }, () => ({
    x: Math.random() * width, y: Math.random() * height,
    size: .6 + Math.random() * 1.8, phase: Math.random() * 6.28,
  }));
  stars = Array.from({ length: 28 }, (_, i) => ({
    x: width * (i % 2 ? Math.random() * .28 : 1 - Math.random() * .28),
    y: height * Math.random(), phase: i * 1.7, size: 5 + Math.random() * 9,
  }));
  restartAnimation();
}

function drawWinter(time, dt) {
  ctx.fillStyle = '#fff';
  for (const flake of flakes) {
    flake.y += dt * (10 + 13 * flake.size);
    if (flake.y > height + 4) flake.y = -4;
    const drift = Math.sin(time + flake.phase) * 10;
    ctx.globalAlpha = flake.size * .26;
    ctx.beginPath();
    ctx.arc(flake.x + drift, flake.y, flake.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff5af';
  for (const star of stars) {
    const light = (.5 + .5 * Math.sin(time * 2.2 + star.phase)) ** 3;
    ctx.globalAlpha = light;
    const r = star.size * light;
    ctx.beginPath();
    ctx.moveTo(star.x, star.y - r);
    ctx.quadraticCurveTo(star.x, star.y, star.x + r, star.y);
    ctx.quadraticCurveTo(star.x, star.y, star.x, star.y + r);
    ctx.quadraticCurveTo(star.x, star.y, star.x - r, star.y);
    ctx.quadraticCurveTo(star.x, star.y, star.x, star.y - r);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function celebrate() {
  canvas.style.zIndex = '1';
  if (!reducedMotion.matches) {
    const colors = ['#fff0a0', '#ff2558', '#ffae00', '#20e4ee', '#ed7fff', '#fff'];
    confetti = Array.from({ length: 150 }, (_, i) => ({
      x: i % 2 ? width : 0, y: height * .78,
      vx: (i % 2 ? -1 : 1) * width * (.08 + Math.random() * .45),
      vy: -height * (.65 + Math.random() * .95),
      angle: i, spin: Math.random() * 12 - 6, color: colors[i % colors.length],
    }));
  }
  restartAnimation();
}

function drawConfetti(dt) {
  for (const piece of confetti) {
    piece.vy += height * 1.35 * dt;
    piece.x += piece.vx * dt;
    piece.y += piece.vy * dt;
    piece.angle += piece.spin * dt;
    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.angle);
    ctx.fillStyle = piece.color;
    ctx.fillRect(-5, -2, 10, 5 * Math.cos(piece.angle));
    ctx.restore();
  }
  confetti = confetti.filter(piece => piece.y < height + 10);
}

function draw(time) {
  const dt = Math.min((time - lastTime) / 1000, .05);
  lastTime = time;
  ctx.clearRect(0, 0, width, height);
  if (gift.hidden) drawWinter(time / 1000, dt);
  else drawConfetti(dt);
  if (!reducedMotion.matches && (gift.hidden || confetti.length)) {
    frame = requestAnimationFrame(draw);
  }
}

function restartAnimation() {
  cancelAnimationFrame(frame);
  if (reducedMotion.matches) confetti = [];
  lastTime = performance.now();
  draw(lastTime);
}

window.addEventListener('resize', resize);
reducedMotion.addEventListener('change', restartAnimation);
resize();

// Start between the illustrated margins, including when opening from a QR code.
const card = document.querySelector('main');
if (card.offsetTop > 0) card.scrollIntoView({ block: 'start', behavior: 'instant' });
