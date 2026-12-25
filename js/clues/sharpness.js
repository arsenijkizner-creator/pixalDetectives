// Clue 1: how many pixels fit into one degree of your view?

{
  const canvas = byId('sharpView');
  const slider = byId('distance');
  const buttons = [...document.querySelectorAll('[data-ppi]')];
  let ppi = 40;          // pixels per inch of the chosen screen

  const FIST = 10;       // degrees that a fist covers at arm's length

  function pixelsPerDegree() {
    // One degree gets wider the further away you look: 2 * d * tan(half a degree).
    // The result is in cm, and ppi counts per inch, so divide by 2.54.
    const cmPerDegree = 2 * slider.value * Math.tan(Math.PI / 360);
    return ppi * cmPerDegree / 2.54;
  }

  function update() {
    const ppd = pixelsPerDegree();
    const cm = Number(slider.value);
    const distance = cm < 100 ? cm + ' cm' : (cm / 100).toFixed(2) + ' m';
    byId('sharpNumber').textContent = distance + ' away: ' + Math.round(ppd) + ' pixels per degree';
    byId('sharpText').textContent =
      ppd < 30 ? 'Busted. Anyone can see the squares.' :
      ppd < 60 ? 'Still a fake, but you have to look closely.' :
      ppd < 94 ? 'Most people can’t find a single square now.' :
                 'Too fine even for very sharp eyes. This clue is gone.';
  }

  // More columns than the canvas has would not show, so stop there.
  animate(canvas, t => drawBlocky(canvas, clamp(pixelsPerDegree() * FIST, 8, canvas.width), t));

  buttons.forEach(b => b.onclick = () => {
    ppi = Number(b.dataset.ppi);
    choose(buttons, b);
    update();
  });
  slider.oninput = update;
  update();
}
