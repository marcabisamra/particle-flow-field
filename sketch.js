// Particle Flow Field — mesmerizing Perlin noise visualization
// Marc's creative coding project

const PARTICLE_COUNT = 1500;
const NOISE_SCALE = 0.003;
const SPEED = 2.5;
const TRAIL_ALPHA = 12;
const PALETTE_SHIFT_SPEED = 0.0003;

let particles = [];
let flowField;
let cols, rows;
let cellSize = 10;
let zOff = 0;
let canvas;

// Rich color palettes that cycle over time
const palettes = [
  // Aurora — teals, purples, pinks
  [[0, 255, 200], [80, 120, 255], [200, 80, 255], [255, 100, 180], [0, 200, 220]],
  // Ember — warm oranges, reds, golds
  [[255, 80, 20], [255, 160, 0], [255, 220, 60], [200, 40, 80], [255, 120, 80]],
  // Ocean — deep blues, cyans, greens
  [[0, 100, 255], [0, 200, 180], [20, 60, 200], [80, 220, 255], [0, 160, 120]],
  // Neon — electric brights
  [[255, 0, 128], [0, 255, 128], [128, 0, 255], [255, 255, 0], [0, 200, 255]],
];

let currentPalette = 0;
let paletteT = 0;

function setup() {
  canvas = createCanvas(windowWidth, windowHeight);
  colorMode(RGB, 255, 255, 255, 255);
  background(10, 10, 15);

  cols = ceil(width / cellSize);
  rows = ceil(height / cellSize);
  flowField = new Array(cols * rows);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(new Particle());
  }
}

function draw() {
  // Soft fade for trails
  noStroke();
  fill(10, 10, 15, TRAIL_ALPHA);
  rect(0, 0, width, height);

  // Update flow field
  let yOff = 0;
  for (let y = 0; y < rows; y++) {
    let xOff = 0;
    for (let x = 0; x < cols; x++) {
      let angle = noise(xOff, yOff, zOff) * TAU * 2;
      let idx = x + y * cols;
      flowField[idx] = p5.Vector.fromAngle(angle).setMag(SPEED);
      xOff += NOISE_SCALE * cellSize;
    }
    yOff += NOISE_SCALE * cellSize;
  }
  zOff += 0.002;

  // Palette cycling
  paletteT += PALETTE_SHIFT_SPEED;
  if (paletteT >= 1) {
    paletteT = 0;
    currentPalette = (currentPalette + 1) % palettes.length;
  }

  // Update and draw particles
  for (let p of particles) {
    p.follow(flowField);
    p.update();
    p.edges();
    p.show();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  background(10, 10, 15);
  cols = ceil(width / cellSize);
  rows = ceil(height / cellSize);
  flowField = new Array(cols * rows);
}

// Click to burst particles outward from mouse
function mousePressed() {
  for (let p of particles) {
    let d = dist(mouseX, mouseY, p.pos.x, p.pos.y);
    if (d < 200) {
      let force = p5.Vector.sub(p.pos, createVector(mouseX, mouseY));
      force.setMag(map(d, 0, 200, 8, 1));
      p.vel.add(force);
    }
  }
}

function lerpColor3(c1, c2, t) {
  return [
    lerp(c1[0], c2[0], t),
    lerp(c1[1], c2[1], t),
    lerp(c1[2], c2[2], t),
  ];
}

function getFlowColor(particleSeed) {
  let pal = palettes[currentPalette];
  let nextPal = palettes[(currentPalette + 1) % palettes.length];

  // Each particle picks a slot based on its seed
  let slot = floor(particleSeed * pal.length);
  let base = pal[slot % pal.length];
  let target = nextPal[slot % nextPal.length];

  // Smooth crossfade between palettes
  return lerpColor3(base, target, paletteT);
}

class Particle {
  constructor() {
    this.pos = createVector(random(width), random(height));
    this.vel = createVector(0, 0);
    this.acc = createVector(0, 0);
    this.maxSpeed = SPEED + random(-0.5, 0.5);
    this.seed = random(1);
    this.size = random(1, 2.5);
    this.life = random(0.4, 1);
  }

  follow(field) {
    let x = floor(this.pos.x / cellSize);
    let y = floor(this.pos.y / cellSize);
    x = constrain(x, 0, cols - 1);
    y = constrain(y, 0, rows - 1);
    let idx = x + y * cols;
    let force = field[idx];
    if (force) {
      this.acc.add(force.copy().mult(0.3));
    }
  }

  update() {
    this.vel.add(this.acc);
    this.vel.limit(this.maxSpeed);
    this.pos.add(this.vel);
    this.acc.mult(0);
    // Gentle drag
    this.vel.mult(0.98);
  }

  edges() {
    let margin = 5;
    if (this.pos.x > width + margin) { this.pos.x = -margin; this.resetLife(); }
    if (this.pos.x < -margin) { this.pos.x = width + margin; this.resetLife(); }
    if (this.pos.y > height + margin) { this.pos.y = -margin; this.resetLife(); }
    if (this.pos.y < -margin) { this.pos.y = height + margin; this.resetLife(); }
  }

  resetLife() {
    this.life = random(0.4, 1);
  }

  show() {
    let c = getFlowColor(this.seed);
    let speed = this.vel.mag();
    let alpha = map(speed, 0, this.maxSpeed, 60, 220) * this.life;

    noStroke();
    fill(c[0], c[1], c[2], alpha);
    circle(this.pos.x, this.pos.y, this.size);

    // Glow for faster particles
    if (speed > this.maxSpeed * 0.6) {
      fill(c[0], c[1], c[2], alpha * 0.15);
      circle(this.pos.x, this.pos.y, this.size * 4);
    }
  }
}
