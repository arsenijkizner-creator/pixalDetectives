// Small things that every demo needs.

function byId(id) {
  return document.getElementById(id);
}

// In a group of buttons, mark one as the chosen one.
function choose(buttons, chosen) {
  buttons.forEach(b => b.setAttribute('aria-pressed', b === chosen));
}

function clamp(value, low, high) {
  return Math.min(high, Math.max(low, value));
}

// ---- The garden clock ----
// All gardens share one clock, so the dog is at the same place everywhere.
// People who ask their system for less motion start with the clock stopped.

const clock = {
  time: 2.6,       // seconds. Starts with the dog already in the picture.
  running: !matchMedia('(prefers-reduced-motion: reduce)').matches
};

const pictures = [];   // every animated canvas on the page

// Call draw(time) for this canvas on each frame, but only while it is on screen.
function animate(canvas, draw) {
  const picture = { draw, visible: false };
  pictures.push(picture);
  draw(clock.time);      // once right away, so no picture is ever empty
  new IntersectionObserver(entries => {
    picture.visible = entries[entries.length - 1].isIntersecting;
  }, { rootMargin: '200px' }).observe(canvas);   // start a bit early
}

let lastFrame = null;
function frame(now) {
  if (lastFrame !== null && clock.running) {
    // After a tab was in the background the gap can be huge. Don't jump.
    clock.time += Math.min(now - lastFrame, 100) / 1000;
  }
  lastFrame = now;
  pictures.forEach(p => { if (p.visible) p.draw(clock.time); });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Any button with data-pause stops or starts every garden at once.
const pauseButtons = [...document.querySelectorAll('[data-pause]')];
function showPauseState() {
  pauseButtons.forEach(b => b.textContent = clock.running ? 'Stop the dog' : 'Let the dog walk');
}
pauseButtons.forEach(b => b.onclick = () => {
  clock.running = !clock.running;
  showPauseState();
});
showPauseState();
