// Coal's family tree: the first idea at the bottom, where it is now at the top.
// Used by the hub (Projects) and by case/coal/. Filled = worked, hollow = dead end.
(() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Coal has no picture yet: its frame is its family tree, from the first idea (bottom) to
  // where it is now (top). Filled = a step that worked; hollow = a dead end. Straight lines only.
  const COAL_TREE = [
    // id, parent, x, y, worked?, date, name, what happened
    ['root', null, 500, 545, 1, 'APR 2026', 'THE IDEA', 'Take things in, store them, link them, recall them. On a laptop, from scratch.'],
    ['lm', 'root', 500, 465, 1, 'APR 27', 'FIRST MODELS', 'Two home-made language models on small text files. Learned how a model learns at all.'],
    ['virus', 'lm', 320, 385, 1, 'APR-JUL', 'VIRUS', 'A tiny chat model that kept learning from corrections. Lesson: patterns, not understanding.'],
    ['mc', 'virus', 110, 290, 0, 'JUL', 'MINECRAFT BOT', 'Virus drove a Minecraft bot. Fun, but it went nowhere.'],
    ['graph', 'virus', 260, 220, 1, 'JUN', 'FACTS, JOINED', 'Answering by joining facts instead of guessing words. The idea came back in December.'],
    ['ats', 'lm', 660, 385, 1, 'AUG-OCT', 'ATS', 'A creature learning by trial and error in a world of islands, sharks and food.'],
    ['reward', 'ats', 830, 335, 0, 'SEP', 'REWARD RUNG', 'One reward un-taught a skill it already had. Switched off.'],
    ['coal', 'ats', 620, 300, 1, 'OCT-NOV', 'COAL IS BORN', 'One talking model. Skills added one at a time, then ears, eyes and a pointer.'],
    ['alive', 'coal', 430, 205, 1, 'NOV 27', '"THAT\u2019S NOT TRUE"', 'Called by the wrong name, it refused, then apologised. Neither line was in its lessons.'],
    ['s17', 'coal', 700, 185, 1, 'NOV 28', 'STAGE 17', 'Knows who it is. 77/100 on story chats it had never seen.'],
    ['big', 's17', 850, 105, 0, 'DEC 3-10', 'BIGGER', 'Larger models on free cloud GPUs. None beat stage 17.'],
    ['scratch', 's17', 880, 255, 0, 'DEC 3-10', 'FROM SCRATCH', 'Restarted from nothing. Maths stayed at 5-10%. Dropped.'],
    ['link', 's17', 600, 45, 1, 'DEC 12', 'LINK EXAM: PASS', '102/200 on a hidden exam (pass is over half). This is Coal now.'],
  ];
  window.coalTree = () => {
    const at = Object.fromEntries(COAL_TREE.map(n => [n[0], n]));
    const depth = n => n[1] ? depth(at[n[1]]) + 1 : 0;
    const lines = COAL_TREE.filter(n => n[1]).map(n => { const p = at[n[1]];
      return `<line x1="${p[2]}" y1="${p[3]}" x2="${n[2]}" y2="${n[3]}" style="--d:${depth(n)}" class="${n[4] ? '' : 'dead'}"/>`; }).join('');
    const nodes = COAL_TREE.map((n, i) => { const big = n[0] === 'link' || n[0] === 'root', r = big ? 17 : 12;
      return `<g class="cn ${n[4] ? 'ok' : 'dead'}${n[0] === 'link' ? ' now' : ''}" data-i="${i}" style="--d:${depth(n)}" tabindex="0">
        <rect x="${n[2] - r}" y="${n[3] - r}" width="${r * 2}" height="${r * 2}"/>
        <text x="${n[2] + r + 10}" y="${n[3] - 3}" class="cn__d">${n[5]}</text><text x="${n[2] + r + 10}" y="${n[3] + 19}">${esc(n[6])}</text></g>`; }).join('');
    return `<div class="coalt"><p class="coalt__top">COAL.EXE <span>FAMILY TREE \u00b7 2026</span><span class="coalt__key">\u25a0 WORKED \u25a1 DEAD END</span></p>
      <svg viewBox="0 0 1000 580" preserveAspectRatio="xMidYMid meet" aria-label="Coal's development tree">${lines}${nodes}</svg>
      <p class="coalt__say" aria-live="polite"><b>C:\\COAL&gt;</b> <span></span><i>_</i></p></div>`;
  };
  // pointing at a point (or tabbing to it) prints what happened there on the bottom line
  document.addEventListener('pointerover', e => coalSay(e.target.closest('.cn')));
  document.addEventListener('focusin', e => coalSay(e.target.closest('.cn')));
  function coalSay(g) {
    const box = document.querySelector('.coalt__say span'); if (!box) return;
    const n = COAL_TREE[g ? +g.dataset.i : COAL_TREE.length - 1];
    box.textContent = `${n[5]} \u00b7 ${n[6]}: ${n[7]}`;
  }
  setTimeout(() => coalSay(null), 0);
  window.coalSay = coalSay;

})();
