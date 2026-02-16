// Массивы для хранения очереди участников и истории
let queue = [];
let history = [];
let nextFlightTime = new Date();

// Установим следующий сеанс полетов на 30 минут от текущего времени
nextFlightTime.setMinutes(nextFlightTime.getMinutes() + 30);

// Функция обновления таймера
function updateTimer() {
    const now = new Date();
    const diff = nextFlightTime - now;

    if (diff <= 0) {
        document.getElementById('timer').textContent = 'Сеанс начался!';
        // Установим следующий сеанс через 30 минут после истечения текущего
        nextFlightTime.setMinutes(nextFlightTime.getMinutes() + 30);
        return;
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    document.getElementById('timer').textContent = 
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// Обновляем таймер каждую секунду
setInterval(updateTimer, 1000);

// Инициализация таймера при загрузке
updateTimer();

// Обработчик формы регистрации
document.getElementById('registration-form').addEventListener('submit', function(e) {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const workplace = document.getElementById('workplace').value;
    const flightDuration = parseInt(document.querySelector('input[name="flightDuration"]:checked').value);

    // Проверяем, является ли участник новичком (летает впервые)
    const isFirstFlight = history.filter(participant => participant.name === name).length === 0;

    // Создаем объект участника
    const participant = {
        id: Date.now(), // уникальный ID на основе времени
        name: name,
        workplace: workplace,
        flightDuration: flightDuration,
        isFirstFlight: isFirstFlight,
        registrationTime: new Date(),
        status: 'ready' // статус: ready, flying, completed
    };

    // Добавляем участника в очередь в зависимости от того, первый ли это его полет
    if (isFirstFlight) {
        // Новички (первый полет) добавляются в конец очереди
        queue.push(participant);
    } else {
        // Остальные участники добавляются перед новичками
        const firstNoviceIndex = queue.findIndex(person => person.isFirstFlight);
        if (firstNoviceIndex !== -1) {
            queue.splice(firstNoviceIndex, 0, participant);
        } else {
            // Если нет новичков, добавляем в конец
            queue.push(participant);
        }
    }

    // Обновляем таблицу очереди
    updateQueueTable();

    // Сбрасываем форму
    document.getElementById('name').value = '';
    document.getElementById('workplace').value = '';
    document.querySelector('input[name="flightDuration"][value="8"]').checked = true;
});

// Функция обновления таблицы очереди
function updateQueueTable() {
    const tbody = document.getElementById('queue-body');
    tbody.innerHTML = '';

    queue.forEach((participant, index) => {
        const row = document.createElement('tr');
        
        // Добавляем класс в зависимости от того, новичок ли это
        if (participant.isFirstFlight) {
            row.classList.add('novice-row');
        } else {
            row.classList.add('experienced-row');
        }

        const flightTypeText = participant.isFirstFlight ? 'Первый полет' : 'Повторный полет';
        const statusText = getStatusText(participant.status);

        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${participant.name}</td>
            <td>${participant.workplace}</td>
            <td>${participant.flightDuration} мин</td>
            <td>${formatTime(participant.registrationTime)}</td>
            <td><span class="status-${participant.status}">${statusText}</span></td>
        `;

        tbody.appendChild(row);
    });
}

// Вспомогательная функция для форматирования времени
function formatTime(date) {
    return date.toLocaleTimeString('ru-RU');
}

// Вспомогательная функция для получения текста статуса
function getStatusText(status) {
    switch(status) {
        case 'ready':
            return 'Готов';
        case 'flying':
            return 'Летает';
        case 'completed':
            return 'Завершено';
        default:
            return 'Неизвестен';
    }
}

// Пример функции для изменения статуса участника (можно использовать для демонстрации)
function changeStatus(index, newStatus) {
    if (index >= 0 && index < queue.length) {
        queue[index].status = newStatus;
        updateQueueTable();
    }
}