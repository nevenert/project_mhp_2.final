const API_URL = 'http://web4.informatics.ru:82/api/2a06b24bce3d41cb243d01a755c3a869';

const userName = localStorage.getItem('kompas_user_name');
const modal = document.getElementById('registration-modal');
const nameInput = document.getElementById('user-name-input');
const saveBtn = document.getElementById('save-name-btn');

if (!userName) {
    if (modal) {
        modal.classList.add('active');
    }
}

if (saveBtn) {
    saveBtn.onclick = function() {
        const name = nameInput.value.trim();
        if (name) {
            localStorage.setItem('kompas_user_name', name);
            saveBtn.textContent = 'Сохранение...';
            saveBtn.disabled = true;

            const timeout = setTimeout(function() {
                alert('Сервер долго не отвечает. Скорее всего, браузер блокирует запрос (Mixed Content). Разрешите "Небезопасный контент" в настройках сайта (инструкция у вас в чате).');
                saveBtn.textContent = 'Начать обучение';
                saveBtn.disabled = false;
            }, 5000);

            fetch(API_URL)
                .then(function(response) { 
                    clearTimeout(timeout);
                    return response.json(); 
                })
                .then(function(data) {
                    const allScores = data.rankings || [];
                    let userIndex = -1;
                    for (let i = 0; i < allScores.length; i++) {
                        if (allScores[i].name === name) {
                            userIndex = i;
                            break;
                        }
                    }
                    if (userIndex === -1) {
                        allScores.push({ name: name, score: 0 });
                    }
                    data.rankings = allScores;
                    return fetch(API_URL, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(data)
                    });
                })
                .then(function() {
                    modal.classList.remove('active');
                    location.reload();
                })
                .catch(function(err) {
                    clearTimeout(timeout);
                    console.error(err);
                    alert('Ошибка связи с сервером. Пожалуйста, разрешите "Небезопасный контент" в настройках браузера для работы таблицы лидеров.');
                    saveBtn.textContent = 'Начать обучение';
                    saveBtn.disabled = false;
                });
        } else {
            alert('Пожалуйста, введите имя');
        }
    };
}

if (document.getElementById('leaderboard-list')) {
    fetch(API_URL)
        .then(function(response) { return response.json(); })
        .then(function(data) {
            const scores = data.rankings || [];
            const leaderboardList = document.getElementById('leaderboard-list');
            const currentUserRankDiv = document.getElementById('current-user-rank');
            
            if (scores.length === 0) {
                leaderboardList.innerHTML = '<div class="leaderboard-item" style="grid-template-columns: 1fr; text-align: center;"><span class="name">Пока нет результатов</span></div>';
                return;
            }

            leaderboardList.innerHTML = '';
            let userInTop10 = false;
            const userName = localStorage.getItem('kompas_user_name');

            let limit = scores.length;
            if (limit > 10) limit = 10;

            for (let i = 0; i < limit; i++) {
                const item = scores[i];
                const isCurrentUser = (item.name === userName);
                if (isCurrentUser) userInTop10 = true;
                
                const div = document.createElement('div');
                div.className = 'leaderboard-item';
                if (isCurrentUser) div.className += ' current-user';
                div.innerHTML = '<span class="rank">' + (i + 1) + '</span>' +
                                '<span class="name">' + item.name + '</span>' +
                                '<span class="score">' + item.score + '</span>';
                leaderboardList.appendChild(div);
            }

            if (userName) {
                let userRank = -1;
                for (let j = 0; j < scores.length; j++) {
                    if (scores[j].name === userName) {
                        userRank = j + 1;
                        break;
                    }
                }
                if (userRank > 10) {
                    currentUserRankDiv.innerHTML = 'Ваше место: ' + userRank + ' (Баллы: ' + scores[userRank-1].score + ')';
                    currentUserRankDiv.style.display = 'block';
                } else {
                    currentUserRankDiv.style.display = 'none';
                }
            }
        });
}

if (localStorage.getItem('kompas_scores')) {
    localStorage.removeItem('kompas_scores');
    localStorage.removeItem('kompas_user_score');
}
