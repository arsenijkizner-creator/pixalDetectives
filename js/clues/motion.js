// Clue 4: why moving things look smeared on a screen.

{
  const canvas = byId('smear');
  const c = canvas.getContext('2d');
  const refresh = byId('refresh'), speed = byId('speed');

  // The steps that screens are really sold with, plus 1000 as a dream.
  const RATES = [30, 60, 120, 240, 360, 480, 1000];

  // While one picture stands still, the eye moves on by this many pixels.
  function smearLength() {
    return speed.value / RATES[refresh.value];
  }

  function update() {
    const hz = RATES[refresh.value];
    const smear = smearLength();
    refresh.setAttribute('aria-valuetext', hz + ' pictures per second');
    byId('smearNumber').textContent =
      hz + ' pictures per second: ' + (smear < 10 ? smear.toFixed(1) : Math.round(smear)) + ' pixels of smear';
    byId('smearText').textContent =
      smear > 25 ? 'Is that a dog or a sausage?' :
      smear > 8 ? 'You can tell it’s a dog, but its face is gone.' :
      smear > 2 ? 'Nearly there. Look closely at its eye.' :
                  'Clear, as if the dog ran past your window.';
    draw();
  }

  // One still picture, finished off-screen before it gets mixed with the others.
  // Fading the shapes one by one would let the grass shine through the dog.
  const still = document.createElement('canvas');
  still.width = canvas.width;
  still.height = canvas.height;
  const s = still.getContext('2d');

  // The eye collects light from every position the picture slides through.
  // Adding up many shifted copies gives the same result.
  function draw() {
    const smear = smearLength();
    const copies = clamp(Math.ceil(smear), 1, 40);
    for (let i = 0; i < copies; i++) {
      const shift = copies > 1 ? (i / (copies - 1) - 0.5) * smear : 0;
      box(s, '#8fd0ee', 0, 0, 800, 300);
      box(s, '#5ca64f', 0, 190, 800, 110);
      box(s, '#dcbf8c', 0, 240, 800, 36);
      drawDog(s, 295 + shift, 163, 2.6);
      // 1, 1/2, 1/3 ... makes every copy count the same in the end.
      c.globalAlpha = 1 / (i + 1);
      c.drawImage(still, 0, 0);
    }
    c.globalAlpha = 1;
    // No fence in this one. When your eyes follow the dog, the fence smears
    // behind a real window too, so it would be a false clue.
  }

  refresh.oninput = speed.oninput = update;
  update();
}
