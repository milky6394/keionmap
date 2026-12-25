/**
 * バンドメンバー構成フォーム（登録・編集・管理者編集で共通利用）
 */
function createBandMemberForm({ memberListDiv, getAllMembers }) {
  function addMemberRow(initialUsername = '', initialPart = '') {
    const allMembers = getAllMembers() || [];

    const card = document.createElement('div');
    card.className = 'member-card-row';

    // 1行目: 学年絞り込み + 部員選択 + 削除ボタン
    const topRow = document.createElement('div');
    topRow.className = 'member-row-top';

    const gradeSelect = document.createElement('select');
    gradeSelect.className = 'member-grade-select';
    gradeSelect.innerHTML = `
      <option value="all">全学年</option>
      <option value="1">1年</option>
      <option value="2">2年</option>
      <option value="3">3年</option>
      <option value="4">4年</option>
      <option value="5">5年</option>
    `;

    const userSelect = document.createElement('select');
    userSelect.className = 'member-select';

    let selectedUsername = initialUsername;

    const updateMemberList = () => {
      const members = getAllMembers() || [];
      const selectedGrade = gradeSelect.value;
      const filtered =
        selectedGrade === 'all'
          ? members
          : members.filter((m) => String(m.grade) === selectedGrade);

      let options = '<option value="">-- 部員を選択 --</option>';
      filtered.forEach((m) => {
        const isSelected = m.username === selectedUsername ? 'selected' : '';
        options += `<option value="${escapeHtml(m.username)}" ${isSelected}>${escapeHtml(m.username)} (${escapeHtml(m.grade)}年)</option>`;
      });
      userSelect.innerHTML = options;
      selectedUsername = '';
    };

    if (initialUsername) {
      const targetUser = allMembers.find((m) => m.username === initialUsername);
      if (targetUser) {
        gradeSelect.value = String(targetUser.grade);
      }
    }

    updateMemberList();
    gradeSelect.addEventListener('change', updateMemberList);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.textContent = '✕';
    delBtn.title = '行を削除';
    delBtn.className = 'member-row-delete';
    delBtn.addEventListener('click', () => {
      if (memberListDiv.children.length > 1) {
        card.remove();
      } else {
        alert('最低1人のメンバーが必要です');
      }
    });

    topRow.appendChild(gradeSelect);
    topRow.appendChild(userSelect);
    topRow.appendChild(delBtn);

    // 2行目: 担当パート（複数チェックボックス & Other自由入力）
    const partRow = document.createElement('div');
    partRow.className = 'member-part-row';

    const partLabel = document.createElement('span');
    partLabel.textContent = '担当パート:';
    partLabel.className = 'member-part-label';
    partRow.appendChild(partLabel);

    const existingParts = String(initialPart || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    const otherTextInput = document.createElement('input');
    otherTextInput.type = 'text';
    otherTextInput.placeholder = '楽器名を入力';
    otherTextInput.className = 'other-part-text';

    const customOtherValues = existingParts.filter(
      (part) => !BAND_PART_OPTIONS.includes(part)
    );
    const customOtherValue = customOtherValues.join(' ');

    BAND_PART_OPTIONS.forEach((partName) => {
      const label = document.createElement('label');
      label.className = 'member-part-option';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.value = partName;
      checkbox.className = 'part-checkbox';

      if (partName === 'Other') {
        if (existingParts.includes('Other') || customOtherValue) {
          checkbox.checked = true;
          otherTextInput.classList.add('is-visible');
          otherTextInput.value = customOtherValue;
        }

        checkbox.addEventListener('change', (e) => {
          otherTextInput.classList.toggle('is-visible', e.target.checked);
          if (e.target.checked) {
            otherTextInput.focus();
          } else {
            otherTextInput.value = '';
          }
        });
      } else if (existingParts.includes(partName)) {
        checkbox.checked = true;
      }

      label.appendChild(checkbox);
      label.appendChild(document.createTextNode(partName));

      if (partName === 'Other') {
        label.appendChild(otherTextInput);
      }

      partRow.appendChild(label);
    });

    card.appendChild(topRow);
    card.appendChild(partRow);
    memberListDiv.appendChild(card);
  }

  function populateMembers(members) {
    memberListDiv.innerHTML = '';
    if (members && members.length > 0) {
      members.forEach((m) => {
        addMemberRow(m.username || m.name || '', m.instrument || m.part || '');
      });
    } else {
      addMemberRow();
    }
  }

  function collectMembers() {
    const cards = memberListDiv.querySelectorAll('.member-card-row');
    const membersData = [];

    cards.forEach((card) => {
      const username = card.querySelector('.member-select')?.value || '';
      if (!username) return;

      const checkedBoxes = card.querySelectorAll('.part-checkbox:checked');
      const parts = [];

      checkedBoxes.forEach((box) => {
        if (box.value === 'Other') {
          const otherInput = card.querySelector('.other-part-text');
          const otherVal = otherInput ? otherInput.value.trim() : '';
          parts.push(otherVal || 'Other');
        } else {
          parts.push(box.value);
        }
      });

      const finalInstrument = parts.join(' ').trim();
      membersData.push({
        username,
        instrument: finalInstrument,
        part: finalInstrument,
      });
    });

    if (membersData.length === 0) {
      return { error: '部員を少なくとも1名選択してください', membersData: [] };
    }

    if (membersData.some((m) => !m.part)) {
      return {
        error: '選択したメンバーの担当パートを少なくとも1つチェックしてください',
        membersData: [],
      };
    }

    return { error: '', membersData };
  }

  return {
    addMemberRow,
    populateMembers,
    collectMembers,
  };
}
