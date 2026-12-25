document.addEventListener('DOMContentLoaded', () => {
  if (!requireLogin()) return;

  const downloadBtn = document.getElementById('download-btn');
  const statusMsg = document.getElementById('status-message');

  downloadBtn.addEventListener('click', generateExcel);

  async function generateExcel() {
    try {
      downloadBtn.disabled = true;
      statusMsg.textContent = 'データを取得中...';

      const data = await apiRequest('/api/get-members');

      if (!data.success || !data.members) {
        throw new Error(data.message || '部員データの取得に失敗しました');
      }

      statusMsg.textContent = 'Excelファイルを生成中...';

      const membersByGrade = {};
      data.members.forEach((m) => {
        const gradeKey = m.grade ? `${m.grade}年` : 'その他';
        if (!membersByGrade[gradeKey]) {
          membersByGrade[gradeKey] = [];
        }
        membersByGrade[gradeKey].push(m);
      });

      const sortedGrades = Object.keys(membersByGrade).sort((a, b) => {
        const numA = parseInt(a, 10) || 99;
        const numB = parseInt(b, 10) || 99;
        return numA - numB;
      });

      const workbook = XLSX.utils.book_new();
      const headers = [
        '名前', '学年', 'クラス', '学科', '学籍番号',
        '女子学生', '通学方法', '部屋番号', '個室',
        'LINE', '兼部先', '所属バンド', '担当楽器', '最終変更日',
      ];

      sortedGrades.forEach((gradeName) => {
        const sheetData = membersByGrade[gradeName].map((m) => {
          const isFemale = m.gender === '女性' ? '〇' : '×';
          const isDorm = m.dormitory === true || m.dormitory === 'true' ? '寮生' : '通生';
          const isSingle = m.single === true || m.single === 'true' ? '〇' : '×';

          let bandsStr = 'なし';
          if (Array.isArray(m.bands)) {
            bandsStr = m.bands.join(', ') || 'なし';
          } else if (m.bands || m.band) {
            bandsStr = m.bands || m.band;
          }

          const instStr = Array.isArray(m.instrument)
            ? m.instrument.join(', ')
            : m.instrument || '未設定';

          const updatedAt = m.update || m.updated_at || m.updatedAt || m.created_at || '-';

          return [
            m.username || '',
            m.grade || '',
            m.class || '',
            m.course || '',
            m.number || '',
            isFemale,
            isDorm,
            m.room || '',
            isSingle,
            m.line || '',
            m.multi || 'なし',
            bandsStr,
            instStr,
            updatedAt,
          ];
        });

        sheetData.unshift(headers);
        const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
        XLSX.utils.book_append_sheet(workbook, worksheet, gradeName);
      });

      const today = new Date().toISOString().split('T')[0];
      XLSX.writeFile(workbook, `部員名簿_${today}.xlsx`);

      statusMsg.textContent = 'ダウンロードが完了しました！';
    } catch (err) {
      console.error(err);
      statusMsg.textContent = `エラーが発生しました: ${err.message}`;
    } finally {
      downloadBtn.disabled = false;
    }
  }
});
