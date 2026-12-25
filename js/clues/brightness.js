// Clue 2: light. First a ladder of brightness, then a screen in the sun.

// ---- The light ladder ----
{
  const canvas = byId('ladder');
  const slider = byId('nits');

  // Position on the ladder = how many zeros the number has.
  // The values are rounded. A cloud or a room can easily be twice as bright.
  const RUNGS = [
    [-2, 'grass in moonlight'],
    [0, 'a page lit by one candle'],
    [1, 'a wall in the evening'],
    [2, 'a wall in a bright room'],
    [3, 'a bright phone'],
    [4, 'a cloud in the sun'],
    [9.2, 'the sun']
  ];

  function describe(zeros) {
    if (zeros < 0) return 'Night. You can find your way, but colours are almost gone.';
    if (zeros < 1.5) return 'A dim evening room. Any screen can do this.';
    if (zeros < 2.7) return 'Indoors. Screens feel at home here.';
    if (zeros < 3.6) return 'The best phones and TVs get here, often only in a small part of the picture.';
    if (zeros < 4.7) return 'Outside at noon: clouds, snow, white paper. A window shows this for free. Almost no screen can.';
    if (zeros < 9) return 'Glints, flames and lamps. No screen at home comes close.';
    return 'The sun. More than a million times brighter than a phone. Nobody needs a screen like that.';
  }

  function xFor(zeros) {
    return 40 + (zeros + 2) / 11.2 * 720;
  }

  function update() {
    const zeros = Number(slider.value);
    const nits = 10 ** zeros;
    // Two digits are plenty. The scale is far too rough for more.
    const shown = Number(nits.toPrecision(2)).toLocaleString('en');
    byId('nitsNumber').textContent = shown + (shown === '1' ? ' nit' : ' nits');
    byId('nitsText').textContent = describe(zeros);

    const c = canvas.getContext('2d');
    const glow = c.createLinearGradient(40, 0, 760, 0);
    glow.addColorStop(0, '#0d1626');
    glow.addColorStop(0.35, '#4b5a78');
    glow.addColorStop(0.55, '#e2b04c');
    glow.addColorStop(1, '#fff8dc');
    box(c, '#0d1626', 0, 0, 800, 240);
    c.fillStyle = glow;
    // One bar for every step of ten. They grow so that brighter also looks bigger.
    for (let z = -2; z <= 9; z++) {
      const h = 20 + (z + 2) * 9;
      c.globalAlpha = z <= zeros ? 1 : 0.25;
      c.fillRect(xFor(z), 190 - h, 44, h);
    }
    c.globalAlpha = 1;

    // Name the landmark closest to the slider.
    const near = RUNGS.reduce((a, b) => Math.abs(b[0] - zeros) < Math.abs(a[0] - zeros) ? b : a);
    c.fillStyle = '#ffffff';
    c.font = '700 26px "Atkinson Hyperlegible", sans-serif';
    c.textAlign = near[0] < 2 ? 'left' : near[0] > 8 ? 'right' : 'center';
    c.fillText('Close to: ' + near[1], clamp(xFor(near[0]), 40, 760), 226);
  }

  slider.oninput = update;
  update();
  // Canvas text doesn't wait for web fonts, so write it again once they are here.
  document.fonts.ready.then(update);
}

// ---- A screen in the sun ----
{
  const canvas = byId('glare');
  const daylight = byId('daylight'), power = byId('power');

  // Light that the glass throws back at you, in nits.
  // The slider counts zeros again: 1 is a dim room (10 lux), 5 is full sun (100,000 lux).
  function reflected() {
    const lux = 10 ** daylight.value;
    return lux * 0.05 / Math.PI;
  }

  function update() {
    // White gets the reflection on top. Black is nothing but reflection.
    const contrast = (Number(power.value) + reflected()) / reflected();
    const shown = contrast < 10 ? contrast.toFixed(1) : Math.round(contrast).toLocaleString('en');
    byId('glareNumber').textContent = 'White is ' + shown + ' times brighter than black';
    byId('glareText').textContent =
      contrast < 2 ? 'Hopeless. You mostly see the sky in the glass.' :
      contrast < 5 ? 'You can make out the dog, but it looks like fog.' :
      contrast < 20 ? 'Good enough to read. The dark parts are still grey.' :
                      'Strong and clear. Reflections hardly matter here.';
  }

  animate(canvas, t => {
    const c = canvas.getContext('2d');
    drawGarden(c, canvas.width, canvas.height, t);
    // Your eyes adapt to the brightest thing, so we do the same: what is left to
    // see is the share of the light that really comes from the picture.
    const fog = reflected() / (reflected() + Number(power.value));
    c.globalAlpha = fog;
    box(c, '#ffffff', 0, 0, canvas.width, canvas.height);
    c.globalAlpha = 1;
  });

  daylight.oninput = power.oninput = update;
  update();
}
