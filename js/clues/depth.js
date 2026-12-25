// Clue 5: a window has depth, a screen is flat.

{
  const inWindow = byId('depthWindow'), onScreen = byId('depthScreen');
  const head = byId('head');
  const buttons = [...document.querySelectorAll('[data-look]')];
  let look = 0.7;        // the depth your eyes are focused on

  animate(inWindow, t => drawFocused(inWindow, t, Number(head.value), look));
  // The screen ignores both your head and your eyes. That is the whole point.
  animate(onScreen, t => drawGarden(onScreen.getContext('2d'), onScreen.width, onScreen.height, t));

  function update() {
    byId('depthText').textContent =
      look === 1 ? 'Behind the window, everything past the flowers goes soft. On the screen, all of it lies on the same flat glass.' :
      look === 0 ? 'Now the flowers in the window blur. The screen’s flowers are exactly as far away as its sky, so both stay sharp.' :
                   'The dog in the window is sharp, and things much nearer or further are soft. The screen can’t join in.';
  }

  buttons.forEach(b => b.onclick = () => {
    look = Number(b.dataset.look);
    choose(buttons, b);
    update();
  });
  update();
}
