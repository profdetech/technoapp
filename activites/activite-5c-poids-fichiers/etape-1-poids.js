const Etape1Poids = (() => {
const m1ExploredUnits = new Set(['o']);
const m1ExploredFiles = new Set(['text']);
function refreshMission1Checklist() {
  const uCount = m1ExploredUnits.size;
  const fCount = m1ExploredFiles.size;
  const uOk = uCount >= 3;
  const fOk = fCount >= 3;

  const chkU = document.getElementById('m1-chk-units');
  chkU.textContent = `${uOk ? '✓' : '○'} Explorer au moins 3 unités (${Math.min(uCount, 3)} / 3)`;
  chkU.classList.toggle('done', uOk);

  const chkF = document.getElementById('m1-chk-files');
  chkF.textContent = `${fOk ? '✓' : '○'} Inspecter au moins 3 fichiers sous la loupe (${Math.min(fCount, 3)} / 3)`;
  chkF.classList.toggle('done', fOk);

  if (uOk && fOk && !MissionEngine.isLockSolved(1)) {
    document.getElementById('checkOrderBtn').disabled = false;
    document.getElementById('cadenasNotice1').style.display = 'none';
    document.getElementById('cadenasBox1').classList.add('unlocked-ready');
    document.getElementById('cadenasTag1').textContent = '🔑 Défi Cadenas 1 • Prêt à déverrouiller';
    MissionEngine.unlockLock(1);
  }
}

const unitInfo = {
  o: {
    html: '<strong>1 octet (o)</strong> permet de mémoriser <strong>1 seul caractère</strong> (une lettre comme <code>A</code>, un chiffre ou un espace).',
    analogy: 'Analogie : 1 grain de sable'
  },
  ko: {
    html: '<strong>1 kilooctet (Ko) ≈ 1 000 octets</strong> : c\'est environ une petite page de texte (1 000 caractères).',
    analogy: 'Analogie : 1 poignée de sable'
  },
  mo: {
    html: '<strong>1 mégaoctet (Mo) ≈ 1 000 Ko (1 million d\'octets)</strong> : c\'est l\'ordre de grandeur d\'une photo de smartphone ou d\'1 minute de musique MP3.',
    analogy: 'Analogie : 1 gros seau de sable'
  },
  go: {
    html: '<strong>1 gigaoctet (Go) ≈ 1 000 Mo (1 milliard d\'octets)</strong> : c\'est l\'ordre de grandeur d\'un film HD, d\'un gros jeu ou de centaines de photos. Une clé USB courante fait 32 Go.',
    analogy: 'Analogie : 1 camion rempli de sable !'
  }
};

document.querySelectorAll('.unit-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.unit-card').forEach(c => c.classList.remove('active'));
    card.classList.add('active');
    const u = card.dataset.unit;
    m1ExploredUnits.add(u);
    const info = unitInfo[u];
    document.getElementById('unitDetail').innerHTML = `<div>${info.html}</div><div style="font-size:0.86rem; color:#cbd5e1;">${info.analogy}</div>`;
    refreshMission1Checklist();
  });
});

