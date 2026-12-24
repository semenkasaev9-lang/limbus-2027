/**
 * Логика панели менеджера (manager.html)
 */

(function () {
  window.initParticles('#d6a94e');

  const linksGrid = document.getElementById('links-grid');
  const galleryGrid = document.getElementById('gallery-grid');

  // Строим базовый URL на index.html (работает и на хостинге, и локально)
  const baseIndexUrl = new URL('index.html', window.location.href).href;

  (window.RECIPIENTS || []).forEach((rec) => {
    const sinner = (window.SINNERS || {})[rec.sinnerId];
    const personalUrl = `${baseIndexUrl}?to=${encodeURIComponent(rec.token)}`;

    const card = document.createElement('article');
    card.className = 'link-card';
    card.innerHTML = `
      <div class="link-card-top">
        <div class="link-card-name">#${rec.slot} — ${rec.name}</div>
        <div class="link-card-sinner">${sinner ? `${sinner.code} ${sinner.nameRu}` : rec.sinnerId}</div>
      </div>
      <div class="link-url-box">${personalUrl}</div>
      <div class="link-actions">
        <button class="btn-small copy-btn" type="button">Скопировать ссылку</button>
        <a class="btn-small" href="index.html?to=${encodeURIComponent(rec.token)}" target="_blank" rel="noopener">Открыть</a>
      </div>
    `;

    const copyBtn = card.querySelector('.copy-btn');
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(personalUrl);
        copyBtn.textContent = 'Скопировано!';
        setTimeout(() => {
          copyBtn.textContent = 'Скопировать ссылку';
        }, 1600);
      } catch (_) {
        const temp = document.createElement('textarea');
        temp.value = personalUrl;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        copyBtn.textContent = 'Скопировано!';
        setTimeout(() => {
          copyBtn.textContent = 'Скопировать ссылку';
        }, 1600);
      }
    });

    linksGrid.appendChild(card);
  });

  // Галерея всех 12 Грешников для быстрого просмотра и выбора
  (window.SINNER_ORDER || []).forEach((id) => {
    const s = window.SINNERS[id];
    if (!s) return;

    const card = document.createElement('article');
    card.className = 'sinner-preview-card';
    card.style.borderTop = `3px solid ${s.palette.accent}`;
    card.innerHTML = `
      <img class="sinner-preview-thumb" src="${s.portrait}" alt="${s.nameRu}" />
      <div class="sinner-preview-body">
        <div class="sinner-preview-code">${s.code} · id: ${s.id}</div>
        <div class="sinner-preview-name">${s.nameRu}</div>
        <a class="btn-small sinner-preview-link" href="index.html?preview=${encodeURIComponent(s.id)}" target="_blank" rel="noopener">Открыть превью</a>
      </div>
    `;
    galleryGrid.appendChild(card);
  });
})();
