let data = [];
let currentRound = null;
let queue = [];
let index = 0;
let history = {};

const STORAGE_PREFIX = 'kanbun_quiz_v2';

fetch('data.json?v=2')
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
      start(); // セクション名を押したら、そのまま問題開始
    };
    area.appendChild(btn);
  });
}

function updateSelectedRound() {
  const el = document.getElementById('selectedRound');
  if (el) {
    el.textContent = currentRound ? `選択中：${currentRound.name}` : '';
  }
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
  if (!currentRound || !queue.length) {
    start();
    return;
  }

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
  document.getElementById('question').textContent = getQuestionText(q);
  document.getElementById('answerArea').classList.add('hidden');

  document.getElementById('menuScreen').classList.add('hidden');
  document.getElementById('quizScreen').classList.remove('hidden');
}

function showAnswer() {
  const q = getQ();
  if (!q) return;
  document.getElementById('answer').textContent = getAnswerText(q);
  document.getElementById('answerArea').classList.remove('hidden');
}

function correct() {
  index++;
  save();
  next();
}

function wrong() {
  const q = getQ();
  if (!q) return;

  const id = q.id;
  history[id] = (history[id] || 0) + 1;
  queue.push(id);
  index++;

  save();
  next();
}

function getQ() {
  return currentRound.questions.find(q => q.id === queue[index]);
}

function getQuestionText(q) {
  return q.japanese || q.question || '';
}

function getAnswerText(q) {
  return q.english || q.answer || '';
}

function save() {
  localStorage.setItem(storageKey('progress'), JSON.stringify({ queue, index }));
  localStorage.setItem(storageKey('history'), JSON.stringify(history));
}

function load() {
  const p = JSON.parse(localStorage.getItem(storageKey('progress')));
  history = JSON.parse(localStorage.getItem(storageKey('history'))) || {};

  const validIds = new Set(currentRound.questions.map(q => q.id));

  if (p && Array.isArray(p.queue) && p.queue.length && p.queue.every(id => validIds.has(id))) {
    queue = p.queue;
    index = p.index || 0;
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
      text += `問題：${getQuestionText(q)}\n答え：${getAnswerText(q)}\n間違い回数：${history[id]}\n\n`;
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
