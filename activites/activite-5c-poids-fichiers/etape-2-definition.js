const Etape2Definition = (() => {
let m2TestedPhoto = false;
let m2TestedVideo4K = false;
const USB_MB = 32000;
const photoSpecs = [
  { name: 'SD', label: 'SD (640 × 480)', px: '0,3 million de pixels', jpegMb: 0.15, rawMb: 0.9, grid: 18 },
  { name: 'HD', label: 'HD (1280 × 720)', px: '0,9 million de pixels', jpegMb: 0.6, rawMb: 2.8, grid: 42 },
  { name: 'Full HD', label: 'Full HD (1920 × 1080)', px: '2,1 millions de pixels', jpegMb: 1.5, rawMb: 6.2, grid: 96 },
  { name: '4K', label: '4K / Ultra HD (3840 × 2160)', px: '8,3 millions de pixels', jpegMb: 5.0, rawMb: 25.0, grid: 240 }
];
const videoSpecs = [
  { name: 'SD', label: 'SD (480p)', px: '30 images/s • Basse déf.', mbPerMin: 10, grid: 20 },
  { name: 'HD', label: 'HD (720p)', px: '30 images/s • Bonne déf.', mbPerMin: 30, grid: 48 },
  { name: 'Full HD', label: 'Full HD (1080p)', px: '30 images/s • Haute déf.', mbPerMin: 80, grid: 105 },
  { name: '4K', label: '4K (2160p)', px: '30 images/s • Très haute déf.', mbPerMin: 350, grid: 240 }
];

let simMode = 'photo';
let photoCompressed = true;

function refreshMission2Checklist() {
  const cPhoto = document.getElementById('m2-chk-photo');
  cPhoto.textContent = `${m2TestedPhoto ? '✓' : '○'} Tester la définition ou le format en Mode Photo`;
  cPhoto.classList.toggle('done', m2TestedPhoto);

  const cVid = document.getElementById('m2-chk-video');
  cVid.textContent = `${m2TestedVideo4K ? '✓' : '○'} Passer en Mode Vidéo et régler 4K + durée`;
  cVid.classList.toggle('done', m2TestedVideo4K);

  if (m2TestedPhoto && m2TestedVideo4K && !MissionEngine.isLockSolved(2)) {
    document.getElementById('checkLabBtn').disabled = false;
    document.getElementById('cadenasNotice2').style.display = 'none';
    document.getElementById('cadenasBox2').classList.add('unlocked-ready');
    document.getElementById('cadenasTag2').textContent = '🔑 Défi Cadenas 2 • Prêt à déverrouiller';
    MissionEngine.unlockLock(2);
  }
}

function formatSize(mb) {
  if (mb < 1) return `${Math.round(mb * 1000).toLocaleString('fr-FR')} Ko`;
  if (mb < 1000) {
    const val = mb < 10 ? mb.toFixed(2).replace('.', ',') : Math.round(mb).toLocaleString('fr-FR');
    return `${val} Mo`;
  }
  return `${(mb / 1000).toFixed(2).replace('.', ',')} Go`;
}

function formatDuration(min) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h} h` : `${h} h ${m < 10 ? '0' + m : m}`;
}

function drawLandscapeScene(ctx, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  sky.addColorStop(0, '#0284c7');
  sky.addColorStop(0.65, '#38bdf8');
  sky.addColorStop(1, '#bae6fd');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.65);

  ctx.fillStyle = '#fde047';
  ctx.beginPath(); ctx.arc(w * 0.78, h * 0.22, h * 0.1, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  [[0.22,0.2,0.08],[0.27,0.18,0.1],[0.33,0.21,0.07],[0.55,0.28,0.06],[0.6,0.26,0.075]].forEach(([x,y,r]) => {
    ctx.beginPath(); ctx.arc(w*x, h*y, h*r, 0, Math.PI*2); ctx.fill();
  });

  ctx.fillStyle = '#334155';
  ctx.beginPath(); ctx.moveTo(0, h*0.64); ctx.lineTo(w*0.24, h*0.28); ctx.lineTo(w*0.48, h*0.64); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#475569';
  ctx.beginPath(); ctx.moveTo(w*0.28, h*0.64); ctx.lineTo(w*0.58, h*0.22); ctx.lineTo(w*0.88, h*0.64); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(w*0.58, h*0.22); ctx.lineTo(w*0.515, h*0.32); ctx.lineTo(w*0.56, h*0.30); ctx.lineTo(w*0.60, h*0.33); ctx.lineTo(w*0.645, h*0.31);
  ctx.closePath(); ctx.fill();

  const lake = ctx.createLinearGradient(0, h*0.62, 0, h);
  lake.addColorStop(0, '#0369a1'); lake.addColorStop(1, '#0f172a');
  ctx.fillStyle = lake; ctx.fillRect(0, h*0.62, w, h*0.38);

  ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
  ctx.fillRect(w*0.73, h*0.66, w*0.1, h*0.03);
  ctx.fillRect(w*0.75, h*0.73, w*0.07, h*0.025);
  ctx.fillRect(w*0.76, h*0.80, w*0.05, h*0.02);

  ctx.fillStyle = '#dc2626';
  ctx.beginPath(); ctx.moveTo(w*0.34, h*0.74); ctx.lineTo(w*0.48, h*0.74); ctx.lineTo(w*0.45, h*0.80); ctx.lineTo(w*0.36, h*0.80); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(w*0.41, h*0.73); ctx.lineTo(w*0.41, h*0.52); ctx.lineTo(w*0.47, h*0.73); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath(); ctx.moveTo(w*0.40, h*0.73); ctx.lineTo(w*0.40, h*0.57); ctx.lineTo(w*0.35, h*0.73); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#15803d';
  ctx.beginPath(); ctx.moveTo(0, h*0.72); ctx.quadraticCurveTo(w*0.18, h*0.65, w*0.28, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#0f172a'; ctx.fillRect(w*0.06, h*0.78, w*0.14, h*0.11);
  ctx.fillStyle = '#ffffff'; ctx.font = `bold ${Math.max(8, Math.round(h*0.055))}px sans-serif`;
  ctx.fillText('TECH', w*0.075, h*0.855);
}

function drawMainSimulator() {
  const canvas = document.getElementById('simCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const zoom = document.getElementById('zoomToggle').checked;

  let spec, fileMb;
  if (simMode === 'photo') {
    const idx = Number(document.getElementById('photoDefSlider').value);
    spec = photoSpecs[idx];
    fileMb = photoCompressed ? spec.jpegMb : spec.rawMb;
    document.getElementById('photoDefLabel').textContent = spec.label;
    document.getElementById('photoCompLabel').textContent = photoCompressed ? 'JPEG (Compressée)' : 'Brute (Non compressée)';
    document.getElementById('canvasDefBadge').textContent = `PHOTO ${spec.label}`;
    document.getElementById('canvasExtraBadge').textContent = spec.px;
  } else {
    const idx = Number(document.getElementById('videoDefSlider').value);
    const dur = Number(document.getElementById('videoDurSlider').value);
    spec = videoSpecs[idx];
    fileMb = spec.mbPerMin * dur;
    document.getElementById('videoDefLabel').textContent = spec.label;
    document.getElementById('videoDurLabel').textContent = formatDuration(dur);
    document.getElementById('canvasDefBadge').textContent = `VIDÉO ${spec.label} • ${formatDuration(dur)}`;
    document.getElementById('canvasExtraBadge').textContent = spec.px;
    document.getElementById('videoFramesInfo').textContent =
      `Nombre total d'images stockées : ${(dur * 60 * 30).toLocaleString('fr-FR')} images (+ piste audio)`;

    if (idx === 3 && dur >= 60) {
      m2TestedVideo4K = true;
      refreshMission2Checklist();
    }
  }

  const off = document.createElement('canvas');
  const offW = spec.grid;
  const offH = Math.round(offW * (H / W));
  off.width = offW; off.height = offH;
  drawLandscapeScene(off.getContext('2d'), offW, offH);

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, W, H);
  if (zoom) {
    ctx.drawImage(off, offW * 0.28, offH * 0.45, offW * 0.28, offH * 0.36, 0, 0, W, H);
    if (spec.grid <= 48) {
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1;
      const stepX = W / (offW * 0.28), stepY = H / (offH * 0.36);
      for (let x = 0; x < W; x += stepX) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += stepY) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    }
  } else {
    ctx.drawImage(off, 0, 0, W, H);
  }

  if (simMode === 'video' && !zoom) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 32, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(W / 2 - 10, H / 2 - 14); ctx.lineTo(W / 2 - 10, H / 2 + 14); ctx.lineTo(W / 2 + 15, H / 2); ctx.closePath(); ctx.fill();
  }

  const pctOfUsb = (fileMb / USB_MB) * 100;
  const copies = Math.floor(USB_MB / fileMb);
  const pagesText = Math.round((fileMb * 1000) / 2);

  document.getElementById('fileSizeBig').textContent = formatSize(fileMb);
  document.getElementById('fileSizeDetail').textContent =
    `Soit environ ${Math.round(fileMb * 1000).toLocaleString('fr-FR')} Ko • ${pctOfUsb < 0.01 ? '< 0,01' : pctOfUsb.toFixed(pctOfUsb < 1 ? 2 : 1).replace('.', ',')} % de la clé USB`;
  document.getElementById('equivTextInfo').innerHTML =
    `Équivalent texte : 1 fichier comme celui-ci ≈ <strong>${pagesText.toLocaleString('fr-FR')} pages</strong> de texte (à 2 Ko/page) !`;

  const usbBox = document.getElementById('usbBox');
  const usbFill = document.getElementById('usbFill');
  const usbPercentLabel = document.getElementById('usbPercentLabel');
  const usbBarText = document.getElementById('usbBarText');
  const usbDots = document.getElementById('usbDots');

  if (fileMb > USB_MB) {
    usbBox.classList.add('overflow');
    document.getElementById('usbCopiesBig').textContent = '0 exemplaire (Trop lourd !)';
    document.getElementById('usbCopiesSub').textContent =
      `Ce fichier (${formatSize(fileMb)}) dépasse les 32 Go de la clé USB ! Il faudrait ${(fileMb / USB_MB).toFixed(1).replace('.', ',')} clés USB.`;
    usbFill.style.width = '100%';
    usbPercentLabel.textContent = `${Math.round(pctOfUsb)} % (Débordement !)`;
    usbBarText.textContent = '⚠️ Espace insuffisant sur 32 Go !';
    usbDots.innerHTML = '<span style="color:#b91c1c; font-weight:800; font-size:0.84rem;">Astuce : baisse la définition (ex: Full HD) ou raccourcis la vidéo pour la faire rentrer.</span>';
  } else {
    usbBox.classList.remove('overflow');
    const unitLabel = simMode === 'photo' ? (copies > 1 ? 'photos' : 'photo') : (copies > 1 ? 'vidéos' : 'vidéo');
    document.getElementById('usbCopiesBig').textContent = `≈ ${copies.toLocaleString('fr-FR')} ${unitLabel}`;
    document.getElementById('usbCopiesSub').textContent = 'tiennent sur une seule clé USB de 32 Go.';
    usbFill.style.width = `${Math.max(2, Math.min(100, pctOfUsb))}%`;
    usbPercentLabel.textContent = `1 fichier = ${pctOfUsb < 0.1 ? '< 0,1' : pctOfUsb.toFixed(1).replace('.', ',')} %`;
    usbBarText.textContent = `1 fichier occupe ${pctOfUsb < 1 ? 'moins de 1 %' : pctOfUsb.toFixed(1).replace('.', ',') + ' %'} de la clé`;

    const dotsToShow = Math.min(copies, 45);
    let dotsHtml = '';
    for (let i = 0; i < dotsToShow; i++) dotsHtml += `<span class="mini-dot ${simMode === 'video' ? 'vid' : ''}"></span>`;
    if (copies > 45) dotsHtml += `<span style="font-size:0.78rem; font-weight:700; color:#475569; margin-left:4px;">+ ${(copies - 45).toLocaleString('fr-FR')} autres...</span>`;
    usbDots.innerHTML = dotsHtml;
  }
}

