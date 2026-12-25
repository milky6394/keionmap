const COURSE_MAP = {
  M: '機械',
  E: '電気',
  S: '制御',
  C: '建設',
};

const STANDARD_PARTS = ['Vo', 'Gt', 'Ba', 'Dr', 'Key'];
const BAND_PART_OPTIONS = [...STANDARD_PARTS, 'Other'];

/**
 * ログインチェックを行い、未ログイン時はログイン画面へ遷移する
 * @returns {object|null} ログイン中のユーザー情報
 */
function requireLogin() {
  const userDataStr = sessionStorage.getItem('user');
  if (!userDataStr) {
    alert('ログインしてください');
    window.location.href = 'index.html';
    return null;
  }

  try {
    return JSON.parse(userDataStr);
  } catch (err) {
    sessionStorage.removeItem('user');
    alert('ログイン情報が不正です。再度ログインしてください');
    window.location.href = 'index.html';
    return null;
  }
}

/**
 * ユーザーオブジェクトからユーザー名を取得する
 */
function getUsername(user) {
  if (!user) return '';
  if (typeof user === 'string') return user;
  return user.username || user.name || '';
}

/**
 * HTMLエスケープ（XSS対策）
 */
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * バックエンドAPI呼び出しヘルパー
 */
async function apiRequest(path, options = {}) {
  const fetchOptions = { ...options };
  if (fetchOptions.body && typeof fetchOptions.body !== 'string') {
    fetchOptions.headers = {
      'Content-Type': 'application/json',
      ...(fetchOptions.headers || {}),
    };
    fetchOptions.body = JSON.stringify(fetchOptions.body);
  }

  const res = await fetch(`${BACKEND_URL}${path}`, fetchOptions);
  return res.json();
}

/**
 * 学年（1・2年のみクラス欄表示）の切り替え
 */
function toggleGradeClassField(gradeSelect, classGroup, classField) {
  const selectedGrade = gradeSelect.value;
  if (selectedGrade === '1' || selectedGrade === '2') {
    classGroup.classList.remove('hidden');
  } else {
    classGroup.classList.add('hidden');
    if (classField) {
      classField.value = '';
    }
  }
}

/**
 * 居住形態（寮生のみ部屋番号・タイプ表示）の切り替え
 */
function toggleDormOptionsField(dormitorySelect, dormOptions) {
  if (dormitorySelect.value === 'true') {
    dormOptions.classList.remove('hidden');
  } else {
    dormOptions.classList.add('hidden');
  }
}
