// The opening line-up. B is the fake, and it is meant to be easy.

{
  const a = byId('heroA'), b = byId('heroB');
  animate(a, t => drawGarden(a.getContext('2d'), a.width, a.height, t));
  animate(b, t => drawBlocky(b, 56, holdFrame(t, 5)));

  const buttons = [...document.querySelectorAll('[data-pick]')];
  buttons.forEach(button => button.onclick = () => {
    choose(buttons, button);
    byId('heroAnswer').textContent = button.dataset.pick === 'B'
      ? 'Caught! B is made of big squares and the dog moves in jumps. Good screens hide much better than that, so you will need more clues.'
      : 'Look again. One dog is made of big squares and moves in jumps. Windows don’t do that.';
  });
}