document.getElementById('modePhotoBtn').addEventListener('click', () => {
  simMode = 'photo';
  document.getElementById('modePhotoBtn').classList.add('active');
  document.getElementById('modeVideoBtn').classList.remove('active');
  document.getElementById('photoControls').style.display = 'block';
  document.getElementById('videoControls').style.display = 'none';
  drawMainSimulator();
});

document.getElementById('modeVideoBtn').addEventListener('click', () => {
  simMode = 'video';
  document.getElementById('modeVideoBtn').classList.add('active');
  document.getElementById('modePhotoBtn').classList.remove('active');
  document.getElementById('photoControls').style.display = 'none';
  document.getElementById('videoControls').style.display = 'block';
  drawMainSimulator();
});

document.getElementById('compJpegBtn').addEventListener('click', () => {
  photoCompressed = true;
  m2TestedPhoto = true;
  document.getElementById('compJpegBtn').classList.add('active');
  document.getElementById('compRawBtn').classList.remove('active');
  drawMainSimulator();
  refreshMission2Checklist();
});

document.getElementById('compRawBtn').addEventListener('click', () => {
  photoCompressed = false;
  m2TestedPhoto = true;
  document.getElementById('compRawBtn').classList.add('active');
  document.getElementById('compJpegBtn').classList.remove('active');
  drawMainSimulator();
  refreshMission2Checklist();
});

