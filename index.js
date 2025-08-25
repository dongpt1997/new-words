const fileInput = document.getElementById('file');
const list = document.getElementById('list');
const sampleBtn = document.getElementById('sample');
const PINYIN = window.pinyinPro;

function toChars(word) { 
  return (word || '').replace(/\s+/g, '').split(''); 
}

function render(words) {
  list.innerHTML = '';
  words.forEach((row, idx) => {
    const hanzi = (row.hanzi || '').trim();
    if (!hanzi) return;
    const meaning = row.meaning || '';
    const chars = toChars(hanzi);

    const rowDiv = document.createElement('div');
    rowDiv.className = 'row';

    const charsDiv = document.createElement('div');
    charsDiv.className = 'chars';
    rowDiv.appendChild(charsDiv);

    const info = document.createElement('div');
    info.className = 'meaningDiv';
    info.innerHTML = ` /${PINYIN.pinyin(hanzi, { toneType: 'mark', separator: '' })}/
              <span class="meaning">${meaning}</span>`;

    // nút xem nét chữ
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.textContent = 'Xem nét chữ';

    // nút phát âm
    const speakBtn = document.createElement('button');
    speakBtn.className = 'btn';
    speakBtn.textContent = '🔊 Phát âm';
    speakBtn.onclick = () => {
      const utter = new SpeechSynthesisUtterance(hanzi);
      utter.lang = 'zh-CN'; // giọng tiếng Trung
      speechSynthesis.speak(utter);
    };

    rowDiv.appendChild(info);
    rowDiv.appendChild(btn);
    rowDiv.appendChild(speakBtn);
    list.appendChild(rowDiv);

    // Tạo box cho từng chữ
    const writers = [];
    chars.forEach((ch, i) => {
      const box = document.createElement('div');
      box.className = 'charBox';
      box.id = `char-${idx}-${i}`;
      charsDiv.appendChild(box);
    });

    // Sau khi append xong mới tạo writer
    requestAnimationFrame(() => {
      chars.forEach((ch, i) => {
        const writer = HanziWriter.create(`char-${idx}-${i}`, ch, {
          width: 150, height: 150, padding: 2,
          showOutline: true, showCharacter: false
        });
        writers.push(writer);
      });

      // Khi bấm -> chữ sẽ được đồ lại từ đầu
      btn.onclick = () => {
        writers.forEach(w => {
          w.hideCharacter(); // ẩn chữ cũ
          w.animateCharacter({
            strokeAnimationSpeed: 0.1,   // tốc độ vẽ nét
            delayBetweenStrokes: 0.01    // khoảng nghỉ giữa các nét
          });
        });
      };
    });
  });
}

function readFile(file) {
  const reader = new FileReader();
  reader.onload = e => {
    const data = new Uint8Array(e.target.result);
    const wb = XLSX.read(data, { type: 'array' });
    const ws = wb.Sheets[wb.SheetNames[0]];
    let rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
    const listData = rows.filter(r => r[0]).map(r => ({ hanzi: r[0], meaning: r[1] || '' }));
    render(listData);
  };
  reader.readAsArrayBuffer(file);
}

fileInput.addEventListener('change', e => {
  const file = e.target.files[0];
  if (file) readFile(file);
});

// Demo dữ liệu mẫu
// sampleBtn.addEventListener('click', () => {
//   const sample = [
//     { hanzi: '你好', meaning: 'xin chào' },
//     { hanzi: '老师', meaning: 'giáo viên' },
//     { hanzi: '中国', meaning: 'Trung Quốc' },
//     { hanzi: '学习', meaning: 'học tập' }
//   ];
//   render(sample);
// });
