let data = [];
let currentRound = null;
let queue = [];
let index = 0;
let history = {};

const STORAGE_PREFIX = 'kanbun_quiz_v1';

fetch('data.json?v=1')
  .then(res => res.json())
  .then(json => {
    data = json;
    currentRound = data[0];
    renderRoundButtons();
    updateSelectedRound();
  })
  .catch(err => {
    alert('data.json の読み込みに失敗しました');
    console.error(err);
  });

function storageKey(name) {
  const roundId = currentRound ? currentRound.id : 'round1';
  return `${STORAGE_PREFIX}_${roundId}_${name}`;
}

function renderRoundButtons() {
  const area = document.getElementById('roundButtons');
  area.innerHTML = '';

  data.forEach(round => {
    const btn = document.createElement('button');
    btn.textContent = `${round.name}（${round.questions.length}問）`;
    btn.onclick = () => {
      currentRound = round;
      updateSelectedRound();
    };
    area.appendChild(btn);
  });
}

function updateSelectedRound() {
  document.getElementById('selectedRound').textContent =
    currentRound ? `選択中：${currentRound.name}` : '';
}

function start() {
  if (!currentRound) return;
  queue = shuffle(currentRound.questions.map(q => q.id));
  index = 0;
  history = JSON.parse(localStorage.getItem(storageKey('history'))) || {};
  save();
  next();
}

function continueGame() {
  if (!currentRound) return;
  load();
  next();
}

function next() {
  if (index >= queue.length) {
    alert('終了');
    backToMenu();
    return;
  }

  const q = getQ();
  if (!q) {
    alert('問題データが見つかりません。最初から開始してください。');
    backToMenu();
    return;
  }

  document.getElementById('roundName').textContent = currentRound.name;
  document.getElementById('progress').textContent = `${index + 1} / ${queue.length}`;
  document.getElementById('question').textContent = q.japanese;
  document.getElementById('answerArea').classList.add('hidden');

  document.getElementById('menuScreen').classList.add('hidden');
  document.getElementById('quizScreen').classList.remove('hidden');
}

function showAnswer() {
  const q = getQ();
  document.getElementById('answer').textContent = q.english;
  document.getElementById('answerArea').classList.remove('hidden');
}

function correct() {
  index++;
  save();
  next();
}

function wrong() {
  const id = getQ().id;
  history[id] = (history[id] || 0) + 1;
  queue.push(id);
  index++;
  save();
  next();
}

function getQ() {
  return currentRound.questions.find(q => q.id === queue[index]);
}

function save() {
  localStorage.setItem(storageKey('progress'), JSON.stringify({ queue, index }));
  localStorage.setItem(storageKey('history'), JSON.stringify(history));
}

function load() {
  const p = JSON.parse(localStorage.getItem(storageKey('progress')));
  history = JSON.parse(localStorage.getItem(storageKey('history'))) || {};

  if (p && p.queue && p.queue.length) {
    queue = p.queue;
    index = p.index;
  } else {
    start();
  }
}

function resetHistory() {
  if (!currentRound) return;
  localStorage.removeItem(storageKey('progress'));
  localStorage.removeItem(storageKey('history'));
  alert(`${currentRound.name} の履歴をリセットしました`);
}

function showHistory() {
  if (!currentRound) return;
  history = JSON.parse(localStorage.getItem(storageKey('history'))) || {};

  let text = '';

  for (let id in history) {
    const q = currentRound.questions.find(q => q.id === id);
    if (q) {
      text += `問題：${q.japanese}\n答え：${q.english}\n間違い回数：${history[id]}\n\n`;
    }
  }

  alert(text || '履歴なし');
}

function backToMenu() {
  document.getElementById('quizScreen').classList.add('hidden');
  document.getElementById('menuScreen').classList.remove('hidden');
  updateSelectedRound();
}

function shuffle(arr) {
  return arr
    .map(value => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value);
}
