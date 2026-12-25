/**
 * 設営図ページ共通の Panzoom・機材タップ・説明シート制御を初期化する
 * @param {Record<string, { title: string, desc: string, image?: string }>} equipmentData
 */
function initStageMap(equipmentData) {
  const stage = document.getElementById('mapStage');
  const viewport = document.getElementById('viewport');
  const infoSheet = document.getElementById('infoSheet');
  const infoTitle = document.getElementById('infoTitle');
  const infoDesc = document.getElementById('infoDesc');
  const infoImage = document.getElementById('infoImage');
  const closeBtn = infoSheet ? infoSheet.querySelector('.close-btn') : null;
  const areas = document.querySelectorAll('.building-area');

  if (!stage || !viewport) return;

  const panzoom = Panzoom(stage, {
    maxScale: 5,
    minScale: 0.5,
    contain: false,
    pinchAndPan: true,
    canvas: true,
    eventListenerContainer: viewport,
  });

  viewport.addEventListener('wheel', panzoom.zoomWithWheel);

  function closeInfo() {
    if (infoSheet) {
      infoSheet.classList.remove('open');
    }
    areas.forEach((a) => a.classList.remove('active'));
  }

  window.closeInfo = closeInfo;

  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeInfo();
    });
  }

  areas.forEach((area) => {
    area.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = area.getAttribute('data-id');
      const data = equipmentData[id];
      if (!data) return;

      areas.forEach((a) => a.classList.remove('active'));
      area.classList.add('active');

      infoTitle.textContent = data.title;
      infoDesc.textContent = data.desc;

      if (data.image) {
        infoImage.src = data.image;
        infoImage.classList.add('is-visible');
      } else {
        infoImage.removeAttribute('src');
        infoImage.classList.remove('is-visible');
      }

      infoSheet.classList.add('open');
    });
  });

  viewport.addEventListener('click', closeInfo);
}
