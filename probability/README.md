# ProbBlox Academy — 3D Probability Learning Game

A Roblox-inspired 3D game-based learning adventure built with **Three.js** and pure static HTML/CSS/ES Modules — designed to help Grade 7/8 learners master every core probability concept and advance all the way into High School / Honors probability!

## Highlights
- **Roblox-Style 3D Archipelago**: 9 floating studded plastic islands connected by glowing Obby stepping-stone bridges, playable customizable blocky avatar (outfits, hats, wings, jetpacks, trails, and floating 3D pets!), collectible Probux gems, and NPC guides.
- **9 Progressive Worlds (Grade 7 → Combinatorics → Grade 11 Honors)**:
  1. **Chance Meadow** (Grade 7 Basics): Probability scale (0 to 1), fractions, decimals & percentages + **Giant 3D Spinner Lab**
  2. **Gumball Plaza** (Grade 7 Core): Sample space, $P(E)$, and Complementary Events $P(\text{not } E)$ + **3D Gumball Dispenser Lab**
  3. **Dice Falls Lab** (Grade 7 Experiments): Experimental vs. Theoretical, Law of Large Numbers & Predictions + **3D Dice Cannon & Live 3D Histogram**
  4. **Twin Towers Arcade** (Grade 7/8 Compound): Fundamental Counting Principle & 2D Outcome Grids + **3D Coin + Die Twin Machine**
  5. **Treehouse Trails** (Grade 8): Independent vs. Dependent Events (with/without replacement), Tree Diagrams & "At Least One" + **3D Glass Urn Lab**
  6. **Venn Vault** (Grade 8/9): Mutually Exclusive vs. Overlapping, Addition Rule & Two-Way Tables + **3D Holographic Venn Rings**
  7. **Combo Fortress** (Grade 8/9 Counting): Factorials ($n!$), Permutations ($_nP_r$), Combinations ($_nC_r$) & Combinatorial Probability + **3D Permutations vs. Combinations Vault Lab**
  8. **Detective Peak** (Grade 9/10): Conditional Probability $P(A \mid B)$ & intuitive Bayes' Theorem + **3D Mystery Chest Scanner**
  9. **Grandmaster Sky Citadel** (Grade 10/11 Honors): Expected Value $E[X]$, Fair Games & Binomial Probability (building on World 7's $_nC_k$) + **3D Golden Plinko / Galton Board**
- **Local Progress & Downloadable Reports** (zero backend required):
  - Automatically saves profile, XP, Probux, streaks, mastery stars, badges, wardrobe items, and score history in browser `localStorage`.
  - One-click **Download Report Card (Printable HTML Certificate)**, **Download Scores (CSV)**, and **Backup / Restore Save (JSON)**.

## Local Preview
```bash
python3 -m http.server 8080
```
Open `http://localhost:8080` in any modern browser.

## Publishing to GitHub Pages (`pgame.tallap.com`)
1. Push this directory to your GitHub repository.
2. In GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch (`main` / `/ (root)`)**.
3. The included [`CNAME`](./CNAME) file configures the custom domain `pgame.tallap.com`. Add a `CNAME` DNS record for `pgame` pointing to `<your-github-username>.github.io`.
