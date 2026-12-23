// LocalStorage persistence, progression, badges, and downloadable reports (HTML, CSV, JSON)

export const STORAGE_KEY = 'probblox_academy_save_v1';

export const SHOP_ITEMS = [
  // Outfits
  { id: 'outfit_pink', cat: 'outfit', name: 'Bubblegum Pop', color: '#ff4d8d', accent: '#ffe066', price: 0, icon: '👕', desc: 'Vibrant neon pink Roblox tee' },
  { id: 'outfit_sky', cat: 'outfit', name: 'Sky Blox', color: '#00a2ff', accent: '#ffffff', price: 0, icon: '👕', desc: 'Classic bright sky blue jacket' },
  { id: 'outfit_mint', cat: 'outfit', name: 'Mint Cyber', color: '#00d2a0', accent: '#1e293b', price: 0, icon: '👕', desc: 'Fresh mint hoodie' },
  { id: 'outfit_purple', cat: 'outfit', name: 'Galaxy Nova', color: '#9b5de5', accent: '#f472b6', price: 60, icon: '🧥', desc: 'Cosmic purple star jacket' },
  { id: 'outfit_gold', cat: 'outfit', name: 'Royal Gold', color: '#f59e0b', accent: '#fef08a', price: 140, icon: '✨', desc: 'Golden champion armor' },
  { id: 'outfit_coral', cat: 'outfit', name: 'Sunset Coral', color: '#fb7185', accent: '#fde047', price: 90, icon: '🌅', desc: 'Warm sunset varsity style' },
  { id: 'outfit_midnight', cat: 'outfit', name: 'Shadow Neon', color: '#1e293b', accent: '#38bdf8', price: 180, icon: '⚡', desc: 'Sleek dark neon cyber suit' },

  // Hats & Hair
  { id: 'hat_none', cat: 'hat', name: 'Classic Hair', price: 0, icon: '🙂', desc: 'Neat blocky hair style' },
  { id: 'hat_cap', cat: 'hat', name: 'Neon Cap', price: 50, icon: '🧢', desc: 'Cool street-style blocky cap' },
  { id: 'hat_cat', cat: 'hat', name: 'Cat Ears', price: 85, icon: '🐱', desc: 'Cute glowing pink cat ears' },
  { id: 'hat_headphones', cat: 'hat', name: 'DJ Headphones', price: 110, icon: '🎧', desc: 'Cyan glowing gaming headset' },
  { id: 'hat_wizard', cat: 'hat', name: 'Chance Wizard Hat', price: 150, icon: '🧙', desc: 'Starry purple probability hat' },
  { id: 'hat_crown', cat: 'hat', name: 'Grandmaster Crown', price: 220, icon: '👑', desc: 'Sparkling golden royal crown' },

  // Back Accessories
  { id: 'acc_none', cat: 'accessory', name: 'No Gear', price: 0, icon: '➖', desc: 'Clean athletic look' },
  { id: 'acc_backpack', cat: 'accessory', name: 'Explorer Pack', price: 65, icon: '🎒', desc: 'Ready for any island obby' },
  { id: 'acc_wings', cat: 'accessory', name: 'Crystal Wings', price: 160, icon: '🦋', desc: 'Glowing translucent fairy wings' },
  { id: 'acc_jetpack', cat: 'accessory', name: 'Hyper Jetpack', price: 210, icon: '🚀', desc: 'Dual neon thruster pack' },
  { id: 'acc_cape', cat: 'accessory', name: 'Hero Cape', price: 130, icon: '🦸', desc: 'Flowing royal red-gold cape' },

  // 3D Floating Pets
  { id: 'pet_none', cat: 'pet', name: 'No Pet', price: 0, icon: '➖', desc: 'Adventure solo' },
  { id: 'pet_corgi', cat: 'pet', name: 'Blocky Corgi', price: 100, icon: '🐶', desc: 'Loyal floating puppy buddy!' },
  { id: 'pet_bunny', cat: 'pet', name: 'Snow Bunny', price: 120, icon: '🐰', desc: 'Bouncy pastel cloud bunny' },
  { id: 'pet_starbot', cat: 'pet', name: 'Dice Bot', price: 175, icon: '🤖', desc: 'Mini floating math robot' },
  { id: 'pet_dragon', cat: 'pet', name: 'Nebula Dragon', price: 280, icon: '🐉', desc: 'Mythic glowing pocket dragon!' },

  // Trails
  { id: 'trail_none', cat: 'trail', name: 'No Trail', price: 0, icon: '➖', desc: 'Standard footsteps' },
  { id: 'trail_sparkle', cat: 'trail', name: 'Gold Sparkles', price: 80, icon: '✨', desc: 'Shimmering golden trail' },
  { id: 'trail_rainbow', cat: 'trail', name: 'Rainbow Cubes', price: 160, icon: '🌈', desc: 'Colorful Roblox neon blocks' },
  { id: 'trail_hearts', cat: 'trail', name: 'Star Burst', price: 140, icon: '⭐', desc: 'Floating starlight cubes' }
];

