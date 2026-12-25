document.addEventListener('DOMContentLoaded', () => {
  if (!requireLogin()) return;

  let allMembers = [];

  const searchName = document.getElementById('search-name');
  const filterGrade = document.getElementById('filter-grade');
  const filterCourse = document.getElementById('filter-course');
  const filterInstrument = document.getElementById('filter-instrument');
  const memberList = document.getElementById('member-list');
  const countNumber = document.getElementById('count-number');

  fetchMembers();

  searchName.addEventListener('input', applyFilters);
  filterGrade.addEventListener('change', applyFilters);
  filterCourse.addEventListener('change', applyFilters);
  filterInstrument.addEventListener('change', applyFilters);

  async function fetchMembers() {
    try {
      const data = await apiRequest('/api/get-members');

      if (data.success) {
        allMembers = data.members;
        applyFilters();
      } else {
        memberList.innerHTML = `<p class="error">${escapeHtml(data.message)}</p>`;
      }
    } catch (err) {
      memberList.innerHTML = '<p class="error">通信エラーが発生しました</p>';
    }
  }

  function applyFilters() {
    const nameQuery = searchName.value.trim().toLowerCase();
    const selectedGrade = filterGrade.value;
    const selectedCourse = filterCourse.value;
    const selectedInst = filterInstrument.value;

    const filtered = allMembers.filter((member) => {
      if (nameQuery && !(member.username || '').toLowerCase().includes(nameQuery)) {
        return false;
      }
      if (selectedGrade && String(member.grade) !== selectedGrade) {
        return false;
      }
      if (selectedCourse && member.course !== selectedCourse) {
        return false;
      }

      if (selectedInst) {
        const instData = Array.isArray(member.instrument)
          ? member.instrument.join(' ')
          : String(member.instrument || '');
        const parts = instData.split(/[\s,]+/).map((p) => p.trim()).filter(Boolean);

        if (selectedInst === 'Other') {
          const hasOther = parts.some((part) => !STANDARD_PARTS.includes(part));
          if (!hasOther) return false;
        } else if (!parts.includes(selectedInst)) {
          return false;
        }
      }

      return true;
    });

    renderMemberList(filtered);
  }

  function renderMemberList(members) {
    countNumber.textContent = members.length;

    if (members.length === 0) {
      memberList.innerHTML = '<p class="no-data">該当する部員が見つかりません</p>';
      return;
    }

    memberList.innerHTML = members
      .map((m) => {
        const classStr = m.class && String(m.class) !== '0' ? `${m.class}組 ` : '';
        const courseName = COURSE_MAP[m.course] || m.course || '';
        const furigana = String(m.furigana || '').trim();

        return `
      <div class="member-item-card">
        <div class="member-header">
          <span class="member-name">
            ${escapeHtml(m.username)}
            <span class="member-furigana">（${escapeHtml(furigana || 'フリガナ未登録')}）</span>
          </span>
          <span class="member-badge">${escapeHtml(m.grade)}年 ${escapeHtml(classStr)}(${escapeHtml(courseName)})</span>
        </div>
        <div class="member-details">
          <div><b>パート:</b> ${escapeHtml(m.instrument || '未設定')}</div>
          <div><b>所属バンド:</b> ${escapeHtml(m.band || '-')}</div>
          <div><b>学籍番号:</b> ${escapeHtml(m.number || '-')}</div>
          <div><b>LINE:</b> ${escapeHtml(m.line || '-')}</div>
          <div class="full-row"><b>兼部先:</b> ${escapeHtml(m.multi || 'なし')}</div>
        </div>
      </div>
      `;
      })
      .join('');
  }
});
