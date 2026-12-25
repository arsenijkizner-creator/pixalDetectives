// The garden. Every demo on the page shows this same scene.
//
// It is drawn in seven layers, from far to near. Keeping the layers apart costs
// a bit of code here, but the depth clue needs it: near things have to
// slide further than far things when you move your head.

const GARDEN_W = 800;
const GARDEN_H = 500;

function box(c, color, x, y, w, h) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

function blob(c, color, x, y, rx, ry = rx, turn = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  c.fill();
}

// A thick line from a joint, used for legs and the tail.
// Angle 0 hangs straight down.
function limb(c, color, x, y, angle, length, width) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + Math.sin(angle) * length, y + Math.cos(angle) * length);
  c.stroke();
}

function drawDog(c, x, y, t) {
  const swing = Math.sin(t * 9) * 0.5;
  const fur = '#c98443', shade = '#94592a';
  c.save();
  c.translate(x, y);
  limb(c, shade, 35, 40, -swing, 52, 16);          // far legs
  limb(c, shade, 122, 40, swing, 52, 16);
  limb(c, fur, 18, 12, -2.3 + Math.sin(t * 14) * 0.35, 48, 12);   // tail
  blob(c, fur, 78, 24, 72, 34);                    // body
  limb(c, fur, 50, 42, swing, 52, 17);             // near legs
  limb(c, fur, 110, 42, -swing, 52, 17);
  blob(c, fur, 156, -12, 33);                      // head
  blob(c, fur, 184, -2, 28, 14);                   // snout
  blob(c, '#26201c', 209, -7, 8);                  // nose
  blob(c, '#26201c', 166, -21, 5);                 // eye
  blob(c, shade, 137, -8, 13, 29, 0.4);            // ear
  box(c, '#c93420', 126, 14, 36, 9);               // collar
  c.restore();
}

// depth 0 = so far away that it never seems to move, 1 = right behind the glass.
const LAYERS = [
  { depth: 0, draw(c) {                                   // sky and sun
    box(c, '#8fd0ee', -100, 0, 1000, 500);
    blob(c, '#ffdf6b', 660, 85, 42);
  }},
  { depth: 0.05, draw(c, t) {                             // clouds
    [[130, 90, 1], [470, 60, 0.7]].forEach(([x, y, s]) => {
      x = (x + t * 4) % 1000 - 80;
      blob(c, '#ffffff', x, y, 60 * s, 22 * s);
      blob(c, '#ffffff', x - 18 * s, y - 16 * s, 28 * s);
      blob(c, '#ffffff', x + 18 * s, y - 10 * s, 22 * s);
    });
  }},
  { depth: 0.12, draw(c) {                                // hills
    blob(c, '#7dbb8a', 160, 370, 330, 130);
    blob(c, '#68aa79', 640, 380, 360, 150);
  }},
  { depth: 0.35, draw(c) {                                // lawn and tree
    box(c, '#5ca64f', -100, 325, 1000, 175);
    box(c, '#74492b', 128, 210, 26, 140);
    blob(c, '#2c7445', 140, 165, 78, 70);
    blob(c, '#37874f', 112, 145, 46, 40);
    [[105, 190], [165, 140], [180, 195], [130, 120]].forEach(([x, y]) => blob(c, '#d8402c', x, y, 8));
  }},
  { depth: 0.55, draw(c) {                                // fence
    box(c, '#e9dcc3', -100, 318, 1000, 9);
    box(c, '#e9dcc3', -100, 348, 1000, 9);
    for (let x = -90; x < 900; x += 44) box(c, '#fbf2e0', x, 300, 16, 72);
  }},
  { depth: 0.7, draw(c, t) {                              // path and dog
    box(c, '#dcbf8c', -100, 410, 1000, 50);
    drawDog(c, (t * 120) % 1120 - 240, 330, t);
  }},
  { depth: 1, draw(c) {                                   // flowers near the glass
    [[60, 420, '#f2618c'], [118, 450, '#ffc933'], [660, 436, '#ffc933'], [722, 408, '#f2618c'], [768, 455, '#ffffff']]
      .forEach(([x, y, color]) => {
        box(c, '#2c7445', x - 3, y, 6, 100);
        for (let i = 0; i < 5; i++) {
          const a = i / 5 * Math.PI * 2;
          blob(c, color, x + Math.cos(a) * 16, y + Math.sin(a) * 16, 12);
        }
        blob(c, '#8a4b1f', x, y, 9);
      });
  }}
];

// Draw the whole garden into a canvas of any size.
// head: where your head is, from -1 (left) to 1 (right).
function drawGarden(c, width, height, t, head = 0) {
  c.save();
  c.scale(width / GARDEN_W, height / GARDEN_H);
  LAYERS.forEach(layer => {
    c.save();
    c.translate(-head * layer.depth * 90, 0);
    layer.draw(c, t);
    c.restore();
  });
  c.restore();
}

// Draw the garden the way a coarse screen would: first into a tiny canvas,
// then blown up without smoothing, so each pixel turns into a visible square.
const tiny = document.createElement('canvas');
function drawBlocky(canvas, columns, t, head = 0) {
  tiny.width = Math.round(columns);
  tiny.height = Math.max(1, Math.round(columns * canvas.height / canvas.width));
  drawGarden(tiny.getContext('2d'), tiny.width, tiny.height, t, head);
  const c = canvas.getContext('2d');
  c.imageSmoothingEnabled = false;
  c.drawImage(tiny, 0, 0, canvas.width, canvas.height);
}

// Hold each picture for a moment, like a screen with that many frames per second.
function holdFrame(t, fps) {
  return Math.floor(t * fps) / fps;
}

// Draw the garden as an eye sees it that is focused on one depth.
// The further a layer is from that depth, the softer it gets.
//
// Canvas has a blur filter, but Safari has long gone without it. Shrinking a layer
// and stretching it again looks close enough and works everywhere.
const layerCanvas = document.createElement('canvas');
const smallCanvas = document.createElement('canvas');
function drawFocused(canvas, t, head, focus) {
  const w = canvas.width, h = canvas.height;
  const c = canvas.getContext('2d');
  LAYERS.forEach(layer => {
    layerCanvas.width = w;             // setting the size also wipes the canvas
    layerCanvas.height = h;
    const l = layerCanvas.getContext('2d');
    l.scale(w / GARDEN_W, h / GARDEN_H);
    l.translate(-head * layer.depth * 90, 0);
    layer.draw(l, t);

    const shrink = 1 + Math.abs(layer.depth - focus) * 9;
    if (shrink < 1.5) {
      c.drawImage(layerCanvas, 0, 0);
      return;
    }
    smallCanvas.width = Math.round(w / shrink);
    smallCanvas.height = Math.round(h / shrink);
    const s = smallCanvas.getContext('2d');
    s.imageSmoothingQuality = 'high';
    s.drawImage(layerCanvas, 0, 0, smallCanvas.width, smallCanvas.height);
    c.imageSmoothingQuality = 'high';
    c.drawImage(smallCanvas, 0, 0, w, h);
  });
}