const inspectorData = {
  text: {
    weight: '≈ 2 Ko (2 000 octets)',
    title: '1 page de texte brut (≈ 2 000 caractères)',
    desc: 'L\'ordinateur n\'a besoin de mémoriser qu\'un code simple pour chaque lettre, chiffre et espace. Pas de couleurs complexes ni de grille de pixels.',
    why: 'Pourquoi c\'est très léger ? Peu d\'informations différentes à stocker !',
    ratio: 'Poids sur une clé 32 Go : minuscule (16 000 000 pages tiennent sur 32 Go !)',
    bar: 3,
    svg: `<svg viewBox="0 0 260 180" width="260" height="180" aria-label="Schéma texte et caractères">
      <rect x="20" y="15" width="115" height="150" rx="8" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.5"/>
      <line x1="35" y1="40" x2="120" y2="40" stroke="#1d4ed8" stroke-width="3" stroke-linecap="round"/>
      <line x1="35" y1="58" x2="112" y2="58" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>
      <line x1="35" y1="76" x2="118" y2="76" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>
      <line x1="35" y1="94" x2="100" y2="94" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>
      <line x1="35" y1="112" x2="115" y2="112" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>
      <circle cx="190" cy="88" r="52" fill="#ffffff" stroke="#0f766e" stroke-width="3"/>
      <text x="190" y="72" text-anchor="middle" font-size="13" font-weight="700" fill="#0f766e">Sous la loupe</text>
      <text x="190" y="96" text-anchor="middle" font-size="17" font-weight="800" fill="#0f172a">B o n j o u r</text>
      <text x="190" y="116" text-anchor="middle" font-size="11" fill="#475569">1 lettre = 1 octet</text>
      <line x1="120" y1="58" x2="145" y2="70" stroke="#0f766e" stroke-width="2" stroke-dasharray="4 3"/>
    </svg>`
  },
  audio: {
    weight: '≈ 3 Mo (3 000 Ko)',
    title: '1 chanson MP3 de 3 minutes',
    desc: 'Pour enregistrer de la musique, le son est découpé en milliers de petits échantillons chaque seconde afin de reproduire la voix et les instruments.',
    why: '1 chanson pèse déjà autant que 1 500 pages de texte !',
    ratio: 'Poids sur une clé 32 Go : environ 10 600 chansons MP3.',
    bar: 22,
    svg: `<svg viewBox="0 0 260 180" width="260" height="180" aria-label="Schéma onde sonore">
      <rect x="16" y="25" width="228" height="130" rx="12" fill="#f0fdfa" stroke="#0f766e" stroke-width="2.5"/>
      <g fill="#0f766e">
        <rect x="35" y="78" width="8" height="24" rx="4"/><rect x="51" y="58" width="8" height="64" rx="4"/>
        <rect x="67" y="42" width="8" height="96" rx="4"/><rect x="83" y="65" width="8" height="50" rx="4"/>
        <rect x="99" y="50" width="8" height="80" rx="4"/><rect x="115" y="38" width="8" height="104" rx="4"/>
        <rect x="131" y="60" width="8" height="60" rx="4"/><rect x="147" y="46" width="8" height="88" rx="4"/>
        <rect x="163" y="68" width="8" height="44" rx="4"/><rect x="179" y="52" width="8" height="76" rx="4"/>
        <rect x="195" y="72" width="8" height="36" rx="4"/><rect x="211" y="80" width="8" height="20" rx="4"/>
      </g>
      <text x="130" y="146" text-anchor="middle" font-size="11.5" font-weight="700" fill="#115e59">Des milliers de mesures du son / seconde</text>
    </svg>`
  },
  photo: {
    weight: '≈ 5 Mo (compressée) à 25 Mo (brute)',
    title: '1 photo 4K (8,3 millions de pixels !)',
    desc: 'Une photo est une immense mosaïque composée de millions de petits carrés colorés appelés pixels. Pour chaque pixel, il faut mémoriser sa nuance précise de rouge, vert et bleu.',
    why: '1 seule photo 4K compressée ≈ 2 500 pages de texte !',
    ratio: 'Poids sur une clé 32 Go : environ 6 400 photos 4K compressées.',
    bar: 45,
    svg: `<svg viewBox="0 0 260 180" width="260" height="180" aria-label="Schéma photo et pixels">
      <rect x="15" y="25" width="115" height="115" rx="8" fill="#dbeafe" stroke="#d97706" stroke-width="2.5"/>
      <circle cx="48" cy="55" r="14" fill="#fbbf24"/>
      <polygon points="18,138 62,78 102,138" fill="#15803d"/>
      <polygon points="65,138 100,90 128,138" fill="#166534"/>
      <rect x="146" y="25" width="100" height="100" rx="8" fill="#0f172a" stroke="#d97706" stroke-width="2.5"/>
      <g transform="translate(154,33)">
        <rect x="0" y="0" width="20" height="20" fill="#38bdf8"/><rect x="21" y="0" width="20" height="20" fill="#0ea5e9"/>
        <rect x="42" y="0" width="20" height="20" fill="#fbbf24"/><rect x="63" y="0" width="20" height="20" fill="#f59e0b"/>
        <rect x="0" y="21" width="20" height="20" fill="#0ea5e9"/><rect x="21" y="21" width="20" height="20" fill="#22c55e"/>
        <rect x="42" y="21" width="20" height="20" fill="#16a34a"/><rect x="63" y="21" width="20" height="20" fill="#0ea5e9"/>
        <rect x="0" y="42" width="20" height="20" fill="#16a34a"/><rect x="21" y="42" width="20" height="20" fill="#15803d"/>
        <rect x="42" y="42" width="20" height="20" fill="#166534"/><rect x="63" y="42" width="20" height="20" fill="#15803d"/>
        <rect x="0" y="63" width="20" height="20" fill="#15803d"/><rect x="21" y="63" width="20" height="20" fill="#166534"/>
        <rect x="42" y="63" width="20" height="20" fill="#14532d"/><rect x="63" y="63" width="20" height="20" fill="#166534"/>
      </g>
      <text x="196" y="148" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400e">Millions de pixels</text>
      <line x1="92" y1="78" x2="146" y2="62" stroke="#d97706" stroke-width="2" stroke-dasharray="4 3"/>
    </svg>`
  },
  video: {
    weight: '≈ 350 Mo pour 1 seule minute !',
    title: '1 vidéo 4K (30 images/seconde + audio)',
    desc: 'Une vidéo donne l\'illusion du mouvement en affichant 30 photos complètes chaque seconde ! En 1 minute (60 s), il faut stocker 1 800 images haute définition plus le son.',
    why: '1 minute de vidéo 4K ≈ 175 000 pages de texte !',
    ratio: 'Poids sur une clé 32 Go : seulement ~91 minutes au total !',
    bar: 100,
    svg: `<svg viewBox="0 0 260 180" width="260" height="180" aria-label="Schéma suite d'images vidéo">
      <rect x="18" y="32" width="95" height="68" rx="6" fill="#ede9fe" stroke="#6d28d9" stroke-width="2"/>
      <rect x="48" y="46" width="95" height="68" rx="6" fill="#ddd6fe" stroke="#6d28d9" stroke-width="2"/>
      <rect x="78" y="60" width="95" height="68" rx="6" fill="#c4b5fd" stroke="#5b21b6" stroke-width="2.5"/>
      <polygon points="116,80 116,108 142,94" fill="#4c1d95"/>
      <rect x="185" y="44" width="60" height="84" rx="8" fill="#4c1d95"/>
      <text x="215" y="75" text-anchor="middle" font-size="18" font-weight="900" fill="#fde68a">×30</text>
      <text x="215" y="95" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ffffff">images</text>
      <text x="215" y="110" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ddd6fe">/ seconde</text>
      <text x="130" y="156" text-anchor="middle" font-size="11.5" font-weight="700" fill="#5b21b6">1 min = 1 800 photos + son !</text>
    </svg>`
  }
};

