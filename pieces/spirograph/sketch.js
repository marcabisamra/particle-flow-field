// Recursive Spirograph — layered rotating circles with evolving colors
// Mouse position affects radii and rotation speeds

let layers = [];
const NUM_LAYERS = 5;
let globalHue = 0;
let trailCanvas;
let fadeAmount = 4;
let time = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  colorMode(HSB, 360, 100, 100, 100);
  
  trailCanvas = createGraphics(width, height);
  trailCanvas.colorMode(HSB, 360, 100, 100, 100);
  trailCanvas.background(0, 0, 5);
  
  initLayers();
}

function initLayers() {
  layers = [];
  let cx = width / 2;
  let cy = height / 2;
  let baseRadius = min(width, height) * 0.18;
  
  for (let i = 0; i < NUM_LAYERS; i++) {
    layers.push({
      // Each layer is a chain of 3-4 rotating arms
      arms: createArmChain(3 + floor(random(2)), baseRadius * (0.5 + i * 0.15)),
      hueOffset: (360 / NUM_LAYERS) * i,
      weight: map(i, 0, NUM_LAYERS - 1, 1.5, 0.6),
      opacity: map(i, 0, NUM_LAYERS - 1, 70, 35),
      prevX: null,
      prevY: null,
    });
  }
}

function createArmChain(count, scale) {
  let arms = [];
  for (let i = 0; i < count; i++) {
    let r = scale * pow(0.55, i) * random(0.7, 1.3);
    // Use interesting speed ratios — near-irrational for complex patterns
    let speedBase = [1, -1.618, 2.414, -3.302, 4.236][i % 5];
    let speed = speedBase * random(0.8, 1.2) * (i % 2 === 0 ? 1 : -1);
    arms.push({ radius: r, speed: speed, phase: random(TAU) });
  }
  return arms;
}

function draw() {
  time += 0.008;
  
  // Mouse influence: normalized mouse position
  let mx = mouseX / width;   // 0 to 1
  let my = mouseY / height;  // 0 to 1
  if (mouseX === 0 && mouseY === 0) { mx = 0.5; my = 0.5; }
  
  // Fade the trail canvas
  trailCanvas.noStroke();
  trailCanvas.fill(0, 0, 5, fadeAmount + my * 3);
  trailCanvas.rect(0, 0, width, height);
  
  // Slowly shift global hue
  globalHue = (globalHue + 0.15) % 360;
  
  let cx = width / 2;
  let cy = height / 2;
  
  // Draw each layer
  for (let i = 0; i < layers.length; i++) {
    let layer = layers[i];
    let x = cx;
    let y = cy;
    
    // Trace through the arm chain
    for (let j = 0; j < layer.arms.length; j++) {
      let arm = layer.arms[j];
      // Mouse affects speed multiplier and radius
      let speedMult = 1 + (mx - 0.5) * 0.6;
      let radiusMult = 1 + (my - 0.5) * 0.3;
      
      let angle = arm.phase + time * arm.speed * speedMult;
      x += cos(angle) * arm.radius * radiusMult;
      y += sin(angle) * arm.radius * radiusMult;
    }
    
    // Draw line from previous position for smooth curves
    if (layer.prevX !== null) {
      let hue = (globalHue + layer.hueOffset + sin(time * 0.5 + i) * 40) % 360;
      let sat = 75 + sin(time * 0.3 + i * 2) * 20;
      let bri = 85 + sin(time * 0.7 + i) * 15;
      
      trailCanvas.stroke(hue, sat, bri, layer.opacity);
      trailCanvas.strokeWeight(layer.weight);
      trailCanvas.line(layer.prevX, layer.prevY, x, y);
      
      // Secondary glow line
      trailCanvas.stroke(hue, sat * 0.5, 100, layer.opacity * 0.2);
      trailCanvas.strokeWeight(layer.weight * 3);
      trailCanvas.line(layer.prevX, layer.prevY, x, y);
    }
    
    layer.prevX = x;
    layer.prevY = y;
  }
  
  // Draw a subtle center glow
  let glowHue = (globalHue + 180) % 360;
  trailCanvas.noStroke();
  for (let r = 80; r > 0; r -= 20) {
    trailCanvas.fill(glowHue, 40, 60, 0.5);
    trailCanvas.circle(cx, cy, r);
  }
  
  // Render trail canvas to screen
  image(trailCanvas, 0, 0);
  
  // Draw small rotating dots at current endpoints for visual anchor
  noStroke();
  for (let i = 0; i < layers.length; i++) {
    let layer = layers[i];
    if (layer.prevX !== null) {
      let hue = (globalHue + layer.hueOffset) % 360;
      fill(hue, 60, 100, 50);
      circle(layer.prevX, layer.prevY, 3);
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  let oldCanvas = trailCanvas;
  trailCanvas = createGraphics(width, height);
  trailCanvas.colorMode(HSB, 360, 100, 100, 100);
  trailCanvas.background(0, 0, 5);
  trailCanvas.image(oldCanvas, 0, 0);
  initLayers();
}

// Double-click to reset with new random parameters
function doubleClicked() {
  trailCanvas.background(0, 0, 5);
  initLayers();
}

// Press space to clear trails
function keyPressed() {
  if (key === ' ') {
    trailCanvas.background(0, 0, 5);
  }
}
