// script.js - Topic-based QuickQuiz
(() => {
  // DOM refs
  const topicsContainer = document.getElementById('topics');
  const startBtn = document.getElementById('start-btn');
  const resetSettingsBtn = document.getElementById('reset-settings');
  const questionCountSelect = document.getElementById('question-count');
  const timeLimitSelect = document.getElementById('time-limit');

  const startScreen = document.getElementById('start-screen');
  const quizScreen = document.getElementById('quiz-screen');
  const summaryScreen = document.getElementById('summary-screen');

  const progressEl = document.getElementById('progress');
  const timerEl = document.getElementById('timer');
  const questionText = document.getElementById('question-text');
  const optionsEl = document.getElementById('options');
  const feedbackEl = document.getElementById('feedback');
  const nextBtn = document.getElementById('next-btn');
  const quitBtn = document.getElementById('quit-btn');

  const scoreText = document.getElementById('score-text');
  const percentText = document.getElementById('percent-text');
  const summaryTableBody = document.querySelector('#summary-table tbody');
  const tryAgainBtn = document.getElementById('try-again');
  const retrySameBtn = document.getElementById('retry-same');
  const downloadSummaryBtn = document.getElementById('download-summary');

  // Topics & question banks (6 topics, 6 questions each)
  const TOPICS = [
    { id: 'general', title: 'General Knowledge', questions: [
      { q: "What color is the sky on a clear day?", choices: ["Blue","Green","Red","Purple"], answer: "Blue" },
      { q: "Which animal is known as 'man's best friend'?", choices: ["Cat","Dog","Horse","Parrot"], answer: "Dog" },
      { q: "How many continents are there on Earth?", choices: ["5","6","7","8"], answer: "7" },
      { q: "What do bees produce?", choices: ["Milk","Honey","Wax","Silk"], answer: "Honey" },
      { q: "Which shape has three sides?", choices: ["Triangle","Square","Circle","Hexagon"], answer: "Triangle" },
      { q: "Which day comes after Friday?", choices: ["Thursday","Saturday","Sunday","Monday"], answer: "Saturday" }
    ]},
    { id: 'science', title: 'Science & Nature', questions: [
      { q: "What gas do plants absorb for photosynthesis?", choices: ["Oxygen","Carbon Dioxide","Nitrogen","Hydrogen"], answer: "Carbon Dioxide" },
      { q: "What is H2O commonly known as?", choices: ["Water","Hydrogen Peroxide","Salt","Oxygen"], answer: "Water" },
      { q: "Which organ pumps blood through the body?", choices: ["Lungs","Liver","Heart","Kidney"], answer: "Heart" },
      { q: "What force keeps us on the ground?", choices: ["Magnetism","Gravity","Friction","Electricity"], answer: "Gravity" },
      { q: "Which planet is known as the Red Planet?", choices: ["Venus","Mars","Jupiter","Mercury"], answer: "Mars" },
      { q: "What is the basic unit of life?", choices: ["Atom","Molecule","Cell","Organ"], answer: "Cell" }
    ]},
    { id: 'tech', title: 'Technology & Computers', questions: [
      { q: "What does 'CPU' stand for?", choices: ["Central Performance Unit","Central Processing Unit","Computer Power Unit","Control Processing Unit"], answer: "Central Processing Unit" },
      { q: "Which language is mainly used for styling web pages?", choices: ["HTML","CSS","Python","Java"], answer: "CSS" },
      { q: "Which company makes the iPhone?", choices: ["Samsung","Apple","Google","Sony"], answer: "Apple" },
      { q: "What is 'RAM' used for in a computer?", choices: ["Permanent storage","Temporary memory","Processing graphics","Cooling"], answer: "Temporary memory" },
      { q: "Which symbol starts a comment in JavaScript (single-line)?", choices: ["//","#","/*","--"], answer: "//" },
      { q: "Which protocol is used to load web pages?", choices: ["FTP","SMTP","HTTP","SSH"], answer: "HTTP" }
    ]},
    { id: 'history', title: 'History & Politics', questions: [
      { q: "Who was the first President of the United States?", choices: ["Abraham Lincoln","George Washington","Thomas Jefferson","John Adams"], answer: "George Washington" },
      { q: "Which ancient civilization built the pyramids?", choices: ["Romans","Greeks","Egyptians","Mayans"], answer: "Egyptians" },
      { q: "In which year did World War II end?", choices: ["1943","1944","1945","1946"], answer: "1945" },
      { q: "Who wrote the Declaration of Independence (main author)?", choices: ["Benjamin Franklin","John Adams","Thomas Jefferson","James Madison"], answer: "Thomas Jefferson" },
      { q: "Which revolution happened in 1789?", choices: ["Russian Revolution","American Revolution","French Revolution","Industrial Revolution"], answer: "French Revolution" },
      { q: "What is the name of the political system with a king or queen?", choices: ["Democracy","Republic","Monarchy","Communism"], answer: "Monarchy" }
    ]},
    { id: 'geography', title: 'Geography', questions: [
      { q: "What is the largest ocean on Earth?", choices: ["Atlantic","Indian","Arctic","Pacific"], answer: "Pacific" },
      { q: "Mount Everest is located in which mountain range?", choices: ["Andes","Rockies","Himalayas","Alps"], answer: "Himalayas" },
      { q: "Which country has the largest population?", choices: ["India","USA","China","Russia"], answer: "China" },
      { q: "Which river is the longest in the world?", choices: ["Amazon","Nile","Yangtze","Mississippi"], answer: "Nile" },
      { q: "What is the capital city of France?", choices: ["Lyon","Marseille","Paris","Nice"], answer: "Paris" },
      { q: "Which continent is Australia in?", choices: ["Europe","Africa","Oceania","Asia"], answer: "Oceania" }
    ]},
    { id: 'sports', title: 'Sports & Games', questions: [
      { q: "How many players are on a soccer team on the field?", choices: ["9","10","11","12"], answer: "11" },
      { q: "In which sport is the term 'home run' used?", choices: ["Cricket","Tennis","Baseball","Football"], answer: "Baseball" },
      { q: "Which game uses pieces called 'king' and 'queen'?", choices: ["Checkers","Chess","Go","Mahjong"], answer: "Chess" },
      { q: "How many points is a touchdown worth in American football?", choices: ["3","6","1","2"], answer: "6" },
      { q: "Which sport is played at Wimbledon?", choices: ["Football","Tennis","Basketball","Rugby"], answer: "Tennis" },
      { q: "What color is the finish line flag in most motorsports?", choices: ["Blue","Green","Black & White Checkered","Red"], answer: "Black & White Checkered" }
    ]}
  ];

  // state
  let selectedTopic = null;
  let questions = [];
  let currentIndex = 0;
  let score = 0;
  let timePerQuestion = 20;
  let timer = null;
  let remaining = 0;
  let answered = false;
  let userAnswers = [];

  // Helpers
  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = Math.floor(s / 60).toString().padStart(2, '0');
    const ss = (s % 60).toString().padStart(2, '0');
    return `${mm}:${ss}`;
  }

  // Render topic buttons
  function renderTopics() {
    topicsContainer.innerHTML = '';
    TOPICS.forEach(t => {
      const btn = document.createElement('button');
      btn.className = 'topic-btn';
      btn.type = 'button';
      btn.dataset.topic = t.id;
      btn.innerHTML = `<div>${t.title}</div>`;
      btn.addEventListener('click', () => {
        selectTopic(t.id);
      });
      topicsContainer.appendChild(btn);
    });
  }

  function selectTopic(id) {
    selectedTopic = TOPICS.find(t => t.id === id);
    // visually mark selected
    Array.from(topicsContainer.children).forEach(b => {
      b.classList.toggle('selected', b.dataset.topic === id);
    });
    // enable start
    startBtn.disabled = false;
  }

  // Start quiz flow
  function startQuiz() {
    if (!selectedTopic) return;
    timePerQuestion = parseInt(timeLimitSelect.value, 10);
    const qCount = parseInt(questionCountSelect.value, 10);

    // Prepare questions from chosen topic
    const pool = selectedTopic.questions.map(q => ({
      q: q.q,
      choices: [...q.choices],
      answer: q.answer,
      note: q.note || ''
    }));
    questions = shuffleArray(pool).slice(0, Math.min(qCount, pool.length));
    currentIndex = 0;
    score = 0;
    userAnswers = [];
    answered = false;

    // UI switch
    startScreen.classList.add('hidden');
    summaryScreen.classList.add('hidden');
    quizScreen.classList.remove('hidden');

    renderQuestion();
  }

  function startTimer() {
    clearInterval(timer);
    remaining = timePerQuestion;
    timerEl.textContent = formatTime(remaining);
    timer = setInterval(() => {
      remaining -= 1;
      timerEl.textContent = formatTime(remaining);
      if (remaining <= 0) {
        clearInterval(timer);
        handleTimeUp();
      }
    }, 1000);
  }
  function stopTimer() { clearInterval(timer); }

  function handleTimeUp() {
    if (answered) return;
    answered = true;
    feedbackEl.innerHTML = `<span class="result-bad">Time's up!</span>`;
    revealCorrect(null);
  }

  function renderProgress() {
    progressEl.textContent = `Question ${currentIndex + 1} / ${questions.length} — ${selectedTopic.title}`;
  }

  function renderQuestion() {
    answered = false;
    nextBtn.disabled = true;
    feedbackEl.textContent = '';
    const q = questions[currentIndex];
    renderProgress();
    questionText.textContent = q.q;

    const opts = shuffleArray([...q.choices]);
    optionsEl.innerHTML = '';
    opts.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.type = 'button';
      btn.dataset.value = opt;
      btn.innerHTML = `<span>${opt}</span>`;
      btn.addEventListener('click', () => handleAnswer(btn));
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click(); }
      });
      optionsEl.appendChild(btn);
    });

    startTimer();
  }

  function handleAnswer(btn) {
    if (answered) return;
    answered = true;
    const selected = btn.dataset.value;
    const correct = questions[currentIndex].answer;
    if (selected === correct) {
      score += 1;
      feedbackEl.innerHTML = `<span class="result-ok">Correct!</span>`;
      btn.classList.add('correct');
    } else {
      feedbackEl.innerHTML = `<span class="result-bad">Incorrect.</span>`;
      btn.classList.add('incorrect');
    }

    revealCorrect(btn);
  }

  function revealCorrect(selectedBtn) {
    const q = questions[currentIndex];
    const optionButtons = Array.from(optionsEl.querySelectorAll('button'));
    optionButtons.forEach(btn => {
      btn.disabled = true;
      if (btn.dataset.value === q.answer) btn.classList.add('correct');
      if (selectedBtn && btn === selectedBtn && btn.dataset.value !== q.answer) btn.classList.add('incorrect');
    });

    userAnswers.push({
      question: q.q,
      selected: selectedBtn ? selectedBtn.dataset.value : null,
      correct: q.answer
    });

    stopTimer();
    nextBtn.disabled = false;
  }

  // Move to next question or finish
  nextBtn.addEventListener('click', () => {
    if (currentIndex < questions.length - 1) {
      currentIndex += 1;
      renderQuestion();
    } else {
      finishQuiz();
    }
  });

  quitBtn.addEventListener('click', () => {
    stopTimer();
    // return to start screen (like Try Again)
    resetToStart();
  });

  function finishQuiz() {
    stopTimer();
    quizScreen.classList.add('hidden');
    renderSummary();
    summaryScreen.classList.remove('hidden');
  }

  // Ordered summary table
  function renderSummary() {
    scoreText.textContent = `You scored ${score} / ${questions.length}`;
    const percent = Math.round((score / questions.length) * 100);
    percentText.textContent = `${percent}%`;

    // Clear and build table rows ordered by question index
    summaryTableBody.innerHTML = '';
    userAnswers.forEach((ua, idx) => {
      const tr = document.createElement('tr');

      const tdIndex = document.createElement('td');
      tdIndex.textContent = String(idx + 1);
      tr.appendChild(tdIndex);

      const tdQ = document.createElement('td');
      tdQ.textContent = ua.question;
      tr.appendChild(tdQ);

      const tdSel = document.createElement('td');
      tdSel.textContent = ua.selected === null ? '— no answer (timed out)' : ua.selected;
      tr.appendChild(tdSel);

      const tdCorr = document.createElement('td');
      tdCorr.textContent = ua.correct;
      tr.appendChild(tdCorr);

      const tdRes = document.createElement('td');
      const ok = ua.selected === ua.correct;
      tdRes.textContent = ok ? '✅ Correct' : '❌ Wrong';
      tdRes.className = ok ? 'result-ok' : 'result-bad';
      tr.appendChild(tdRes);

      summaryTableBody.appendChild(tr);
    });
  }

  // Try Again: back to start (choose topic)
  tryAgainBtn.addEventListener('click', resetToStart);

  // Retry same topic: restart the quiz immediately with same topic & settings
  retrySameBtn.addEventListener('click', () => {
    // Re-shuffle and restart
    startQuiz();
  });

  // Download summary as text file (simple export)
  downloadSummaryBtn.addEventListener('click', () => {
    const lines = [];
    lines.push(`Quiz Summary — Topic: ${selectedTopic ? selectedTopic.title : '—'}`);
    lines.push(`Score: ${score} / ${questions.length} (${Math.round(score / questions.length * 100)}%)`);
    lines.push('');
    userAnswers.forEach((ua, idx) => {
      const sel = ua.selected === null ? 'no answer (timed out)' : ua.selected;
      lines.push(`${idx + 1}. Q: ${ua.question}`);
      lines.push(`   Your answer: ${sel}`);
      lines.push(`   Correct: ${ua.correct}`);
      lines.push('');
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quiz-summary-${selectedTopic ? selectedTopic.id : 'quiz'}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  // Reset to start screen UI + state
  function resetToStart() {
    stopTimer();
    selectedTopic = null;
    questions = [];
    currentIndex = 0;
    score = 0;
    userAnswers = [];
    answered = false;

    // UI
    summaryScreen.classList.add('hidden');
    quizScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');

    // Clear selections and enable start only when a topic is picked
    Array.from(topicsContainer.children).forEach(b => b.classList.remove('selected'));
    startBtn.disabled = true;
    questionText.textContent = 'Question goes here';
    optionsEl.innerHTML = '';
    feedbackEl.textContent = '';
    timerEl.textContent = '00:00';
    progressEl.textContent = '';
  }

  // Reset settings (restore defaults)
  resetSettingsBtn.addEventListener('click', () => {
    questionCountSelect.value = '6';
    timeLimitSelect.value = '20';
  });

  // Initial rendering of topics
  renderTopics();

  // When Start pressed
  startBtn.addEventListener('click', startQuiz);

  // Keyboard shortcuts: N = next, R = reset to start
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'n' || e.key === 'N') && !nextBtn.disabled) {
      nextBtn.click();
    } else if (e.key === 'r' || e.key === 'R') {
      resetToStart();
    }
  });

  // Initialize UI state
  resetToStart();
})();
