const Etape3Compression = (() => {
let m3TestedRle = false;
let m3TestedJpeg = false;
function refreshMission3Checklist() {
  const cRle = document.getElementById('m3-chk-rle');
  cRle.textContent = `${m3TestedRle ? '✓' : '○'} Tester la compression SANS perte (RLE)`;
  cRle.classList.toggle('done', m3TestedRle);

  const cJpeg = document.getElementById('m3-chk-jpeg');
  cJpeg.textContent = `${m3TestedJpeg ? '✓' : '○'} Faire varier le curseur JPEG (AVEC perte)`;
  cJpeg.classList.toggle('done', m3TestedJpeg);

  if (m3TestedRle && m3TestedJpeg && !MissionEngine.isLockSolved(3)) {
    document.getElementById('checkCompMissionBtn').disabled = false;
    document.getElementById('cadenasNotice3').style.display = 'none';
    document.getElementById('cadenasBox3').classList.add('unlocked-ready');
    document.getElementById('cadenasTag3').textContent = '🔑 Défi Cadenas 3 • Prêt à déverrouiller';
    MissionEngine.unlockLock(3);
  }
}

let rleCompressed = false;
document.getElementById('toggleRleBtn').addEventListener('click', () => {
  rleCompressed = !rleCompressed;
  m3TestedRle = true;
  const out = document.getElementById('rleOutput');
  const btn = document.getElementById('toggleRleBtn');
  if (rleCompressed) {
    out.innerHTML = 'Compressé (6 infos seulement !) : <strong>6B 4V 2R</strong> → 50 % de place gagnée sans rien perdre !';
    btn.textContent = 'Décompresser (revenir à l\'original)';
  } else {
    out.textContent = 'Non compressé (12 infos) : B B B B B B V V V V R R';
    btn.textContent = 'Compresser sans perte';
  }
  refreshMission3Checklist();
});

const jpegLevels = [
  { q: '10 %', ko: '45 Ko', grid: 18, msg: '<strong>Trop compressé :</strong> fichier minuscule (45 Ko), mais gros blocs visibles et image très floue !' },
  { q: '30 %', ko: '110 Ko', grid: 34, msg: '<strong>Compression forte :</strong> très léger, mais les petits détails deviennent baveux.' },
  { q: '60 %', ko: '240 Ko', grid: 66, msg: '<strong>Compression moyenne :</strong> parfait pour envoyer rapidement sur un téléphone ou un site web.' },
  { q: '85 %', ko: '420 Ko', grid: 120, msg: '<strong>Bon équilibre :</strong> l\'image reste nette à l\'œil nu tout en pesant 6 fois moins lourd qu\'une image brute.' },
  { q: '100 %', ko: '2 400 Ko (2,4 Mo)', grid: 220, msg: '<strong>Quasi aucune compression :</strong> qualité maximale, mais le fichier est très lourd.' }
];

function drawCompressionCanvas() {
  const val = Number(document.getElementById('jpegSlider').value) - 1;
  const lvl = jpegLevels[val];
  document.getElementById('jpegQualityVal').textContent = `Qualité ${lvl.q} • ${lvl.ko}`;
  document.getElementById('jpegExplain').innerHTML = lvl.msg;

  const c = document.getElementById('compCanvas');
  const ctx = c.getContext('2d');
  const off = document.createElement('canvas');
  off.width = lvl.grid;
  off.height = Math.round(lvl.grid * (c.height / c.width));
  Etape2Definition.drawLandscapeScene(off.getContext('2d'), off.width, off.height);

  ctx.imageSmoothingEnabled = val >= 3;
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.drawImage(off, 0, 0, c.width, c.height);
}

document.getElementById('jpegSlider').addEventListener('input', () => {
  m3TestedJpeg = true;
  drawCompressionCanvas();
  refreshMission3Checklist();
});

document.getElementById('checkCompMissionBtn').addEventListener('click', () => {
  const a = document.getElementById('compMatchA').value;
  const b = document.getElementById('compMatchB').value;
  const fb = document.getElementById('compFeedback');
  if (!a || !b) {
    fb.textContent = 'Choisis une réponse pour les deux situations A et B avant de valider.';
    fb.className = 'feedback-msg show ko';
    return;
  }
  if (a === 'sans' && b === 'avec') {
    fb.textContent = 'Parfait ! Pour un texte important, on utilise une compression SANS perte (ZIP) pour ne rien altérer. Pour des photos web, la compression AVEC perte (JPEG) réduit fortement le poids ! Cadenas 3 déverrouillé !';
    fb.className = 'feedback-msg show ok';
    MissionEngine.completeLock(3);
  } else {
    fb.textContent = 'Attention ! Pour un texte important, peut-on supprimer des détails ? Et pour des photos de blog, quel format allège le plus les images ?';
    fb.className = 'feedback-msg show ko';
  }
});


return { init() { drawCompressionCanvas(); refreshMission3Checklist(); } };
})();