export const BADGE_DEFS = [
  { id: 'first_steps', name: 'First Adventure', icon: '🌟', desc: 'Complete your first challenge' },
  { id: 'lab_scientist', name: '3D Lab Scientist', icon: '🧪', desc: 'Run 10+ experiments in 3D Labs' },
  { id: 'streak_5', name: 'On Fire (5x)', icon: '🔥', desc: 'Reach a 5-answer streak' },
  { id: 'streak_10', name: 'Unstoppable (10x)', icon: '⚡', desc: 'Reach a 10-answer streak' },
  { id: 'perfect_world', name: '3-Star Perfection', icon: '⭐', desc: 'Earn 3 stars on any island' },
  { id: 'grade7_champ', name: 'Grade 7 Champion', icon: '🏆', desc: 'Master Worlds 1–4' },
  { id: 'grade8_scholar', name: 'Grade 8 Scholar', icon: '🎓', desc: 'Master Worlds 5–6' },
  { id: 'combo_master', name: 'Combo Architect', icon: '🔐', desc: 'Master Permutations & Combinations (World 7)' },
  { id: 'honors_legend', name: 'Probability Grandmaster', icon: '👑', desc: 'Master Worlds 8–9 (High School / Honors!)' },
  { id: 'stylist', name: 'Roblox Stylist', icon: '🛍️', desc: 'Unlock 3+ items in the Wardrobe' }
];

export function createDefaultState() {
  return {
    version: 1,
    initialized: false,
    playerName: 'Explorer',
    createdAt: new Date().toISOString(),
    lastPlayedAt: new Date().toISOString(),
    xp: 0,
    probux: 40,
    currentStreak: 0,
    bestStreak: 0,
    totalAnswered: 0,
    totalCorrect: 0,
    labTrials: 0,
    soundEnabled: true,
    explorerMode: false,
    currentWorldId: 0,
    worlds: {}, // { [worldId]: { lessonDone, bestPct, stars, attempts, correct, total } }
    ownedItems: ['outfit_pink', 'outfit_sky', 'outfit_mint', 'hat_none', 'acc_none', 'pet_none', 'trail_none'],
    equipped: {
      outfit: 'outfit_pink',
      hat: 'hat_none',
      accessory: 'acc_none',
      pet: 'pet_none',
      trail: 'trail_none'
    },
    badges: [],
    history: [] // { date, worldId, worldName, mode, correct, total, pct, xpEarned, probuxEarned, stars }
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const def = createDefaultState();
    return {
      ...def,
      ...parsed,
      equipped: { ...def.equipped, ...(parsed.equipped || {}) },
      ownedItems: Array.from(new Set([...def.ownedItems, ...(parsed.ownedItems || [])])),
      worlds: parsed.worlds || {},
      badges: parsed.badges || [],
      history: Array.isArray(parsed.history) ? parsed.history : []
    };
  } catch (err) {
    console.warn('Could not load saved state:', err);
    return createDefaultState();
  }
}

export function saveState(state) {
  state.lastPlayedAt = new Date().toISOString();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Could not save to localStorage:', err);
  }
}

export function getLevelInfo(xp) {
  // Smooth XP curve: 120, 260, 420...
  let level = 1;
  let remaining = xp;
  let needed = 120;
  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = 120 + (level - 1) * 45;
  }
  const ranks = [
    'Lucky Newbie',
    'Spinner Scout',
    'Odds Explorer',
    'Fraction Builder',
    'Chance Knight',
    'Treehouse Tactician',
    'Venn Voyager',
    'Bayes Detective',
    'Combinatorics Pro',
    'Probability Grandmaster'
  ];
  const rank = ranks[Math.min(level - 1, ranks.length - 1)];
  return {
    level,
    rank,
    xpInLevel: remaining,
    xpNeeded: needed,
    pct: Math.min(100, Math.round((remaining / needed) * 100))
  };
}