function renderInspector(key) {
  const d = inspectorData[key];
  document.getElementById('inspectorWeight').textContent = d.weight;
  document.getElementById('inspectorTitle').textContent = d.title;
  document.getElementById('inspectorDesc').textContent = d.desc;
  document.getElementById('inspectorWhy').textContent = d.why;
  document.getElementById('inspectorRatio').textContent = d.ratio;
  document.getElementById('inspectorBar').style.width = d.bar + '%';
  document.getElementById('inspectorSvg').innerHTML = d.svg;
}

document.querySelectorAll('.file-choice-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.file-choice-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.file;
    m1ExploredFiles.add(f);
    renderInspector(f);
    refreshMission1Checklist();
  });
});
renderInspector('text');

// Cadenas 1 : Classement
let orderPicked = [];
const orderLabels = {
  texte: 'Devoir texte (4 Ko)',
  photo: 'Photo HD (1,5 Mo)',
  musique: 'Album 10 chansons (40 Mo)',
  video: 'Film HD 1 h (1,8 Go)'
};

function refreshOrderUI() {
  const slots = document.getElementById('orderSlots');
  if (orderPicked.length === 0) {
    slots.innerHTML = '<span style="color:#64748b; font-size:0.86rem;">Clique sur les 4 fichiers ci-dessus du plus léger au plus lourd...</span>';
  } else {
    slots.innerHTML = orderPicked.map((id, i) => `<span class="slot-chip">${i + 1}. ${orderLabels[id]}</span>`).join(' <span style="font-weight:800; color:#64748b;">&lt;</span> ');
  }
  document.querySelectorAll('.order-item').forEach(btn => {
    const picked = orderPicked.includes(btn.dataset.id);
    btn.classList.toggle('picked', picked);
    btn.disabled = picked;
  });
}

document.querySelectorAll('.order-item').forEach(btn => {
  btn.addEventListener('click', () => {
    if (!orderPicked.includes(btn.dataset.id)) {
      orderPicked.push(btn.dataset.id);
      refreshOrderUI();
    }
  });
});

document.getElementById('resetOrderBtn').addEventListener('click', () => {
  orderPicked = [];
  refreshOrderUI();
  document.getElementById('orderFeedback').className = 'feedback-msg';
});

document.getElementById('checkOrderBtn').addEventListener('click', () => {
  const fb = document.getElementById('orderFeedback');
  if (orderPicked.length < 4) {
    fb.textContent = 'Sélectionne d\'abord les 4 fichiers dans l\'ordre avant de valider !';
    fb.className = 'feedback-msg show ko';
    return;
  }
  const correct = ['texte', 'photo', 'musique', 'video'];
  if (correct.every((v, i) => orderPicked[i] === v)) {
    fb.textContent = 'Bravo ! 4 Ko < 1,5 Mo < 40 Mo < 1,8 Go. Cadenas 1 déverrouillé !';
    fb.className = 'feedback-msg show ok';
    MissionEngine.completeLock(1);
  } else {
    fb.textContent = 'Pas tout à fait ! Indice : rappelle-toi que Ko < Mo < Go (1 Go = 1 000 Mo). Clique sur « Effacer » et réessaie.';
    fb.className = 'feedback-msg show ko';
  }
});


return { init() { refreshMission1Checklist(); } };
})();
