document.addEventListener('DOMContentLoaded', async () => {
  const currentUser = requireLogin();
  if (!currentUser) return;
  const currentUsername = getUsername(currentUser);

  const selectBand = document.getElementById('select-band-to-edit');
  const editFormArea = document.getElementById('edit-form-area');
  const bandNameInput = document.getElementById('band-name-input');
  const currentSongsInput = document.getElementById('current-songs-input');
  const memberListDiv = document.getElementById('member-list');
  const addRowBtn = document.getElementById('add-member-row-btn');
  const saveBtn = document.getElementById('save-band-btn');
  const msgDiv = document.getElementById('msg-band');

  let allMembers = [];
  const memberForm = createBandMemberForm({
    memberListDiv,
    getAllMembers: () => allMembers,
  });

  try {
    const [memData, bandData] = await Promise.all([
      apiRequest('/api/get-members'),
      apiRequest('/api/get-bands'),
    ]);

    if (memData.success) {
      allMembers = memData.members;
    }

    if (bandData.success) {
      const myBands = bandData.bands.filter(
        (b) =>
          Array.isArray(b.members) &&
          b.members.some((m) => (m.username || m.name || m.member_name) === currentUsername)
      );

      if (myBands.length === 0) {
        selectBand.innerHTML = '<option value="">所属しているバンドがありません</option>';
      } else {
        let options = '<option value="">-- バンドを選択してください --</option>';
        myBands.forEach((b) => {
          options += `<option value="${escapeHtml(b.id)}">${escapeHtml(b.band_name)}</option>`;
        });
        selectBand.innerHTML = options;
      }
    }
  } catch (e) {
    console.error('データの取得に失敗しました', e);
  }

  selectBand.addEventListener('change', async () => {
    const bandId = selectBand.value;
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
        alert(data.message);
        window.location.href = 'bands.html';
      } else {
        msgDiv.textContent = data.message;
        saveBtn.disabled = false;
        saveBtn.textContent = '更新内容を保存する';
      }
    } catch (err) {
      msgDiv.textContent = '通信エラーが発生しました';
      saveBtn.disabled = false;
      saveBtn.textContent = '更新内容を保存する';
    }
  });
});
