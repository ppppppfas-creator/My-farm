const form = document.getElementById('health-form');
const resultEmpty = document.getElementById('result-empty');
const resultContent = document.getElementById('result-content');
const riskFill = document.getElementById('risk-fill');
const riskLevel = document.getElementById('risk-level');
const aiDiagnosis = document.getElementById('ai-diagnosis');
const solutionList = document.getElementById('solution-list');
const bestSolution = document.getElementById('best-solution');
const historyBody = document.getElementById('history-body');

const totalChecksEl = document.getElementById('total-checks');
const avgRiskEl = document.getElementById('avg-risk');
const highAlertsEl = document.getElementById('high-alerts');

const STORAGE_KEY = 'poultry-health-history';

function getSelectedSymptoms() {
  return Array.from(document.querySelectorAll('fieldset input[type="checkbox"]:checked')).map(
    (item) => item.value
  );
}

function analyzeByAI(input) {
  let risk = 0;
  const actions = [];

  risk += input.feedDrop * 0.35;
  risk += input.mortality * 7.5;

  if (input.temperature > 34 || input.temperature < 20) {
    risk += 12;
    actions.push('Điều chỉnh nhiệt độ chuồng về vùng 26-32°C để giảm stress nhiệt.');
  }

  if (input.humidity > 75 || input.humidity < 50) {
    risk += 10;
    actions.push('Ổn định độ ẩm chuồng trong khoảng 55-70%, tăng thông gió và thay chất độn chuồng.');
  }

  if (input.age <= 14) {
    risk += 5;
    actions.push('Tăng giám sát đàn gà non, bổ sung điện giải và vitamin tổng hợp.');
  }

  const symptomWeights = {
    'ho khò khè': 10,
    'tiêu chảy': 12,
    'xù lông': 8,
    'thở gấp': 14,
    'mào tím tái': 16,
    'viêm mắt': 9
  };

  input.symptoms.forEach((symptom) => {
    risk += symptomWeights[symptom] || 6;
  });

  let diagnosis = 'Đàn gà tương đối ổn định, cần tiếp tục theo dõi định kỳ.';
  if (input.symptoms.includes('thở gấp') || input.symptoms.includes('ho khò khè')) {
    diagnosis = 'AI nghi ngờ bệnh hô hấp (CRD/viêm phế quản), cần can thiệp sớm.';
    actions.push('Tách nhóm gà có biểu hiện hô hấp và sát trùng chuồng 2 lần/ngày.');
  }

  if (input.symptoms.includes('tiêu chảy')) {
    diagnosis = 'AI cảnh báo nguy cơ bệnh đường ruột/cầu trùng hoặc rối loạn tiêu hóa.';
    actions.push('Kiểm tra chất lượng nước uống, bổ sung men vi sinh và đánh giá lại khẩu phần ăn.');
  }

  if (input.mortality >= 3) {
    diagnosis = 'AI đánh giá nguy cơ cao, có khả năng bùng phát dịch bệnh.';
    actions.push('Lấy mẫu xét nghiệm nhanh và liên hệ bác sĩ thú y để có phác đồ điều trị chính xác.');
  }

  risk = Math.min(Math.round(risk), 100);

  const strategicPlan = [
    {
      text: 'Thiết lập quy trình an toàn sinh học: khử khuẩn, kiểm soát người/xe ra vào, phân luồng đàn bệnh.',
      score: risk >= 55 ? 10 : 6
    },
    {
      text: 'Tối ưu dinh dưỡng theo giai đoạn tuổi, tăng vitamin C + điện giải trong giai đoạn stress.',
      score: input.feedDrop > 10 ? 9 : 7
    },
    {
      text: 'Lập lịch vaccine và tẩy ký sinh định kỳ bằng hệ thống nhắc việc tự động.',
      score: input.age > 20 ? 8 : 7
    },
    {
      text: 'Triển khai cảm biến nhiệt - ẩm và cảnh báo sớm để AI can thiệp trước khi phát bệnh diện rộng.',
      score: input.temperature > 34 || input.humidity > 75 ? 10 : 8
    }
  ];

  const best = strategicPlan.sort((a, b) => b.score - a.score)[0].text;

  const level = risk >= 75 ? 'Rất cao' : risk >= 50 ? 'Cao' : risk >= 25 ? 'Trung bình' : 'Thấp';
  const color = risk >= 75 ? '#d64545' : risk >= 50 ? '#e09d1f' : '#5d9f3f';

  return {
    risk,
    level,
    color,
    diagnosis,
    actions: [...new Set(actions)],
    best
  };
}

function loadHistory() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function saveHistory(history) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

function updateDashboard(history) {
  totalChecksEl.textContent = history.length;
  if (!history.length) {
    avgRiskEl.textContent = '0%';
    highAlertsEl.textContent = '0';
    return;
  }

  const avgRisk = Math.round(history.reduce((sum, item) => sum + item.risk, 0) / history.length);
  const highAlerts = history.filter((item) => item.risk >= 75).length;

  avgRiskEl.textContent = `${avgRisk}%`;
  highAlertsEl.textContent = highAlerts;
}

function renderHistory() {
  const history = loadHistory();
  updateDashboard(history);

  if (!history.length) {
    historyBody.innerHTML = '<tr><td colspan="4">Chưa có dữ liệu lịch sử.</td></tr>';
    return;
  }

  historyBody.innerHTML = history
    .slice()
    .reverse()
    .map(
      (item) => `
        <tr>
          <td>${item.time}</td>
          <td>${item.risk}% (${item.level})</td>
          <td>${item.diagnosis}</td>
          <td>${item.best}</td>
        </tr>
      `
    )
    .join('');
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const input = {
    flockSize: Number(document.getElementById('flockSize').value || 0),
    feedDrop: Number(document.getElementById('feedDrop').value || 0),
    mortality: Number(document.getElementById('mortality').value || 0),
    temperature: Number(document.getElementById('temperature').value || 0),
    humidity: Number(document.getElementById('humidity').value || 0),
    age: Number(document.getElementById('age').value || 0),
    symptoms: getSelectedSymptoms()
  };

  const analysis = analyzeByAI(input);

  resultEmpty.classList.add('hidden');
  resultContent.classList.remove('hidden');
  riskFill.style.width = `${analysis.risk}%`;
  riskFill.style.background = analysis.color;
  riskLevel.textContent = `${analysis.risk}% - ${analysis.level}`;
  aiDiagnosis.textContent = analysis.diagnosis;

  solutionList.innerHTML = analysis.actions.length
    ? analysis.actions.map((item) => `<li>${item}</li>`).join('')
    : '<li>Tiếp tục duy trì quy trình chăm sóc hiện tại và theo dõi mỗi ngày.</li>';

  bestSolution.textContent = analysis.best;

  const history = loadHistory();
  history.push({
    time: new Date().toLocaleString('vi-VN'),
    risk: analysis.risk,
    level: analysis.level,
    diagnosis: analysis.diagnosis,
    best: analysis.best
  });

  saveHistory(history.slice(-20));
  renderHistory();
});

renderHistory();
