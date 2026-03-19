// ui.js -- DOM: кнопки, оверлей победы, счётчики

export class UI {
    constructor() {
        // Счётчики
        this.movesEl = document.getElementById('moves-count');
        this.timerEl = document.getElementById('timer');
        this.recordEl = document.getElementById('record');

        // Оверлей победы
        this.overlayEl = document.getElementById('overlay');
        this.winMovesEl = document.getElementById('win-moves');
        this.winTimeEl = document.getElementById('win-time');
        this.winRewardEl = document.getElementById('win-reward');
        this.claimAmountEl = document.getElementById('claim-amount');

        // Кнопки
        this.btnNewGame = document.getElementById('btn-new-game');
        this.btnClaim = document.getElementById('btn-claim');
        this.btnRestart = document.getElementById('btn-restart');
        this.btnSound = document.getElementById('btn-sound');

        // Поле
        this.boardEl = document.getElementById('board');

        // Контейнер конфетти
        this.confettiContainer = document.getElementById('confetti-container');
    }

    /** Обновить счётчик ходов (формат 000) */
    updateMoves(count) {
        this.movesEl.textContent = String(count).padStart(3, '0');
    }

    /** Обновить отображение рекорда */
    updateRecord(bestMoves) {
        if (bestMoves !== null) {
            this.recordEl.textContent = `Рекорд: ${bestMoves} ходов`;
        } else {
            this.recordEl.textContent = 'Рекорд: --- ходов';
        }
    }

    /** Показать оверлей победы */
    showWinOverlay(moves, timeFormatted, reward) {
        this.winMovesEl.textContent = moves;
        this.winTimeEl.textContent = timeFormatted;
        this.winRewardEl.textContent = reward;
        this.claimAmountEl.textContent = reward;

        // Сбросить состояние кнопки "Забрать"
        this.btnClaim.classList.remove('sending', 'success', 'error');
        this.btnClaim.disabled = false;
        this.btnClaim.innerHTML = `Забрать ${reward} &#x2B50;`;

        this.overlayEl.hidden = false;
    }

    /** Скрыть оверлей победы */
    hideWinOverlay() {
        this.overlayEl.hidden = true;
    }

    /** Обновить состояние кнопки "Забрать" */
    setClaimState(state, reward) {
        this.btnClaim.classList.remove('sending', 'success', 'error');

        switch (state) {
            case 'sending':
                this.btnClaim.classList.add('sending');
                this.btnClaim.textContent = 'Отправка...';
                this.btnClaim.disabled = true;
                break;
            case 'success':
                this.btnClaim.classList.add('success');
                this.btnClaim.innerHTML = 'Баллы начислены! &#x2713;';
                this.btnClaim.disabled = true;
                break;
            case 'error':
                this.btnClaim.classList.add('error');
                this.btnClaim.textContent = 'Ошибка. Повторить?';
                this.btnClaim.disabled = false;
                break;
            default:
                this.btnClaim.innerHTML = `Забрать ${reward} &#x2B50;`;
                this.btnClaim.disabled = false;
        }
    }

    /** Обновить иконку звука */
    updateSoundIcon(enabled) {
        this.btnSound.textContent = enabled ? '\u{1F50A}' : '\u{1F507}';
    }
}