document.getElementById('photoDefSlider').addEventListener('input', () => {
  m2TestedPhoto = true;
  drawMainSimulator();
  refreshMission2Checklist();
});

['videoDefSlider', 'videoDurSlider', 'zoomToggle'].forEach(id => {
  document.getElementById(id).addEventListener('input', drawMainSimulator);
});

document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.getElementById('videoDurSlider').value = btn.dataset.dur;
    drawMainSimulator();
  });
});

document.getElementById('checkLabBtn').addEventListener('click', () => {
  const checked = document.querySelector('input[name="labChallenge"]:checked');
  const fb = document.getElementById('labFeedback');
  if (!checked) {
    fb.textContent = 'Choisis une réponse après avoir testé dans le simulateur !';
    fb.className = 'feedback-msg show ko';
    return;
  }
  if (checked.value === 'b') {
    fb.textContent = 'Exactement ! Une vidéo 4K consomme environ 350 Mo par minute : en 90 min on arrive déjà à 31,5 Go, et à 100 min (35 Go) elle dépasse les 32 Go ! Cadenas 2 déverrouillé !';
    fb.className = 'feedback-msg show ok';
    MissionEngine.completeLock(2);
  } else {
    fb.textContent = 'Ce n\'est pas ce que montre le simulateur ! En Mode Vidéo 4K, compare bien 90 min puis 100 min.';
    fb.className = 'feedback-msg show ko';
  }
});


return { init() { drawMainSimulator(); refreshMission2Checklist(); }, drawLandscapeScene };
})();
