const fs = require('fs');

const files = [
  'app/search/page.tsx',
  'app/publier/page.tsx',
  'app/profil/page.tsx',
  'app/chat/page.tsx',
  'app/historique/page.tsx',
  'app/mes-reservations/page.tsx',
  'app/reservations/page.tsx',
  'app/stats/page.tsx',
  'app/dashboard-driver/page.tsx',
  'app/mes-trajets/page.tsx',
  'app/dashboard-admin/page.tsx',
  'app/demandes/page.tsx',
  'app/demandes-passager/page.tsx',
  'app/forgot-password/page.tsx',
  'app/reset-password/page.tsx',
  'app/noter/page.tsx',
  'app/cgu/page.tsx',
  'app/confidentialite/page.tsx',
  'app/dashboard-passenger/page.tsx',
  'app/help/page.tsx',
  'app/page.tsx',
];

const replacements = [
  ['background: "#07091A"', 'background: "var(--bg-primary)"'],
  ['background: "rgba(255,255,255,0.04)"', 'background: "var(--bg-card)"'],
  ['background: "rgba(255,255,255,0.05)"', 'background: "var(--bg-input)"'],
  ['background: "rgba(255,255,255,0.07)"', 'background: "var(--bg-card-hover)"'],
  ['background: "rgba(255,255,255,0.03)"', 'background: "var(--bg-card)"'],
  ['background: "rgba(7,9,26,0.75)"', 'background: "var(--bg-nav)"'],
  ['background: "rgba(7,9,26,0.85)"', 'background: "var(--bg-nav)"'],
  ['background: "rgba(7,9,26,0.95)"', 'background: "var(--bg-nav)"'],
  ['color: "white"', 'color: "var(--text-primary)"'],
  ['border: "1px solid rgba(255,255,255,0.1)"', 'border: "1px solid var(--border-card)"'],
  ['border: "1px solid rgba(255,255,255,0.07)"', 'border: "1px solid var(--border-card)"'],
  ['border: "1px solid rgba(255,255,255,0.06)"', 'border: "1px solid var(--border-card)"'],
  ['borderBottom: "1px solid rgba(255,255,255,0.06)"', 'borderBottom: "1px solid var(--border-card)"'],
  ['borderTop: "1px solid rgba(255,255,255,0.06)"', 'borderTop: "1px solid var(--border-card)"'],
  ['borderBottom: "1px solid rgba(255,255,255,0.1)"', 'borderBottom: "1px solid var(--border-card)"'],
];

let totalChanges = 0;
for (const file of files) {
  if (!fs.existsSync(file)) { console.log('SKIP (not found): ' + file); continue; }
  let content = fs.readFileSync(file, 'utf8');
  let changed = 0;
  for (const [from, to] of replacements) {
    while (content.includes(from)) {
      content = content.replace(from, to);
      changed++;
    }
  }
  if (changed > 0) {
    fs.writeFileSync(file, content, 'utf8');
    totalChanges += changed;
    console.log(file + ': ' + changed + ' replacements');
  }
}
console.log('Total: ' + totalChanges + ' replacements across all files');
