document.addEventListener('DOMContentLoaded', () => {
  const userTableBody = document.getElementById('userTableBody');
  const searchInput = document.getElementById('searchInput');
  const gradeFilter = document.getElementById('gradeFilter');

  // 編集モーダル要素
  const editModal = document.getElementById('edit-modal');
  const closeEditModalBtn = document.getElementById('close-edit-modal-btn');
  const targetUsernameInput = document.getElementById('edit-target-username');
  const displayUsername = document.getElementById('display-username');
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

  // 削除モーダル要素
  const deleteModal = document.getElementById('delete-modal');
  const closeDeleteModalBtn = document.getElementById('close-delete-modal-btn');
  const deleteDisplayUsername = document.getElementById('delete-display-username');
  const confirmCheck = document.getElementById('delete-confirm-check');
  const deleteAccountBtn = document.getElementById('delete-account-btn');
  const msgDelete = document.getElementById('msg-delete');

  let allUsers = [];
  let currentTargetUser = null;

  async function fetchUsers() {
    try {
      const data = await apiRequest('/api/admin/users');
      if (data.success) {
        allUsers = data.users;
        renderUsers();
      } else {
        alert(data.message || 'ユーザー情報の取得に失敗しました');
      }
    } catch (err) {
      console.error(err);
      alert('通信エラーが発生しました');
    }
  }

  function renderUsers() {
    const query = searchInput.value.toLowerCase().trim();
    const selectedGrade = gradeFilter.value;

    const filtered = allUsers.filter((u) => {
      const matchQuery =
        (u.username || '').toLowerCase().includes(query) ||
        (u.instrument || '').toLowerCase().includes(query);
      const matchGrade = selectedGrade === 'all' || String(u.grade) === selectedGrade;
      return matchQuery && matchGrade;
    });

    if (filtered.length === 0) {
      userTableBody.innerHTML =
        '<tr><td colspan="5" class="admin-users-empty">該当するユーザーが見つかりません</td></tr>';
      return;
    }

    userTableBody.innerHTML = filtered
      .map((u) => {
        const cls = u.member_class || u.class;
        const classStr = cls ? ` (${escapeHtml(cls)})` : '';

        return `
        <tr>
          <td data-label="名前"><strong>${escapeHtml(u.username)}</strong></td>
          <td data-label="学年/クラス">${u.grade ? `${escapeHtml(u.grade)}年${classStr}` : '-'}</td>
          <td data-label="担当パート">${escapeHtml(u.instrument || '-')}</td>
          <td data-label="所属バンド">${escapeHtml(u.band || '-')}</td>
          <td data-label="操作">
            <button type="button" class="action-btn btn-edit-user" data-username="${escapeHtml(u.username)}">編集</button>
            <button type="button" class="action-btn btn-delete-user" data-username="${escapeHtml(u.username)}">削除</button>
          </td>
        </tr>
      `;
      })
      .join('');
  }

  userTableBody.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.btn-edit-user');
    if (editBtn) {
      openEditModal(editBtn.dataset.username);
      return;
    }
    const deleteBtn = e.target.closest('.btn-delete-user');
    if (deleteBtn) {
      openDeleteModal(deleteBtn.dataset.username);
    }
  });

  gradeSelect.addEventListener('change', () => {
    toggleGradeClassField(gradeSelect, classGroup, classInput);
  });
  dormitorySelect.addEventListener('change', () => {
    toggleDormOptionsField(dormitorySelect, dormOptions);
  });
  saveBtn.addEventListener('click', saveAdminUserEdit);

  function openEditModal(username) {
    const user = allUsers.find((u) => u.username === username);
    if (!user) return;

    currentTargetUser = user;
    displayUsername.textContent = user.username || '';
    targetUsernameInput.value = user.username || '';

    gradeSelect.value = user.grade ? String(user.grade) : '1';
    classInput.value = user.class || user.member_class || '';
    courseSelect.value = user.course || 'M';
    numberInput.value = user.number || '';
    genderSelect.value = user.gender || '男性';

    const isDorm = user.dormitory === true || user.dormitory === 'true';
    dormitorySelect.value = isDorm ? 'true' : 'false';
    roomInput.value = user.room !== null && user.room !== undefined ? String(user.room) : '';

    const isSingle = user.single === true || user.single === 'true';
    singleSelect.value = isSingle ? 'true' : 'false';

    lineInput.value = user.line || '';
    multiInput.value = user.multi || 'なし';
    msgEdit.textContent = '';

    toggleGradeClassField(gradeSelect, classGroup, classInput);
    toggleDormOptionsField(dormitorySelect, dormOptions);

    editModal.classList.add('active');
  }

  closeEditModalBtn.addEventListener('click', () => {
    editModal.classList.remove('active');
  });

  async function saveAdminUserEdit() {
    const isDorm = dormitorySelect.value === 'true';
    const selectedGrade = gradeSelect.value;
    const memberClass =
      selectedGrade === '1' || selectedGrade === '2' ? classInput.value.trim() : '';

    const payload = {
      username: targetUsernameInput.value,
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
    closeEditModalBtn.classList.add('is-interaction-disabled');

    try {
      const data = await apiRequest('/api/admin/users/update', {
        method: 'POST',
        body: payload,
      });

      if (data.success) {
        msgEdit.classList.remove('message-status-error');
        msgEdit.classList.add('message-status-success');
        msgEdit.textContent = '登録情報を更新しました！';

        setTimeout(() => {
          editModal.classList.remove('active');
          resetEditButtons();
          fetchUsers();
        }, 1000);
      } else {
        msgEdit.textContent = data.message || '更新に失敗しました';
        resetEditButtons();
      }
    } catch (err) {
      console.error(err);
      msgEdit.textContent = '通信エラーが発生しました';
      resetEditButtons();
    }
  }

  function resetEditButtons() {
    saveBtn.disabled = false;
    saveBtn.textContent = '変更内容を保存';
    closeEditModalBtn.classList.remove('is-interaction-disabled');
  }

  confirmCheck.addEventListener('change', () => {
    deleteAccountBtn.disabled = !confirmCheck.checked;
  });

  function openDeleteModal(username) {
    const user = allUsers.find((u) => u.username === username);
    if (!user) return;

    currentTargetUser = user;
    deleteDisplayUsername.textContent = user.username;
    confirmCheck.checked = false;
    deleteAccountBtn.disabled = true;
    msgDelete.textContent = '';

    deleteModal.classList.add('active');
  }

  closeDeleteModalBtn.addEventListener('click', () => {
    deleteModal.classList.remove('active');
  });

  deleteAccountBtn.addEventListener('click', async () => {
    if (!currentTargetUser) return;

    msgDelete.textContent = '';
    deleteAccountBtn.disabled = true;
    deleteAccountBtn.textContent = '削除処理中…';
    closeDeleteModalBtn.classList.add('is-interaction-disabled');

    try {
      const data = await apiRequest(
        `/api/admin/users/${encodeURIComponent(currentTargetUser.username)}`,
        { method: 'DELETE' }
      );

      if (data.success) {
        alert(data.message);
        deleteModal.classList.remove('active');
        resetDeleteButtons();
        fetchUsers();
      } else {
        msgDelete.textContent = data.message || '削除に失敗しました';
        resetDeleteButtons();
      }
    } catch (err) {
      console.error(err);
      msgDelete.textContent = '通信エラーが発生しました';
      resetDeleteButtons();
    }
  });

  function resetDeleteButtons() {
    deleteAccountBtn.disabled = !confirmCheck.checked;
    deleteAccountBtn.textContent = 'アカウントを削除して退部させる';
    closeDeleteModalBtn.classList.remove('is-interaction-disabled');
  }

  searchInput.addEventListener('input', renderUsers);
  gradeFilter.addEventListener('change', renderUsers);

  fetchUsers();
});
