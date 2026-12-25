document.addEventListener('DOMContentLoaded', () => {
  const user = requireLogin();
  if (!user) return;

  const displayUsername = document.getElementById('display-username');
  const furiganaInput = document.getElementById('edit-furigana-input');
  const gradeSelect = document.getElementById('edit-grade-select');
  const classGroup = document.getElementById('edit-class-group');
  const classInput = document.getElementById('edit-class-input');
  const courseSelect = document.getElementById('edit-course-select');
  const numberInput = document.getElementById('edit-number-input');
  const genderSelect = document.getElementById('edit-gender-select');
  const dormitorySelect = document.getElementById('edit-dormitory-select');
  const dormOptions = document.getElementById('edit-dorm-options');
  const roomInput = document.getElementById('edit-room-input');
  const singleSelect = document.getElementById('edit-single-select');
  const lineInput = document.getElementById('edit-line-input');
  const multiInput = document.getElementById('edit-multi-input');
  const saveBtn = document.getElementById('save-edit-btn');
  const msgEdit = document.getElementById('msg-edit');
  const backBtn = document.querySelector('a[href="members.html"]');

  // 初期値のセット
  displayUsername.textContent = user.username;
  furiganaInput.value = user.furigana || '';
  gradeSelect.value = user.grade || 1;
  classInput.value = user.class || '';
  courseSelect.value = user.course || 'M';
  numberInput.value = user.number || '';
  genderSelect.value = user.gender || '男性';
  dormitorySelect.value = user.dormitory ? 'true' : 'false';
  roomInput.value = user.room || '';
  singleSelect.value = user.single ? 'true' : 'false';
  lineInput.value = user.line || '';
  multiInput.value = user.multi || 'なし';

  toggleGradeClassField(gradeSelect, classGroup, classInput);
  toggleDormOptionsField(dormitorySelect, dormOptions);

  gradeSelect.addEventListener('change', () => {
    toggleGradeClassField(gradeSelect, classGroup, classInput);
  });
  dormitorySelect.addEventListener('change', () => {
    toggleDormOptionsField(dormitorySelect, dormOptions);
  });
  saveBtn.addEventListener('click', saveMemberEdit);

  async function saveMemberEdit() {
    const isDorm = dormitorySelect.value === 'true';
    const selectedGrade = gradeSelect.value;
    const memberClass =
      selectedGrade === '1' || selectedGrade === '2' ? classInput.value.trim() : '';
    const furigana = furiganaInput.value.trim();

    if (!furigana) {
      msgEdit.classList.add('message-status-error');
      msgEdit.textContent = 'フリガナを入力してください';
      return;
    }

    const payload = {
      username: user.username,
      furigana,
      grade: parseInt(selectedGrade, 10),
      member_class: memberClass,
      course: courseSelect.value,
      number: numberInput.value.trim(),
      gender: genderSelect.value,
      dormitory: isDorm,
      room: isDorm && roomInput.value ? parseInt(roomInput.value, 10) : null,
      single: isDorm ? singleSelect.value === 'true' : false,
      line: lineInput.value.trim(),
      multi: multiInput.value.trim(),
    };

    msgEdit.textContent = '';
    msgEdit.classList.remove('message-status-success');
    msgEdit.classList.add('message-status-error');

    saveBtn.disabled = true;
    saveBtn.textContent = '保存中…';
    if (backBtn) {
      backBtn.classList.add('is-interaction-disabled');
    }

    try {
      const data = await apiRequest('/api/update-member', {
        method: 'PUT',
        body: payload,
      });

      if (data.success) {
        sessionStorage.setItem('user', JSON.stringify(data.user_data));

        msgEdit.classList.remove('message-status-error');
        msgEdit.classList.add('message-status-success');
        msgEdit.textContent = '登録情報を更新しました！';

        setTimeout(() => {
          window.location.href = 'members.html';
        }, 1000);
      } else {
        msgEdit.textContent = data.message;
        resetButtons();
      }
    } catch (err) {
      msgEdit.textContent = '通信エラーが発生しました';
      resetButtons();
    }
  }

  function resetButtons() {
    saveBtn.disabled = false;
    saveBtn.textContent = '変更内容を保存';
    if (backBtn) {
      backBtn.classList.remove('is-interaction-disabled');
    }
  }
});
