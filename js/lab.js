// The finale: tune a screen until it passes for the window.

{
  const inWindow = byId('labWindow'), onScreen = byId('labScreen');
  const head = byId('labHead'), follow = byId('labFollow');
  const sharp = byId('labSharp'), rate = byId('labRate');
  const light = byId('labLight'), colour = byId('labColour');

  const RATES = [5, 12, 24, 60, 240, 1000];

  // "missing" is how strongly the picture gets darker or greyer. These numbers are
  // chosen by eye. They only have to show that something is lacking.
  const LIGHTS = [
    { name: '100 nits', missing: 0.5 },
    { name: '400 nits', missing: 0.32 },
    { name: '1,000 nits', missing: 0.18 },
    { name: '10,000 nits', missing: 0 }
  ];
  const COLOURS = [
    { name: 'sRGB', missing: 0.55 },
    { name: 'Display P3', missing: 0.3 },
    { name: 'Rec. 2020', missing: 0.12 },
    { name: 'Every colour', missing: 0 }
  ];

  animate(inWindow, t => drawGarden(inWindow.getContext('2d'), inWindow.width, inWindow.height, t, Number(head.value)));

  animate(onScreen, t => {
    const shift = follow.checked ? Number(head.value) : 0;
    // Ten degrees of view fill the picture, as in clue 1.
    drawBlocky(onScreen, sharp.value * 10, holdFrame(t, RATES[rate.value]), shift);

    const c = onScreen.getContext('2d');
    // Mixing with grey in "saturation" mode takes colour out but keeps the light.
    c.globalCompositeOperation = 'saturation';
    c.globalAlpha = COLOURS[colour.value].missing;
    box(c, '#808080', 0, 0, onScreen.width, onScreen.height);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = LIGHTS[light.value].missing;
    box(c, '#000000', 0, 0, onScreen.width, onScreen.height);
    c.globalAlpha = 1;
  });

  function update() {
    const hz = RATES[rate.value];
    const report = [
      [Number(sharp.value) >= 60, sharp.value + ' pixels per degree', 'you can see squares', 'no squares left'],
      [hz >= 1000, hz + ' pictures per second', hz < 60 ? 'the dog jumps' : 'fast things smear', 'smooth and clear'],
      [light.value === '3', LIGHTS[light.value].name, 'too dark for daylight', 'bright as a sunny cloud'],
      [colour.value === '3', COLOURS[colour.value].name, 'some colours are missing', 'nothing missing'],
      [follow.checked, 'Moving your head', 'the garden stays flat', 'near things slide past far ones'],
      [false, 'Focusing your eyes', 'everything is equally far away', '']
    ];

    byId('labReport').replaceChildren(...report.map(([hidden, what, caught, fine]) => {
      const li = document.createElement('li');
      li.className = hidden ? 'hidden-clue' : 'caught';
      li.textContent = what + ': ' + (hidden ? fine : caught);
      return li;
    }));

    // Screen readers should hear words, not "3".
    rate.setAttribute('aria-valuetext', hz + ' pictures per second');
    light.setAttribute('aria-valuetext', LIGHTS[light.value].name);
    colour.setAttribute('aria-valuetext', COLOURS[colour.value].name);

    const left = report.filter(r => !r[0]).length;
    byId('labVerdict').textContent = left === 1 ? 'Only one clue left' : left + ' clues still give it away';
    byId('labText').textContent = left === 1
      ? 'And there is no slider for it. As long as the picture lies on flat glass, your eyes can tell. A true detective always wins.'
      : 'Keep going. Can you get it down to one?';
  }

  [sharp, rate, light, colour, follow].forEach(input => input.oninput = update);
  update();
}
