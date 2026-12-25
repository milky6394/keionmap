document.addEventListener('DOMContentLoaded', () => {
  sessionStorage.removeItem('adminAuthenticated');

  const user = requireLogin();
  if (!user) return;

  document.getElementById('welcome-title').textContent = `${user.username} さん`;

  const residenceText = user.dormitory
    ? `寮生 (${user.room || ''}号室)`
    : '自宅生';

  const userInfoBox = document.getElementById('user-info-box');
  userInfoBox.innerHTML = `
    <div class="info-grid">
      <div><b>学年:</b> ${escapeHtml(user.grade)}年</div>
      <div><b>クラス:</b> ${escapeHtml(user.class || '-')}</div>
      <div><b>学科:</b> ${escapeHtml(user.course || '-')}</div>
      <div><b>学籍番号:</b> ${escapeHtml(user.number || '-')}</div>
      <div><b>性別:</b> ${escapeHtml(user.gender || '-')}</div>
      <div><b>住居:</b> ${escapeHtml(residenceText)}</div>
      <div><b>LINE:</b> ${escapeHtml(user.line || '-')}</div>
      <div><b>兼部先:</b> ${escapeHtml(user.multi || 'なし')}</div>
    </div>
  `;

  document.getElementById('logout-btn').addEventListener('click', () => {
    sessionStorage.clear();
    window.location.href = 'index.html';
  });
});
