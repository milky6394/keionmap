document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('band-list-container');
  const searchInput = document.getElementById('search-input');

  let allBandsData = [];

  try {
    const data = await apiRequest('/api/get-bands');

    if (data.success) {
      allBandsData = data.bands;
      renderBands(allBandsData);
    } else {
      container.innerHTML = `<p class="band-view-message">${escapeHtml(data.message)}</p>`;
    }
  } catch (err) {
    console.error('通信エラー:', err);
    container.innerHTML = '<p class="band-view-message">データの読み込みに失敗しました。</p>';
  }

  searchInput.addEventListener('input', (e) => {
    const query = normalizeSearchText(e.target.value);

    if (!query) {
      renderBands(allBandsData);
      return;
    }

    const filtered = allBandsData.filter((band) => {
      const matchBandName = normalizeSearchText(band.band_name).includes(query);
      const matchCurrentSongs = normalizeSearchText(band.current_songs).includes(query);
      const matchMember = (band.members || []).some(
        (m) =>
          normalizeSearchText(m.username).includes(query) ||
          normalizeSearchText(m.part || m.instrument).includes(query)
      );

      return matchBandName || matchCurrentSongs || matchMember;
    });

    renderBands(filtered);
  });

  function normalizeSearchText(value) {
    return String(value || '').toLocaleLowerCase().replace(/\s+/g, ' ').trim();
  }

  function renderBands(bands) {
    container.innerHTML = '';

    if (bands.length === 0) {
      container.innerHTML = '<p class="band-view-empty">該当するバンドが見つかりません。</p>';
      return;
    }

    bands.forEach((band) => {
      const card = document.createElement('div');
      card.className = 'band-card';

      const header = document.createElement('div');
      header.className = 'band-card-header';
      header.innerHTML = `<h3 class="band-title">🎸 ${escapeHtml(band.band_name)}</h3>`;
      card.appendChild(header);

      if (band.current_songs) {
        const currentSongs = document.createElement('p');
        currentSongs.className = 'current-songs';
        currentSongs.textContent = `現在取り組んでいる曲:\n${band.current_songs}`;
        card.appendChild(currentSongs);
      }

      const tagList = document.createElement('div');
      tagList.className = 'member-tag-list';

      if (band.members && band.members.length > 0) {
        band.members.forEach((m) => {
          const partText = String(m.part || m.instrument || '').trim();
          const tag = document.createElement('div');
          tag.className = 'member-tag';
          tag.innerHTML = `<span class="part-badge">${escapeHtml(partText)}</span>${escapeHtml(m.username)}`;
          tagList.appendChild(tag);
        });
      } else {
        tagList.innerHTML = '<span class="band-member-empty">メンバー未登録</span>';
      }

      card.appendChild(tagList);
      container.appendChild(card);
    });
  }
});
