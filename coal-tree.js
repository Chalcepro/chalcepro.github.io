// Coal's family tree: every model and stage, the first idea at the bottom, where it is now at the top.
// Used by the hub (Projects) and by case/coal/. One scale for every score: the share of questions
// it got right that it had NEVER seen before (so a lucky memory can't count).
// To add a stage: add a row. Layout and the intro animation work themselves out.
(() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // state: 1 worked, 0 dead end, 2 half-worked (kept, but flawed)
  // [id, parent, state, date, name, what happened, score in plain words, why we moved on]
  const COAL_TREE = [
    ['root', null, 1, 'APR 2026', 'THE IDEA', 'An assistant that takes things in, stores them, links them and recalls them. Built from nothing, on a laptop.', '', ''],
    ['lm', 'root', 1, 'APR 27', 'FIRST MODELS', 'Two home-made language models (MAMBA, Model 2), trained on small text files.', 'Could continue a sentence, nothing more.', 'Proved a model could be built at home. Next: make one that talks back.'],
    ['virus', 'lm', 1, 'APR-JUL', 'VIRUS', 'A tiny chat model that kept learning from corrections and Wikipedia.', 'Picked up patterns, never meaning.', 'Too small to understand anything. Its best idea, learning from corrections, carried on.'],
    ['mc', 'virus', 0, 'JUL', 'MINECRAFT BOT', 'Virus steered a bot in Minecraft.', 'Moved, but without purpose.', 'Fun, but a chat model can\u2019t learn to act from text alone. Dropped.'],
    ['graph', 'virus', 2, 'JUN', 'FACTS, JOINED', 'Virus wired to a fact store: tell it a fact, ask a question, it joins the facts.', 'Worked on simple chains of facts.', 'Too rigid then. The idea came back in December and became Coal\u2019s core.'],
    ['ats', 'lm', 1, 'AUG-OCT', 'ATS WORLD', 'A creature learning by trial and error in a world of islands, sharks and food.', 'Learned to survive and explore by itself.', 'It could act but not talk or explain. Its brain moved into a talking model.'],
    ['reward', 'ats', 0, 'SEP', 'REWARD LADDER', 'An extra five-goal reward trail to guide it.', 'Made it measurably worse: it forgot how to head for food.', 'Switched off. Lesson: test every change against what it already knew.'],
    ['hh', 'ats', 0, 'OCT', 'TINY HOUSEHOLD BRAIN', 'A very small brain (150 thousand settings) living a text version of home life.', 'Too small to hold more than a few habits.', 'Replaced by a real talking model, about 500 times bigger.'],
    ['talk', 'ats', 1, 'NOV', 'COAL IS BORN', 'One talking model. Every skill goes through one chat.', 'First real conversations.', 'The base everything after is built on.'],
    ['inner', 'talk', 0, 'NOV', 'INNER VOICE', 'A separate voice inside to think before speaking.', 'No better than without it.', 'Kept behind a switch, off.'],
    ['senses', 'talk', 1, 'NOV', 'SENSES', 'Stages 1-5: text, a dictionary, rough sound and eyes, then all of them mixed in one brain.', 'Text, sound and images in one chat for the first time.', 'Senses worked; it still needed tools to look things up.'],
    ['hands', 'senses', 1, 'NOV', 'HANDS', 'Stages 6-11: a calculator, lookups, memory recall, Wikipedia, "what is X", "how and why".', 'Answered from pages it had never read before.', 'Became the first stable Coal.'],
    ['grow12', 'hands', 1, 'NOV', 'GROWN: 12 LAYERS', 'Doubled its depth. New layers start as pass-through so nothing is lost.', 'Same skills, more room.', 'More room to learn about itself.'],
    ['s14', 'grow12', 1, 'NOV 27', '"THAT\u2019S NOT TRUE"', 'Called by the wrong name, it refused, then said "well, i\u2019m sorry if i didn\u2019t like you". Neither line was in its lessons.', 'The moment it felt alive.', 'Kept as the personality to protect.'],
    ['s17', 's14', 1, 'NOV 28', 'STAGE 17: SELF', 'Knows who it is and what it stands for.', 'Story chats: 77% right.', 'The reference point for everything after.'],
    ['point', 's17', 0, 'NOV', 'POINTING BY NUMBERS', 'Saying where things are on screen as numbers.', 'Pointed at the wrong place almost every time.', 'Replaced by an attention pointer.'],
    ['eyes', 's17', 2, 'LATE NOV', 'EYES + POINTER', 'Looks at a screen twice and points at what it\u2019s asked about.', 'Works on practice screens; on real Windows screens it ignores the question.', 'Kept as a candidate. Needs real screens to learn from.'],
    ['ears', 's17', 2, 'EARLY DEC', 'EARS', 'Hears raw sound itself, no speech-to-text in between.', 'Speech vs music vs noise: 98%. Words from voices it never heard: 25%.', 'Kept. Hearing words needs far more listening.'],
    ['book', 's17', 1, 'EARLY DEC', 'HANDBOOK', 'Lessons in looking things up instead of guessing.', 'Chose to search when it should: 88%.', 'Merged into one Coal.'],
    ['merge', 's17', 1, 'EARLY DEC', 'MERGED COAL', 'Eyes, ears and handbook joined into one brain.', 'The merge forgot its calculator habit; one night of refresh fixed it.', 'One brain again.'],
    ['reason', 'merge', 1, 'DEC 2', 'REASONING', 'Thinks in written steps before answering.', 'Reasoning exam: 33%, then 60%. School maths: 9%.', 'Stable. But maths stayed low.'],
    ['gsm', 'reason', 0, 'DEC 3', 'MATHS PRACTICE', 'Real school maths problems, worked step by step.', 'Wrote steps every time. Answers stayed flat.', 'Steps without understanding. Not kept.'],
    ['class', 'reason', 0, 'DEC 4', 'CLASSROOM', 'Learning from classmates\u2019 attempts and a teacher\u2019s notes.', 'Copied the class\u2019s phrases, not their thinking.', 'Not kept.'],
    ['solver', 'reason', 0, 'DEC 5', 'SOLVER', 'A tool for maths plus "what each number means".', 'Taught kinds of problem went up; new ones didn\u2019t.', 'Not kept.'],
    ['big', 'reason', 0, 'DEC 6-9', 'BIGGER: 24 LAYERS', 'Doubled again, then more reading of real problems.', 'School maths: 5-7%. Word problems: 10-20%.', 'Bigger wasn\u2019t smarter. Dropped.'],
    ['zero', 'talk', 0, 'DEC 3-10', 'FROM SCRATCH', 'A new 24-layer Coal from nothing, on free cloud GPUs.', 'School maths: 8%. Reading flat after a week.', 'Lost the personality and gained nothing. Dropped.'],
    ['link', 's17', 1, 'DEC 12', 'LINKING FACTS', 'Back to the first idea: join what it was told. Stage 17 beat every newer version here (28% vs 12%).', 'Joining facts: 28% to 51%. Story chats held at 73%.', 'Passed: over half right.'],
    ['now', 'link', 1, 'DEC 12', 'WEAK SPOTS', 'A round aimed at family links and "will it fit" questions.', 'Joining facts: 54%. Things that moved: 100%. Story chats: 73%.', 'Next: a bigger vocabulary.'],
    ['gloss', 'now', 2, 'DEC 13', 'GLOSSARY', 'Learning what words mean, to grow its vocabulary.', 'New words defined right: 9%. It sounded like a definition without the meaning.', 'Kept, but to be rebuilt: words used in sentences, not just defined.'],
    ['note', 'now', 1, 'DEC 14', 'NOTEBOOK', 'Writes itself notes and checks them first next time.', 'Checked its notes first: 100%. Right the second time it was asked: 97%.', 'Kept: a memory outside its head.'],
    ['colour', 'note', 1, 'DEC 14', 'COLOURS', 'First rung of a sight ladder: colours, then counting, shapes, letters.', 'Colours in pictures it never saw: 86% (was 5%).', 'Passed. Counting things was weakest (43%).'],
    ['nums', 'colour', 1, 'DEC 15', 'NUMBERS', 'Four rounds: number words, place values, what comes next, counting down. Reads numbers digit by digit.', 'Number exam: 52% to 82%. Joining facts rose to 69%, its best.', 'Counting down needed two fixes of its own.'],
    ['eye2', 'nums', 2, 'DEC 15-16', 'SCREENS AGAIN', 'A glance at the whole screen, then two sharper zooms, same small eye.', 'Last click on the button: 82%. Finding the right area from one glance: 4%.', 'The blurry first glance was the weak link. Next: a viewer it steers itself, and knowing how sure it is.'],
    ['voice', 'eye2', 1, 'DEC 19-21', 'HIS OWN VOICE', 'A mouth of his own, trained only on men\u2019s voices. No outside speech tool.', 'Runaway clips: 8 of 19, then 2 of 19.', 'Kept. Pitch still leans on its limit.'],
    ['think', 'voice', 1, 'DEC 21', 'THINK TWICE', 'He drafts an answer, checks it inside, then gives a final one.', 'Right final answers: 9 to 36 of 60. Talked out of a right answer: 12 to 3.', 'Kept. The check is part of the same brain.'],
    ['reflex', 'think', 1, 'DEC 21', 'REAL SPEED', 'Fast reflexes split from slow thinking, so he can react in time.', '1-2 decisions a second, now 10 to 30.', 'Earlier driving tests were too slow to count.'],
    ['typing', 'reflex', 1, 'DEC 21', 'TYPING TUTOR', 'A page lights a key; he has to press it, learning only from right and wrong.', 'All 42 keys, 54% right by guessing. When the lit colour changed: 5%.', 'He learned keys one by one, not \u201cpress the lit one\u201d.'],
    ['where', 'typing', 1, 'DEC 22', 'WHERE', 'Lessons on what is lit and where, in colours and voices kept back from training.', 'Which key is lit, new colours: 22 of 30. Owner\u2019s voice: 30 of 30.', 'Seeing places on a grid was still weak.'],
    ['shares', 'where', 1, 'DEC 22', 'FAIR SHARES', 'Eyes and ears grow a little each round; the main brain stays the same size.', 'Where exam: 110 to 175 of 210. Chat, checking and instructions held.', 'Kept as the safe brain.'],
    ['orders', 'shares', 1, 'DEC 22', 'BRAIN GIVES ORDERS', 'The brain names the key and the hand follows, instead of the hand guessing.', '384 right, 0 wrong, all 42 keys, each new key right first time.', 'Guessing alone: 67 right, 228 wrong.'],
    ['cursor', 'orders', 2, 'DEC 22', 'TYPING WITH A CURSOR', 'He moves a pointer and clicks the keys on screen.', 'Aiming lessons: 28 of 30. Live: at best 19 right of 80 clicks, 0 wrong.', 'Most clicks land beside the key. Instructions slipped, so it is not kept yet.'],
    ['groups', 'cursor', 0, 'DEC 22', 'GROUPS, THEN KEYS', 'Find the keyboard, then the row, then the key; and \u201cis my cursor on it?\u201d.', 'Live: 2 right of 131 clicks. Following instructions slipped again.', 'Not kept. He now clicks keys, but the wrong ones.'],
  ];
  const NOW = 'shares';
  // Longer notes for the MOMENT window (case page): plain words, real numbers only. Each entry: a few short lines.
  const DETAIL = {
    root: ['The goal: an assistant that runs on a laptop, offline, built without borrowing someone else\u2019s model, so every skill it has was taught here and can be checked.',
      'Rule from the start: every test uses questions it has never seen, so a lucky memory can\u2019t pass.'],
    lm: ['Two small home-made language models (MAMBA and Model 2) trained on a few text files.',
      'They learned to carry a sentence on. They could not answer, hold a chat or remember anything.'],
    virus: ['A tiny chat model that kept learning while it was used: corrected answers and Wikipedia pages went back into its training.',
      'It picked up the shape of answers, not their meaning. The habit of learning from corrections is the part that survived.'],
    mc: ['Virus sent commands to a bot inside Minecraft.', 'The bot moved, but nothing it read in text taught it what moving was for. Acting needs trial and error, which led to the ATS world.'],
    graph: ['Facts stored outside the model as a web: tell it "A is the parent of B", ask about A and B, and it walks the web.',
      'It worked on short chains but broke on anything worded differently. In December the idea came back, this time learned by the model itself (see LINKING FACTS).'],
    ats: ['A creature in a world of islands, bridges, sharks and food, learning by reward: try something, see what it earns, do more of what worked.',
      'It learned to survive and explore on its own. But it could not say what it was doing or why, so its brain was moved into a model that talks.'],
    reward: ['An extra trail of five goals to guide it toward food.', 'Measured against the old brain, it made things worse: it forgot how to head for food. Switched off but kept behind a switch.',
      'Lesson kept ever since: test every change against what the model already knew.'],
    hh: ['A very small brain (about 150 thousand settings) living a text version of home life: rooms, chores, people.', 'It could hold a few habits and nothing more. Replaced by a real talking model about 500 times bigger.'],
    talk: ['One talking model. Every skill \u2014 reading, tools, senses \u2014 goes through one chat, the same way a person would ask it.', 'Everything after this point is built on this model.'],
    inner: ['A second voice inside, to think before answering.', 'Answers were no better with it than without it. Kept behind a switch, off.'],
    senses: ['Stages 1 to 5: plain text, then a dictionary, then rough sound and images, then all of them mixed in one brain.', 'The first time text, sound and pictures went through the same chat.'],
    hands: ['Stages 6 to 11: a calculator, looking things up, recalling its own memory, reading Wikipedia, "what is X" and "how and why" questions.',
      'It answered from pages it had never read before. This became the first stable Coal.'],
    grow12: ['Its depth doubled to 12 layers. The new layers started as pass-through, so on day one it answered exactly as before and lost nothing.'],
    s14: ['Called by the wrong name, it refused, then said "well, i\u2019m sorry if i didn\u2019t like you".', 'Neither line was in its lessons. This is the personality every later change has to protect.'],
    s17: ['The version that knows who it is and what it stands for. Story chats: 77% right.',
      'Size from here on: about 81 million weights, 12 layers. It stays this size on purpose: skills are added as small parts beside the brain, not by making the brain bigger.'],
    point: ['Asked where something is on screen, it answered with numbers (how far across, how far down).', 'It pointed at the wrong place almost every time. Numbers are a poor way for this model to say "there".'],
    eyes: ['Its eye turns a picture into 36 squares (6 by 6). An attention pointer picks one square, the same way it picks a word to copy.',
      'On practice screens it worked. On real Windows screens it pointed without reading the question. Kept as a candidate until it had real screens to learn from (see SCREENS AGAIN).'],
    ears: ['Hears raw sound itself \u2014 no speech-to-text tool in between, so tone and noise reach it too.', 'Speech vs music vs noise: 98%. Words from voices it never heard: 25%. Hearing words needs much more listening.'],
    book: ['Lessons in looking things up in a handbook instead of guessing.', 'It chose to search when it should 88% of the time. Answer quality from the handbook is still low (about 30% of answer words right).'],
    merge: ['Eyes, ears and handbook joined into one brain.', 'The merge made it forget its calculator habit. One night of refresher lessons brought it back.'],
    reason: ['It writes its thinking in steps before answering.', 'Reasoning exam: 33%, then 60%. School maths stayed at 9%.'],
    gsm: ['Real school maths problems, worked step by step.', 'It wrote steps every time, but the answers didn\u2019t improve: steps without understanding.'],
    class: ['Lessons from classmates\u2019 attempts and a teacher\u2019s notes.', 'It copied the class\u2019s phrases, not their thinking.'],
    solver: ['A maths tool plus lessons on "what each number means".', 'Problems like the ones taught went up; new kinds of problem didn\u2019t.'],
    big: ['Doubled again to 24 layers (up to 135 million weights), then more reading of real problems.', 'School maths 5-7%, word problems 10-20%. Bigger was not smarter, so the main brain stays small.'],
    zero: ['A new 24-layer Coal from nothing, trained on free cloud GPUs.', 'After a week: school maths 8%, reading flat, and the personality gone. Dropped.'],
    link: ['Back to the first idea of joining facts, now learned by the model: "Helen is the parent of Victor. Victor is the parent of Sarah. Who is Sarah\u2019s grandparent?"',
      'Stage 17 beat every newer version here (28% vs 12%), so it became the base again. Joining facts: 28% to 51%. Story chats held at 73%.'],
    now: ['A round aimed at its weakest kinds: family links and "will it fit".', 'Joining facts: 54%. Things that moved: 100%. Story chats: 73%.'],
    gloss: ['Learning what words mean, to grow its vocabulary.', 'New words defined right: 9% (3 of 32). It sounded like a dictionary without linking the word to its meaning: "comma: a kind of politician".',
      'Plan: rebuild it with words used in real sentences, not just defined.'],
    note: ['It writes itself a note and checks its notes first the next time it is asked.', 'Checked its notes first: 60 of 60. Right first time: 58 of 60. Reused its own note the second time: 60 of 60.',
      'A later refresher round let reuse slip to 41 of 60, so notebook lessons now stay in every round.'],
    colour: ['First rung of a sight ladder: colours, then counting, shapes and letters. 11 colour names; the exam uses shades it never trained on.',
      'Four levels: one colour, two colours, how many of a colour, and the odd one out in a white room.',
      'Colours: 5% before, 86% after. Whole 40/40, two 40/40, odd one out 40/40, counting 17/40.'],
    nums: ['Number words up to sextillions, place values, what comes before and after, counting on and down, powers of ten.',
      'Whole blocks are kept back (100 to 199 is never taught) to see if it continues the pattern by itself.',
      'Round 1: 52% \u2014 it read "16689" as one blob. Round 2 read numbers digit by digit: 73%. Round 3: 76%, but counting down broke: it wrote minus signs, because practice starts were almost all below zero. Round 4 fixed that: 82%.',
      'Side effect: joining facts rose to 69%, its best ever.'],
    eye2: ['Two rounds on real screenshots it never saw. The eye stays small: 96 by 96 pixels, 36 squares.',
      'Round 1: a glance at the whole screen, then a close-up. Close-up right square: 24%; after being told its miss, second try right: 12%.',
      'Round 2 added two sharper zooms. Last zoom: the click lands on the button 82% of the time. But the very first glance found the right area only 4% \u2014 a whole screen squeezed to 96 pixels is too blurry to read.',
      'Next, already training: a viewer it moves and widens itself, scanning the page like eyes do, and knowing how sure it is, so it keeps looking until it\u2019s 90% sure.'],
    voice: ['A mouth of his own: no outside speech tool reads his words aloud. Trained on men\u2019s voices only.',
      'Round 2 made 8 of 19 clips that ran on and on; round 3 made 2 of 19. The owner: \u201cmuch better\u201d. Next: learn from use, not only from training rounds.'],
    think: ['He writes a draft, checks it inside (\u201cright\u201d or \u201cwrong, it is ...\u201d), then answers. The checker is the same brain, so no extra memory.',
      'Final answers right: 9 of 60 before, 36 after. Talked out of a right answer: 12 times before, 3 after.'],
    reflex: ['The FlatOut driving tests ran at 1-2 decisions a second, too slow to count.',
      'Reflexes now run on their own; thinking, hearing and learning run beside them. 10 decisions a second at least, up to 30.'],
    typing: ['A typing tutor page lights a key. He presses keys and learns only from right and wrong.',
      'From nothing to all 42 keys, 54% right. But when the lit key\u2019s colour changed every time, he dropped to 5%: he had learned each key, not the idea \u201cthe lit one\u201d.'],
    where: ['Lessons in what is lit and where it is, with colours and voices kept out of training so the exam is fair.',
      'Which key is lit, in colours never seen: 22 of 30. The owner\u2019s own voice saying letters and numbers: 30 of 30. Places on a grid: 3 of 30.'],
    shares: ['The eyes, ears and hands were under 5% of him; the main brain was 79%. Now each part grows a little per round, never doubling at once.',
      'New layers start as \u201cno change\u201d, so nothing is lost. Where exam: 175 of 210 (was 110). Exams ask new questions every run.'],
    orders: ['First the hand guessed and the brain listened. Then the brain could veto the hand. Then the brain gives the order and the hand follows.',
      'Guessing: 67 right, 228 wrong in 10 minutes. Brain gives orders: 384 right, 0 wrong, all 42 keys.'],
    cursor: ['Typing by moving a pointer and clicking, like a person with a mouse. Tried: aiming once, finer aim, a fingertip that feels the colour under it, looking again.',
      'Finer aim did best: 19 right of 80 clicks, 0 wrong. The extra checks made it worse (7 right, 47 wrong): he can\u2019t yet tell a key from the one beside it.',
      'Lessons went up (aim 28 of 30), but following instructions slipped (62-71 down to 54-60), so the safe brain stays the round before.'],
    groups: ['The owner\u2019s idea: see the group first, then what\u2019s inside it. Keyboard, then row, then the key among a few big neighbours.',
      'Also: \u201cis your cursor on the key? yes or no\u201d, with his own arrow in view. Pages change theme, size and place, with distractors, so he can\u2019t learn one page by heart.',
      'Result: picking the row 11 of 30, the key among neighbours 21 of 30, \u201cam I on it?\u201d 17 of 30 (about a coin flip). Live he clicked keys now, but the wrong ones: 2 right, 129 wrong. Instructions slipped a second time, so the safe brain stays FAIR SHARES.'],
  };
  window.coalRow = i => { const n = COAL_TREE[i]; return n && { id: n[0], date: n[3], name: n[4], what: n[5], score: n[6], why: n[7], state: n[2], more: DETAIL[n[0]] || [] }; };
  window.coalCount = COAL_TREE.length;

  // ---- layout: children above their parent, leaves spread left to right, parents centred over children
  const at = Object.fromEntries(COAL_TREE.map(n => [n[0], { row: n, kids: [] }]));
  COAL_TREE.forEach(n => n[1] && at[n[1]].kids.push(at[n[0]]));
  const GAP = 290, ROW = 210; let leaf = 0, maxD = 0;
  (function place(t, d) { t.d = d; maxD = Math.max(maxD, d);
    if (!t.kids.length) { t.low = leaf % 2; t.x = leaf++ * GAP; }
    else { t.kids.forEach(k => place(k, d + 1)); t.x = (t.kids[0].x + t.kids[t.kids.length - 1].x) / 2; } })(at.root, 0);
  COAL_TREE.forEach(n => { at[n[0]].y = (maxD - at[n[0]].d) * ROW; });
  const W = (leaf - 1) * GAP, H = maxD * ROW, PAD = 150;
  const FULL = [-PAD, -PAD, W + PAD * 2 + 200, H + PAD * 2];

  // leaves alternate: label above the square, then below, so neighbours don't collide
  const label = (t, r, n) => { const kid = !t.kids.length, y = kid ? (t.low ? t.y + r + 46 : t.y - r - 52) : t.y + 14;
    const x = t.x + r + 12;
    return `<text x="${x}" y="${y}" class="cn__d">${n[3]}</text><text x="${x}" y="${y + 40}">${esc(n[4])}</text>`; };
  window.coalTree = () => {
    const lines = COAL_TREE.filter(n => n[1]).map(n => { const p = at[n[1]], c = at[n[0]];
      const midY = (p.y + c.y) / 2;   // straight lines, square corners: up, across, up
      return `<path d="M${p.x} ${p.y}V${midY}H${c.x}V${c.y}" pathLength="1" data-d="${c.d}" class="${n[2] === 0 ? 'dead' : ''}"/>`; }).join('');
    const nodes = COAL_TREE.map((n, i) => { const t = at[n[0]], big = n[0] === NOW || n[0] === 'root', r = big ? 22 : 15;
      const cls = ['cn', ['dead', 'ok', 'half'][n[2]], n[0] === NOW ? 'now' : ''].join(' ');
      return `<g class="${cls}" data-i="${i}" data-d="${t.d}" tabindex="0"><rect class="hit" x="${t.x - 40}" y="${t.y - 80}" width="${GAP - 20}" height="160"/>
        <rect class="sq" x="${t.x - r}" y="${t.y - r}" width="${r * 2}" height="${r * 2}"/>${n[2] === 2 ? `<rect class="fill" x="${t.x - r}" y="${t.y}" width="${r * 2}" height="${r}"/>` : ''}
        ${label(t, r, n)}</g>`; }).join('');
    return `<div class="coalt"><p class="coalt__top">COAL.EXE <span>FAMILY TREE \u00b7 2026</span><span class="coalt__key">\u25a0 WORKED \u25e7 HALF \u25a1 DEAD END</span></p>
      <svg viewBox="${FULL.join(' ')}" preserveAspectRatio="xMidYMid meet" aria-label="Coal's development tree, ${COAL_TREE.length} stages">${lines}${nodes}</svg>
      <p class="coalt__say" aria-live="polite"><b>C:\\COAL&gt;</b> <span></span><i>_</i></p>
      <p class="coalt__scale">Every score = share of questions it had never seen that it got right.</p></div>`;
  };

  // ---- the bottom line: point at (or tab to) a stage to read it
  document.addEventListener('pointerover', e => { const g = e.target.closest && e.target.closest('.cn'); if (g) coalSay(g); });
  document.addEventListener('focusin', e => { const g = e.target.closest && e.target.closest('.cn'); if (g) coalSay(g); });
  function coalSay(g) {
    document.querySelectorAll('.coalt__say span').forEach(box => {
      const n = COAL_TREE[g ? +g.dataset.i : COAL_TREE.findIndex(r => r[0] === NOW)];
      box.innerHTML = `<b>${n[3]} \u00b7 ${esc(n[4])}</b> ${esc(n[5])}${n[6] ? ` <em>${esc(n[6])}</em>` : ''}${n[7] ? ` <u>\u2192 ${esc(n[7])}</u>` : ''}`;
    });
  }
  window.coalSay = coalSay;

  // ---- the intro: one square fills a quarter of the view, the camera walks the trunk up to now,
  // branches grow as it passes, then it settles on the recent stages (readable) and "now" blinks.
  // After that: drag to look around, + / - to zoom, ALL for the whole tree.
  const trunk = []; for (let t = at[NOW]; t; t = t.row[1] && at[t.row[1]]) trunk.unshift(t);
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const last = trunk[trunk.length - 1], recent = trunk.slice(-5);   // the end view frames the last few stages, wherever they grew
  const rx = recent.map(t => t.x), ry = recent.map(t => t.y);
  const HOLD = 1400, WALK = 11000, SETTLE = 2600, END = Math.max(1900, Math.max(...rx) - Math.min(...rx) + 900);   // ms, ms, ms, final view width
  const endAt = { x: (Math.min(...rx) + Math.max(...rx)) / 2 + 150, y: (Math.min(...ry) + Math.max(...ry)) / 2 - 40 };
  function cam(svg) {   // keeps the view the same shape as the box, so the centre really is the centre
    const r = svg.getBoundingClientRect(), ar = r.width / Math.max(r.height, 1);
    return (x, y, w) => { const h = w / ar; svg.dataset.v = [x, y, w]; svg.setAttribute('viewBox', `${x - w / 2} ${y - h / 2} ${w} ${h}`); };
  }
  function grow(box) {
    if (box.dataset.grown) return; box.dataset.grown = 1;
    const svg = box.querySelector('svg'), parts = [...svg.querySelectorAll('path, .cn')], view = cam(svg);
    const finish = () => { parts.forEach(p => p.classList.add('on')); view(endAt.x, endAt.y, END); box.classList.remove('growing'); box.classList.add('done'); controls(box); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
    box.classList.add('growing');
    const r0 = svg.getBoundingClientRect(), START = 44 / .25 * r0.width / Math.max(r0.height, 1);   // first square = a quarter of the box's height
    const t0 = performance.now();
    (function frame(now) {
      const ms = Math.max(0, now - t0 - HOLD);              // first: just the one square, held still
      if (ms < WALK) {
        const f = ms / WALK * (trunk.length - 1), i = Math.min(Math.floor(f), trunk.length - 2), k = ease(f - i);
        const a = trunk[i], b = trunk[i + 1];
        view(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, START * Math.pow(END / START, ms / WALK));
        const reach = maxD * ms / WALK;
        parts.forEach(p => p.classList.toggle('on', +p.dataset.d <= reach + .6));
        return requestAnimationFrame(frame);
      }
      const k = ease(Math.min((ms - WALK) / SETTLE, 1));
      view(last.x + (endAt.x - last.x) * k, last.y + (endAt.y - last.y) * k, END);
      parts.forEach(p => p.classList.add('on'));
      if (k < 1) return requestAnimationFrame(frame);
      finish();
    })(t0);
  }
  // drag to pan, buttons to zoom, ALL to see everything
  function controls(box) {
    if (box.querySelector('.coalt__zoom')) return;
    const svg = box.querySelector('svg'), view = cam(svg), v = () => svg.dataset.v.split(',').map(Number);
    box.insertAdjacentHTML('beforeend', '<p class="coalt__zoom"><button data-z=".7">+</button><button data-z="1.4">−</button><button data-z="all">ALL</button><button data-z="now">NOW</button><span>DRAG TO LOOK AROUND</span></p>');
    box.querySelector('.coalt__zoom').addEventListener('click', e => { const z = e.target.dataset.z; if (!z) return; const [x, y, w] = v();
      if (z === 'all') view(FULL[0] + FULL[2] / 2, FULL[1] + FULL[3] / 2, FULL[2]);
      else if (z === 'now') view(endAt.x, endAt.y, END);
      else view(x, y, Math.min(Math.max(w * z, 500), FULL[2] * 1.2)); });
    let drag = null;
    svg.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, v: v() }; svg.setPointerCapture(e.pointerId); svg.classList.add('drag'); });
    svg.addEventListener('pointermove', e => { if (!drag) return; const s = drag.v[2] / svg.getBoundingClientRect().width;
      view(drag.v[0] - (e.clientX - drag.x) * s, drag.v[1] - (e.clientY - drag.y) * s, drag.v[2]); });
    svg.addEventListener('pointerup', () => { drag = null; svg.classList.remove('drag'); });
  }
  window.coalGrow = grow;
  // start only once the whole tree is on screen, so the first square really is in the middle
  const whole = b => { const r = b.getBoundingClientRect(), seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); return r.width > 0 && seen >= r.height * .9; };
  const ready = b => (!b.closest('.panel') || b.closest('.live')) && whole(b);
  const check = () => document.querySelectorAll('.coalt[data-seen]:not([data-grown])').forEach(b => ready(b) && grow(b));
  new MutationObserver(() => document.querySelectorAll('.coalt:not([data-seen])').forEach(b => { b.dataset.seen = 1; coalSay(null); }))
    .observe(document.documentElement, { childList: true, subtree: true });
  ['scroll', 'transitionend', 'resize'].forEach(ev => addEventListener(ev, () => setTimeout(check, 150), { passive: true, capture: true }));
  setInterval(check, 500);
})();
