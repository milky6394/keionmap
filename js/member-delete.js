document.addEventListener('DOMContentLoaded', () => {
  const user = requireLogin();
  if (!user) return;

  const displayUsername = document.getElementById('display-username');
  const confirmCheck = document.getElementById('delete-confirm-check');
  const deleteBtn = document.getElementById('delete-account-btn');
  const backBtn = document.getElementById('back-btn');
  const msgDelete = document.getElementById('msg-delete');

  displayUsername.textContent = user.username;

  confirmCheck.addEventListener('change', () => {
    deleteBtn.disabled = !confirmCheck.checked;
  });

  deleteBtn.addEventListener('click', deleteAccount);

  async function deleteAccount() {
    if (!confirm('本当にアカウントを削除（退部）しますか？')) {
      return;
    }

    msgDelete.textContent = '';
    deleteBtn.disabled = true;
    deleteBtn.textContent = '削除処理中…';
    if (backBtn) {
      backBtn.classList.add('is-interaction-disabled');
    }

    try {
      const data = await apiRequest('/api/delete-account', {
        method: 'POST',
        body: { username: user.username },
      });

      if (data.success) {
        alert(data.message);
        sessionStorage.clear();
        window.location.href = 'index.html';
      } else {
        msgDelete.textContent = data.message;
        resetButtons();
      }
    } catch (err) {
      msgDelete.textContent = '通信エラーが発生しました';
      resetButtons();
    }
  }

  function resetButtons() {
    deleteBtn.disabled = !confirmCheck.checked;
    deleteBtn.textContent = 'アカウントを削除して退部する';
    if (backBtn) {
      backBtn.classList.remove('is-interaction-disabled');
    }
  }
});
