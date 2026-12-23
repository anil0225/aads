// =========================================================================
// ProbBlox Academy — Curriculum (Grade 7 Basics -> Grade 11 / Honors)
// 8 Worlds, Interactive Lessons, SVG Visuals, Procedural Question Engines
// =========================================================================

export function gcd(a, b) {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b !== 0) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a || 1;
}

export function simplify(n, d) {
  const g = gcd(n, d);
  return [n / g, d / g];
}

export function fracHTML(n, d) {
  return `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
}

export function fracStr(n, d) {
  const [sn, sd] = simplify(n, d);
  return sd === 1 ? `${sn}` : `${sn}/${sd}`;
}

export function factorial(n) {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

export function nPr(n, r) {
  let res = 1;
  for (let i = 0; i < r; i++) res *= (n - i);
  return res;
}

export function nCr(n, r) {
  if (r < 0 || r > n) return 0;
  r = Math.min(r, n - r);
  let num = 1;
  let den = 1;
  for (let i = 1; i <= r; i++) {
    num *= (n - r + i);
    den *= i;
  }
  return Math.round(num / den);
}

// Parse user math answers: accepts "3/8", "6/16", "0.375", "37.5%", "12", "-0.5"
export function parseNumericAnswer(raw) {
  if (raw == null) return null;
  const s = String(raw).trim().replace(/\s+/g, '');
  if (!s) return null;

  if (s.endsWith('%')) {
    const num = Number(s.slice(0, -1));
    return Number.isFinite(num) ? num / 100 : null;
  }
  if (s.includes('/')) {
    const parts = s.split('/');
    if (parts.length !== 2) return null;
    const a = Number(parts[0]);
    const b = Number(parts[1]);
    if (!Number.isFinite(a) || !Number.isFinite(b) || b === 0) return null;
    return a / b;
  }
  const num = Number(s);
  return Number.isFinite(num) ? num : null;
}

export function isClose(a, b, eps = 0.002) {
  return a != null && b != null && Math.abs(a - b) <= eps;
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Build unique multiple-choice options guaranteeing the correct answer is included
function buildOptions(correctLabel, distractors) {
  const set = new Set([correctLabel]);
  const list = [correctLabel];
  for (const d of distractors) {
    if (d && !set.has(d)) {
      set.add(d);
      list.push(d);
    }
    if (list.length === 4) break;
  }
  return shuffle(list);
}

// ---------- SVG Visual Builders for Quizzes ----------
function spinnerSVG(slices) {
  // slices: [{ color, label }]
  const n = slices.length;
  const cx = 65;
  const cy = 65;
  const r = 56;
  let paths = '';
  for (let i = 0; i < n; i++) {
    const a1 = (i * 2 * Math.PI) / n - Math.PI / 2;
    const a2 = ((i + 1) * 2 * Math.PI) / n - Math.PI / 2;
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const x2 = cx + r * Math.cos(a2);
    const y2 = cy + r * Math.sin(a2);
    const large = (a2 - a1) > Math.PI ? 1 : 0;
    const mid = (a1 + a2) / 2;
    const tx = cx + r * 0.62 * Math.cos(mid);
    const ty = cy + r * 0.62 * Math.sin(mid);
    paths += `<path d="M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${large},1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${slices[i].color}" stroke="#0f172a" stroke-width="2" />`;
    if (slices[i].label) {
      paths += `<text x="${tx.toFixed(1)}" y="${(ty + 4).toFixed(1)}" text-anchor="middle" fill="#fff" font-size="11" font-weight="800" font-family="Nunito,sans-serif">${slices[i].label}</text>`;
    }
  }
  return `<svg width="130" height="130" viewBox="0 0 130 130">${paths}<circle cx="${cx}" cy="${cy}" r="10" fill="#0f172a" stroke="#fff" stroke-width="2"/></svg>`;
}

function marblesHTML(groups) {
  // groups: [{ color, name, count }]
  const dots = [];
  for (const g of groups) {
    for (let i = 0; i < g.count; i++) {
      dots.push(`<span title="${g.name}" style="display:inline-block;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 32% 30%, #fff 0%, ${g.color} 45%, #0f172a 130%);border:2px solid rgba(255,255,255,0.5);margin:3px;"></span>`);
    }
  }
  return `<div style="display:flex;flex-wrap:wrap;justify-content:center;max-width:260px;background:rgba(255,255,255,0.08);border:2px solid rgba(255,255,255,0.2);border-radius:16px;padding:10px;">${dots.join('')}</div>`;
}

function vennSVG(labelA, labelB, onlyA, both, onlyB, outside) {
  return `
    <svg width="260" height="140" viewBox="0 0 260 140">
      <rect x="4" y="4" width="252" height="132" rx="14" fill="rgba(15,23,42,0.7)" stroke="rgba(255,255,255,0.25)" stroke-width="2" />
      <circle cx="96" cy="74" r="46" fill="rgba(0,162,255,0.35)" stroke="#38bdf8" stroke-width="2.5" />
      <circle cx="160" cy="74" r="46" fill="rgba(244,114,182,0.35)" stroke="#f472b6" stroke-width="2.5" />
      <text x="72" y="22" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="800">${labelA}</text>
      <text x="184" y="22" text-anchor="middle" fill="#f9a8d4" font-size="12" font-weight="800">${labelB}</text>
      <text x="74" y="79" text-anchor="middle" fill="#fff" font-size="16" font-weight="900">${onlyA}</text>
      <text x="128" y="79" text-anchor="middle" fill="#fde047" font-size="16" font-weight="900">${both}</text>
      <text x="182" y="79" text-anchor="middle" fill="#fff" font-size="16" font-weight="900">${onlyB}</text>
      <text x="234" y="124" text-anchor="end" fill="#cbd5e1" font-size="11" font-weight="700">Neither: ${outside}</text>
    </svg>
  `;
}

// =========================================================================
// 9 WORLDS DEFINITION (Grade 7 Basics -> Combinatorics -> Grade 11 Honors)
// =========================================================================

export const WORLDS = [
  // -----------------------------------------------------------------------
  // WORLD 1: GRADE 7 BASICS — PROBABILITY SCALE & LANGUAGE
  // -----------------------------------------------------------------------
  {
    id: 0,
    name: 'Chance Meadow',
    emoji: '🎡',
    grade: 'Grade 7 • Basics',
    shortTopic: 'Probability Scale, Fractions & Percentages',
    description: 'Learn how probability measures chance from 0 (Impossible) to 1 (Certain) on the Giant Spinner!',
    islandColor: 0x22c55e,
    trimColor: 0x86efac,
    accentColor: 0x00a2ff,
    npcName: 'Guide Nova',
    machineType: 'spinner',
    labTitle: 'Giant 3D Spinner Lab',
    lessons: [
      {
        title: 'What Is Probability?',
        html: `
          <p><strong>Probability</strong> is a number that tells you how likely an event is to happen — like landing on a rare Roblox prize or rolling a 6!</p>
          <p>Every probability lives on a number line from <strong>0</strong> to <strong>1</strong> (or <strong>0%</strong> to <strong>100%</strong>):</p>
          <div class="scale-visual"></div>
          <div class="scale-labels">
            <span>0 (0%)<br>Impossible</span>
            <span>0.25 (25%)<br>Unlikely</span>
            <span>0.5 (50%)<br>Equally Likely</span>
            <span>0.75 (75%)<br>Likely</span>
            <span>1 (100%)<br>Certain</span>
          </div>
          <div class="tip-box">💡 <strong>Golden Rule:</strong> A probability can NEVER be less than 0 and can NEVER be greater than 1 (or 100%)!</div>
        `
      },
      {
        title: 'Three Ways to Write Probability',
        html: `
          <p>You can write the exact same probability as a <strong>fraction</strong>, a <strong>decimal</strong>, or a <strong>percent</strong>:</p>
          <div class="formula-box">
            ${fracHTML(1, 2)} &nbsp;=&nbsp; 0.5 &nbsp;=&nbsp; 50% &nbsp;&nbsp;|&nbsp;&nbsp;
            ${fracHTML(1, 4)} &nbsp;=&nbsp; 0.25 &nbsp;=&nbsp; 25% &nbsp;&nbsp;|&nbsp;&nbsp;
            ${fracHTML(3, 4)} &nbsp;=&nbsp; 0.75 &nbsp;=&nbsp; 75%
          </div>
          <div class="example-box">
            <strong>Example:</strong> A spinner has <strong>8 equal slices</strong> and <strong>2 are Blue</strong>.<br>
            • Fraction: ${fracHTML(2, 8)} = ${fracHTML(1, 4)}<br>
            • Decimal: 1 ÷ 4 = <strong>0.25</strong><br>
            • Percent: 0.25 × 100 = <strong>25%</strong> (Unlikely!)
          </div>
        `
      },
      {
        title: 'Certain, Impossible & Fair Games',
        html: `
          <p>Quick check on key vocabulary you'll see in Grade 7 math:</p>
          <div class="example-box">
            • <strong>Impossible (0):</strong> Rolling a 7 on a normal 6-sided die.<br>
            • <strong>Equally Likely (0.5):</strong> Flipping Heads on a fair coin.<br>
            • <strong>Certain (1):</strong> Pulling a pink marble from a bag that ONLY has pink marbles.<br>
            • <strong>Fair:</strong> Every player or outcome has the exact same chance!
          </div>
          <div class="tip-box">🎡 Click <strong>"Try in 3D Lab"</strong> to spin the giant wheel on Chance Meadow and watch it live!</div>
        `
      }
    ],
    generateQuestions() {
      const qs = [];

      // Q1: Scale vocabulary
      const vocabPool = [
        { text: 'Rolling the number 8 on a standard 6-sided die (numbered 1 to 6)', ans: 'Impossible (0)', exp: 'A standard die only has numbers 1–6, so rolling 8 can never happen: P = 0.' },
        { text: 'Pulling a star token from a treasure chest filled ONLY with star tokens', ans: 'Certain (1)', exp: 'Every single token is a star, so you are 100% guaranteed to pull one: P = 1.' },
        { text: 'Landing on Heads when flipping a fair coin', ans: 'Equally Likely (0.5)', exp: 'There is 1 Head and 1 Tail, so both have an equal 1/2 = 50% chance.' },
        { text: 'Picking a green gumball from a jar with 9 green and 1 red gumball', ans: 'Likely (between 0.5 and 1)', exp: '9 out of 10 (90%) is much greater than 50%, so it is Likely (not quite Certain).' },
        { text: 'Winning a raffle when you bought 1 ticket out of 50 total tickets', ans: 'Unlikely (between 0 and 0.5)', exp: '1 out of 50 is 2%, which is greater than 0 but much less than 50% — Unlikely!' }
      ];
      const v1 = pick(vocabPool);
      qs.push({
        type: 'mc',
        prompt: `How would you describe the probability of: <em>${v1.text}</em>?`,
        options: buildOptions(v1.ans, ['Impossible (0)', 'Unlikely (between 0 and 0.5)', 'Equally Likely (0.5)', 'Likely (between 0.5 and 1)', 'Certain (1)']),
        answer: v1.ans,
        hint: 'Ask yourself: can it never happen (0), happen half the time (0.5), always happen (1), or somewhere in between?',
        explanation: v1.exp
      });

      // Q2: Valid probability value
      const badVals = pick([
        { bad: '1.25', reason: 'Probabilities can NEVER be greater than 1 (or 100%).' },
        { bad: '-0.2', reason: 'Probabilities can NEVER be negative (less than 0).' },
        { bad: '115%', reason: '115% is greater than 100% (1.0), which is impossible for a probability.' },
        { bad: '5/4', reason: '5/4 = 1.25, which is greater than 1!' }
      ]);
      qs.push({
        type: 'mc',
        prompt: 'Which of these numbers CANNOT be the probability of an event?',
        options: buildOptions(badVals.bad, ['0', '0.65', '3/8', '42%', '1']),
        answer: badVals.bad,
        hint: 'Remember the Golden Rule: every probability must be between 0 and 1 (0% to 100%).',
        explanation: `${badVals.bad} cannot be a probability. ${badVals.reason}`
      });

      // Q3: Visual Spinner fraction/percent
      const totalSlices = pick([4, 6, 8, 10]);
      const pinkCount = randInt(1, totalSlices - 1);
      const colors = [];
      for (let i = 0; i < totalSlices; i++) {
        colors.push({ color: i < pinkCount ? '#ec4899' : '#38bdf8', label: i < pinkCount ? 'P' : 'B' });
      }
      const simp = fracStr(pinkCount, totalSlices);
      const pct = Math.round((pinkCount / totalSlices) * 1000) / 10;
      qs.push({
        type: 'input',
        visual: spinnerSVG(colors),
        prompt: `Look at this fair spinner with <strong>${totalSlices} equal slices</strong> (${pinkCount} Pink, ${totalSlices - pinkCount} Blue). What is the probability of landing on <strong>Pink</strong>?`,
        answerValue: pinkCount / totalSlices,
        displayAnswer: `${simp} (${pct}%)`,
        hint: `Count the Pink slices (${pinkCount}) and divide by the total slices (${totalSlices}).`,
        explanation: `There are ${pinkCount} Pink slices out of ${totalSlices} equal slices: ${pinkCount}/${totalSlices} = ${simp} (${pct}%).`
      });

      // Q4: Converting fraction to percent
      const conv = pick([
        { f: '3/5', pct: '60%', val: 0.6, exp: '3 ÷ 5 = 0.6 = 60%.' },
        { f: '3/4', pct: '75%', val: 0.75, exp: '3 ÷ 4 = 0.75 = 75%.' },
        { f: '1/5', pct: '20%', val: 0.2, exp: '1 ÷ 5 = 0.2 = 20%.' },
        { f: '7/10', pct: '70%', val: 0.7, exp: '7 ÷ 10 = 0.7 = 70%.' },
        { f: '3/8', pct: '37.5%', val: 0.375, exp: '3 ÷ 8 = 0.375 = 37.5%.' }
      ]);
      qs.push({
        type: 'mc',
        prompt: `A Roblox loot box has a <strong>${conv.f}</strong> chance of dropping a Legendary Pet. What is that as a percentage?`,
        options: buildOptions(conv.pct, ['25%', '35%', '40%', '50%', '80%', '15%']),
        answer: conv.pct,
        hint: 'Divide the top number by the bottom number, then multiply by 100!',
        explanation: `${conv.f} = ${conv.exp}`
      });

      // Q5: Comparing likelihood
      qs.push({
        type: 'mc',
        prompt: 'Which event is the <strong>MOST likely</strong> to happen?',
        options: buildOptions('P(Event D) = 0.78', ['P(Event A) = 3/5', 'P(Event B) = 68%', 'P(Event C) = 0.72']),
        answer: 'P(Event D) = 0.78',
        hint: 'Convert all four options into decimals or percentages so you can compare them directly!',
        explanation: '3/5 = 0.60 (60%), 68% = 0.68, 0.72 = 72%, and 0.78 = 78%. The highest is 0.78!'
      });

      // Q6: Boss — Designing a fair game
      const bN = pick([6, 8, 12]);
      const half = bN / 2;
      qs.push({
        type: 'input',
        prompt: `🌟 <strong>Boss Question:</strong> You are building a fair spinner game with <strong>${bN} equal slices</strong>. How many slices should say "WIN" so the game is <strong>equally likely</strong> (50%) to win or lose?`,
        answerValue: half,
        displayAnswer: `${half}`,
        hint: 'Equally likely means 50%, or exactly half of the total slices!',
        explanation: `Half of ${bN} slices is ${bN} ÷ 2 = ${half} WIN slices (giving ${half}/${bN} = 1/2 = 50%).`
      });

      return qs;
    }
  },

  // -----------------------------------------------------------------------
  // WORLD 2: GRADE 7 — SAMPLE SPACE, SIMPLE PROBABILITY & COMPLEMENTS
  // -----------------------------------------------------------------------
  {
    id: 1,
    name: 'Gumball Plaza',
    emoji: '🍬',
    grade: 'Grade 7 • Core',
    shortTopic: 'Sample Space, P(E) & Complementary Events',
    description: 'Master Sample Space, the classic P(Event) formula, and the "NOT" shortcut at the Giant Gumball Machine!',
    islandColor: 0xf472b6,
    trimColor: 0xfbcfe8,
    accentColor: 0xfacc15,
    npcName: 'Chef Gumdrop',
    machineType: 'gumball',
    labTitle: '3D Gumball Dispenser Lab',
    lessons: [
      {
        title: 'Sample Space & Simple Probability',
        html: `
          <p>The <strong>Sample Space</strong> is the complete list of all possible outcomes.</p>
          <p>For a 6-sided die, the sample space is <strong>{1, 2, 3, 4, 5, 6}</strong> — 6 outcomes in total.</p>
          <div class="formula-box">
            P(Event) &nbsp;=&nbsp; ${fracHTML('Number of Favorable Outcomes', 'Total Possible Outcomes')}
          </div>
          <div class="example-box">
            <strong>Example:</strong> A jar has <strong>3 Red</strong>, <strong>5 Blue</strong>, and <strong>4 Yellow</strong> gumballs (12 total).<br>
            P(Red) = ${fracHTML(3, 12)} = <strong>${fracHTML(1, 4)}</strong> (always simplify fractions when you can!)
          </div>
        `
      },
      {
        title: 'Complementary Events: The "NOT" Rule',
        html: `
          <p>The <strong>complement</strong> of an event is everything that is <em>NOT</em> that event. Together, an event and its complement always add up to <strong>1 (100%)</strong>!</p>
          <div class="formula-box">
            P(not E) &nbsp;=&nbsp; 1 &minus; P(E)
          </div>
          <div class="example-box">
            <strong>Example:</strong> If the chance of rain today is <strong>30%</strong> (0.30), then:<br>
            P(no rain) = 100% − 30% = <strong>70%</strong> (0.70)!<br>
            If P(Purple marble) = ${fracHTML(2, 9)}, then P(NOT Purple) = 1 − ${fracHTML(2, 9)} = <strong>${fracHTML(7, 9)}</strong>.
          </div>
        `
      },
      {
        title: 'Watch Out for "OR" with Single Draws',
        html: `
          <p>When you pick <strong>ONE</strong> item from a jar and want "Red <strong>OR</strong> Yellow", just add the favorable counts together!</p>
          <div class="example-box">
            <strong>Example:</strong> 3 Red, 5 Blue, 4 Yellow (12 total).<br>
            P(Red or Yellow) = ${fracHTML('3 + 4', 12)} = <strong>${fracHTML(7, 12)}</strong>.
          </div>
          <div class="tip-box">🍬 Try the <strong>3D Gumball Lab</strong> to pop colorful marbles out of the machine and check your odds!</div>
        `
      }
    ],
    generateQuestions() {
      const qs = [];

      // Q1: Visual Gumball jar P(color)
      const r = randInt(2, 5);
      const b = randInt(2, 5);
      const y = randInt(2, 4);
      const tot = r + b + y;
      qs.push({
        type: 'input',
        visual: marblesHTML([
          { color: '#ef4444', name: 'Red', count: r },
          { color: '#3b82f6', name: 'Blue', count: b },
          { color: '#facc15', name: 'Yellow', count: y }
        ]),
        prompt: `A gumball machine holds <strong>${r} Red</strong>, <strong>${b} Blue</strong>, and <strong>${y} Yellow</strong> gumballs. If you get 1 random gumball, what is <strong>P(Blue)</strong>?`,
        answerValue: b / tot,
        displayAnswer: fracStr(b, tot),
        hint: `Total gumballs = ${r} + ${b} + ${y} = ${tot}. Put Blue (${b}) over the total (${tot}).`,
        explanation: `Total = ${tot}. There are ${b} Blue gumballs, so P(Blue) = ${b}/${tot} = ${fracStr(b, tot)}.`
      });

      // Q2: Complement (NOT)
      const g = randInt(3, 6);
      const p = randInt(2, 5);
      const o = randInt(1, 4);
      const t2 = g + p + o;
      const notG = p + o;
      qs.push({
        type: 'input',
        prompt: `A prize bag contains <strong>${g} Green</strong>, <strong>${p} Purple</strong>, and <strong>${o} Orange</strong> tokens. What is <strong>P(NOT Green)</strong>?`,
        answerValue: notG / t2,
        displayAnswer: fracStr(notG, t2),
        hint: `Either subtract P(Green) from 1, or count all tokens that aren't Green (${p} + ${o}) divided by ${t2}.`,
        explanation: `Total tokens = ${t2}. Tokens that are NOT Green = ${p} + ${o} = ${notG}. So P(NOT Green) = ${notG}/${t2} = ${fracStr(notG, t2)}.`
      });

      // Q3: Letter tiles (Sample Space)
      const wordPick = pick([
        { word: 'PROBABILITY', letter: 'B', count: 2, len: 11 },
        { word: 'ROBLOX', letter: 'O', count: 2, len: 6 },
        { word: 'MATHEMATICS', letter: 'M', count: 2, len: 11 },
        { word: 'BANANA', letter: 'A', count: 3, len: 6 }
      ]);
      qs.push({
        type: 'mc',
        prompt: `The letters of the word <strong>${wordPick.word}</strong> are put in a hat. You pick 1 letter at random. What is <strong>P(picking the letter "${wordPick.letter}")</strong>?`,
        options: buildOptions(fracStr(wordPick.count, wordPick.len), [
          fracStr(1, wordPick.len),
          fracStr(wordPick.count + 1, wordPick.len),
          fracStr(wordPick.len - wordPick.count, wordPick.len)
        ]),
        answer: fracStr(wordPick.count, wordPick.len),
        hint: `Count how many times "${wordPick.letter}" appears in ${wordPick.word}, then divide by ${wordPick.len} total letters.`,
        explanation: `"${wordPick.word}" has ${wordPick.len} letters, and "${wordPick.letter}" appears ${wordPick.count} times → ${wordPick.count}/${wordPick.len} = ${fracStr(wordPick.count, wordPick.len)}.`
      });

      // Q4: Standard Die multiple condition
      const dieCond = pick([
        { text: 'rolling an even number', fav: 3, list: '{2, 4, 6}' },
        { text: 'rolling a number greater than 4', fav: 2, list: '{5, 6}' },
        { text: 'rolling a number less than 5', fav: 4, list: '{1, 2, 3, 4}' },
        { text: 'rolling a prime number (2, 3, or 5)', fav: 3, list: '{2, 3, 5}' }
      ]);
      qs.push({
        type: 'input',
        prompt: `You roll a standard 6-sided number cube (1–6). What is the probability of <strong>${dieCond.text}</strong>?`,
        answerValue: dieCond.fav / 6,
        displayAnswer: fracStr(dieCond.fav, 6),
        hint: `List all numbers from 1 to 6 that match, then divide by 6.`,
        explanation: `The matching outcomes are ${dieCond.list} (${dieCond.fav} outcomes out of 6) → ${dieCond.fav}/6 = ${fracStr(dieCond.fav, 6)}.`
      });

      // Q5: Complement percentage
      const rainPct = pick([15, 22, 35, 64, 82]);
      const noRain = 100 - rainPct;
      qs.push({
        type: 'mc',
        prompt: `The weather forecast says there is a <strong>${rainPct}%</strong> chance of snow tomorrow. What is the probability that it will <strong>NOT</strong> snow?`,
        options: buildOptions(`${noRain}%`, [`${rainPct}%`, `${Math.max(5, noRain - 10)}%`, `${Math.min(99, noRain + 10)}%`]),
        answer: `${noRain}%`,
        hint: 'Use the complement rule: 100% − P(snow).',
        explanation: `P(no snow) = 100% − ${rainPct}% = ${noRain}%.`
      });

      // Q6: Boss — Reverse probability (find missing marbles)
      const knownRed = pick([3, 4, 5, 6]);
      const neededTotal = knownRed * 4;
      const otherMarbles = neededTotal - knownRed;
      qs.push({
        type: 'input',
        prompt: `🌟 <strong>Boss Question:</strong> A mystery jar contains <strong>${knownRed} Red</strong> gumballs and some Blue gumballs. If <strong>P(Red) = 1/4</strong>, how many <strong>Blue</strong> gumballs are in the jar?`,
        answerValue: otherMarbles,
        displayAnswer: `${otherMarbles}`,
        hint: `If ${knownRed} Red is 1/4 of the jar, first find the TOTAL gumballs (${knownRed} × 4), then subtract the ${knownRed} Red ones!`,
        explanation: `If ${knownRed} is 1/4 of the total, total = ${knownRed} × 4 = ${neededTotal}. Blue gumballs = ${neededTotal} − ${knownRed} = ${otherMarbles}.`
      });

      return qs;
    }
  },

  // -----------------------------------------------------------------------
  // WORLD 3: GRADE 7 — EXPERIMENTAL VS THEORETICAL & PREDICTIONS
  // -----------------------------------------------------------------------
  {
    id: 2,
    name: 'Dice Falls Lab',
    emoji: '🎲',
    grade: 'Grade 7 • Experiments',
    shortTopic: 'Experimental vs. Theoretical & Predictions',
    description: 'Launch 3D dice from the Dice Cannon and discover the Law of Large Numbers!',
    islandColor: 0x06b6d4,
    trimColor: 0x67e8f9,
    accentColor: 0xf97316,
    npcName: 'Dr. Cube',
    machineType: 'dice',
    labTitle: '3D Dice Cannon & Histogram Lab',
    lessons: [
      {
        title: 'Theoretical vs. Experimental Probability',
        html: `
          <p><strong>Theoretical Probability</strong> is what <em>SHOULD</em> happen based on math (before you even roll or spin).</p>
          <p><strong>Experimental Probability</strong> (Relative Frequency) is what <em>ACTUALLY</em> happened during real trials!</p>
          <div class="formula-box">
            Experimental P(E) &nbsp;=&nbsp; ${fracHTML('Times Event Actually Happened', 'Total Number of Trials')}
          </div>
          <div class="example-box">
            <strong>Example:</strong> Theoretically, P(Heads) = ${fracHTML(1, 2)} (50%).<br>
            If you flip a coin 10 times and get 7 Heads, your <strong>experimental</strong> probability is ${fracHTML(7, 10)} (70%).
          </div>
        `
      },
      {
        title: 'The Law of Large Numbers',
        html: `
          <p>If you only roll a die 6 times, you might not see every number once — randomness is bumpy in small samples!</p>
          <p>The <strong>Law of Large Numbers</strong> says: <em>the MORE trials you run (100, 1,000, 10,000...), the closer experimental probability gets to theoretical probability!</em></p>
          <div class="tip-box">🎲 Try firing <strong>100 dice</strong> in the 3D Dice Falls Lab and watch all 6 glowing 3D towers level out near 16.7%!</div>
        `
      },
      {
        title: 'Making Predictions from Probability',
        html: `
          <p>Once you know a probability, you can <strong>predict</strong> how many times an event will happen in many trials:</p>
          <div class="formula-box">
            Expected Count &nbsp;=&nbsp; Probability &times; Number of Trials
          </div>
          <div class="example-box">
            <strong>Example:</strong> A die has P(rolling a 6) = ${fracHTML(1, 6)}.<br>
            If you roll it <strong>120 times</strong>, about how many 6s should you expect?<br>
            ${fracHTML(1, 6)} × 120 = <strong>20 times</strong>!
          </div>
        `
      }
    ],
    generateQuestions() {
      const qs = [];

      // Q1: Experimental probability from table
      const trials = pick([20, 25, 40, 50]);
      const hits = randInt(4, Math.floor(trials * 0.45));
      qs.push({
        type: 'input',
        prompt: `Mia spun a custom Roblox wheel <strong>${trials} times</strong> and landed on "Gold Chest" <strong>${hits} times</strong>. What is her <strong>experimental probability</strong> of landing on Gold Chest?`,
        answerValue: hits / trials,
        displayAnswer: `${fracStr(hits, trials)} (${Math.round((hits / trials) * 100)}%)`,
        hint: `Divide the number of successes (${hits}) by the total trials (${trials}).`,
        explanation: `Experimental probability = successes / total trials = ${hits}/${trials} = ${fracStr(hits, trials)}.`
      });

      // Q2: Predicting expected count from theoretical
      const denom = pick([4, 5, 6, 8]);
      const num = randInt(1, denom - 1);
      const mult = pick([10, 20, 30, 40]);
      const nTrials = denom * mult;
      const expected = num * mult;
      qs.push({
        type: 'input',
        prompt: `A game spinner has a theoretical probability of <strong>${num}/${denom}</strong> of landing on Star. If you spin it <strong>${nTrials} times</strong>, about how many times should you expect to land on Star?`,
        answerValue: expected,
        displayAnswer: `${expected}`,
        hint: `Multiply the probability (${num}/${denom}) by the total spins (${nTrials}).`,
        explanation: `Expected Stars = (${num}/${denom}) × ${nTrials} = ${expected} times.`
      });

      // Q3: Law of Large Numbers concept
      qs.push({
        type: 'mc',
        prompt: 'Alex flipped a fair coin 10 times and got 8 Heads. Chloe flipped a fair coin 1,000 times. Whose experimental probability is <strong>more likely to be closer to 50%</strong>?',
        options: buildOptions('Chloe, because more trials bring experimental probability closer to theoretical', [
          'Alex, because smaller samples have less error',
          'Both will always be exactly 50%',
          'Neither — coin flips cannot be predicted'
        ]),
        answer: 'Chloe, because more trials bring experimental probability closer to theoretical',
        hint: 'Think about the Law of Large Numbers!',
        explanation: 'By the Law of Large Numbers, running many more trials smooths out lucky streaks and approaches the true theoretical probability (50%).'
      });

      // Q4: Experimental prediction from sample (quality control / survey)
      const sampleSize = pick([20, 25, 50]);
      const defective = pick([2, 3, 4]);
      const batch = sampleSize * pick([10, 20]);
      const pred = (defective / sampleSize) * batch;
      qs.push({
        type: 'input',
        prompt: `In a quality test of <strong>${sampleSize}</strong> gaming controllers, <strong>${defective}</strong> had a sticky button. Based on this experiment, how many sticky controllers would you expect in a shipment of <strong>${batch}</strong>?`,
        answerValue: pred,
        displayAnswer: `${pred}`,
        hint: `First find experimental probability (${defective}/${sampleSize}), then multiply by ${batch}.`,
        explanation: `(${defective}/${sampleSize}) × ${batch} = ${pred} controllers.`
      });

      // Q5: Compare experimental vs theoretical
      const rolls = 60;
      const gotSix = pick([15, 18, 6]);
      const theo = 10;
      const diffText = gotSix > theo ? 'Higher than theoretical' : 'Lower than theoretical';
      qs.push({
        type: 'mc',
        prompt: `You roll a fair 6-sided die <strong>${rolls} times</strong> and roll a "6" exactly <strong>${gotSix} times</strong>. How does your experimental result compare to the theoretical expectation (${theo} times)?`,
        options: buildOptions(diffText, [
          gotSix > theo ? 'Lower than theoretical' : 'Higher than theoretical',
          'Exactly equal to theoretical',
          'Impossible to compare'
        ]),
        answer: diffText,
        hint: `Theoretical expectation for 60 rolls is (1/6) × 60 = 10 sixes. Compare ${gotSix} to 10!`,
        explanation: `Theoretically you expect 10 sixes (16.7%), and ${gotSix} is ${gotSix > theo ? 'greater' : 'less'} than 10.`
      });

      // Q6: Boss — Detecting a biased / loaded die
      qs.push({
        type: 'mc',
        prompt: '🌟 <strong>Boss Question:</strong> A 4-sided spinner (A, B, C, D) is spun 400 times: A=102, B=98, C=104, D=96. Is this spinner likely <strong>fair</strong> or <strong>unfair</strong>?',
        options: buildOptions('Likely fair — all counts are very close to the expected 100 each', [
          'Unfair — a fair spinner must land on every letter exactly 100 times',
          'Unfair — C won more than 100 times',
          'Impossible to tell with 400 spins'
        ]),
        answer: 'Likely fair — all counts are very close to the expected 100 each',
        hint: 'In real experiments, fair outcomes hover CLOSE to theoretical (100), rarely hitting exact 100 every time!',
        explanation: 'Expected is 400 ÷ 4 = 100 per slice. Getting 96–104 across 400 spins is normal random variation for a fair spinner!'
      });

      return qs;
    }
  },

  // -----------------------------------------------------------------------
  // WORLD 4: GRADE 7/8 — COMPOUND EVENTS & FUNDAMENTAL COUNTING PRINCIPLE
  // -----------------------------------------------------------------------
  {
    id: 3,
    name: 'Twin Towers Arcade',
    emoji: '🕹️',
    grade: 'Grade 7/8 • Compound',
    shortTopic: 'Compound Events, Outcome Grids & Counting Principle',
    description: 'Flip coins and roll twin dice in the Neon Arcade to master 2-stage probability grids!',
    islandColor: 0x8b5cf6,
    trimColor: 0xc4b5fd,
    accentColor: 0x38bdf8,
    npcName: 'Arcade Lex',
    machineType: 'arcade',
    labTitle: 'Coin + Die Twin Machine Lab',
    lessons: [
      {
        title: 'Fundamental Counting Principle',
        html: `
          <p>When an experiment has <strong>two or more stages</strong> (a <strong>compound event</strong>), how many total outcomes are there?</p>
          <p>Multiply the number of choices at each stage!</p>
          <div class="formula-box">
            Total Outcomes &nbsp;=&nbsp; (Choices in Stage 1) &times; (Choices in Stage 2) &times; ...
          </div>
          <div class="example-box">
            <strong>Example:</strong> You customize a Roblox avatar with <strong>4 hats</strong>, <strong>5 shirts</strong>, and <strong>3 pets</strong>.<br>
            Total unique outfits = 4 × 5 × 3 = <strong>60 outfits</strong>!
          </div>
        `
      },
      {
        title: 'Sample Space Grids (Tables)',
        html: `
          <p>A <strong>2D grid</strong> makes compound events super easy to see! Flip a coin (H, T) and roll a 6-sided die (1–6) → 2 × 6 = <strong>12 outcomes</strong>:</p>
          <table class="prob-table" style="margin:10px auto;">
            <tr><th></th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr>
            <tr><th>H</th><td>H1</td><td>H2</td><td>H3</td><td>H4</td><td>H5</td><td>H6</td></tr>
            <tr><th>T</th><td>T1</td><td>T2</td><td>T3</td><td>T4</td><td>T5</td><td>T6</td></tr>
          </table>
          <p>P(Heads AND even number) = {H2, H4, H6} = ${fracHTML(3, 12)} = <strong>${fracHTML(1, 4)}</strong>!</p>
        `
      },
      {
        title: 'Two Dice Magic: Why 7 Is the King!',
        html: `
          <p>When you roll <strong>two 6-sided dice</strong>, there are <strong>6 × 6 = 36</strong> equally likely pairs!</p>
          <div class="example-box">
            • Sum = 2: only (1,1) → ${fracHTML(1, 36)}<br>
            • Sum = 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) → ${fracHTML(6, 36)} = <strong>${fracHTML(1, 6)}</strong> (most common sum!)<br>
            • Doubles: (1,1), (2,2), (3,3), (4,4), (5,5), (6,6) → ${fracHTML(6, 36)} = <strong>${fracHTML(1, 6)}</strong>
          </div>
        `
      }
    ],
    generateQuestions() {
      const qs = [];

      // Q1: Fundamental Counting Principle
      const a = randInt(3, 6);
      const b = randInt(3, 5);
      const c = randInt(2, 4);
      qs.push({
        type: 'input',
        prompt: `A boba shop offers <strong>${a} tea flavors</strong>, <strong>${b} sweetness levels</strong>, and <strong>${c} toppings</strong>. How many different 1-topping drinks can you order?`,
        answerValue: a * b * c,
        displayAnswer: `${a * b * c}`,
        hint: `Use the Fundamental Counting Principle: multiply ${a} × ${b} × ${c}!`,
        explanation: `${a} × ${b} × ${c} = ${a * b * c} possible drink combinations.`
      });

      // Q2: Two coins
      const coinQ = pick([
        { text: 'getting 2 Heads (HH)', fav: 1, exp: 'Sample space = {HH, HT, TH, TT}. Only HH works → 1/4.' },
        { text: 'getting at least 1 Head', fav: 3, exp: 'Sample space = {HH, HT, TH, TT}. Three outcomes have a Head (HH, HT, TH) → 3/4.' },
        { text: 'getting 1 Head and 1 Tail (in any order)', fav: 2, exp: 'Sample space = {HH, HT, TH, TT}. Both HT and TH work → 2/4 = 1/2.' }
      ]);
      qs.push({
        type: 'input',
        prompt: `You flip <strong>two fair coins</strong> at the same time. What is the probability of <strong>${coinQ.text}</strong>?`,
        answerValue: coinQ.fav / 4,
        displayAnswer: fracStr(coinQ.fav, 4),
        hint: 'List all 4 pairs: HH, HT, TH, TT. Remember HT and TH are different outcomes!',
        explanation: coinQ.exp
      });

      // Q3: Coin + 6-sided Die
      const cd = pick([
        { text: 'Tails AND a number greater than 4', fav: 2, list: 'T5, T6' },
        { text: 'Heads AND an odd number', fav: 3, list: 'H1, H3, H5' },
        { text: 'Tails AND a 6', fav: 1, list: 'T6' }
      ]);
      qs.push({
        type: 'input',
        prompt: `You flip a fair coin and roll a 6-sided die (12 total outcomes). What is <strong>P(${cd.text})</strong>?`,
        answerValue: cd.fav / 12,
        displayAnswer: fracStr(cd.fav, 12),
        hint: `Total outcomes = 2 × 6 = 12. Count how many pairs match "${cd.text}".`,
        explanation: `Matching outcomes: ${cd.list} (${cd.fav} out of 12) → ${cd.fav}/12 = ${fracStr(cd.fav, 12)}.`
      });

      // Q4: Sum of two 6-sided dice
      const sumTarget = pick([
        { sum: 7, ways: 6, pairs: '(1,6),(2,5),(3,4),(4,3),(5,2),(6,1)' },
        { sum: 8, ways: 5, pairs: '(2,6),(3,5),(4,4),(5,3),(6,2)' },
        { sum: 9, ways: 4, pairs: '(3,6),(4,5),(5,4),(6,3)' },
        { sum: 10, ways: 3, pairs: '(4,6),(5,5),(6,4)' },
        { sum: 5, ways: 4, pairs: '(1,4),(2,3),(3,2),(4,1)' }
      ]);
      qs.push({
        type: 'input',
        prompt: `You roll <strong>two standard 6-sided dice</strong> (36 possible pairs). What is the probability that the <strong>sum is ${sumTarget.sum}</strong>?`,
        answerValue: sumTarget.ways / 36,
        displayAnswer: fracStr(sumTarget.ways, 36),
        hint: `List every ordered pair (first die, second die) that adds up to ${sumTarget.sum}, then divide by 36.`,
        explanation: `Pairs summing to ${sumTarget.sum}: ${sumTarget.pairs} → ${sumTarget.ways}/36 = ${fracStr(sumTarget.ways, 36)}.`
      });

      // Q5: 3 coins sample space
      qs.push({
        type: 'mc',
        prompt: 'You flip <strong>3 fair coins</strong> in a row. How many total outcomes are in the sample space, and what is <strong>P(all 3 Heads)</strong>?',
        options: buildOptions('8 outcomes; P = 1/8', ['6 outcomes; P = 1/6', '8 outcomes; P = 3/8', '9 outcomes; P = 1/9']),
        answer: '8 outcomes; P = 1/8',
        hint: 'Each coin has 2 outcomes: 2 × 2 × 2 = ?',
        explanation: '2 × 2 × 2 = 8 equally likely outcomes (HHH, HHT, HTH, HTT, THH, THT, TTH, TTT). Only HHH is all Heads → 1/8.'
      });

      // Q6: Boss — Two dice sum >= 10
      qs.push({
        type: 'input',
        prompt: '🌟 <strong>Boss Question:</strong> You roll two 6-sided dice. What is the probability of rolling a <strong>sum of 10 or greater</strong>?',
        answerValue: 6 / 36,
        displayAnswer: '1/6 (6/36)',
        hint: 'Count pairs for Sum=10 (3 ways), Sum=11 (2 ways), and Sum=12 (1 way), then divide by 36!',
        explanation: 'Sum 10: (4,6),(5,5),(6,4) [3]. Sum 11: (5,6),(6,5) [2]. Sum 12: (6,6) [1]. Total = 6/36 = 1/6!'
      });

      return qs;
    }
  },

  // -----------------------------------------------------------------------
  // WORLD 5: GRADE 8 — INDEPENDENT, DEPENDENT & TREE DIAGRAMS
  // -----------------------------------------------------------------------
  {
    id: 4,
    name: 'Treehouse Trails',
    emoji: '🌳',
    grade: 'Grade 8 • Trees & Chains',
    shortTopic: 'Independent vs. Dependent Events & Tree Diagrams',
    description: 'Climb the 3D Probability Tree! Learn why "without replacement" changes the odds!',
    islandColor: 0x10b981,
    trimColor: 0xa7f3d0,
    accentColor: 0xf59e0b,
    npcName: 'Ranger Twig',
    machineType: 'tree',
    labTitle: '3D With vs. Without Replacement Lab',
    lessons: [
      {
        title: 'Independent Events (Multiply Across!)',
        html: `
          <p>Two events are <strong>Independent</strong> when the first result does NOT affect the second (e.g., spinning a wheel twice, or drawing a marble and <strong>putting it back</strong>).</p>
          <div class="formula-box">
            P(A and B) &nbsp;=&nbsp; P(A) &times; P(B)
          </div>
          <div class="example-box">
            <strong>Example:</strong> Flip a coin AND roll a die.<br>
            P(Heads and 6) = ${fracHTML(1, 2)} × ${fracHTML(1, 6)} = <strong>${fracHTML(1, 12)}</strong>.
          </div>
        `
      },
      {
        title: 'Dependent Events (Without Replacement!)',
        html: `
          <p>Events are <strong>Dependent</strong> when the first outcome CHANGES the second — like drawing a card or marble and <strong>keeping it out</strong>!</p>
          <div class="formula-box">
            P(A then B) &nbsp;=&nbsp; P(A) &times; P(B after A happened)
          </div>
          <div class="example-box">
            <strong>Example:</strong> A bag has <strong>4 Gold</strong> and <strong>6 Silver</strong> coins (10 total). You draw 2 <strong>without replacement</strong>.<br>
            • 1st Gold: ${fracHTML(4, 10)}<br>
            • 2nd Gold (only 3 Gold and 9 total left!): ${fracHTML(3, 9)}<br>
            • P(Gold, then Gold) = ${fracHTML(4, 10)} × ${fracHTML(3, 9)} = ${fracHTML(12, 90)} = <strong>${fracHTML(2, 15)}</strong>!
          </div>
        `
      },
      {
        title: 'Tree Diagrams & the "At Least One" Shortcut',
        html: `
          <p>In a <strong>Probability Tree</strong>: <em>multiply</em> along a branch to find an "AND" path, and <em>add</em> different branches that match your goal!</p>
          <div class="tip-box">
            ⚡ <strong>Pro Trick for "At Least One":</strong><br>
            Instead of adding lots of branches, use the complement!<br>
            <strong>P(at least one success) = 1 − P(NO successes at all)</strong><br>
            Example: Roll a die twice. P(at least one 6) = 1 − (${fracHTML(5, 6)} × ${fracHTML(5, 6)}) = 1 − ${fracHTML(25, 36)} = <strong>${fracHTML(11, 36)}</strong>!
          </div>
        `
      }
    ],
    generateQuestions() {
      const qs = [];

      // Q1: Independent vs Dependent classification
      const depCase = pick([
        { text: 'Drawing a marble from a bag, keeping it on the table, then drawing a second marble', ans: 'Dependent', exp: 'Because you do not put the first marble back, the total count and chances change for the second draw!' },
        { text: 'Rolling a 6-sided die and then flipping a coin', ans: 'Independent', exp: 'The die roll has zero effect on the coin flip.' },
        { text: 'Picking a sock from a dark drawer, putting it on, and picking a second sock', ans: 'Dependent', exp: 'Once you put on the first sock, there is 1 fewer sock left in the drawer!' }
      ]);
      qs.push({
        type: 'mc',
        prompt: `Are these two events <strong>Independent</strong> or <strong>Dependent</strong>?<br><em>"${depCase.text}"</em>`,
        options: ['Independent', 'Dependent'],
        answer: depCase.ans,
        hint: 'Ask: does the first action change the pool of remaining choices for the second action?',
        explanation: depCase.exp
      });

      // Q2: Independent multiplication
      const p1 = pick([0.6, 0.7, 0.8]);
      const p2 = pick([0.5, 0.4, 0.8]);
      const prod = Math.round(p1 * p2 * 100) / 100;
      qs.push({
        type: 'input',
        prompt: `At basketball practice, Maya makes a free throw <strong>${Math.round(p1 * 100)}%</strong> of the time, and Zara makes hers <strong>${Math.round(p2 * 100)}%</strong> of the time (independently). What is the probability that <strong>BOTH</strong> make their shots?`,
        answerValue: prod,
        displayAnswer: `${Math.round(prod * 100)}% (${prod})`,
        hint: `Multiply the two decimals: ${p1} × ${p2}.`,
        explanation: `Independent events → P(both) = ${p1} × ${p2} = ${prod} = ${Math.round(prod * 100)}%.`
      });

      // Q3: Dependent — two of the same color WITHOUT replacement
      const r = randInt(3, 5);
      const b = randInt(3, 5);
      const tot = r + b;
      const num = r * (r - 1);
      const den = tot * (tot - 1);
      qs.push({
        type: 'input',
        prompt: `A pouch has <strong>${r} Ruby gems</strong> and <strong>${b} Sapphire gems</strong> (${tot} total). You pull 2 gems one after another <strong>WITHOUT replacement</strong>. What is <strong>P(Ruby, then Ruby)</strong>?`,
        answerValue: num / den,
        displayAnswer: fracStr(num, den),
        hint: `1st draw: ${r}/${tot}. After keeping a Ruby, there are ${r - 1} Rubies left out of ${tot - 1} total! Multiply them.`,
        explanation: `(${r}/${tot}) × (${r - 1}/${tot - 1}) = ${num}/${den} = ${fracStr(num, den)}.`
      });

      // Q4: Dependent — different order (A then B)
      const g = randInt(2, 4);
      const y = randInt(3, 5);
      const tot2 = g + y;
      const n2 = g * y;
      const d2 = tot2 * (tot2 - 1);
      qs.push({
        type: 'input',
        prompt: `A candy box has <strong>${g} Grape</strong> and <strong>${y} Lemon</strong> chews. You eat 1, then pick a 2nd without looking. What is <strong>P(Grape first, THEN Lemon second)</strong>?`,
        answerValue: n2 / d2,
        displayAnswer: fracStr(n2, d2),
        hint: `1st pick Grape: ${g}/${tot2}. Now ${tot2 - 1} candies remain, and ALL ${y} Lemon are still inside!`,
        explanation: `P(Grape then Lemon) = (${g}/${tot2}) × (${y}/${tot2 - 1}) = ${n2}/${d2} = ${fracStr(n2, d2)}.`
      });

      // Q5: Tree Diagram multi-branch (Rain -> Late)
      qs.push({
        type: 'input',
        prompt: 'A weather tree shows a <strong>40% (0.4)</strong> chance of rain. If it rains, the school bus is late <strong>50% (0.5)</strong> of the time. If it does NOT rain (0.6), the bus is late <strong>10% (0.1)</strong> of the time. What is the total probability the bus is late?',
        answerValue: 0.26,
        displayAnswer: '0.26 (26%)',
        hint: 'Add the two "Late" tree branches: P(Rain & Late) + P(No Rain & Late) = (0.4 × 0.5) + (0.6 × 0.1).',
        explanation: 'Branch 1 (Rain & Late) = 0.4 × 0.5 = 0.20. Branch 2 (No Rain & Late) = 0.6 × 0.1 = 0.06. Total = 0.20 + 0.06 = 0.26 (26%).'
      });

      // Q6: Boss — "At least one" complement trick
      const k = pick([2, 3]);
      const pMiss = 0.5;
      const pNone = Math.pow(pMiss, k);
      const pAtLeast = 1 - pNone;
      qs.push({
        type: 'input',
        prompt: `🌟 <strong>Boss Question:</strong> You open <strong>${k} mystery capsules</strong>, and each capsule independently has a <strong>1/2</strong> chance of holding a Rare Sticker. What is the probability of getting <strong>AT LEAST ONE</strong> Rare Sticker?`,
        answerValue: pAtLeast,
        displayAnswer: fracStr(Math.pow(2, k) - 1, Math.pow(2, k)),
        hint: `Use the shortcut: 1 − P(NO rare stickers at all) = 1 − (1/2)^${k}!`,
        explanation: `P(zero rare stickers) = (1/2)^${k} = 1/${Math.pow(2, k)}. So P(at least one) = 1 − 1/${Math.pow(2, k)} = ${Math.pow(2, k) - 1}/${Math.pow(2, k)}.`
      });

      return qs;
    }
  },

  // -----------------------------------------------------------------------
  // WORLD 6: GRADE 8/9 — VENN DIAGRAMS, ADDITION RULE & TWO-WAY TABLES
  // -----------------------------------------------------------------------
  {
    id: 5,
    name: 'Venn Vault',
    emoji: '💎',
    grade: 'Grade 8/9 • Sets & Overlap',
    shortTopic: 'Venn Diagrams, Addition Rule & Two-Way Tables',
    description: 'Decode overlapping neon crystal rings and master the Addition Rule & Two-Way Tables!',
    islandColor: 0x6366f1,
    trimColor: 0xa5b4fc,
    accentColor: 0xec4899,
    npcName: 'Crystal Ada',
    machineType: 'venn',
    labTitle: '3D Holographic Venn Sorter Lab',
    lessons: [
      {
        title: 'Mutually Exclusive vs. Overlapping Events',
        html: `
          <p><strong>Mutually Exclusive (Disjoint)</strong> events CANNOT happen at the same time (e.g., rolling a 2 AND rolling a 5 on one die).</p>
          <p><strong>Overlapping</strong> events CAN happen together (e.g., a student who plays Soccer <strong>AND</strong> plays Roblox!).</p>
          <div class="formula-box">
            P(A or B) &nbsp;=&nbsp; P(A) + P(B) &minus; P(A and B)
          </div>
          <div class="tip-box">💎 Why subtract <strong>P(A and B)</strong>? Because the overlap in the middle of a Venn diagram gets counted TWICE when you add A + B!</div>
        `
      },
      {
        title: 'Reading Venn Diagrams Like a Pro',
        html: `
          <p>Watch out for the word <strong>"ONLY"</strong> vs. total inside the circle!</p>
          <div style="text-align:center;margin:8px 0;">${vennSVG('Art', 'Music', 12, 8, 10, 10)}</div>
          <div class="example-box">
            Total students = 12 + 8 + 10 + 10 = <strong>40</strong>.<br>
            • Total in Art = 12 + 8 = <strong>20</strong><br>
            • Art AND Music (overlap) = <strong>8</strong> → P = ${fracHTML(8, 40)} = ${fracHTML(1, 5)}<br>
            • Art OR Music = 12 + 8 + 10 = <strong>30</strong> → P = ${fracHTML(30, 40)} = ${fracHTML(3, 4)}
          </div>
        `
      },
      {
        title: 'Two-Way Frequency Tables',
        html: `
          <p>Two-way tables organize two categories in rows and columns. Always check the <strong>Grand Total</strong> in the bottom-right corner!</p>
          <table class="prob-table" style="margin:8px auto;">
            <tr><th></th><th>Cats</th><th>Dogs</th><th>Total</th></tr>
            <tr><th>Grade 7</th><td>14</td><td>16</td><td>30</td></tr>
            <tr><th>Grade 8</th><td>11</td><td>19</td><td>30</td></tr>
            <tr><th>Total</th><td>25</td><td>35</td><td><strong>60</strong></td></tr>
          </table>
          <p>P(Grade 7 AND Dogs) = ${fracHTML(16, 60)} = <strong>${fracHTML(4, 15)}</strong>.</p>
        `
      }
    ],
    generateQuestions() {
      const qs = [];

      // Q1: Visual Venn diagram P(A or B)
      const onlyA = randInt(6, 14);
      const both = randInt(4, 9);
      const onlyB = randInt(6, 14);
      const outside = randInt(3, 10);
      const tot = onlyA + both + onlyB + outside;
      const union = onlyA + both + onlyB;
      qs.push({
        type: 'input',
        visual: vennSVG('Coding', 'Sports', onlyA, both, onlyB, outside),
        prompt: `This Venn diagram shows <strong>${tot}</strong> middle-school students. If 1 student is picked at random, what is <strong>P(Coding OR Sports)</strong>?`,
        answerValue: union / tot,
        displayAnswer: fracStr(union, tot),
        hint: `Add the three numbers inside the two circles (${onlyA} + ${both} + ${onlyB}) and divide by ${tot}!`,
        explanation: `Students in Coding or Sports = ${onlyA} + ${both} + ${onlyB} = ${union} out of ${tot} → ${fracStr(union, tot)}.`
      });

      // Q2: Addition Rule formula directly
      const pA = pick([0.4, 0.5, 0.6]);
      const pB = pick([0.3, 0.4, 0.5]);
      const pAB = pick([0.1, 0.15, 0.2]);
      const ansUnion = Math.round((pA + pB - pAB) * 100) / 100;
      qs.push({
        type: 'input',
        prompt: `In a survey, <strong>P(likes Pizza) = ${pA}</strong>, <strong>P(likes Tacos) = ${pB}</strong>, and <strong>P(likes BOTH) = ${pAB}</strong>. Using the Addition Rule, what is <strong>P(Pizza OR Tacos)</strong>?`,
        answerValue: ansUnion,
        displayAnswer: `${ansUnion} (${Math.round(ansUnion * 100)}%)`,
        hint: `P(A or B) = P(A) + P(B) − P(A and B) = ${pA} + ${pB} − ${pAB}.`,
        explanation: `${pA} + ${pB} − ${pAB} = ${ansUnion}. Subtracting ${pAB} avoids double-counting people who like both!`
      });

      // Q3: Playing card overlapping event (Red OR King, etc.)
      qs.push({
        type: 'input',
        prompt: 'You draw 1 card from a standard 52-card deck (26 Red cards, 4 Kings, and 2 Red Kings). What is <strong>P(Red OR King)</strong>?',
        answerValue: 28 / 52,
        displayAnswer: '7/13 (28/52)',
        hint: 'Add 26 Red + 4 Kings, then subtract the 2 Red Kings that got counted twice!',
        explanation: '(26 + 4 − 2) / 52 = 28/52 = 7/13!'
      });

      // Q4: Mutually exclusive check
      qs.push({
        type: 'mc',
        prompt: 'Which pair of events from rolling ONE 6-sided die is <strong>Mutually Exclusive</strong>?',
        options: buildOptions('Rolling an Even number AND rolling an Odd number', [
          'Rolling an Even number AND rolling a number > 3',
          'Rolling a Prime number AND rolling an Odd number',
          'Rolling a number < 4 AND rolling an Even number'
        ]),
        answer: 'Rolling an Even number AND rolling an Odd number',
        hint: 'Mutually exclusive means ZERO overlap — no single roll can satisfy both!',
        explanation: 'No number is both even and odd, so {2,4,6} and {1,3,5} have zero overlap!'
      });

      // Q5: Two-Way Table
      const c1 = randInt(8, 16);
      const c2 = randInt(8, 16);
      const c3 = randInt(8, 16);
      const c4 = randInt(8, 16);
      const gt = c1 + c2 + c3 + c4;
      const tableHTML = `
        <table class="prob-table">
          <tr><th></th><th>Sci-Fi</th><th>Comedy</th><th>Total</th></tr>
          <tr><th>7th Grade</th><td>${c1}</td><td>${c2}</td><td>${c1 + c2}</td></tr>
          <tr><th>8th Grade</th><td>${c3}</td><td>${c4}</td><td>${c3 + c4}</td></tr>
          <tr><th>Total</th><td>${c1 + c3}</td><td>${c2 + c4}</td><td><strong>${gt}</strong></td></tr>
        </table>`;
      qs.push({
        type: 'input',
        visual: tableHTML,
        prompt: `From this movie-night table of <strong>${gt}</strong> students, 1 student is chosen at random. What is <strong>P(8th Grade AND Sci-Fi)</strong>?`,
        answerValue: c3 / gt,
        displayAnswer: fracStr(c3, gt),
        hint: `Find the cell where the "8th Grade" row meets the "Sci-Fi" column (${c3}), then divide by the Grand Total (${gt}).`,
        explanation: `There are ${c3} 8th graders who chose Sci-Fi out of ${gt} students total → ${c3}/${gt} = ${fracStr(c3, gt)}.`
      });

      // Q6: Boss — Finding hidden overlap from totals
      const totKids = 30;
      const piano = 18;
      const chess = 16;
      const neither = 4;
      const overlap = (piano + chess) - (totKids - neither); // 34 - 26 = 8
      qs.push({
        type: 'input',
        prompt: `🌟 <strong>Boss Question:</strong> In a club of <strong>${totKids} kids</strong>, <strong>${piano}</strong> play Piano, <strong>${chess}</strong> play Chess, and <strong>${neither}</strong> play neither. How many kids play <strong>BOTH</strong> Piano and Chess?`,
        answerValue: overlap,
        displayAnswer: `${overlap}`,
        hint: `First find how many play at least one (${totKids} − ${neither} = ${totKids - neither}). Compare that to ${piano} + ${chess} = ${piano + chess}!`,
        explanation: `${totKids} − ${neither} = ${totKids - neither} kids play Piano or Chess. Since ${piano} + ${chess} = ${piano + chess}, the extra ${piano + chess} − ${totKids - neither} = ${overlap} kids must be in BOTH!`
      });

      return qs;
    }
  },

  // -----------------------------------------------------------------------
  // WORLD 7: GRADE 8/9 — FACTORIALS, PERMUTATIONS & COMBINATIONS
  // (Taught BEFORE Conditional/Bayes and Binomial Probability!)
  // -----------------------------------------------------------------------
  {
    id: 6,
    name: 'Combo Fortress',
    emoji: '🔐',
    grade: 'Grade 8/9 • Counting',
    shortTopic: 'Factorials, Permutations (nPr) & Combinations (nCr)',
    description: 'Unlock the 3D Neon Vault! Master Factorials, Permutations (order matters) & Combinations (order doesn’t matter) before tackling advanced odds!',
    islandColor: 0xf97316,
    trimColor: 0xfed7aa,
    accentColor: 0x38bdf8,
    npcName: 'Architect Pascal',
    machineType: 'combo',
    labTitle: '3D Permutations vs. Combinations Vault',
    lessons: [
      {
        title: 'Factorials (n!) — Lining Things Up',
        html: `
          <p>Before you calculate complex probabilities, you need a fast way to count arrangements! A <strong>factorial</strong> written <strong>n!</strong> means multiplying a whole number by every positive whole number below it:</p>
          <div class="formula-box">
            4! &nbsp;=&nbsp; 4 &times; 3 &times; 2 &times; 1 &nbsp;=&nbsp; 24 &nbsp;&nbsp;|&nbsp;&nbsp; 5! &nbsp;=&nbsp; 5 &times; 4 &times; 3 &times; 2 &times; 1 &nbsp;=&nbsp; 120
          </div>
          <div class="example-box">
            <strong>Example:</strong> How many ways can you line up <strong>4 different Roblox pets</strong> on a shelf?<br>
            • 1st spot: 4 choices • 2nd spot: 3 left • 3rd spot: 2 left • 4th spot: 1 left<br>
            Total arrangements = 4! = <strong>24 ways</strong>!
          </div>
          <div class="tip-box">🔐 Fun fact: by definition, <strong>0! = 1</strong> (there is 1 way to arrange zero items!).</div>
        `
      },
      {
        title: 'Permutations (nPr) — When ORDER Matters!',
        html: `
          <p>Use a <strong>Permutation</strong> when choosing <strong>r</strong> items out of <strong>n</strong> and <strong>ORDER MATTERS</strong> (like 1st/2nd/3rd medals, locker PINs, or President/VP):</p>
          <div class="formula-box">
            <sub>n</sub>P<sub>r</sub> &nbsp;=&nbsp; ${fracHTML('n!', '(n &minus; r)!')}
          </div>
          <div class="example-box">
            <strong>Example:</strong> 5 friends race an Obby. How many ways to award <strong>Gold, Silver, and Bronze</strong> (3 spots)?<br>
            • 1st: 5 choices × 2nd: 4 choices × 3rd: 3 choices = <strong>60 ways</strong>!<br>
            (Notice: {Maya 1st, Leo 2nd} is DIFFERENT from {Leo 1st, Maya 2nd}!)
          </div>
        `
      },
      {
        title: 'Combinations (nCr) — When ORDER Does NOT Matter!',
        html: `
          <p>Use a <strong>Combination</strong> ("<em>n choose r</em>") when picking a group where <strong>ORDER DOES NOT MATTER</strong> (pizza toppings, a squad of 3 players, picking 2 cards at once).</p>
          <p>Why is <sub>n</sub>C<sub>r</sub> smaller than <sub>n</sub>P<sub>r</sub>? Because we <strong>divide by r!</strong> to erase duplicate orderings of the exact same group!</p>
          <div class="formula-box">
            <sub>n</sub>C<sub>r</sub> &nbsp;=&nbsp; ${fracHTML('<sub>n</sub>P<sub>r</sub>', 'r!')} &nbsp;=&nbsp; ${fracHTML('n!', 'r! (n &minus; r)!')}
          </div>
          <div class="example-box">
            <strong>Example:</strong> Pick <strong>3 toppings</strong> from <strong>5 choices</strong>:<br>
            <sub>5</sub>C<sub>3</sub> = ${fracHTML('5 × 4 × 3', '3 × 2 × 1')} = ${fracHTML(60, 6)} = <strong>10 combinations</strong>!<br>
            <strong>Why this matters for probability:</strong> Counting combinations lets you find odds like P(grabbing 2 Gold gems out of 6) = ${fracHTML('<sub>4</sub>C<sub>2</sub>', '<sub>6</sub>C<sub>2</sub>')} AND powers Binomial Probability on World 9!
          </div>
        `
      }
    ],
    generateQuestions() {
      const qs = [];

      // Q1: Factorial warm-up
      const nf = pick([4, 5]);
      const ansF = factorial(nf);
      qs.push({
        type: 'input',
        prompt: `You want to arrange <strong>${nf} different trophies</strong> in a row on a shelf. How many different orders are possible? (Compute <strong>${nf}!</strong>)`,
        answerValue: ansF,
        displayAnswer: `${ansF}`,
        hint: `Multiply every whole number from ${nf} down to 1!`,
        explanation: `${nf}! = ${nf === 4 ? '4 × 3 × 2 × 1' : '5 × 4 × 3 × 2 × 1'} = ${ansF} arrangements.`
      });

      // Q2: Distinguish Permutation vs Combination
      const scenario = pick([
        {
          prompt: 'Which situation is a <strong>Combination (<sub>n</sub>C<sub>r</sub>)</strong> where order does NOT matter?',
          ans: 'Choosing 3 friends from 8 to form a Roblox squad',
          others: [
            'Awarding 1st, 2nd, and 3rd place ribbons in a race',
            'Setting a 3-digit vault code with no repeated digits',
            'Electing a Captain and a Co-Captain from a team'
          ],
          exp: 'A squad of {Mia, Zara, Leo} is the exact same team regardless of the order picked — so use Combinations!'
        },
        {
          prompt: 'Which situation is a <strong>Permutation (<sub>n</sub>P<sub>r</sub>)</strong> where ORDER MATTERS?',
          ans: 'Assigning Gold, Silver, and Bronze medals to 6 swimmers',
          others: [
            'Picking 3 pizza toppings out of 7 choices',
            'Drawing a hand of 5 playing cards from a deck',
            'Selecting 2 books from a shelf to pack in your backpack'
          ],
          exp: 'Winning Gold vs. Silver vs. Bronze depends on exact finish order — so order matters (Permutation)!'
        }
      ]);
      qs.push({
        type: 'mc',
        prompt: scenario.prompt,
        options: buildOptions(scenario.ans, scenario.others),
        answer: scenario.ans,
        hint: 'Ask yourself: if I swap two picked items, does it create a NEW result (Permutation) or the SAME group (Combination)?',
        explanation: scenario.exp
      });

      // Q3: Permutation calculation
      const np = pick([5, 6, 7]);
      const rp = pick([2, 3]);
      const ansP = nPr(np, rp);
      qs.push({
        type: 'input',
        prompt: `A glowing Roblox vault needs a <strong>${rp}-gem passcode</strong> using <strong>${np} different gems</strong> with no repeats (order matters!). How many possible passcodes are there?`,
        answerValue: ansP,
        displayAnswer: `${ansP}`,
        hint: `Use Permutation <sub>${np}</sub>P<sub>${rp}</sub>: multiply ${rp} descending numbers starting from ${np}!`,
        explanation: `Order matters → <sub>${np}</sub>P<sub>${rp}</sub> = ${rp === 2 ? `${np} × ${np - 1}` : `${np} × ${np - 1} × ${np - 2}`} = ${ansP} passcodes.`
      });

      // Q4: Combination calculation
      const nc = pick([5, 6, 7, 8]);
      const rc = pick([2, 3]);
      const ansC = nCr(nc, rc);
      qs.push({
        type: 'input',
        prompt: `A boba café has <strong>${nc} toppings</strong>, and you can pick any <strong>${rc} different toppings</strong> (order doesn't matter). How many topping combinations can you choose?`,
        answerValue: ansC,
        displayAnswer: `${ansC}`,
        hint: `Use Combination <sub>${nc}</sub>C<sub>${rc}</sub> = <sub>${nc}</sub>P<sub>${rc}</sub> ÷ ${rc}! = ${nPr(nc, rc)} ÷ ${factorial(rc)}.`,
        explanation: `Order does not matter → <sub>${nc}</sub>C<sub>${rc}</sub> = ${nPr(nc, rc)} / ${factorial(rc)} = ${ansC} combinations.`
      });

      // Q5: Relationship between nPr and nCr (conceptual + numeric)
      qs.push({
        type: 'mc',
        prompt: 'There are <strong>60</strong> ways to pick 1st, 2nd, and 3rd place from 5 players (<sub>5</sub>P<sub>3</sub> = 60). To find <strong><sub>5</sub>C<sub>3</sub></strong> (just picking a group of 3), what do you divide 60 by?',
        options: buildOptions('3! = 6 (giving 10 combinations)', [
          '3 (giving 20 combinations)',
          '5 (giving 12 combinations)',
          '2! = 2 (giving 30 combinations)'
        ]),
        answer: '3! = 6 (giving 10 combinations)',
        hint: 'How many ways can 3 chosen players be rearranged among themselves? That is 3! = 3 × 2 × 1.',
        explanation: 'Every group of 3 players can be ordered in 3! = 6 ways, so <sub>5</sub>C<sub>3</sub> = 60 ÷ 6 = 10!'
      });

      // Q6: Boss — Combinatorial Probability (bridging Combinations -> Probability!)
      // Bag of 6 gems: 4 Gold, 2 Silver (or 5 total: 3 Gold, 2 Silver)
      const comboProb = pick([
        {
          g: 4, s: 2, pickN: 2,
          fav: nCr(4, 2), tot: nCr(6, 2),
          exp: 'Favorable = <sub>4</sub>C<sub>2</sub> = 6 pairs of Gold. Total pairs = <sub>6</sub>C<sub>2</sub> = 15. Probability = 6/15 = 2/5!'
        },
        {
          g: 3, s: 2, pickN: 2,
          fav: nCr(3, 2), tot: nCr(5, 2),
          exp: 'Favorable = <sub>3</sub>C<sub>2</sub> = 3 pairs of Gold. Total pairs = <sub>5</sub>C<sub>2</sub> = 10. Probability = 3/10!'
        }
      ]);
      qs.push({
        type: 'input',
        prompt: `🌟 <strong>Boss Question:</strong> A treasure vault holds <strong>${comboProb.g} Gold</strong> and <strong>${comboProb.s} Silver</strong> keys (${comboProb.g + comboProb.s} total). You grab <strong>2 keys at once</strong>. Using combinations, what is <strong>P(both keys are Gold)</strong>?`,
        answerValue: comboProb.fav / comboProb.tot,
        displayAnswer: fracStr(comboProb.fav, comboProb.tot),
        hint: `Divide <sub>${comboProb.g}</sub>C<sub>2</sub> (${comboProb.fav}) by <sub>${comboProb.g + comboProb.s}</sub>C<sub>2</sub> (${comboProb.tot})!`,
        explanation: comboProb.exp
      });

      return qs;
    }
  },

  // -----------------------------------------------------------------------
  // WORLD 8: GRADE 9/10 — CONDITIONAL PROBABILITY & BAYES INTUITION
  // -----------------------------------------------------------------------
  {
    id: 7,
    name: 'Detective Peak',
    emoji: '🕵️',
    grade: 'Grade 9/10 • Advanced',
    shortTopic: 'Conditional Probability P(A|B) & Bayes Intuition',
    description: 'Shrink the sample space with clue-based probability P(A | B) and solve Bayes mysteries!',
    islandColor: 0x38bdf8,
    trimColor: 0xe0f2fe,
    accentColor: 0xf43f5e,
    npcName: 'Detective Blox',
    machineType: 'detective',
    labTitle: '3D Mystery Chest Scanner Lab',
    lessons: [
      {
        title: 'Conditional Probability: "GIVEN THAT..."',
        html: `
          <p>The vertical bar <strong>|</strong> means <strong>"GIVEN THAT"</strong>. So <strong>P(A | B)</strong> means: <em>the probability of A, knowing that B already happened!</em></p>
          <p>A clue <strong>shrinks the sample space</strong> so you ONLY look at outcomes where B is true!</p>
          <div class="formula-box">
            P(A | B) &nbsp;=&nbsp; ${fracHTML('P(A and B)', 'P(B)')} &nbsp;=&nbsp; ${fracHTML('Count in BOTH A &amp; B', 'Total Count in B')}
          </div>
          <div class="example-box">
            <strong>Example:</strong> You roll a die and your friend peeks and tells you: <em>"It's an EVEN number!"</em><br>
            Your universe shrinks from {1,2,3,4,5,6} down to <strong>{2, 4, 6}</strong>.<br>
            Now P(rolling a 6 | Even) = <strong>${fracHTML(1, 3)}</strong> (not 1/6)!
          </div>
        `
      },
      {
        title: 'Conditional Probability in Two-Way Tables',
        html: `
          <p>In a table, "given B" tells you which <strong>single row or column</strong> becomes your new denominator!</p>
          <table class="prob-table" style="margin:8px auto;">
            <tr><th></th><th>Gold Chest</th><th>Silver Chest</th><th>Total</th></tr>
            <tr><th>Has Pet</th><td>12</td><td>8</td><td>20</td></tr>
            <tr><th>No Pet</th><td>8</td><td>32</td><td>40</td></tr>
            <tr><th>Total</th><td>20</td><td>40</td><td>60</td></tr>
          </table>
          <div class="example-box">
            <strong>P(Has Pet | Gold Chest)</strong> = look ONLY at the Gold Chest column (total 20): ${fracHTML(12, 20)} = <strong>${fracHTML(3, 5)}</strong> (60%)!
          </div>
        `
      },
      {
        title: 'Bayes’ Theorem Made Super Simple!',
        html: `
          <p><strong>Bayes’ Theorem</strong> flips a conditional probability around using real counts (natural frequencies) — a superpower used in AI, medicine, and detective work!</p>
          <div class="example-box">
            <strong>Mystery Box Example:</strong> Suppose <strong>100</strong> chests exist: <strong>20</strong> are Magic and <strong>80</strong> are Normal.<br>
            A scanner beeps for <strong>18</strong> of the 20 Magic chests, and accidentally false-beeps for <strong>12</strong> of the 80 Normal chests.<br>
            Total beeps = 18 + 12 = <strong>30 beeps</strong>.<br>
            If the scanner beeps, P(actually Magic | Beep) = ${fracHTML(18, 30)} = <strong>60%</strong>!
          </div>
          <div class="tip-box">🕵️ Always check <strong>BOTH</strong> true alarms AND false alarms when counting total beeps!</div>
        `
      }
    ],
    generateQuestions() {
      const qs = [];

      // Q1: Die shrinking sample space
      const condDie = pick([
        { given: 'the roll is greater than 2 ({3, 4, 5, 6})', target: 'the roll is a 5', num: 1, den: 4 },
        { given: 'the roll is ODD ({1, 3, 5})', target: 'the roll is greater than 2', num: 2, den: 3 },
        { given: 'the roll is EVEN ({2, 4, 6})', target: 'the roll is at least 4', num: 2, den: 3 }
      ]);
      qs.push({
        type: 'input',
        prompt: `You roll a standard 6-sided die. Given that <strong>${condDie.given}</strong>, what is the probability that <strong>${condDie.target}</strong>?`,
        answerValue: condDie.num / condDie.den,
        displayAnswer: fracStr(condDie.num, condDie.den),
        hint: `Shrink the sample space to only the ${condDie.den} allowed numbers, then count how many satisfy "${condDie.target}".`,
        explanation: `Out of the ${condDie.den} outcomes that match the clue, ${condDie.num} match the target → ${fracStr(condDie.num, condDie.den)}.`
      });

      // Q2: Conditional from Two-Way Table
      const a = pick([10, 12, 15]);
      const b = pick([5, 8, 10]);
      const c = pick([6, 9, 12]);
      const d = pick([14, 18, 20]);
      const tbl = `
        <table class="prob-table">
          <tr><th></th><th>Studied</th><th>Didn't Study</th><th>Total</th></tr>
          <tr><th>Aced Quiz</th><td>${a}</td><td>${b}</td><td>${a + b}</td></tr>
          <tr><th>Didn't Ace</th><td>${c}</td><td>${d}</td><td>${c + d}</td></tr>
          <tr><th>Total</th><td>${a + c}</td><td>${b + d}</td><td>${a + b + c + d}</td></tr>
        </table>`;
      qs.push({
        type: 'input',
        visual: tbl,
        prompt: `Look at this study table. What is <strong>P(Aced Quiz | Studied)</strong> — the probability a student aced the quiz, <em>GIVEN</em> that they studied?`,
        answerValue: a / (a + c),
        displayAnswer: fracStr(a, a + c),
        hint: `Look ONLY at the "Studied" column! Its total is ${a + c}, and ${a} of them aced the quiz.`,
        explanation: `Restricting to the Studied column (${a + c} students), ${a} aced the quiz → ${a}/${a + c} = ${fracStr(a, a + c)}.`
      });

      // Q3: Formula P(A|B) = P(A and B)/P(B)
      const pB = pick([0.4, 0.5, 0.6]);
      const pAB = pick([0.12, 0.2, 0.24, 0.3].filter((v) => v < pB));
      const ans = pAB / pB;
      qs.push({
        type: 'input',
        prompt: `At a gaming tournament, <strong>P(plays Obby) = ${pB}</strong> and <strong>P(plays Obby AND Tycoon) = ${pAB}</strong>. Find <strong>P(plays Tycoon | plays Obby)</strong>.`,
        answerValue: ans,
        displayAnswer: `${Math.round(ans * 100) / 100} (${Math.round(ans * 100)}%)`,
        hint: `Use the formula: P(Tycoon | Obby) = P(Both) ÷ P(Obby) = ${pAB} ÷ ${pB}.`,
        explanation: `P(Tycoon | Obby) = ${pAB} / ${pB} = ${Math.round(ans * 100) / 100}.`
      });

      // Q4: Testing Independence using Conditional Probability
      qs.push({
        type: 'mc',
        prompt: 'If <strong>P(Rain) = 0.30</strong> and <strong>P(Rain | Tuesday) = 0.30</strong>, what does that prove about "Rain" and "Tuesday"?',
        options: buildOptions('They are Independent — knowing it is Tuesday does not change the chance of rain', [
          'They are Dependent',
          'They are Mutually Exclusive',
          'It always rains on Tuesdays'
        ]),
        answer: 'They are Independent — knowing it is Tuesday does not change the chance of rain',
        hint: 'When P(A | B) equals P(A), the clue B gives you zero new information about A!',
        explanation: 'Because P(Rain | Tuesday) = P(Rain) = 0.30, the two events are mathematically Independent.'
      });

      // Q5: Natural-frequency Bayes problem
      const truePos = pick([16, 18, 24]);
      const falsePos = pick([4, 6, 12]);
      const totalAlarms = truePos + falsePos;
      qs.push({
        type: 'input',
        prompt: `🕵️ <strong>Bayes Mystery:</strong> A treasure detector scans 100 islands. It beeps on <strong>${truePos} real treasure islands</strong> and also gives <strong>${falsePos} false-alarm beeps</strong> on empty islands. If your detector just beeped, what is <strong>P(Real Treasure | Beep)</strong>?`,
        answerValue: truePos / totalAlarms,
        displayAnswer: fracStr(truePos, totalAlarms),
        hint: `Count ALL beeps (${truePos} + ${falsePos} = ${totalAlarms}) as your denominator, and ${truePos} real treasures as your numerator!`,
        explanation: `Total beeps = ${truePos} + ${falsePos} = ${totalAlarms}. Of those beeps, ${truePos} are real treasure → ${truePos}/${totalAlarms} = ${fracStr(truePos, totalAlarms)}.`
      });

      // Q6: Boss — Two Mystery Urns (Classic Bayes!)
      qs.push({
        type: 'input',
        prompt: '🌟 <strong>Boss Question:</strong> Box 1 has <strong>3 Gold &amp; 1 Silver</strong> coin. Box 2 has <strong>1 Gold &amp; 3 Silver</strong> coins. You pick a box at random (50/50) and pull a <strong>Gold</strong> coin. What is <strong>P(it came from Box 1 | Gold)</strong>?',
        answerValue: 3 / 4,
        displayAnswer: '3/4 (75%)',
        hint: 'Both boxes have 4 coins! There are 3 Gold coins in Box 1 and 1 Gold coin in Box 2 → 4 Gold coins total!',
        explanation: 'Across both equally-sized boxes there are 3 + 1 = 4 Gold coins total, and 3 of them belong to Box 1! So P(Box 1 | Gold) = 3/4 (75%)!'
      });

      return qs;
    }
  },

  // -----------------------------------------------------------------------
  // WORLD 9: GRADE 10/11 HONORS — EXPECTED VALUE & BINOMIAL PROBABILITY
  // (Builds directly on World 7's Combinations nCr!)
  // -----------------------------------------------------------------------
  {
    id: 8,
    name: 'Grandmaster Sky Citadel',
    emoji: '👑',
    grade: 'Grade 10/11 • Honors',
    shortTopic: 'Expected Value E[X], Fair Games & Binomial Probability',
    description: 'Combine everything you learned — including nCr from Combo Fortress — to master Expected Value & Binomial Probability!',
    islandColor: 0xf59e0b,
    trimColor: 0xfef08a,
    accentColor: 0xa855f7,
    npcName: 'Grandmaster Euler',
    machineType: 'plinko',
    labTitle: '3D Golden Binomial Plinko Lab',
    lessons: [
      {
        title: 'Expected Value E[X] — Long-Run Average',
        html: `
          <p><strong>Expected Value</strong> is the average payout you would get per play if you played a game hundreds of times!</p>
          <div class="formula-box">E[X] &nbsp;=&nbsp; (Value<sub>1</sub> &times; P<sub>1</sub>) + (Value<sub>2</sub> &times; P<sub>2</sub>) + ...</div>
          <div class="example-box">
            <strong>Example:</strong> A carnival wheel pays <strong>\$12</strong> (chance ${fracHTML(1, 4)}) or <strong>\$0</strong> (chance ${fracHTML(3, 4)}).<br>
            E[X] = (12 × ${fracHTML(1, 4)}) + (0 × ${fracHTML(3, 4)}) = <strong>\$3.00</strong> average win!<br>
            If a ticket costs \$3, net expected value is \$0 → a <strong>fair game</strong>! If it costs \$4, you lose \$1/play on average!
          </div>
        `
      },
      {
        title: 'Binomial Probability (Powered by nCr!)',
        html: `
          <p>Remember <strong>Combinations (<sub>n</sub>C<sub>k</sub>)</strong> from <em>Combo Fortress</em>? Now they unlock <strong>Binomial Probability</strong>!</p>
          <p>When you repeat an independent Yes/No trial <strong>n times</strong> (each with success chance <strong>p</strong>), the chance of getting <strong>exactly k successes</strong> is:</p>
          <div class="formula-box">P(X = k) &nbsp;=&nbsp; <sub>n</sub>C<sub>k</sub> &middot; p<sup>k</sup> &middot; (1 &minus; p)<sup>n &minus; k</sup></div>
          <div class="example-box">
            <strong>Why <sub>n</sub>C<sub>k</sub> is there:</strong> Flip 4 coins and want 2 Heads. <strong><sub>4</sub>C<sub>2</sub> = 6</strong> counts WHICH 2 flips are Heads (HHTT, HTHT, HTTH, THHT, THTH, TTHH), and each has chance (0.5)<sup>4</sup> = ${fracHTML(1, 16)} → <strong>${fracHTML(6, 16)} = ${fracHTML(3, 8)}</strong>!
          </div>
        `
      },
      {
        title: 'Binomial When p ≠ 50% (Real-World Honors!)',
        html: `
          <p>The exact same formula works even when success chance isn't 50% — like a 70% free-throw shooter or a 1/3 loot drop!</p>
          <div class="example-box">
            <strong>Example:</strong> A mini-game has a <strong>1/3</strong> win chance. You play <strong>3 times</strong>. What is P(winning <strong>exactly 2</strong> times)?<br>
            • Ways to pick which 2 wins: <strong><sub>3</sub>C<sub>2</sub> = 3</strong><br>
            • 2 wins &amp; 1 loss: (${fracHTML(1, 3)})<sup>2</sup> × (${fracHTML(2, 3)})<sup>1</sup> = ${fracHTML(2, 27)}<br>
            • Multiply: 3 × ${fracHTML(2, 27)} = ${fracHTML(6, 27)} = <strong>${fracHTML(2, 9)}</strong>!
          </div>
          <div class="tip-box">👑 Drop balls on the <strong>3D Golden Plinko Lab</strong> to watch Pascal's Combinations (1, 4, 6, 4, 1) build a real Binomial Bell Curve!</div>
        `
      }
    ],
    generateQuestions() {
      const qs = [];

      // Q1: Expected Value (basic payout)
      const winAmt = pick([10, 12, 20, 24]);
      const pWinDen = pick([4, 5]);
      const ev = winAmt / pWinDen;
      qs.push({
        type: 'input',
        prompt: `A Citadel prize wheel pays <strong>${winAmt} Probux</strong> with probability <strong>1/${pWinDen}</strong>, and <strong>0 Probux</strong> otherwise. What is the <strong>Expected Value E[X]</strong> (in Probux) per spin?`,
        answerValue: ev,
        displayAnswer: `${ev} Probux`,
        hint: `Multiply each payout by its probability and add: (${winAmt} × 1/${pWinDen}) + (0 × ${pWinDen - 1}/${pWinDen}).`,
        explanation: `E[X] = ${winAmt} × (1/${pWinDen}) + 0 = ${ev} Probux per spin!`
      });

      // Q2: Fair Game Check (net expected value)
      qs.push({
        type: 'mc',
        prompt: 'A carnival die game costs <strong>\$4</strong> to play. If you roll a 6 (1/6 chance), you win <strong>\$18</strong>; otherwise you win \$0. Should you play in the long run?',
        options: buildOptions('No — expected win is \$3, so you lose \$1 per play on average', [
          'Yes — expected win is \$6, so you profit \$2 per play',
          'It is a perfectly fair game (net \$0)',
          'Yes — because \$18 is bigger than \$4'
        ]),
        answer: 'No — expected win is \$3, so you lose \$1 per play on average',
        hint: 'Compute E[win] = 18 × (1/6), then compare that to the \$4 ticket cost!',
        explanation: 'Expected payout = 18 × (1/6) = \$3. Since a ticket costs \$4, your net expected value is \$3 − \$4 = −\$1 per play!'
      });

      // Q3: Two-tier Expected Value
      qs.push({
        type: 'input',
        prompt: 'A loot spinner has 3 outcomes: <strong>50%</strong> chance of <strong>0</strong> points, <strong>30%</strong> chance of <strong>10</strong> points, and <strong>20%</strong> chance of <strong>30</strong> points. What is the <strong>Expected Value E[X]</strong>?',
        answerValue: 9,
        displayAnswer: '9',
        hint: 'Calculate (0 × 0.50) + (10 × 0.30) + (30 × 0.20).',
        explanation: 'E[X] = 0 + 3 + 6 = 9 points per spin!'
      });

      // Q4: Binomial probability (fair coins / Plinko)
      const bn = pick([3, 4]);
      const bk = pick([1, 2]);
      const ways = nCr(bn, bk);
      const totalB = Math.pow(2, bn);
      qs.push({
        type: 'input',
        prompt: `You drop a ball down <strong>${bn} rows</strong> of fair Plinko pegs (each bounce is 1/2 Left, 1/2 Right). Using <strong><sub>${bn}</sub>C<sub>${bk}</sub></strong>, what is <strong>P(exactly ${bk} Right bounces)</strong>?`,
        answerValue: ways / totalB,
        displayAnswer: fracStr(ways, totalB),
        hint: `P(X = ${bk}) = <sub>${bn}</sub>C<sub>${bk}</sub> × (1/2)^${bn} = ${ways} × (1/${totalB}).`,
        explanation: `P(X=${bk}) = <sub>${bn}</sub>C<sub>${bk}</sub> × (1/2)^${bn} = ${ways} / ${totalB} = ${fracStr(ways, totalB)}.`
      });

      // Q5: Asymmetric Binomial (p != 0.5)
      // n = 3 trials, p = 1/3 (or 1/2), k = 2
      qs.push({
        type: 'input',
        prompt: 'A lucky archer hits the bullseye <strong>1/3</strong> of the time independently. If she shoots <strong>3 arrows</strong>, what is the probability she hits <strong>EXACTLY 2 bullseyes</strong>?',
        answerValue: 6 / 27,
        displayAnswer: '2/9 (6/27)',
        hint: 'Use <sub>3</sub>C<sub>2</sub> × (1/3)² × (2/3)¹ = 3 × (1/9) × (2/3)!',
        explanation: '<sub>3</sub>C<sub>2</sub> = 3 ways to choose which 2 hit. Each has chance (1/3)² × (2/3) = 2/27. Total = 3 × 2/27 = 6/27 = 2/9!'
      });

      // Q6: Grandmaster Boss — Binomial "At least 3 out of 4"
      // Flip 4 fair coins, P(at least 3 Heads) = P(3) + P(4) = (4 + 1)/16 = 5/16
      qs.push({
        type: 'input',
        prompt: '🌟 <strong>Grandmaster Boss:</strong> You flip <strong>4 fair coins</strong>. Using Binomial combinations (<sub>4</sub>C<sub>3</sub> and <sub>4</sub>C<sub>4</sub>), what is <strong>P(AT LEAST 3 Heads)</strong>?',
        answerValue: 5 / 16,
        displayAnswer: '5/16',
        hint: '"At least 3 Heads" means EITHER exactly 3 Heads (<sub>4</sub>C<sub>3</sub> = 4) OR all 4 Heads (<sub>4</sub>C<sub>4</sub> = 1), divided by 2⁴ = 16!',
        explanation: 'P(X ≥ 3) = P(3) + P(4) = 4/16 + 1/16 = 5/16 (31.25%)!'
      });

      return qs;
    }
  }
];

export function generateArenaQuestions(unlockedWorldIds, count = 8) {
  const pool = [];
  const ids = unlockedWorldIds.length ? unlockedWorldIds : [0];
  for (const id of ids) {
    const w = WORLDS[id];
    if (w) {
      const qs = w.generateQuestions().map((q) => ({
        ...q,
        sourceWorldName: w.name,
        sourceGrade: w.grade
      }));
      pool.push(...qs);
    }
  }
  return shuffle(pool).slice(0, count);
}
