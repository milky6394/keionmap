document.addEventListener('DOMContentLoaded', async () => {
  if (!requireLogin()) return;

  const selectBand = document.getElementById('select-band-to-edit');
  const editFormArea = document.getElementById('edit-form-area');
  const bandNameInput = document.getElementById('band-name-input');
  const currentSongsInput = document.getElementById('current-songs-input');
  const memberListDiv = document.getElementById('member-list');
  const addRowBtn = document.getElementById('add-member-row-btn');
  const saveBtn = document.getElementById('save-band-btn');
  const msgDiv = document.getElementById('msg-band');

  const confirmDeleteCheckbox = document.getElementById('confirm-delete-checkbox');
  const deleteBtn = document.getElementById('delete-band-btn');
  const msgDeleteDiv = document.getElementById('msg-delete');

  let allMembers = [];
  let allBands = [];

  const memberForm = createBandMemberForm({
    memberListDiv,
    getAllMembers: () => allMembers,
  });

  async function loadInitialData() {
    try {
      const [memData, bandData] = await Promise.all([
        apiRequest('/api/get-members'),
        apiRequest('/api/get-bands'),
      ]);

      if (memData.success) allMembers = memData.members;
      if (bandData.success) {
        allBands = bandData.bands;
        renderBandSelectOptions();
      }
    } catch (e) {
      console.error('データの取得に失敗しました', e);
      selectBand.innerHTML = '<option value="">データ取得エラー</option>';
    }
  }

  function renderBandSelectOptions(selectedId = '') {
    if (allBands.length === 0) {
      selectBand.innerHTML = '<option value="">登録されているバンドがありません</option>';
      return;
    }

    let options = '<option value="">-- バンドを選択してください --</option>';
    allBands.forEach((b) => {
      const isSel = String(b.id) === String(selectedId) ? 'selected' : '';
      options += `<option value="${escapeHtml(b.id)}" ${isSel}>${escapeHtml(b.band_name)}</option>`;
    });
    selectBand.innerHTML = options;
  }

  await loadInitialData();

  selectBand.addEventListener('change', async () => {
    const bandId = selectBand.value;

    confirmDeleteCheckbox.checked = false;
    deleteBtn.disabled = true;
    msgDiv.textContent = '';
    msgDeleteDiv.textContent = '';

    if (!bandId) {
      editFormArea.classList.add('hidden');
      return;
    }

    try {
      const data = await apiRequest(`/api/get-band/${bandId}`);
      if (data.success) {
        bandNameInput.value = data.band.band_name || '';
        currentSongsInput.value = data.band.current_songs || '';
        memberForm.populateMembers(data.band.members);
        editFormArea.classList.remove('hidden');
      } else {
        alert(data.message);
      }
    } catch (e) {
      alert('バンド詳細データの取得に失敗しました');
    }
  });

  addRowBtn.addEventListener('click', () => memberForm.addMemberRow());

  saveBtn.addEventListener('click', async () => {
    const bandId = parseInt(selectBand.value, 10);
    const bandName = bandNameInput.value.trim();

    if (!bandId || !bandName) {
      msgDiv.textContent = 'バンド名を入力してください';
      return;
    }

    const { error, membersData } = memberForm.collectMembers();
    if (error) {
      msgDiv.textContent = error;
      return;
    }

    msgDiv.textContent = '';
    saveBtn.disabled = true;
    saveBtn.textContent = '保存中…';

    try {
      const data = await apiRequest('/api/update-band', {
        method: 'POST',
        body: {
          band_id: bandId,
          band_name: bandName,
          current_songs: currentSongsInput.value.trim(),
          members: membersData,
        },
      });

      if (data.success) {
        alert(data.message || 'バンド情報を更新しました');
        await loadInitialData();
        selectBand.value = String(bandId);
      } else {
        msgDiv.textContent = data.message;
      }
    } catch (err) {
      msgDiv.textContent = '通信エラーが発生しました';
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = '更新内容を保存する';
    }
  });

  confirmDeleteCheckbox.addEventListener('change', (e) => {
    deleteBtn.disabled = !e.target.checked;
  });

  deleteBtn.addEventListener('click', async () => {
    const bandId = parseInt(selectBand.value, 10);
    const bandName = bandNameInput.value.trim();

    if (!bandId) return;

    if (!confirm(`本当に「${bandName}」を完全に削除してもよろしいですか？`)) {
      return;
    }

    deleteBtn.disabled = true;
    deleteBtn.textContent = '削除処理中…';
    msgDeleteDiv.textContent = '';

    try {
      const data = await apiRequest('/api/delete-band', {
        method: 'POST',
        body: { band_id: bandId },
      });

      if (data.success) {
        alert(data.message || 'バンドを削除しました');
        editFormArea.classList.add('hidden');
        await loadInitialData();
      } else {
        msgDeleteDiv.textContent = data.message;
        deleteBtn.disabled = false;
        deleteBtn.textContent = 'このバンドを削除する';
      }
    } catch (err) {
      console.error('通信エラー:', err);
      msgDeleteDiv.textContent = '通信エラーが発生しました';
      deleteBtn.disabled = false;
      deleteBtn.textContent = 'このバンドを削除する';
    }
  });
});
