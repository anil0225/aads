// =========================================================================
// ProbBlox Academy — UI Controller (HUD, Lessons, 3D Labs, Quizzes, Shop, Reports)
// =========================================================================

import { WORLDS, generateArenaQuestions, parseNumericAnswer, isClose, fracStr, nPr, nCr, factorial } from './curriculum.js';
import {
  SHOP_ITEMS,
  BADGE_DEFS,
  saveState,
  createDefaultState,
  getLevelInfo,
  getTotalStars,
  isWorldUnlocked,
  checkAndAwardBadges,
  exportSaveJSON,
  exportScoresCSV,
  exportReportCardHTML,
  importSaveJSON
} from './storage.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);

export class UIController {
  constructor(state, world3d) {
    this.state = state;
    this.world3d = world3d;
    this.activeWorldId = 0;
    this.activeShopCat = 'outfit';
    this.lessonSlideIdx = 0;
    this.quizSession = null;
    this.labState = {};

    this.bindGlobalButtons();
    this.setupTouchControls();
    this.renderHUD();
    this.updateIslandBanner(0);

    if (!this.state.initialized) {
      this.openWelcomeModal();
    } else {
      this.showInteractPrompt(0);
    }
  }

  // ---------- Toast Notifications ----------
  toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    $('toast-container').appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.3s';
      setTimeout(() => el.remove(), 320);
    }, 3000);
  }

  awardBadgesIfAny() {
    const earned = checkAndAwardBadges(this.state);
    for (const b of earned) {
      this.toast(`🏅 Badge Unlocked: ${b.icon} ${b.name}!`);
      sfx.fanfare();
    }
  }

  // ---------- HUD & Island Banner ----------
  renderHUD() {
    const lv = getLevelInfo(this.state.xp);
    $('hud-player-name').textContent = this.state.playerName || 'Explorer';
    $('hud-level').textContent = `Lv. ${lv.level}`;
    $('hud-xp-fill').style.width = `${lv.pct}%`;
    $('hud-probux').textContent = this.state.probux;
    $('hud-streak').textContent = this.state.currentStreak;
    $('hud-stars').textContent = `${getTotalStars(this.state, WORLDS.length)} / ${WORLDS.length * 3}`;

    const outfit = SHOP_ITEMS.find((i) => i.id === this.state.equipped.outfit);
    if (outfit?.color) {
      $('hud-avatar-dot').style.background = outfit.color;
    }
    $('btn-sound').textContent = this.state.soundEnabled ? '🔊' : '🔇';
    sfx.setEnabled(this.state.soundEnabled);
  }

  updateIslandBanner(worldId) {
    this.activeWorldId = worldId;
    const w = WORLDS[worldId];
    if (!w) return;
    const wp = this.state.worlds[worldId] || {};
    const stars = wp.stars || 0;
    $('banner-grade').textContent = w.grade;
    $('banner-title').textContent = `${w.id + 1}. ${w.name}`;
    $('banner-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  }

  showInteractPrompt(worldId) {
    if (worldId == null) {
      $('interact-prompt').classList.add('hidden');
      return;
    }
    const w = WORLDS[worldId];
    if (!w) return;
    this.activeWorldId = worldId;
    $('interact-title').textContent = `${w.emoji} ${w.name} — ${w.npcName}`;
    $('interact-desc').textContent = w.description;
    $('interact-prompt').classList.remove('hidden');
  }

  // ---------- Welcome Setup ----------
  openWelcomeModal() {
    this.world3d.setInputPaused(true);
    const starterOutfits = SHOP_ITEMS.filter((i) => i.cat === 'outfit' && i.price === 0);
    const row = $('starter-colors');
    row.innerHTML = '';
    let selectedOutfit = this.state.equipped.outfit || starterOutfits[0].id;

    starterOutfits.forEach((o) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'color-swatch' + (o.id === selectedOutfit ? ' selected' : '');
      btn.style.background = o.color;
      btn.title = o.name;
      btn.onclick = () => {
        selectedOutfit = o.id;
        row.querySelectorAll('.color-swatch').forEach((s) => s.classList.remove('selected'));
        btn.classList.add('selected');
        this.state.equipped.outfit = selectedOutfit;
        this.world3d.applyCustomization(this.state.equipped);
        sfx.click();
      };
      row.appendChild(btn);
    });

    $('player-name-input').value = this.state.playerName === 'Explorer' ? '' : this.state.playerName;
    $('welcome-overlay').classList.remove('hidden');

    const start = () => {
      const name = $('player-name-input').value.trim() || 'Explorer';
      this.state.playerName = name;
      this.state.initialized = true;
      this.state.equipped.outfit = selectedOutfit;
      saveState(this.state);
      this.world3d.applyCustomization(this.state.equipped);
      this.renderHUD();
      $('welcome-overlay').classList.add('hidden');
      this.world3d.setInputPaused(false);
      this.world3d.celebratePlayer();
      sfx.fanfare();
      this.toast(`🚀 Welcome, ${name}! Start by learning at Chance Meadow!`);
      this.showInteractPrompt(0);
    };

    $('start-adventure-btn').onclick = start;
    $('player-name-input').onkeydown = (e) => {
      if (e.key === 'Enter') start();
    };
  }

  // ---------- Global HUD Button Bindings ----------
  bindGlobalButtons() {
    $('btn-open-lesson').onclick = () => { sfx.click(); this.openLesson(this.activeWorldId); };
    $('btn-open-lab').onclick = () => { sfx.click(); this.openLab(this.activeWorldId); };
    $('btn-open-quiz').onclick = () => { sfx.click(); this.startWorldQuiz(this.activeWorldId); };

    $('btn-map').onclick = () => { sfx.click(); this.openMapModal(); };
    $('btn-close-map').onclick = () => this.closeModal('map-modal');

    $('btn-arena').onclick = () => { sfx.click(); this.startArenaQuiz(); };

    $('btn-shop').onclick = () => { sfx.click(); this.openShopModal(); };
    $('btn-close-shop').onclick = () => this.closeModal('shop-modal');

    $('btn-scores').onclick = () => { sfx.click(); this.openScoresModal(); };
    $('open-profile-btn').onclick = () => { sfx.click(); this.openScoresModal(); };
    $('btn-close-scores').onclick = () => this.closeModal('scores-modal');

    $('btn-close-lesson').onclick = () => this.closeModal('lesson-modal');
    $('btn-close-quiz').onclick = () => this.closeModal('quiz-modal');
    $('btn-close-lab').onclick = () => this.closeLab();
    $('btn-lab-to-quiz').onclick = () => {
      sfx.click();
      this.closeLab();
      this.startWorldQuiz(this.activeWorldId);
    };

    $('btn-sound').onclick = () => {
      this.state.soundEnabled = !this.state.soundEnabled;
      saveState(this.state);
      this.renderHUD();
      if (this.state.soundEnabled) sfx.click();
    };

    // Explorer Mode toggle
    $('toggle-explorer-mode').onchange = (e) => {
      this.state.explorerMode = e.target.checked;
      saveState(this.state);
      this.world3d.refreshBridgeLocks();
      this.renderWorldGrid();
      this.toast(this.state.explorerMode ? `🗺️ Explorer Mode ON — All ${WORLDS.length} worlds unlocked!` : '🔒 Progression Mode ON');
    };

    // Export / Import / Reset buttons
    $('btn-download-report').onclick = () => {
      sfx.coin();
      exportReportCardHTML(this.state, WORLDS);
      this.toast('🏆 Progress Report Card downloaded!');
    };
    $('btn-download-csv').onclick = () => {
      sfx.click();
      exportScoresCSV(this.state);
      this.toast('📄 Scores CSV downloaded!');
    };
    $('btn-export-json').onclick = () => {
      sfx.click();
      exportSaveJSON(this.state);
      this.toast('⬇️ Save Backup JSON downloaded!');
    };
    $('input-import-json').onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const restored = await importSaveJSON(file);
        Object.assign(this.state, restored);
        this.world3d.applyCustomization(this.state.equipped);
        this.world3d.refreshBridgeLocks();
        this.renderHUD();
        this.openScoresModal();
        sfx.fanfare();
        this.toast(`✅ Restored progress for ${this.state.playerName}!`);
      } catch (err) {
        this.toast(`❌ ${err.message}`);
      }
      e.target.value = '';
    };
    $('btn-edit-name').onclick = () => {
      const next = prompt('Enter new Explorer Name:', this.state.playerName);
      if (next && next.trim()) {
        this.state.playerName = next.trim().slice(0, 20);
        saveState(this.state);
        this.renderHUD();
        this.openScoresModal();
        this.toast(`✏️ Name updated to ${this.state.playerName}!`);
      }
    };
    $('btn-reset-save').onclick = () => {
      if (confirm('Reset ALL local scores, stars, and wardrobe items? (Tip: Download a JSON backup first!)')) {
        const fresh = createDefaultState();
        fresh.initialized = true;
        fresh.playerName = this.state.playerName;
        Object.assign(this.state, fresh);
        saveState(this.state);
        this.world3d.applyCustomization(this.state.equipped);
        this.world3d.refreshBridgeLocks();
        this.world3d.teleportToWorld(0);
        this.renderHUD();
        this.openScoresModal();
        this.toast('🔄 Progress reset!');
      }
    };

    // Shop tabs
    $('shop-tabs').querySelectorAll('.shop-tab').forEach((tab) => {
      tab.onclick = () => {
        sfx.click();
        this.activeShopCat = tab.dataset.cat;
        $('shop-tabs').querySelectorAll('.shop-tab').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        this.renderShopGrid();
      };
    });
  }

  closeModal(id) {
    $(id).classList.add('hidden');
    this.world3d.setInputPaused(false);
  }

  // =========================================================================
  // CONCEPT LESSON MODAL
  // =========================================================================
  openLesson(worldId) {
    this.closeLab();
    this.activeWorldId = worldId;
    this.lessonSlideIdx = 0;
    this.world3d.setInputPaused(true);
    this.renderLessonSlide();
    $('lesson-modal').classList.remove('hidden');
  }

  renderLessonSlide() {
    const w = WORLDS[this.activeWorldId];
    const slides = w.lessons;
    const slide = slides[this.lessonSlideIdx];

    $('lesson-eyebrow').textContent = `WORLD ${w.id + 1} • ${w.grade.toUpperCase()}`;
    $('lesson-title').textContent = `${w.emoji} ${w.name}`;

    $('lesson-dots').innerHTML = slides
      .map((_, i) => `<div class="lesson-dot ${i < this.lessonSlideIdx ? 'done' : i === this.lessonSlideIdx ? 'active' : ''}"></div>`)
      .join('');

    $('lesson-slide-content').innerHTML = `<h3>${slide.title}</h3>${slide.html}`;

    $('btn-lesson-prev').disabled = this.lessonSlideIdx === 0;
    const isLast = this.lessonSlideIdx === slides.length - 1;
    $('btn-lesson-next').textContent = isLast ? 'Start Challenge! 🎯' : 'Next →';

    $('btn-lesson-prev').onclick = () => {
      sfx.click();
      if (this.lessonSlideIdx > 0) {
        this.lessonSlideIdx--;
        this.renderLessonSlide();
      }
    };

    $('btn-lesson-try3d').onclick = () => {
      sfx.click();
      this.closeModal('lesson-modal');
      this.openLab(this.activeWorldId);
    };

    $('btn-lesson-next').onclick = () => {
      sfx.click();
      if (!isLast) {
        this.lessonSlideIdx++;
        this.renderLessonSlide();
      } else {
        // Mark lesson complete + award bonus first time
        const wp = this.state.worlds[w.id] || { lessonDone: false, stars: 0, bestPct: null, attempts: 0 };
        if (!wp.lessonDone) {
          wp.lessonDone = true;
          this.state.worlds[w.id] = wp;
          this.state.xp += 20;
          this.state.probux += 15;
          saveState(this.state);
          this.renderHUD();
          sfx.coin();
          this.toast(`📖 Lesson Complete! +20 XP & +15 💎`);
        }
        this.closeModal('lesson-modal');
        this.startWorldQuiz(w.id);
      }
    };
  }

  // =========================================================================
  // INTERACTIVE 3D LAB DRAWER (8 UNIQUE LIVE 3D SIMULATIONS!)
  // =========================================================================
  openLab(worldId) {
    this.activeWorldId = worldId;
    const w = WORLDS[worldId];
    this.world3d.teleportToWorld(worldId);
    this.world3d.focusOnMachine(worldId);
    $('lab-title').textContent = `${w.emoji} ${w.labTitle}`;
    $('lab-drawer').classList.remove('hidden');
    $('interact-prompt').classList.add('hidden');

    this.renderLabContent(worldId);
  }

  closeLab() {
    $('lab-drawer').classList.add('hidden');
    this.world3d.clearMachineFocus();
    this.showInteractPrompt(this.activeWorldId);
  }

  recordLabTrial(count = 1) {
    this.state.labTrials = (this.state.labTrials || 0) + count;
    this.awardBadgesIfAny();
    saveState(this.state);
  }

  renderLabContent(worldId) {
    const body = $('lab-body');
    const machine = this.world3d.machines[worldId];
    const mType = WORLDS[worldId]?.machineType;

    // --- WORLD 1: GIANT 3D SPINNER LAB ---
    if (mType === 'spinner') {
      if (!this.labState[0]) {
        this.labState[0] = { total: 0, counts: { Blue: 0, Pink: 0, Gold: 0, Green: 0, Purple: 0 }, last: 'Spin the 3D wheel!' };
      }
      const st = this.labState[0];
      const theo = { Blue: 3 / 8, Pink: 2 / 8, Gold: 1 / 8, Green: 1 / 8, Purple: 1 / 8 };
      const colors = { Blue: '#38bdf8', Pink: '#ec4899', Gold: '#facc15', Green: '#22c55e', Purple: '#a855f7' };

      const draw = () => {
        const bars = Object.keys(theo)
          .map((k) => {
            const pct = st.total ? Math.round((st.counts[k] / st.total) * 100) : 0;
            const tPct = Math.round(theo[k] * 100);
            return `
              <div class="bar-row">
                <span class="bar-label" style="color:${colors[k]}">${k} (${tPct}%)</span>
                <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${colors[k]}"></div></div>
                <span class="bar-pct">${st.counts[k]} (${pct}%)</span>
              </div>`;
          })
          .join('');
        body.innerHTML = `
          <div class="lab-card">
            <strong>8 Equal Slices:</strong> 3 Blue (37.5%), 2 Pink (25%), 1 Gold, 1 Green, 1 Purple (12.5% each).<br>
            <div style="margin-top:6px;color:#fde047;font-weight:800;">Result: ${st.last}</div>
          </div>
          <div class="lab-btn-row">
            <button id="lab-spin-1" class="rbx-btn rbx-btn-blue rbx-btn-sm">🎡 Spin 1x</button>
            <button id="lab-spin-10" class="rbx-btn rbx-btn-gold rbx-btn-sm">⚡ Spin 10x</button>
            <button id="lab-reset" class="rbx-btn rbx-btn-dark rbx-btn-sm">Reset</button>
          </div>
          <div class="lab-card">
            <div style="font-size:0.8rem;color:#94a3b8;margin-bottom:8px;">Total Spins: <strong>${st.total}</strong> (Compare vs theoretical % in parentheses!)</div>
            ${bars}
          </div>`;

        $('lab-spin-1').onclick = () => {
          const idx = Math.floor(Math.random() * 8);
          const name = machine.sliceNames[idx];
          sfx.tick();
          machine.spinTo(idx, () => {
            st.total++;
            st.counts[name]++;
            st.last = `Landed on ${name}!`;
            this.recordLabTrial(1);
            sfx.coin();
            draw();
          });
        };
        $('lab-spin-10').onclick = () => {
          let lastIdx = 0;
          for (let i = 0; i < 10; i++) {
            lastIdx = Math.floor(Math.random() * 8);
            const name = machine.sliceNames[lastIdx];
            st.total++;
            st.counts[name]++;
          }
          st.last = `Spun 10x! Last landed on ${machine.sliceNames[lastIdx]}`;
          machine.spinTo(lastIdx);
          this.recordLabTrial(10);
          sfx.coin();
          draw();
        };
        $('lab-reset').onclick = () => {
          this.labState[0] = { total: 0, counts: { Blue: 0, Pink: 0, Gold: 0, Green: 0, Purple: 0 }, last: 'Ready to spin!' };
          this.renderLabContent(0);
        };
      };
      draw();
      return;
    }

    // --- WORLD 2: 3D GUMBALL DISPENSER LAB ---
    if (mType === 'gumball') {
      if (!this.labState[1]) this.labState[1] = { total: 0, counts: { Red: 0, Blue: 0, Yellow: 0 }, last: 'Pop a gumball!' };
      const st = this.labState[1];
      const pool = [...Array(3).fill('Red'), ...Array(5).fill('Blue'), ...Array(4).fill('Yellow')];
      const hexMap = { Red: 0xef4444, Blue: 0x3b82f6, Yellow: 0xfacc15 };
      const cssMap = { Red: '#ef4444', Blue: '#3b82f6', Yellow: '#facc15' };

      const draw = () => {
        const notBlue = st.counts.Red + st.counts.Yellow;
        body.innerHTML = `
          <div class="lab-card">
            <strong>Jar Contents (12 total):</strong> 3 Red (1/4), 5 Blue (5/12), 4 Yellow (1/3).<br>
            <div style="margin-top:6px;color:#fde047;font-weight:800;">${st.last}</div>
          </div>
          <div class="lab-btn-row">
            <button id="lab-gb-1" class="rbx-btn rbx-btn-blue rbx-btn-sm">🍬 Pop 1 Gumball</button>
            <button id="lab-gb-12" class="rbx-btn rbx-btn-gold rbx-btn-sm">⚡ Pop 12x</button>
            <button id="lab-reset" class="rbx-btn rbx-btn-dark rbx-btn-sm">Reset</button>
          </div>
          <div class="lab-stat-grid">
            <div class="lab-stat"><div class="val">${st.total ? Math.round((st.counts.Blue / st.total) * 100) : 0}%</div><div class="lbl">Exp. P(Blue) [Theo: 42%]</div></div>
            <div class="lab-stat"><div class="val">${st.total ? Math.round((notBlue / st.total) * 100) : 0}%</div><div class="lbl">Exp. P(NOT Blue) [58%]</div></div>
          </div>
          <div class="lab-card">
            ${['Red', 'Blue', 'Yellow'].map((c) => {
              const pct = st.total ? Math.round((st.counts[c] / st.total) * 100) : 0;
              return `<div class="bar-row"><span class="bar-label" style="color:${cssMap[c]}">${c}</span><div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${cssMap[c]}"></div></div><span class="bar-pct">${st.counts[c]} (${pct}%)</span></div>`;
            }).join('')}
          </div>`;

        const popN = (n) => {
          let last = 'Blue';
          for (let i = 0; i < n; i++) {
            last = pool[Math.floor(Math.random() * pool.length)];
            st.total++;
            st.counts[last]++;
          }
          st.last = `Popped ${n === 1 ? 'a ' + last : n + ' gumballs (last: ' + last + ')'}!`;
          machine.dispense(hexMap[last]);
          this.recordLabTrial(n);
          sfx.coin();
          draw();
        };
        $('lab-gb-1').onclick = () => popN(1);
        $('lab-gb-12').onclick = () => popN(12);
        $('lab-reset').onclick = () => {
          this.labState[1] = { total: 0, counts: { Red: 0, Blue: 0, Yellow: 0 }, last: 'Pop a gumball!' };
          this.renderLabContent(1);
        };
      };
      draw();
      return;
    }

    // --- WORLD 3: 3D DICE CANNON & LAW OF LARGE NUMBERS LAB ---
    if (mType === 'dice') {
      if (!this.labState[2]) this.labState[2] = { total: 0, counts: [0, 0, 0, 0, 0, 0], last: 'Roll the 3D die!' };
      const st = this.labState[2];
      const cols = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#a855f7'];

      const draw = () => {
        body.innerHTML = `
          <div class="lab-card">
            Watch the <strong>6 glowing 3D towers</strong>! With a few rolls they look uneven — fire <strong>50 or 100 rolls</strong> to see the <strong>Law of Large Numbers</strong> level them near <strong>16.7%</strong>!
            <div style="margin-top:6px;color:#fde047;font-weight:800;">${st.last}</div>
          </div>
          <div class="lab-btn-row">
            <button id="lab-d-1" class="rbx-btn rbx-btn-blue rbx-btn-sm">🎲 Roll 1x</button>
            <button id="lab-d-10" class="rbx-btn rbx-btn-gold rbx-btn-sm">⚡ Roll 10x</button>
            <button id="lab-d-100" class="rbx-btn rbx-btn-purple rbx-btn-sm">🚀 Roll 100x</button>
            <button id="lab-reset" class="rbx-btn rbx-btn-dark rbx-btn-sm">Reset</button>
          </div>
          <div class="lab-card">
            <div style="font-size:0.8rem;color:#94a3b8;margin-bottom:8px;">Total Rolls: <strong>${st.total}</strong> • Theoretical: 16.7% each</div>
            ${st.counts.map((c, i) => {
              const pct = st.total ? ((c / st.total) * 100).toFixed(1) : '0.0';
              return `<div class="bar-row"><span class="bar-label">Face ${i + 1}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, Number(pct) * 3)}%;background:${cols[i]}"></div></div><span class="bar-pct">${c} (${pct}%)</span></div>`;
            }).join('')}
          </div>`;

        const rollN = (n) => {
          let last = 1;
          for (let i = 0; i < n; i++) {
            last = Math.floor(Math.random() * 6) + 1;
            st.counts[last - 1]++;
            st.total++;
          }
          st.last = `Rolled ${n}x! Latest face: 🎲 ${last}`;
          machine.triggerRoll(last, st.counts);
          this.recordLabTrial(n);
          sfx.tick();
          draw();
        };
        $('lab-d-1').onclick = () => rollN(1);
        $('lab-d-10').onclick = () => rollN(10);
        $('lab-d-100').onclick = () => rollN(100);
        $('lab-reset').onclick = () => {
          this.labState[2] = { total: 0, counts: [0, 0, 0, 0, 0, 0], last: 'Reset! Roll again!' };
          machine.updateBars([0, 0, 0, 0, 0, 0]);
          this.renderLabContent(2);
        };
      };
      draw();
      return;
    }

    // --- WORLD 4: COIN + DIE COMPOUND GRID LAB ---
    if (mType === 'arcade') {
      if (!this.labState[3]) this.labState[3] = { total: 0, grid: {}, last: 'Flip Coin + Roll Die!' };
      const st = this.labState[3];
      const draw = () => {
        const makeRow = (side) =>
          [1, 2, 3, 4, 5, 6]
            .map((d) => {
              const k = `${side}${d}`;
              const cnt = st.grid[k] || 0;
              const hi = cnt > 0 ? 'background:rgba(56,189,248,0.28);color:#fff;font-weight:900;' : 'color:#64748b;';
              return `<td style="${hi}">${k}<br><small>${cnt}</small></td>`;
            })
            .join('');
        body.innerHTML = `
          <div class="lab-card">
            <strong>2 × 6 = 12 Compound Outcomes!</strong> Each pair has a theoretical chance of <strong>1/12 (8.3%)</strong>.
            <div style="margin-top:6px;color:#fde047;font-weight:800;">${st.last}</div>
          </div>
          <div class="lab-btn-row">
            <button id="lab-cd-1" class="rbx-btn rbx-btn-blue rbx-btn-sm">🪙🎲 Play 1x</button>
            <button id="lab-cd-24" class="rbx-btn rbx-btn-gold rbx-btn-sm">⚡ Play 24x</button>
            <button id="lab-reset" class="rbx-btn rbx-btn-dark rbx-btn-sm">Reset</button>
          </div>
          <div class="lab-card">
            <table class="prob-table">
              <tr><th>H</th>${makeRow('H')}</tr>
              <tr><th>T</th>${makeRow('T')}</tr>
            </table>
            <div style="margin-top:8px;font-size:0.8rem;color:#94a3b8;">Total Trials: <strong>${st.total}</strong> • Unique pairs hit: <strong>${Object.keys(st.grid).length} / 12</strong></div>
          </div>`;

        const playN = (n) => {
          let lastH = true;
          let lastKey = 'H1';
          for (let i = 0; i < n; i++) {
            lastH = Math.random() < 0.5;
            const d = Math.floor(Math.random() * 6) + 1;
            lastKey = (lastH ? 'H' : 'T') + d;
            st.grid[lastKey] = (st.grid[lastKey] || 0) + 1;
            st.total++;
          }
          st.last = `Latest outcome: ${lastKey}!`;
          machine.trigger(lastH);
          this.recordLabTrial(n);
          sfx.coin();
          draw();
        };
        $('lab-cd-1').onclick = () => playN(1);
        $('lab-cd-24').onclick = () => playN(24);
        $('lab-reset').onclick = () => {
          this.labState[3] = { total: 0, grid: {}, last: 'Flip Coin + Roll Die!' };
          this.renderLabContent(3);
        };
      };
      draw();
      return;
    }

    // --- WORLD 5: WITH VS WITHOUT REPLACEMENT 3D URN LAB ---
    if (mType === 'tree') {
      if (!this.labState[4]) this.labState[4] = { gold: 4, cyan: 6, replace: false, draws: [] };
      const st = this.labState[4];

      const draw = () => {
        const tot = st.gold + st.cyan;
        machine.syncPool(st.gold, st.cyan);
        const pGold = tot > 0 ? `${st.gold}/${tot} (${Math.round((st.gold / tot) * 100)}%)` : 'Empty!';
        body.innerHTML = `
          <div class="lab-card">
            Watch the <strong>3D Glass Urn</strong>! Switch between <strong>Independent (With Replacement)</strong> and <strong>Dependent (Without Replacement)</strong>!
          </div>
          <div class="lab-card">
            <label class="toggle-switch">
              <input type="checkbox" id="lab-replace-toggle" ${st.replace ? 'checked' : ''} />
              <span class="toggle-slider"></span>
              <span class="toggle-label">${st.replace ? 'With Replacement (Independent)' : 'WITHOUT Replacement (Dependent!)'}</span>
            </label>
          </div>
          <div class="lab-stat-grid">
            <div class="lab-stat"><div class="val" style="color:#facc15">${st.gold} Gold / ${st.cyan} Cyan</div><div class="lbl">Inside 3D Jar (${tot} total)</div></div>
            <div class="lab-stat"><div class="val">${pGold}</div><div class="lbl">Next Draw P(Gold)</div></div>
          </div>
          <div class="lab-btn-row">
            <button id="lab-draw-1" class="rbx-btn rbx-btn-blue rbx-btn-sm" ${tot === 0 ? 'disabled' : ''}>🔮 Draw 1 Marble</button>
            <button id="lab-refill" class="rbx-btn rbx-btn-gold rbx-btn-sm">♻️ Refill Jar (4G, 6C)</button>
          </div>
          <div class="lab-card">
            <strong>Draw History:</strong><br>
            <div style="margin-top:6px;font-size:0.9rem;">${st.draws.length ? st.draws.join(' → ') : 'No draws yet'}</div>
          </div>`;

        $('lab-replace-toggle').onchange = (e) => {
          st.replace = e.target.checked;
          draw();
        };
        $('lab-draw-1').onclick = () => {
          const isGold = Math.random() < st.gold / (st.gold + st.cyan);
          st.draws.push(isGold ? '🟡 Gold' : '🔵 Cyan');
          if (!st.replace) {
            if (isGold) st.gold--;
            else st.cyan--;
          }
          this.recordLabTrial(1);
          sfx.coin();
          draw();
        };
        $('lab-refill').onclick = () => {
          st.gold = 4;
          st.cyan = 6;
          st.draws = [];
          sfx.click();
          draw();
        };
      };
      draw();
      return;
    }

    // --- WORLD 6: 3D HOLOGRAPHIC VENN LAB ---
    if (mType === 'venn') {
      const draw = () => {
        body.innerHTML = `
          <div class="lab-card">
            Explore the <strong>3D Holographic Venn Rings</strong> for a class of <strong>40 students</strong>:<br>
            • Only Art (Blue): <strong>12</strong><br>
            • BOTH Art &amp; Music (Gold Overlap): <strong>8</strong><br>
            • Only Music (Pink): <strong>10</strong><br>
            • Neither (Outside): <strong>10</strong>
          </div>
          <div class="lab-btn-row">
            <button class="rbx-btn rbx-btn-blue rbx-btn-sm" data-reg="onlyA">Only Art (12/40)</button>
            <button class="rbx-btn rbx-btn-gold rbx-btn-sm" data-reg="both">BOTH Overlap (8/40)</button>
            <button class="rbx-btn rbx-btn-purple rbx-btn-sm" data-reg="onlyB">Only Music (10/40)</button>
            <button class="rbx-btn rbx-btn-dark rbx-btn-sm" data-reg="none">Neither (10/40)</button>
          </div>
          <div class="lab-card" id="venn-lab-readout">
            <strong>Addition Rule Check:</strong><br>
            P(Art) = 20/40 • P(Music) = 18/40 • P(Both) = 8/40<br>
            <strong>P(Art OR Music)</strong> = 20/40 + 18/40 − 8/40 = <strong>30/40 = 3/4 (75%)!</strong>
          </div>`;

        body.querySelectorAll('[data-reg]').forEach((btn) => {
          btn.onclick = () => {
            const reg = btn.dataset.reg;
            machine.highlightRegion(reg);
            this.recordLabTrial(1);
            sfx.click();
            const texts = {
              onlyA: '🔵 <strong>Only Art:</strong> 12/40 = 30%. Notice Total Art = 12 + 8 = 20!',
              both: '⭐ <strong>Intersection (A ∩ B):</strong> 8/40 = 20%. Subtract this once in the Addition Rule so it is not double-counted!',
              onlyB: '🩷 <strong>Only Music:</strong> 10/40 = 25%. Total Music = 10 + 8 = 18!',
              none: '⬜ <strong>Neither (Complement of Union):</strong> 10/40 = 25% = 1 − P(Art or Music)!'
            };
            $('venn-lab-readout').innerHTML = texts[reg];
          };
        });
      };
      draw();
      return;
    }

    // --- WORLD 7: 3D PERMUTATIONS VS COMBINATIONS VAULT LAB ---
    if (mType === 'combo') {
      const gems = [
        { code: 'R', name: 'Ruby', hex: 0xef4444, css: '#ef4444' },
        { code: 'B', name: 'Sapphire', hex: 0x3b82f6, css: '#3b82f6' },
        { code: 'G', name: 'Emerald', hex: 0x22c55e, css: '#22c55e' },
        { code: 'Y', name: 'Gold', hex: 0xfacc15, css: '#facc15' },
        { code: 'P', name: 'Amethyst', hex: 0xa855f7, css: '#a855f7' },
        { code: 'O', name: 'Topaz', hex: 0xf97316, css: '#f97316' }
      ];
      if (!this.labState.combo) {
        this.labState.combo = { n: 5, r: 3, orderMatters: true, current: [0, 1, 2] };
      }
      const st = this.labState.combo;

      const draw = () => {
        const permCount = nPr(st.n, st.r);
        const combCount = nCr(st.n, st.r);
        const rFact = factorial(st.r);
        const chosen = st.current.slice(0, st.r).map((idx) => gems[idx]);
        machine.setSelection(chosen.map((g) => g.hex), st.orderMatters);

        const badges = chosen
          .map((g, idx) => `<span style="display:inline-block;padding:3px 9px;border-radius:8px;background:${g.css};color:#0f172a;font-weight:900;margin:2px;">${st.orderMatters ? `#${idx + 1} ` : ''}${g.name}</span>`)
          .join(st.orderMatters ? ' → ' : ' + ');

        body.innerHTML = `
          <div class="lab-card">
            Watch the <strong>3D Vault Podiums</strong>! In <strong>Permutation Mode</strong>, podiums have 1st/2nd/3rd heights (order matters). In <strong>Combination Mode</strong>, all heights level out (order doesn't matter)!
          </div>
          <div class="lab-card">
            <label class="toggle-switch">
              <input type="checkbox" id="combo-order-toggle" ${st.orderMatters ? 'checked' : ''} />
              <span class="toggle-slider"></span>
              <span class="toggle-label">${st.orderMatters ? 'Permutation: ORDER MATTERS (nPr)' : 'Combination: ORDER DOES NOT MATTER (nCr)'}</span>
            </label>
          </div>
          <div class="lab-btn-row">
            <button id="combo-n4" class="rbx-btn ${st.n === 4 ? 'rbx-btn-blue' : 'rbx-btn-dark'} rbx-btn-sm">n = 4</button>
            <button id="combo-n5" class="rbx-btn ${st.n === 5 ? 'rbx-btn-blue' : 'rbx-btn-dark'} rbx-btn-sm">n = 5</button>
            <button id="combo-n6" class="rbx-btn ${st.n === 6 ? 'rbx-btn-blue' : 'rbx-btn-dark'} rbx-btn-sm">n = 6</button>
            <button id="combo-r2" class="rbx-btn ${st.r === 2 ? 'rbx-btn-purple' : 'rbx-btn-dark'} rbx-btn-sm">r = 2</button>
            <button id="combo-r3" class="rbx-btn ${st.r === 3 ? 'rbx-btn-purple' : 'rbx-btn-dark'} rbx-btn-sm">r = 3</button>
          </div>
          <div class="lab-stat-grid">
            <div class="lab-stat"><div class="val" style="color:${st.orderMatters ? '#fde047' : '#94a3b8'}">${permCount}</div><div class="lbl"><sub>${st.n}</sub>P<sub>${st.r}</sub> (Ordered)</div></div>
            <div class="lab-stat"><div class="val" style="color:${!st.orderMatters ? '#4ade80' : '#94a3b8'}">${combCount}</div><div class="lbl"><sub>${st.n}</sub>C<sub>${st.r}</sub> (Unordered)</div></div>
          </div>
          <div class="lab-card">
            <div style="font-size:0.82rem;color:#cbd5e1;margin-bottom:6px;">
              Notice: <strong>${permCount} ÷ ${st.r}! (${rFact}) = ${combCount}</strong>! Each group of ${st.r} gems can be shuffled in ${rFact} ways!
            </div>
            <div style="margin:6px 0;">${badges}</div>
            <div class="lab-btn-row" style="margin-top:8px;">
              <button id="combo-pick" class="rbx-btn rbx-btn-gold rbx-btn-sm">🎲 Random Pick</button>
              <button id="combo-shuffle" class="rbx-btn rbx-btn-blue rbx-btn-sm">🔀 Swap Order</button>
            </div>
          </div>`;

        $('combo-order-toggle').onchange = (e) => { st.orderMatters = e.target.checked; sfx.click(); draw(); };
        $('combo-n4').onclick = () => { st.n = 4; st.current = [0, 1, 2]; sfx.click(); draw(); };
        $('combo-n5').onclick = () => { st.n = 5; st.current = [0, 1, 2]; sfx.click(); draw(); };
        $('combo-n6').onclick = () => { st.n = 6; st.current = [0, 1, 2]; sfx.click(); draw(); };
        $('combo-r2').onclick = () => { st.r = 2; sfx.click(); draw(); };
        $('combo-r3').onclick = () => { st.r = 3; sfx.click(); draw(); };
        $('combo-pick').onclick = () => {
          const pool = Array.from({ length: st.n }, (_, i) => i).sort(() => Math.random() - 0.5);
          st.current = pool.slice(0, st.r);
          this.recordLabTrial(1);
          sfx.coin();
          draw();
        };
        $('combo-shuffle').onclick = () => {
          const slice = st.current.slice(0, st.r);
          slice.push(slice.shift());
          st.current = slice;
          this.recordLabTrial(1);
          sfx.tick();
          this.toast(st.orderMatters ? '🔀 New order = DIFFERENT Permutation!' : '✅ Swapped order = SAME Combination!');
          draw();
        };
      };
      draw();
      return;
    }

    // --- WORLD 8: DETECTIVE CHEST SCANNER & BAYES LAB ---
    if (mType === 'detective') {
      if (!this.labState[6]) this.labState[6] = { mode: 'all', bayesText: 'Click "Run 100-Chest Bayes Scan" below!' };
      const st = this.labState[6];

      const draw = () => {
        machine.setFilter(st.mode);
        const info = {
          all: 'Showing <strong>All 6 Chests</strong> (2 Gold, 4 Silver).<br>Unconditional P(Gold) = <strong>2/6 = 1/3</strong>.',
          gold: 'Clue: <strong>"GIVEN it is Gold!"</strong> Sample space shrinks to ONLY the 2 Gold chests → P(Gold | Gold) = <strong>100%</strong>!',
          silver: 'Clue: <strong>"GIVEN it is Silver!"</strong> Sample space shrinks to ONLY the 4 Silver chests!'
        };
        body.innerHTML = `
          <div class="lab-card">
            <strong>Shrinking the Sample Space:</strong> Click a clue to filter the 3D Mystery Chests!
            <div style="margin-top:8px;color:#7dd3fc;">${info[st.mode]}</div>
          </div>
          <div class="lab-btn-row">
            <button id="det-all" class="rbx-btn rbx-btn-dark rbx-btn-sm">All 6</button>
            <button id="det-gold" class="rbx-btn rbx-btn-gold rbx-btn-sm">Given: Gold</button>
            <button id="det-silver" class="rbx-btn rbx-btn-blue rbx-btn-sm">Given: Silver</button>
          </div>
          <div class="lab-card">
            <strong>🕵️ Bayes’ Theorem Scanner Simulator</strong><br>
            <small style="color:#cbd5e1">20% of chests have Magic Gems. Scanner catches 90% of real gems, but false-beeps on 15% of empty chests!</small>
            <div style="margin:10px 0;">
              <button id="det-bayes" class="rbx-btn rbx-btn-purple rbx-btn-sm rbx-btn-full">📡 Run 100-Chest Bayes Scan</button>
            </div>
            <div style="font-size:0.86rem;color:#fde047;">${st.bayesText}</div>
          </div>`;

        $('det-all').onclick = () => { st.mode = 'all'; sfx.click(); draw(); };
        $('det-gold').onclick = () => { st.mode = 'gold'; sfx.click(); draw(); };
        $('det-silver').onclick = () => { st.mode = 'silver'; sfx.click(); draw(); };
        $('det-bayes').onclick = () => {
          let tp = 0, fp = 0;
          for (let i = 0; i < 100; i++) {
            const isMagic = Math.random() < 0.2;
            if (isMagic && Math.random() < 0.9) tp++;
            if (!isMagic && Math.random() < 0.15) fp++;
          }
          const tot = tp + fp;
          const pct = tot ? Math.round((tp / tot) * 100) : 0;
          st.bayesText = `Scanned 100 chests → ${tp} True Beeps + ${fp} False Beeps = ${tot} Total Beeps.<br><strong>P(Magic | Beep) = ${tp}/${tot} = ${pct}%!</strong> (Theoretical: 60%)`;
          this.recordLabTrial(10);
          sfx.coin();
          draw();
        };
      };
      draw();
      return;
    }

    // --- WORLD 9: 3D GOLDEN BINOMIAL PLINKO LAB ---
    if (mType === 'plinko') {
      if (!this.labState[7]) this.labState[7] = { total: 0, buckets: [0, 0, 0, 0, 0], last: 'Drop a Golden Plinko ball!' };
      const st = this.labState[7];
      const theo = [1 / 16, 4 / 16, 6 / 16, 4 / 16, 1 / 16];

      const draw = () => {
        body.innerHTML = `
          <div class="lab-card">
            <strong>4 Rows of Pegs (n = 4, p = 0.5)!</strong> Each bucket counts how many RIGHT bounces (k = 0..4) a ball took — that's the exact <strong>Binomial Distribution</strong>!
            <div style="margin-top:6px;color:#fde047;font-weight:800;">${st.last}</div>
          </div>
          <div class="lab-btn-row">
            <button id="lab-pl-1" class="rbx-btn rbx-btn-gold rbx-btn-sm">🟡 Drop 1 Ball</button>
            <button id="lab-pl-20" class="rbx-btn rbx-btn-purple rbx-btn-sm">🚀 Drop 20 Balls</button>
            <button id="lab-reset" class="rbx-btn rbx-btn-dark rbx-btn-sm">Reset</button>
          </div>
          <div class="lab-card">
            <div style="font-size:0.8rem;color:#94a3b8;margin-bottom:8px;">Total Drops: <strong>${st.total}</strong> • Pascal Row: 1, 4, 6, 4, 1</div>
            ${st.buckets.map((c, k) => {
              const pct = st.total ? Math.round((c / st.total) * 100) : 0;
              const tPct = Math.round(theo[k] * 100);
              return `<div class="bar-row"><span class="bar-label">k=${k} (${tPct}%)</span><div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, pct * 2)}%;background:#a855f7"></div></div><span class="bar-pct">${c} (${pct}%)</span></div>`;
            }).join('')}
          </div>`;

        const dropN = (n) => {
          let lastPath = [0];
          let lastK = 0;
          for (let i = 0; i < n; i++) {
            let rights = 0;
            const path = [0];
            let x = 0;
            for (let r = 0; r < 4; r++) {
              const goR = Math.random() < 0.5;
              if (goR) rights++;
              x += goR ? 0.45 : -0.45;
              path.push(x);
            }
            st.buckets[rights]++;
            st.total++;
            lastPath = path;
            lastK = rights;
          }
          st.last = `Dropped ${n}x! Latest landed in Bucket k = ${lastK}!`;
          machine.dropBall(lastPath, st.buckets);
          this.recordLabTrial(n);
          sfx.coin();
          draw();
        };
        $('lab-pl-1').onclick = () => dropN(1);
        $('lab-pl-20').onclick = () => dropN(20);
        $('lab-reset').onclick = () => {
          this.labState[7] = { total: 0, buckets: [0, 0, 0, 0, 0], last: 'Drop a Golden Plinko ball!' };
          this.renderLabContent(7);
        };
      };
      draw();
    }
  }

  // =========================================================================
  // CHALLENGE / QUIZ ENGINE (WORLD CHALLENGE + SKY ARENA MIXED MODE)
  // =========================================================================
  startWorldQuiz(worldId) {
    this.closeLab();
    const w = WORLDS[worldId];
    this.quizSession = {
      mode: 'world',
      worldId,
      title: `${w.emoji} ${w.name}`,
      eyebrow: `WORLD ${w.id + 1} CHALLENGE • ${w.grade.toUpperCase()}`,
      questions: w.generateQuestions(),
      idx: 0,
      correct: 0,
      answered: false,
      xpEarned: 0,
      probuxEarned: 0
    };
    this.world3d.setInputPaused(true);
    $('quiz-modal').classList.remove('hidden');
    this.renderQuizQuestion();
  }

  startArenaQuiz() {
    this.closeLab();
    const unlocked = WORLDS.filter((w) => isWorldUnlocked(this.state, w.id)).map((w) => w.id);
    this.quizSession = {
      mode: 'arena',
      worldId: null,
      title: '⚡ Sky Arena Mixed Challenge',
      eyebrow: `SKY ARENA • MIXED REVIEW (${unlocked.length} WORLDS)`,
      questions: generateArenaQuestions(unlocked, 8),
      idx: 0,
      correct: 0,
      answered: false,
      xpEarned: 0,
      probuxEarned: 0
    };
    this.world3d.setInputPaused(true);
    $('quiz-modal').classList.remove('hidden');
    this.renderQuizQuestion();
  }

  renderQuizQuestion() {
    const sess = this.quizSession;
    const q = sess.questions[sess.idx];
    sess.answered = false;

    $('quiz-eyebrow').textContent = q.sourceWorldName ? `${sess.eyebrow} • ${q.sourceWorldName}` : sess.eyebrow;
    $('quiz-progress-label').textContent = `Question ${sess.idx + 1} of ${sess.questions.length}`;
    $('quiz-score-pill').textContent = `Score: ${sess.correct}/${sess.idx}`;
    $('quiz-streak-pill').textContent = `🔥 ${this.state.currentStreak}`;
    $('quiz-bar-fill').style.width = `${(sess.idx / sess.questions.length) * 100}%`;

    const vis = $('quiz-visual');
    if (q.visual) {
      vis.innerHTML = q.visual;
      vis.classList.remove('hidden');
    } else {
      vis.innerHTML = '';
      vis.classList.add('hidden');
    }

    $('quiz-question-text').innerHTML = q.prompt;
    $('quiz-hint-box').classList.add('hidden');
    $('quiz-feedback-box').classList.add('hidden');
    $('btn-quiz-next').classList.add('hidden');
    $('btn-quiz-hint').classList.remove('hidden');
    $('btn-quiz-hint').disabled = false;

    $('btn-quiz-hint').onclick = () => {
      sfx.click();
      $('quiz-hint-box').innerHTML = `💡 <strong>Hint:</strong> ${q.hint}`;
      $('quiz-hint-box').classList.remove('hidden');
      $('btn-quiz-hint').disabled = true;
    };

    const inputArea = $('quiz-input-area');
    inputArea.innerHTML = '';

    if (q.type === 'mc') {
      const grid = document.createElement('div');
      grid.className = 'quiz-options-grid';
      const letters = ['A', 'B', 'C', 'D'];
      q.options.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-option-btn';
        btn.innerHTML = `<span class="opt-letter">${letters[i]}</span><span>${opt}</span>`;
        btn.onclick = () => this.submitAnswer(opt, btn, grid);
        grid.appendChild(btn);
      });
      inputArea.appendChild(grid);
    } else {
      const row = document.createElement('div');
      row.className = 'quiz-text-input-row';
      row.innerHTML = `
        <input id="quiz-num-input" class="quiz-text-input" type="text" placeholder="Type fraction (e.g. 3/8), decimal (0.375), or %" autocomplete="off" />
        <button id="quiz-num-submit" class="rbx-btn rbx-btn-blue">Check Answer ✓</button>
        <div class="input-format-hint">Accepts fractions like <strong>3/8</strong>, decimals like <strong>0.375</strong>, percentages like <strong>37.5%</strong>, or whole numbers!</div>
      `;
      inputArea.appendChild(row);
      const inp = $('quiz-num-input');
      const submitBtn = $('quiz-num-submit');
      setTimeout(() => inp.focus(), 60);

      const doSubmit = () => {
        if (sess.answered) return;
        const val = inp.value.trim();
        if (!val) return;
        this.submitAnswer(val, submitBtn);
      };
      submitBtn.onclick = doSubmit;
      inp.onkeydown = (e) => {
        if (e.key === 'Enter') doSubmit();
      };
    }
  }

  submitAnswer(rawAnswer, clickedBtn, optionsGrid) {
    const sess = this.quizSession;
    if (sess.answered) return;
    const q = sess.questions[sess.idx];

    let isCorrect = false;
    let extraNote = '';

    if (q.type === 'mc') {
      isCorrect = rawAnswer === q.answer;
      optionsGrid.querySelectorAll('button').forEach((b) => {
        b.disabled = true;
        const text = b.querySelector('span:last-child').textContent;
        if (text === q.answer) b.classList.add('correct');
      });
      if (!isCorrect && clickedBtn) clickedBtn.classList.add('wrong');
    } else {
      const parsed = parseNumericAnswer(rawAnswer);
      if (parsed == null) {
        this.toast('⚠️ Please enter a number, fraction (like 1/4), or percent (like 25%)');
        return;
      }
      isCorrect = isClose(parsed, q.answerValue, 0.004);
      const inp = $('quiz-num-input');
      if (inp) inp.disabled = true;
      if (clickedBtn) clickedBtn.disabled = true;

      if (isCorrect && rawAnswer.includes('/')) {
        const [a, b] = rawAnswer.split('/').map(Number);
        if (a && b && fracStr(a, b) !== `${a}/${b}`) {
          extraNote = ` (Pro tip: ${a}/${b} simplifies to <strong>${fracStr(a, b)}</strong>!)`;
        }
      }
    }

    sess.answered = true;
    this.state.totalAnswered++;

    const fb = $('quiz-feedback-box');
    fb.classList.remove('hidden', 'ok', 'bad');

    if (isCorrect) {
      sess.correct++;
      this.state.totalCorrect++;
      this.state.currentStreak++;
      if (this.state.currentStreak > this.state.bestStreak) {
        this.state.bestStreak = this.state.currentStreak;
      }
      const streakBonus = this.state.currentStreak >= 3 ? 5 : 0;
      const xpGain = 20 + streakBonus;
      const probuxGain = 10 + streakBonus;
      sess.xpEarned += xpGain;
      sess.probuxEarned += probuxGain;
      this.state.xp += xpGain;
      this.state.probux += probuxGain;

      fb.classList.add('ok');
      fb.innerHTML = `<strong>🎉 Awesome! (+${xpGain} XP, +${probuxGain} 💎${streakBonus ? ' Streak Bonus!' : ''})</strong>${extraNote}<br>${q.explanation}`;
      sfx.correct();
      this.world3d.celebratePlayer();
    } else {
      this.state.currentStreak = 0;
      const rightLabel = q.type === 'mc' ? q.answer : q.displayAnswer;
      fb.classList.add('bad');
      fb.innerHTML = `<strong>Not quite — keep going!</strong> The answer is <strong>${rightLabel}</strong>.<br>${q.explanation}`;
      sfx.wrong();
    }

    this.awardBadgesIfAny();
    saveState(this.state);
    this.renderHUD();
    $('quiz-score-pill').textContent = `Score: ${sess.correct}/${sess.idx + 1}`;
    $('quiz-streak-pill').textContent = `🔥 ${this.state.currentStreak}`;
    $('quiz-bar-fill').style.width = `${((sess.idx + 1) / sess.questions.length) * 100}%`;

    const nextBtn = $('btn-quiz-next');
    nextBtn.textContent = sess.idx + 1 >= sess.questions.length ? 'See Results 🏆' : 'Next Question →';
    nextBtn.classList.remove('hidden');
    nextBtn.onclick = () => {
      sfx.click();
      if (sess.idx + 1 < sess.questions.length) {
        sess.idx++;
        this.renderQuizQuestion();
      } else {
        this.finishQuiz();
      }
    };
  }

  finishQuiz() {
    const sess = this.quizSession;
    const pct = Math.round((sess.correct / sess.questions.length) * 100);
    let stars = 0;
    if (pct >= 100) stars = 3;
    else if (pct >= 80) stars = 2;
    else if (pct >= 60) stars = 1;

    let unlockedNext = null;
    if (sess.mode === 'world') {
      const prevUnlockedNext = sess.worldId + 1 < WORLDS.length ? isWorldUnlocked(this.state, sess.worldId + 1) : true;
      const wp = this.state.worlds[sess.worldId] || { lessonDone: false, stars: 0, bestPct: 0, attempts: 0 };
      wp.attempts = (wp.attempts || 0) + 1;
      wp.bestPct = Math.max(wp.bestPct || 0, pct);
      wp.stars = Math.max(wp.stars || 0, stars);
      this.state.worlds[sess.worldId] = wp;

      if (!prevUnlockedNext && sess.worldId + 1 < WORLDS.length && isWorldUnlocked(this.state, sess.worldId + 1)) {
        unlockedNext = WORLDS[sess.worldId + 1];
        this.world3d.refreshBridgeLocks();
      }
      this.updateIslandBanner(sess.worldId);
    }

    // Bonus completion Probux
    const bonusProbux = stars * 15;
    if (bonusProbux > 0) {
      this.state.probux += bonusProbux;
      sess.probuxEarned += bonusProbux;
    }

    // Record session history
    this.state.history.unshift({
      date: new Date().toISOString(),
      worldId: sess.worldId,
      worldName: sess.title,
      mode: sess.mode,
      correct: sess.correct,
      total: sess.questions.length,
      pct,
      stars: sess.mode === 'world' ? stars : null,
      xpEarned: sess.xpEarned,
      probuxEarned: sess.probuxEarned
    });
    if (this.state.history.length > 60) this.state.history.length = 60;

    this.awardBadgesIfAny();
    saveState(this.state);
    this.renderHUD();

    if (stars >= 1) {
      sfx.fanfare();
      this.world3d.celebratePlayer();
    }

    $('quiz-visual').classList.add('hidden');
    $('quiz-hint-box').classList.add('hidden');
    $('quiz-feedback-box').classList.add('hidden');
    $('btn-quiz-hint').classList.add('hidden');
    $('btn-quiz-next').classList.add('hidden');
    $('quiz-progress-label').textContent = 'Challenge Complete!';

    const starLine = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    const unlockBanner = unlockedNext
      ? `<div class="example-box" style="margin:12px 0;text-align:center;">🌉 <strong>NEW ISLAND BRIDGE UNLOCKED!</strong><br>${unlockedNext.emoji} <strong>${unlockedNext.name}</strong> (${unlockedNext.grade}) is now open!</div>`
      : '';

    $('quiz-question-text').innerHTML = `
      <div class="quiz-summary-box">
        <div class="summary-stars" style="color:#facc15;">${starLine}</div>
        <h3 style="font-family:var(--font-display);font-size:1.5rem;">You scored ${sess.correct} / ${sess.questions.length} (${pct}%)!</h3>
        <p style="color:#cbd5e1;margin-top:6px;">
          ${stars === 3 ? 'Flawless mastery! You crushed every single question!' : stars >= 1 ? 'Great job! Replay anytime with fresh numbers for 3 stars!' : 'Almost there! Review the Concept Lesson or 3D Lab and try again!'}
        </p>
        ${unlockBanner}
        <div class="summary-rewards">
          <div class="reward-chip">⚡ +${sess.xpEarned} XP</div>
          <div class="reward-chip">💎 +${sess.probuxEarned} Probux</div>
        </div>
      </div>
    `;

    $('quiz-input-area').innerHTML = `
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
        <button id="sum-retry" class="rbx-btn rbx-btn-blue">🔄 Fresh Questions</button>
        ${unlockedNext ? `<button id="sum-next-world" class="rbx-btn rbx-btn-green">🚀 Go to ${unlockedNext.name}!</button>` : ''}
        <button id="sum-shop" class="rbx-btn rbx-btn-gold">👑 Visit Wardrobe</button>
        <button id="sum-done" class="rbx-btn rbx-btn-dark">Back to 3D World</button>
      </div>
    `;

    $('sum-retry').onclick = () => {
      sfx.click();
      if (sess.mode === 'world') this.startWorldQuiz(sess.worldId);
      else this.startArenaQuiz();
    };
    if (unlockedNext) {
      $('sum-next-world').onclick = () => {
        this.closeModal('quiz-modal');
        this.world3d.teleportToWorld(unlockedNext.id);
      };
    }
    $('sum-shop').onclick = () => {
      this.closeModal('quiz-modal');
      this.openShopModal();
    };
    $('sum-done').onclick = () => this.closeModal('quiz-modal');
  }

  // =========================================================================
  // WORLD MAP / TELEPORT MODAL
  // =========================================================================
  openMapModal() {
    this.world3d.setInputPaused(true);
    $('toggle-explorer-mode').checked = !!this.state.explorerMode;
    this.renderWorldGrid();
    $('map-modal').classList.remove('hidden');
  }

  renderWorldGrid() {
    const grid = $('world-grid');
    grid.innerHTML = '';
    WORLDS.forEach((w) => {
      const unlocked = isWorldUnlocked(this.state, w.id);
      const wp = this.state.worlds[w.id] || {};
      const stars = wp.stars || 0;
      const card = document.createElement('div');
      card.className = `world-card ${w.id === this.activeWorldId ? 'current' : ''} ${unlocked ? '' : 'locked'}`;
      card.innerHTML = `
        <div class="world-card-top">
          <span class="world-emoji">${unlocked ? w.emoji : '🔒'}</span>
          <span class="world-grade">${w.grade}</span>
        </div>
        <div class="world-name">${w.id + 1}. ${w.name}</div>
        <div class="world-topic">${w.shortTopic}</div>
        <div class="world-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        <button class="rbx-btn ${unlocked ? 'rbx-btn-blue' : 'rbx-btn-dark'} rbx-btn-sm rbx-btn-full" ${unlocked ? '' : 'disabled'}>
          ${unlocked ? '🚀 Teleport Here' : 'Earn 1★ on World ' + w.id}
        </button>
      `;
      if (unlocked) {
        card.querySelector('button').onclick = () => {
          this.closeModal('map-modal');
          this.world3d.teleportToWorld(w.id);
        };
      }
      grid.appendChild(card);
    });
  }

  // =========================================================================
  // AVATAR WARDROBE & 3D PET SHOP
  // =========================================================================
  openShopModal() {
    this.world3d.setInputPaused(true);
    $('shop-probux').textContent = this.state.probux;
    this.renderShopGrid();
    $('shop-modal').classList.remove('hidden');
  }

  renderShopGrid() {
    $('shop-probux').textContent = this.state.probux;
    const grid = $('shop-grid');
    grid.innerHTML = '';

    const items = SHOP_ITEMS.filter((i) => i.cat === this.activeShopCat);
    items.forEach((item) => {
      const owned = this.state.ownedItems.includes(item.id);
      const equipped = this.state.equipped[item.cat] === item.id;
      const canAfford = this.state.probux >= item.price;

      const card = document.createElement('div');
      card.className = `shop-item ${equipped ? 'equipped' : ''}`;
      card.innerHTML = `
        <div class="shop-icon" ${item.color ? `style="background:${item.color}"` : ''}>${item.icon}</div>
        <div class="shop-item-name">${item.name}</div>
        <div class="shop-item-desc">${item.desc}</div>
        <button class="rbx-btn rbx-btn-sm rbx-btn-full ${equipped ? 'rbx-btn-green' : owned ? 'rbx-btn-blue' : canAfford ? 'rbx-btn-gold' : 'rbx-btn-dark'}" ${!owned && !canAfford ? 'disabled' : ''}>
          ${equipped ? '✓ Equipped' : owned ? 'Equip' : `💎 ${item.price}`}
        </button>
      `;

      card.querySelector('button').onclick = () => {
        if (equipped) return;
        if (!owned) {
          if (this.state.probux < item.price) return;
          this.state.probux -= item.price;
          this.state.ownedItems.push(item.id);
          sfx.fanfare();
          this.toast(`🛍️ Unlocked ${item.name}!`);
        } else {
          sfx.click();
        }
        this.state.equipped[item.cat] = item.id;
        this.awardBadgesIfAny();
        saveState(this.state);
        this.world3d.applyCustomization(this.state.equipped);
        this.renderHUD();
        this.renderShopGrid();
      };
      grid.appendChild(card);
    });
  }

  // =========================================================================
  // SCORES, MASTERY & LOCAL DOWNLOADS MODAL
  // =========================================================================
  openScoresModal() {
    this.world3d.setInputPaused(true);
    const lv = getLevelInfo(this.state.xp);
    const totalStars = getTotalStars(this.state, WORLDS.length);
    const acc = this.state.totalAnswered ? Math.round((this.state.totalCorrect / this.state.totalAnswered) * 100) : 0;

    $('scores-summary-grid').innerHTML = `
      <div class="score-stat-card"><div class="big">Lv. ${lv.level}</div><div class="lbl">${lv.rank}</div></div>
      <div class="score-stat-card"><div class="big" style="color:#facc15;">⭐ ${totalStars}/${WORLDS.length * 3}</div><div class="lbl">Mastery Stars</div></div>
      <div class="score-stat-card"><div class="big" style="color:#4ade80;">${acc}%</div><div class="lbl">${this.state.totalCorrect}/${this.state.totalAnswered} Correct</div></div>
      <div class="score-stat-card"><div class="big" style="color:#fb923c;">🔥 ${this.state.bestStreak}</div><div class="lbl">Best Streak</div></div>
      <div class="score-stat-card"><div class="big" style="color:#fde047;">💎 ${this.state.probux}</div><div class="lbl">Probux</div></div>
    `;

    $('scores-worlds-list').innerHTML = WORLDS.map((w) => {
      const wp = this.state.worlds[w.id] || {};
      const st = wp.stars || 0;
      const best = wp.bestPct != null ? `${wp.bestPct}%` : '—';
      return `
        <div class="score-world-row">
          <div><strong>${w.emoji} ${w.id + 1}. ${w.name}</strong><br><small style="color:#94a3b8">${w.grade}</small></div>
          <div style="text-align:right">
            <span style="color:#facc15;letter-spacing:1px;">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span><br>
            <small style="color:#7dd3fc;">Best: ${best}</small>
          </div>
        </div>`;
    }).join('');

    $('scores-badges').innerHTML = BADGE_DEFS.map((b) => {
      const has = this.state.badges.includes(b.id);
      return `<span class="badge-chip ${has ? '' : 'locked'}" title="${b.desc}">${b.icon} ${b.name}</span>`;
    }).join('');

    $('scores-history').innerHTML = this.state.history.length
      ? this.state.history
          .slice(0, 20)
          .map(
            (h) => `
          <div class="history-row">
            <span><strong>${h.worldName}</strong><br><small style="color:#94a3b8">${new Date(h.date).toLocaleDateString()}</small></span>
            <span style="text-align:right;color:#4ade80;font-weight:800;">${h.correct}/${h.total} (${h.pct}%)<br><small style="color:#fde047">+${h.xpEarned} XP</small></span>
          </div>`
          )
          .join('')
      : '<div style="color:#64748b;font-size:0.84rem;">Complete your first challenge to log scores here!</div>';

    $('scores-modal').classList.remove('hidden');
  }

  // ---------- Mobile / Touch Controls ----------
  setupTouchControls() {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (!isTouch) return;
    $('touch-controls').classList.remove('hidden');

    const map = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    document.querySelectorAll('.dpad-btn').forEach((btn) => {
      const [dx, dz] = map[btn.dataset.dir];
      const start = (e) => { e.preventDefault(); this.world3d.setTouchMove(dx, dz); };
      const stop = (e) => { e.preventDefault(); this.world3d.setTouchMove(0, 0); };
      btn.addEventListener('touchstart', start, { passive: false });
      btn.addEventListener('touchend', stop, { passive: false });
      btn.addEventListener('touchcancel', stop, { passive: false });
    });
    $('touch-jump').addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.world3d.triggerJump();
    }, { passive: false });
  }
}
