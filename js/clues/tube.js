// Side case: the same few pixels on a flat panel and on an old tube TV.
// This is a rough imitation, not a proper simulation of a tube.

{
  const flat = byId('flatPanel'), tube = byId('tubeTv');
  const beam = byId('beam');
  const COLUMNS = 128;

  // Both pictures move at 12 frames per second, like many old games did.
  animate(flat, t => drawBlocky(flat, COLUMNS, holdFrame(t, 12)));

  animate(tube, t => {
    drawBlocky(tube, COLUMNS, holdFrame(t, 12));
    const c = tube.getContext('2d');
    const pixel = tube.width / COLUMNS;

    // The beam sweeps sideways, so it smudges sideways: mix in shifted copies.
    // drawBlocky has just left the small picture in "tiny", ready to use again.
    c.imageSmoothingEnabled = true;
    const reach = beam.value * pixel;
    if (reach > 0) {
      [-1, 1, -0.5, 0.5].forEach((side, i) => {
        c.globalAlpha = 1 / (i + 2);
        c.drawImage(tiny, side * reach, 0, tube.width, tube.height);
      });
    }

    // Dark gaps between the lines that the beam draws.
    c.globalAlpha = 0.28;
    for (let y = 0; y < tube.height; y += pixel) box(c, '#000000', 0, y, tube.width, 2);
    c.globalAlpha = 1;
  });
}
