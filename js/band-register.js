document.addEventListener('DOMContentLoaded', async () => {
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
    const data = await apiRequest('/api/get-members');
    if (data.success) {
      allMembers = data.members;
    }
  } catch (e) {
    console.error('部員一覧の取得に失敗しました', e);
  }

  memberForm.addMemberRow();
  addRowBtn.addEventListener('click', () => memberForm.addMemberRow());

  saveBtn.addEventListener('click', async () => {
    const bandName = bandNameInput.value.trim();
    if (!bandName) {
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
    saveBtn.textContent = '登録中…';

    try {
      const data = await apiRequest('/api/register-band', {
        method: 'POST',
        body: {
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
        saveBtn.textContent = 'バンドを登録する';
      }
    } catch (err) {
      msgDiv.textContent = '通信エラーが発生しました';
      saveBtn.disabled = false;
      saveBtn.textContent = 'バンドを登録する';
    }
  });
});
