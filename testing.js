let currentQuestionIndex = 0;
let score = 0;

const questionNumberEl = document.getElementById('question-number');
const scoreDisplayEl = document.getElementById('score-display');
const progressBarEl = document.getElementById('progress-bar');
const questionTextEl = document.getElementById('question-text');
const optionsGridEl = document.getElementById('options-grid');
const nextBtn = document.getElementById('next-btn');
const exitBtn = document.getElementById('exit-btn');
const testScreen = document.getElementById('test-screen');
const resultScreen = document.getElementById('result-screen');
const finalScoreEl = document.getElementById('final-score');

const savedIndex = localStorage.getItem('kompas_test_current_index');
const savedScore = localStorage.getItem('kompas_test_current_score');

if (savedIndex && savedIndex !== "0") {
    if (confirm('Продолжить тест?')) {
        currentQuestionIndex = parseInt(savedIndex);
        score = parseInt(savedScore);
    } else {
        currentQuestionIndex = 0;
        score = 0;
    }
} else {
    currentQuestionIndex = 0;
    score = 0;
}

function showQuestionNow() {
    if (currentQuestionIndex >= questions.length) {
        finishTestNow();
        return;
    }

    localStorage.setItem('kompas_test_current_index', currentQuestionIndex);
    localStorage.setItem('kompas_test_current_score', score);

    const q = questions[currentQuestionIndex];
    questionNumberEl.textContent = 'Вопрос ' + (currentQuestionIndex + 1) + ' из ' + questions.length;
    scoreDisplayEl.textContent = 'Баллы: ' + score;
    
    const progress = (currentQuestionIndex / questions.length) * 100;
    progressBarEl.style.width = progress + '%';

    questionTextEl.textContent = q.question;
    optionsGridEl.innerHTML = '';

    for (let n = 0; n < q.options.length; n++) {
        const button = document.createElement('button');
        button.className = 'option-btn';
        button.textContent = q.options[n];
        button.setAttribute('data-index', n);
        button.onclick = function() {
            const idx = parseInt(this.getAttribute('data-index'));
            const correctIdx = questions[currentQuestionIndex].answer;
            const buttons = optionsGridEl.querySelectorAll('.option-btn');
            for (let b = 0; b < buttons.length; b++) buttons[b].disabled = true;
            
            if (idx === correctIdx) {
                this.classList.add('correct');
                score = score + 10;
            } else {
                this.classList.add('wrong');
                buttons[correctIdx].classList.add('correct');
            }
            nextBtn.disabled = false;
        };
        optionsGridEl.appendChild(button);
    }

    nextBtn.disabled = true;
    if (currentQuestionIndex === questions.length - 1) {
        nextBtn.textContent = 'Завершить';
    } else {
        nextBtn.textContent = 'Далее';
    }
}

function finishTestNow() {
    testScreen.style.display = 'none';
    resultScreen.style.display = 'block';
    finalScoreEl.textContent = score;

    localStorage.setItem('kompas_test_current_index', '0');
    localStorage.setItem('kompas_test_current_score', '0');

    const userName = localStorage.getItem('kompas_user_name') || 'Аноним';
    const API_URL = 'http://web4.informatics.ru:82/api/2a06b24bce3d41cb243d01a755c3a869';

    fetch(API_URL)
        .then(function(r) { return r.json(); })
        .then(function(data) {
            const allScores = data.rankings || [];
            let userIndex = -1;
            for (let i = 0; i < allScores.length; i++) {
                if (allScores[i].name === userName) {
                    userIndex = i;
                    break;
                }
            }
            if (userIndex !== -1) {
                if (score > allScores[userIndex].score) {
                    allScores[userIndex].score = score;
                }
            } else {
                allScores.push({ name: userName, score: score });
            }
            allScores.sort(function(a, b) { return b.score - a.score; });
            data.rankings = allScores;
            return fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
        })
        .catch(function(err) {
            console.error('Ошибка сохранения:', err);
        });
}

nextBtn.onclick = function() {
    currentQuestionIndex++;
    showQuestionNow();
};

exitBtn.onclick = function() {
    if (confirm('Завершить тест?')) {
        finishTestNow();
    }
};

showQuestionNow();