export function getTotalStars(state, totalWorlds = 9) {
  let stars = 0;
  for (let i = 0; i < totalWorlds; i++) {
    stars += state.worlds[i]?.stars || 0;
  }
  return stars;
}

export function isWorldUnlocked(state, worldId) {
  if (worldId === 0 || state.explorerMode) return true;
  const prev = state.worlds[worldId - 1];
  return !!(prev && prev.stars >= 1);
}

export function checkAndAwardBadges(state) {
  const newlyUnlocked = [];
  const grant = (id) => {
    if (!state.badges.includes(id)) {
      state.badges.push(id);
      const def = BADGE_DEFS.find((b) => b.id === id);
      if (def) newlyUnlocked.push(def);
    }
  };

  if (state.history.length >= 1) grant('first_steps');
  if (state.labTrials >= 10) grant('lab_scientist');
  if (state.bestStreak >= 5) grant('streak_5');
  if (state.bestStreak >= 10) grant('streak_10');

  const starsOf = (id) => state.worlds[id]?.stars || 0;
  if (Object.values(state.worlds).some((w) => (w.stars || 0) >= 3)) grant('perfect_world');
  if ([0, 1, 2, 3].every((id) => starsOf(id) >= 1)) grant('grade7_champ');
  if ([4, 5].every((id) => starsOf(id) >= 1)) grant('grade8_scholar');
  if (starsOf(6) >= 1) grant('combo_master');
  if ([7, 8].every((id) => starsOf(id) >= 1)) grant('honors_legend');

  const purchasedCount = state.ownedItems.filter(
    (id) => !['outfit_pink', 'outfit_sky', 'outfit_mint', 'hat_none', 'acc_none', 'pet_none', 'trail_none'].includes(id)
  ).length;
  if (purchasedCount >= 3) grant('stylist');

  return newlyUnlocked;
}

function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function dateStamp() {
  return new Date().toISOString().slice(0, 10);
}

export function exportSaveJSON(state) {
  const safeName = (state.playerName || 'player').replace(/[^a-z0-9_-]/gi, '_');
  triggerDownload(
    `probblox-backup-${safeName}-${dateStamp()}.json`,
    JSON.stringify(state, null, 2),
    'application/json'
  );
}

export function exportScoresCSV(state) {
  const headers = ['Date', 'Player', 'World / Mode', 'Score', 'Total', 'Accuracy (%)', 'Stars', 'XP Earned', 'Probux Earned'];
  const rows = state.history.map((h) => [
    new Date(h.date).toLocaleString(),
    state.playerName,
    h.worldName,
    h.correct,
    h.total,
    h.pct,
    h.stars ?? '',
    h.xpEarned,
    h.probuxEarned
  ]);
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers, ...rows].map((r) => r.map(esc).join(',')).join('\n');
  const safeName = (state.playerName || 'player').replace(/[^a-z0-9_-]/gi, '_');
  triggerDownload(`probblox-scores-${safeName}-${dateStamp()}.csv`, csv, 'text/csv;charset=utf-8');
}

