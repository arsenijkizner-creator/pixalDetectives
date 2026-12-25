// Clue 3: which colours can three lights mix?
//
// Colours are points on the CIE 1931 map. x and y say where, and mixing two lights
// always lands on the straight line between them. So three lights make a triangle.

{
  const canvas = byId('colourMap');
  const c = canvas.getContext('2d');

  // The curved edge: pure light of one wavelength, from violet to deep red.
  // Taken from the CIE 1931 tables in steps of 5 or 10 nm.
  const EDGE = [
    [.1741, .0050], [.1714, .0051], [.1689, .0069], [.1644, .0109], [.1566, .0177],
    [.1440, .0297], [.1241, .0578], [.1096, .0868], [.0913, .1327], [.0687, .2007],
    [.0454, .2950], [.0235, .4127], [.0082, .5384], [.0039, .6548], [.0139, .7502],
    [.0389, .8120], [.0743, .8338], [.1142, .8262], [.1547, .8059], [.2296, .7543],
    [.3016, .6923], [.3731, .6245], [.4441, .5547], [.5125, .4866], [.5752, .4242],
    [.6270, .3725], [.6658, .3340], [.6915, .3083], [.7079, .2920], [.7190, .2809],
    [.7300, .2700], [.7347, .2653]
  ];

  const GAMUTS = {
    srgb:    { corners: [[.640, .330], [.300, .600], [.150, .060]], text: 'Most of the web is still made for this one (sRGB).' },
    p3:      { corners: [[.680, .320], [.265, .690], [.150, .060]], text: 'Richer reds and greens (Display P3).' },
    rec2020: { corners: [[.708, .292], [.170, .797], [.131, .046]], text: 'Very few screens get all the way here (Rec. 2020).' }
  };

  let gamut = GAMUTS.srgb;
  let spot = null;       // the colour the visitor picked

  // Map coordinates to canvas and back. y grows upwards on the map.
  const SCALE = 660;
  const toCanvas = ([x, y]) => [30 + x * SCALE, 580 - y * SCALE];
  const toMap = (px, py) => [(px - 30) / SCALE, (580 - py) / SCALE];

  // Is a point inside a shape? Count how often a line to the right crosses the edge.
  function inside([x, y], shape) {
    let odd = false;
    shape.forEach(([x1, y1], i) => {
      const [x2, y2] = shape[(i + 1) % shape.length];
      if ((y1 > y) !== (y2 > y) && x < x1 + (y - y1) / (y2 - y1) * (x2 - x1)) odd = !odd;
    });
    return odd;
  }

  // Area of any shape from its corners (the "shoelace" formula).
  function area(shape) {
    return Math.abs(shape.reduce((sum, [x1, y1], i) => {
      const [x2, y2] = shape[(i + 1) % shape.length];
      return sum + x1 * y2 - x2 * y1;
    }, 0)) / 2;
  }

  // The closest colour this screen has for a point on the map, as [r, g, b].
  function toRgb(x, y) {
    const X = x / y, Z = (1 - x - y) / y;       // with Y = 1
    let rgb = [
       3.2406 * X - 1.5372 - 0.4986 * Z,
      -0.9689 * X + 1.8758 + 0.0415 * Z,
       0.0557 * X - 0.2040 + 1.0570 * Z
    ].map(v => Math.max(0, v));                 // below zero = outside the triangle
    const top = Math.max(...rgb);
    return rgb.map(v => {
      v = v / top;                              // as bright as possible
      v = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
      return Math.round(v * 255);
    });
  }

  function trace(shape) {
    c.beginPath();
    shape.forEach(p => c.lineTo(...toCanvas(p)));
    c.closePath();
  }

  // Painting every pixel of the map is slow, so do it once and keep the result.
  const painted = document.createElement('canvas');
  painted.width = canvas.width;
  painted.height = canvas.height;
  {
    const p = painted.getContext('2d');
    const image = p.createImageData(painted.width, painted.height);
    for (let py = 0; py < painted.height; py++) {
      for (let px = 0; px < painted.width; px++) {
        const [x, y] = toMap(px, py);
        if (!inside([x, y], EDGE)) continue;
        image.data.set([...toRgb(x, y), 255], (py * painted.width + px) * 4);
      }
    }
    p.putImageData(image, 0, 0);
  }

  function update() {
    box(c, '#17332c', 0, 0, canvas.width, canvas.height);

    // The whole map faintly, then the reachable part at full strength.
    c.globalAlpha = 0.35;
    c.drawImage(painted, 0, 0);
    c.globalAlpha = 1;
    c.save();
    trace(gamut.corners);
    c.clip();
    c.drawImage(painted, 0, 0);
    c.restore();

    c.lineJoin = 'round';
    c.lineWidth = 3;
    c.strokeStyle = '#ffffff';
    trace(gamut.corners);
    c.stroke();
    c.lineWidth = 1.5;
    trace(EDGE);
    c.stroke();

    const share = Math.round(area(gamut.corners) / area(EDGE) * 100);
    byId('gamutText').textContent = gamut.text + ' It covers ' + share + '% of the map.';

    if (!spot) {
      byId('colourAnswer').textContent = 'No colour picked yet';
      return;
    }
    const [px, py] = toCanvas(spot);
    c.lineWidth = 4;
    c.strokeStyle = '#17332c';
    c.beginPath();
    c.arc(px, py, 11, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = '#ffffff';
    c.beginPath();
    c.arc(px, py, 14, 0, Math.PI * 2);
    c.stroke();
    byId('colourAnswer').textContent =
      inside(spot, gamut.corners) ? 'This screen can mix it' :
      inside(spot, EDGE) ? 'Out of reach for this screen' :
                           'Nobody can see a colour out here';
  }

  const gamutButtons = [...document.querySelectorAll('[data-gamut]')];
  gamutButtons.forEach(b => b.onclick = () => {
    gamut = GAMUTS[b.dataset.gamut];
    choose(gamutButtons, b);
    update();
  });

  document.querySelectorAll('[data-xy]').forEach(b => b.onclick = () => {
    spot = b.dataset.xy.split(',').map(Number);
    update();
  });

  canvas.onclick = event => {
    // The canvas is usually shown smaller than it is drawn.
    const r = canvas.getBoundingClientRect();
    spot = toMap((event.clientX - r.left) / r.width * canvas.width,
                 (event.clientY - r.top) / r.height * canvas.height);
    update();
  };

  update();
}
