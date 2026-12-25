document.addEventListener('DOMContentLoaded', async () => {
  const currentUser = requireLogin();
  if (!currentUser) return;
  const currentUsername = getUsername(currentUser);

  const selectBand = document.getElementById('select-band-to-delete');
  const confirmArea = document.getElementById('delete-confirm-area');
  const previewName = document.getElementById('preview-band-name');
  const previewMembers = document.getElementById('preview-members-text');
  const deleteBtn = document.getElementById('delete-btn');
  const msgDiv = document.getElementById('msg-delete');

  let allBands = [];

  async function loadBands() {
    try {
      const data = await apiRequest('/api/get-bands');

      if (data.success) {
        allBands = data.bands;

        const myBands = allBands.filter(
          (b) =>
            Array.isArray(b.members) &&
            b.members.some((m) => (m.username || m.name || m.member_name) === currentUsername)
        );

        if (myBands.length === 0) {
          selectBand.innerHTML = '<option value="">削除できる所属バンドがありません</option>';
        } else {
          let options = '<option value="">-- バンドを選択してください --</option>';
          myBands.forEach((b) => {
            options += `<option value="${escapeHtml(b.id)}">${escapeHtml(b.band_name)}</option>`;
          });
          selectBand.innerHTML = options;
        }
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error('通信エラー:', err);
    }
  }

  await loadBands();

  selectBand.addEventListener('change', () => {
    const bandId = parseInt(selectBand.value, 10);
    if (!bandId) {
      confirmArea.classList.add('hidden');
      return;
    }

    const selectedBand = allBands.find((b) => b.id === bandId);
    if (selectedBand) {
      previewName.textContent = `🎸 ${selectedBand.band_name}`;

      if (selectedBand.members && selectedBand.members.length > 0) {
        const memberNames = selectedBand.members
          .map((m) => {
            const name = m.username || m.name || '';
            const part = (m.part || m.instrument || '').trim();
            return `${name}${part ? ` (${part})` : ''}`;
          })
          .join(', ');
        previewMembers.textContent = `メンバー: ${memberNames}`;
      } else {
        previewMembers.textContent = 'メンバー: (未登録)';
      }

      confirmArea.classList.remove('hidden');
    }
  });

  deleteBtn.addEventListener('click', async () => {
    const bandId = parseInt(selectBand.value, 10);
    if (!bandId) return;

    const selectedBand = allBands.find((b) => b.id === bandId);
    const bandName = selectedBand ? selectedBand.band_name : '';

    if (!confirm(`本当に「${bandName}」を削除してもよろしいですか？`)) {
      return;
    }

    deleteBtn.disabled = true;
    deleteBtn.textContent = '削除処理中…';
    msgDiv.textContent = '';

    try {
      const data = await apiRequest('/api/delete-band', {
        method: 'POST',
        body: { band_id: bandId },
      });

      if (data.success) {
        alert(data.message);
        window.location.href = 'bands.html';
      } else {
        msgDiv.textContent = data.message;
        deleteBtn.disabled = false;
        deleteBtn.textContent = 'このバンドを削除する';
      }
    } catch (err) {
      console.error('通信エラー:', err);
      msgDiv.textContent = '通信エラーが発生しました';
      deleteBtn.disabled = false;
      deleteBtn.textContent = 'このバンドを削除する';
    }
  });
});
