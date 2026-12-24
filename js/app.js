/**
 * Логика персональной страницы поздравления (Limbus Company — Новый 2027 год)
 */

(function () {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('to');
  const previewId = params.get('preview');

  const introOverlay = document.getElementById('intro-overlay');
  const introEmblem = document.getElementById('intro-emblem');
  const introSubtitle = document.getElementById('intro-subtitle');
  const introLog = document.getElementById('intro-log');
  const introProgressBar = document.getElementById('intro-progress-bar');
  const introOpenBtn = document.getElementById('intro-open-btn');

  const pageShell = document.getElementById('page-shell');
  const dossierView = document.getElementById('dossier-view');
  const coinSection = document.getElementById('coin-section');
  const deniedView = document.getElementById('denied-view');

  const sfxToggle = document.getElementById('sfx-toggle');

  function updateSfxLabel() {
    sfxToggle.textContent = window.limbusAudio.enabled ? 'SFX: ON' : 'SFX: OFF';
  }

  sfxToggle.addEventListener('click', () => {
    window.limbusAudio.toggle();
    updateSfxLabel();
  });
  updateSfxLabel();

  // Находим получателя или превью Грешника
  let recipient = null;
  let sinner = null;

  if (token) {
    recipient = (window.RECIPIENTS || []).find((r) => r.token === token) || null;
    if (recipient) {
      sinner = (window.SINNERS || {})[recipient.sinnerId] || null;
    }
  } else if (previewId && (window.SINNERS || {})[previewId]) {
    sinner = window.SINNERS[previewId];
    recipient = {
      name: 'Друг (Превью)',
      sinnerId: previewId,
      customNote: ''
    };
  }

  // Если ссылка невалидна — показываем экран ограничения доступа
  if (!recipient || !sinner) {
    introOverlay.classList.add('is-hidden');
    deniedView.hidden = false;
    pageShell.classList.add('is-visible');
    window.initParticles('#c41e28');
    return;
  }

  // Применяем цветовую тему выбранного Грешника
  const root = document.documentElement;
  root.style.setProperty('--sinner-accent', sinner.palette.accent);
  root.style.setProperty('--sinner-bright', sinner.palette.accentBright);
  root.style.setProperty('--sinner-glow', sinner.palette.accentGlow);
  root.style.setProperty('--bg-tint', sinner.palette.bgTint);
  root.style.setProperty('--sinner-border', sinner.palette.border);

  document.title = `С Новым 2027 годом — ${sinner.nameRu} | L.C.B.`;
  window.initParticles(sinner.palette.accent);

  // Заполняем досье
  const displayName = recipient.name && recipient.name.trim() ? recipient.name.trim() : 'Путник';

  document.getElementById('top-sinner-code').textContent = sinner.code;
  document.getElementById('meta-code').textContent = sinner.code;
  document.getElementById('portrait-number').textContent = `NO. ${sinner.number}`;
  document.getElementById('portrait-ego').textContent = sinner.ego;
  document.getElementById('portrait-emblem-badge').innerHTML = sinner.emblemSvg;
  document.getElementById('fallback-emblem').innerHTML = sinner.emblemSvg;
  introEmblem.innerHTML = sinner.emblemSvg;

  const portraitImg = document.getElementById('sinner-portrait');
  const portraitFallback = document.getElementById('portrait-fallback');
  portraitImg.alt = `${sinner.nameRu} (${sinner.nameEn})`;
  portraitImg.addEventListener('error', () => {
    portraitImg.style.display = 'none';
    portraitFallback.classList.add('is-active');
  });
  portraitImg.src = sinner.portrait;

  document.getElementById('recipient-name').textContent = displayName;
  document.getElementById('sinner-name-ru').textContent = sinner.nameRu;
  document.getElementById('sinner-name-en').textContent = sinner.nameEn;
  document.getElementById('sinner-role-title').textContent = sinner.title;
  document.getElementById('sinner-quote').textContent = sinner.quote;
  document.getElementById('letter-title').textContent = sinner.greetingTitle;
  document.getElementById('letter-signoff').textContent = sinner.signOff;

  const letterBody = document.getElementById('letter-body');
  letterBody.innerHTML = '';
  sinner.greetingBody.forEach((paragraph) => {
    const p = document.createElement('p');
    p.textContent = paragraph.replace(/\{name\}/g, displayName);
    letterBody.appendChild(p);
  });

  if (recipient.customNote && recipient.customNote.trim()) {
    document.getElementById('custom-note-text').textContent = recipient.customNote.trim();
    document.getElementById('custom-note-box').hidden = false;
  }

  // Настраиваем блок Coin Toss
  let sanity = 25;
  let isTossing = false;
  const coinPrompt = document.getElementById('coin-prompt');
  const coinDisc = document.getElementById('coin-disc');
  const coinTossBtn = document.getElementById('coin-toss-btn');
  const coinResultBox = document.getElementById('coin-result-box');
  const coinResultTitle = document.getElementById('coin-result-title');
  const coinResultText = document.getElementById('coin-result-text');
  const coinBuffTag = document.getElementById('coin-buff-tag');
  const sanityValue = document.getElementById('sanity-value');

  coinPrompt.textContent = sinner.coin.prompt;

  function renderSanity() {
    sanityValue.textContent = sanity >= 0 ? `+${sanity}` : `${sanity}`;
  }

  coinTossBtn.addEventListener('click', () => {
    if (isTossing) return;
    isTossing = true;
    coinTossBtn.disabled = true;
    coinResultBox.classList.remove('is-visible');
    coinDisc.classList.remove('is-heads', 'is-tails', 'is-spinning');
    void coinDisc.offsetWidth;
    coinDisc.classList.add('is-spinning');
    coinDisc.textContent = '...';

    window.limbusAudio.playCoinSpin();

    // Шанс Орла слегка выше при высоком SP (как в Limbus Company!)
    const headsChance = Math.min(0.85, Math.max(0.35, 0.5 + sanity * 0.008));
    const isHeads = Math.random() < headsChance;

    setTimeout(() => {
      coinDisc.classList.remove('is-spinning');
      coinDisc.classList.add(isHeads ? 'is-heads' : 'is-tails');
      coinDisc.textContent = isHeads ? 'HEADS' : 'TAILS';

      sanity = isHeads ? Math.min(45, sanity + 10) : Math.max(-15, sanity - 5);
      renderSanity();

      coinResultTitle.textContent = isHeads ? sinner.coin.headsTitle : sinner.coin.tailsTitle;
      coinResultText.textContent = isHeads ? sinner.coin.headsText : sinner.coin.tailsText;
      coinBuffTag.textContent = isHeads ? sinner.coin.headsBuff : sinner.coin.tailsBuff;
      coinResultBox.classList.add('is-visible');

      window.limbusAudio.playCoinResult(isHeads);

      coinTossBtn.textContent = 'ПОДБРОСИТЬ ЕЩЁ РАЗ [RE-TOSS]';
      coinTossBtn.disabled = false;
      isTossing = false;
    }, 850);
  });

  // Интро-анимация терминала
  const bootLines = [
    `> ПОДКЛЮЧЕНИЕ К «МЕФИСТОФЕЛЮ»... <span class="ok">[OK]</span>`,
    `> АДРЕСАТ ИДЕНТИФИЦИРОВАН: <span class="ok">${displayName.toUpperCase()}</span>`,
    `> ОТПРАВИТЕЛЬ: <span class="ok">${sinner.code} // ${sinner.nameEn.toUpperCase()}</span>`
  ];

  introSubtitle.textContent = `${sinner.code} // ${sinner.nameRu.toUpperCase()}`;

  setTimeout(() => {
    introProgressBar.style.width = '100%';
  }, 80);

  bootLines.forEach((html, idx) => {
    setTimeout(() => {
      const line = document.createElement('div');
      line.className = 'intro-log-line';
      line.innerHTML = html;
      introLog.appendChild(line);
    }, 220 + idx * 320);
  });

  setTimeout(() => {
    introOpenBtn.disabled = false;
  }, 1150);

  function openDossier() {
    window.limbusAudio.playBootReveal();
    introOverlay.classList.add('is-hidden');
    dossierView.hidden = false;
    coinSection.hidden = false;
    requestAnimationFrame(() => {
      pageShell.classList.add('is-visible');
    });
  }

  introOpenBtn.addEventListener('click', openDossier);
})();