export function exportReportCardHTML(state, worldsMeta) {
  const lv = getLevelInfo(state.xp);
  const totalStars = getTotalStars(state, worldsMeta.length);
  const overallAcc = state.totalAnswered > 0 ? Math.round((state.totalCorrect / state.totalAnswered) * 100) : 0;

  const worldRows = worldsMeta.map((w) => {
    const p = state.worlds[w.id] || {};
    const stars = '★'.repeat(p.stars || 0) + '☆'.repeat(3 - (p.stars || 0));
    const best = p.bestPct != null ? `${p.bestPct}%` : 'Not played yet';
    return `
      <tr>
        <td><strong>${w.id + 1}. ${w.name}</strong><br><small>${w.grade} — ${w.shortTopic}</small></td>
        <td style="color:#d97706;font-size:18px;letter-spacing:2px;">${stars}</td>
        <td>${best}</td>
        <td>${p.lessonDone ? '✅ Completed' : '⏳ Pending'}</td>
      </tr>
    `;
  }).join('');

  const badgesHtml = state.badges.length
    ? state.badges.map((id) => {
        const b = BADGE_DEFS.find((d) => d.id === id);
        return b ? `<span class="badge">${b.icon} ${b.name}</span>` : '';
      }).join('')
    : '<span style="color:#64748b">Keep exploring to earn badges!</span>';

  const historyRows = state.history.slice(0, 20).map((h) => `
    <tr>
      <td>${new Date(h.date).toLocaleDateString()} ${new Date(h.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
      <td>${h.worldName}</td>
      <td>${h.correct} / ${h.total} (${h.pct}%)</td>
      <td>+${h.xpEarned} XP</td>
    </tr>
  `).join('') || '<tr><td colspan="4" style="text-align:center;color:#64748b">No completed challenges yet.</td></tr>';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>ProbBlox Academy Report Card — ${state.playerName}</title>
<style>
  body { font-family: 'Segoe UI', system-ui, sans-serif; background: #f0f9ff; color: #0f172a; margin: 0; padding: 30px; }
  .sheet { max-width: 820px; margin: 0 auto; background: #fff; border-radius: 20px; padding: 32px; box-shadow: 0 12px 32px rgba(15,23,42,0.12); border: 4px solid #00a2ff; }
  .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 18px; margin-bottom: 22px; }
  .title { font-size: 28px; font-weight: 800; color: #0284c7; margin: 0; }
  .subtitle { color: #475569; margin: 4px 0 0; }
  .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
  .stat { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px; text-align: center; }
  .stat .num { font-size: 24px; font-weight: 800; color: #0f172a; }
  .stat .lbl { font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
  h2 { font-size: 18px; color: #0f172a; margin: 22px 0 10px; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th, td { border: 1px solid #e2e8f0; padding: 10px 12px; text-align: left; }
  th { background: #eff6ff; color: #1e3a8a; }
  .badge { display: inline-block; background: #fef3c7; border: 1px solid #f59e0b; color: #92400e; padding: 5px 12px; border-radius: 99px; font-size: 13px; font-weight: 700; margin: 4px 6px 4px 0; }
  .footer { margin-top: 26px; font-size: 12px; color: #64748b; text-align: center; }
  @media print { body { background: #fff; padding: 0; } .sheet { box-shadow: none; } }
</style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <h1 class="title">🏆 ProbBlox Academy — Progress Report</h1>
        <p class="subtitle">Explorer: <strong>${state.playerName}</strong> • Rank: <strong>${lv.rank} (Level ${lv.level})</strong></p>
      </div>
      <div style="text-align:right;color:#475569;font-size:13px;">
        Generated on<br><strong>${new Date().toLocaleDateString()}</strong>
      </div>
    </div>

    <div class="stats">
      <div class="stat"><div class="num">${totalStars} / ${worldsMeta.length * 3}</div><div class="lbl">Mastery Stars</div></div>
      <div class="stat"><div class="num">${overallAcc}%</div><div class="lbl">Overall Accuracy</div></div>
      <div class="stat"><div class="num">${state.totalCorrect} / ${state.totalAnswered}</div><div class="lbl">Questions Solved</div></div>
      <div class="stat"><div class="num">🔥 ${state.bestStreak}</div><div class="lbl">Best Streak</div></div>
    </div>

    <h2>🌍 Probability Curriculum Mastery (Grade 7 → Honors)</h2>
    <table>
      <thead><tr><th>Island &amp; Topic</th><th>Stars</th><th>Best Score</th><th>Lesson</th></tr></thead>
      <tbody>${worldRows}</tbody>
    </table>

    <h2>🏅 Earned Badges</h2>
    <div>${badgesHtml}</div>

    <h2>📊 Recent Challenge History</h2>
    <table>
      <thead><tr><th>Date</th><th>World / Arena</th><th>Score</th><th>XP</th></tr></thead>
      <tbody>${historyRows}</tbody>
    </table>

    <div class="footer">ProbBlox Academy • pgame.tallap.com • Print or Save as PDF to keep this certificate!</div>
  </div>
</body>
</html>`;

  const safeName = (state.playerName || 'player').replace(/[^a-z0-9_-]/gi, '_');
  triggerDownload(`probblox-report-${safeName}-${dateStamp()}.html`, html, 'text/html;charset=utf-8');
}

export function importSaveJSON(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object' || typeof parsed.xp !== 'number') {
          reject(new Error('Invalid ProbBlox backup file.'));
          return;
        }
        const def = createDefaultState();
        const merged = {
          ...def,
          ...parsed,
          initialized: true,
          equipped: { ...def.equipped, ...(parsed.equipped || {}) },
          ownedItems: Array.from(new Set([...def.ownedItems, ...(parsed.ownedItems || [])])),
          worlds: parsed.worlds || {},
          badges: parsed.badges || [],
          history: Array.isArray(parsed.history) ? parsed.history : []
        };
        saveState(merged);
        resolve(merged);
      } catch (err) {
        reject(new Error('Could not read JSON backup file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsText(file);
  });
}
