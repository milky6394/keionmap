document.addEventListener('DOMContentLoaded', () => {
  if (!requireLogin()) return;

  const downloadBtn = document.getElementById('download-btn');
  const statusMsg = document.getElementById('status-message');

  downloadBtn.addEventListener('click', generateExcel);

  async function generateExcel() {
    try {
      downloadBtn.disabled = true;
      statusMsg.textContent = 'バンドデータを取得中...';

      const data = await apiRequest('/api/get-bands');

      if (!data.success || !data.bands || data.bands.length === 0) {
        throw new Error(data.message || '登録されているバンドデータが見つかりませんでした');
      }

      statusMsg.textContent = 'Excelファイルを生成中...';

      const workbook = XLSX.utils.book_new();
      const headers = ['名前', '担当楽器'];
      const usedSheetNames = {};

      data.bands.forEach((band, index) => {
        const rawName = (band.name || band.band_name || `バンド${index + 1}`).trim();
        let safeName = rawName.replace(/[\\/*?:\[\]]/g, '') || `バンド${index + 1}`;
        safeName = safeName.substring(0, 28);

        if (usedSheetNames[safeName]) {
          usedSheetNames[safeName]++;
          safeName = `${safeName}_${usedSheetNames[safeName]}`;
        } else {
          usedSheetNames[safeName] = 1;
        }

        const sheetData = (band.members || []).map((m) => {
          const name = m.name || m.username || m.member_name || '';
          const rawInst = m.instrument || m.part || '';
          const inst = Array.isArray(rawInst) ? rawInst.join(', ') : rawInst;
          return [name, inst];
        });

        sheetData.unshift(headers);
        const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
        XLSX.utils.book_append_sheet(workbook, worksheet, safeName);
      });

      const today = new Date().toISOString().split('T')[0];
      XLSX.writeFile(workbook, `バンド登録一覧_${today}.xlsx`);

      statusMsg.textContent = 'ダウンロードが完了しました！';
    } catch (err) {
      console.error(err);
      statusMsg.textContent = `エラーが発生しました: ${err.message}`;
    } finally {
      downloadBtn.disabled = false;
    }
  }
});
