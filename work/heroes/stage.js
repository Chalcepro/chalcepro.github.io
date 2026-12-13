// Scale the 1400 x 909 design to cover the frame, and replay the intro every 14 s (a card on /work/ is a loop, not a one-off).
const stage = document.getElementById('stage');
const fit = () => stage.style.setProperty('--k', Math.max(innerWidth / 1400, innerHeight / 909));
addEventListener('resize', fit); fit();
function splitLetters(el) { el.innerHTML = [...el.textContent].map((c, i) => `<span style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join(''); }
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => {
  if (document.hidden) return;
  stage.querySelectorAll('*').forEach(e => e.getAnimations().forEach(a => { a.cancel(); a.play(); }));
}, 14000);
