// 全域遊戲狀態變數
const MAX_GUESSES = 50;
let answer = [];
let guesses = 0;
let numLength = 4;
let isDuoMode = false;

// 取得 HTML 元素
const modeSelection = document.getElementById('mode-selection');
const gameModeSelect = document.getElementById('game-mode');
const nextButton = document.getElementById('next-button');
const lengthSelection = document.getElementById('length-selection');
const numLengthSelect = document.getElementById('num-length');
const startButton = document.getElementById('start-button');
const gameArea = document.getElementById('game-area');
const gameInfo = document.getElementById('game-info');
const duoSetup = document.getElementById('duo-setup');
const duoAnswerInput = document.getElementById('duo-answer-input');
const duoAnswerSubmit = document.getElementById('duo-answer-submit');
const duoMessage = document.getElementById('duo-message');
const mainGamePlay = document.getElementById('main-game-play');
const currentNumLengthSpan = document.getElementById('current-num-length');
const guessInput = document.getElementById('guess-input');
const guessButton = document.getElementById('guess-button');
const messageArea = document.getElementById('message-area');
const guessList = document.getElementById('guess-list');
const guessCountSpan = document.getElementById('guess-count');
const numberPad = document.getElementById('number-pad'); // 新增：取得數字面板元素

// 函式：產生隨機不重複數字的答案
function generateAnswer(length) {
    const numbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    numbers.sort(() => Math.random() - 0.5);
    return numbers.slice(0, length);
}

// 函式：檢查玩家的猜測
function checkGuess(guess, targetAnswer) {
    let a = 0;
    let b = 0;
    const guessArray = guess.split('').map(Number);
    
    const answerSet = new Set(targetAnswer);

    for (let i = 0; i < guessArray.length; i++) {
        if (guessArray[i] === targetAnswer[i]) {
            a++;
        } else if (answerSet.has(guessArray[i])) {
            b++;
        }
    }
    return { a, b };
}

// 函式：驗證輸入
function validateInput(input, length) {
    if (input.length !== length) {
        return `請輸入 ${length} 位數字！`;
    }
    if (!/^\d+$/.test(input)) {
        return '請輸入純數字！';
    }
    if (new Set(input).size !== length) {
        return '請輸入不重複的數字！';
    }
    return null;
}

// 函式：顯示錯誤訊息
function showErrorMessage(element, message) {
    element.textContent = message;
    element.style.color = '#d9534f';
}

// 函式：處理猜測動作
function handleGuess() {
    const guess = guessInput.value;
    const errorMessage = validateInput(guess, numLength);
    if (errorMessage) {
        showErrorMessage(messageArea, errorMessage);
        return;
    }

    guesses++;
    guessCountSpan.textContent = guesses;

    const { a, b } = checkGuess(guess, answer);

    const listItem = document.createElement('li');
    listItem.innerHTML = `<span>第 ${guesses} 次：${guess}</span><span>結果：${a}A${b}B</span>`;
    guessList.prepend(listItem);

    if (a === numLength) {
        messageArea.textContent = `恭喜！你猜對了！答案是 ${answer.join('')}。你總共猜了 ${guesses} 次。`;
        endGame();
    } else if (guesses >= MAX_GUESSES) {
        messageArea.textContent = `很可惜，你已經超過 ${MAX_GUESSES} 次猜測了。答案是 ${answer.join('')}。`;
        endGame();
    } else {
        messageArea.textContent = ``;
        guessInput.value = '';
    }
}

// 函式：遊戲結束
function endGame() {
    guessButton.disabled = true;
    guessInput.disabled = true;
    
    const restartButton = document.createElement('button');
    restartButton.textContent = '重新開始';
    restartButton.onclick = () => window.location.reload();
    messageArea.appendChild(restartButton);
}

// 函式：處理出題者確認答案
function handleDuoAnswerSubmit() {
    const duoAnswer = duoAnswerInput.value;
    const errorMessage = validateInput(duoAnswer, numLength);
    if (errorMessage) {
        showErrorMessage(duoMessage, errorMessage);
        return;
    }
    
    answer = duoAnswer.split('').map(Number);
    duoSetup.style.display = 'none';
    mainGamePlay.style.display = 'block';
    guessInput.focus();

    guessList.innerHTML = '';
    messageArea.textContent = '';
    guesses = 0;
    guessCountSpan.textContent = guesses;
    currentNumLengthSpan.textContent = numLength;

    // 遊戲開始後生成數字面板
    generateNumberPad();
}

// 函式：處理模式選擇
function handleNext() {
    isDuoMode = gameModeSelect.value === 'duo';
    modeSelection.style.display = 'none';
    lengthSelection.style.display = 'block';
}

// 函式：處理開始遊戲
function startGame() {
    numLength = parseInt(numLengthSelect.value);
    lengthSelection.style.display = 'none';
    gameArea.style.display = 'block';
    
    if (isDuoMode) {
        duoSetup.style.display = 'block';
        mainGamePlay.style.display = 'none';
        gameInfo.textContent = '一位玩家請輸入答案，另一位玩家請迴避！';
        duoAnswerInput.maxLength = numLength;
        duoAnswerInput.focus();
    } else {
        answer = generateAnswer(numLength);
        duoSetup.style.display = 'none';
        mainGamePlay.style.display = 'block';
        gameInfo.textContent = '電腦已想好一個數字，換你猜！';
        guessInput.maxLength = numLength;
        guessInput.focus();
        currentNumLengthSpan.textContent = numLength;

        // 遊戲開始後生成數字面板
        generateNumberPad();
    }
}

// 函式：生成數字提示面板
function generateNumberPad() {
    numberPad.innerHTML = ''; // 清空舊的面板
    for (let i = 0; i <= 9; i++) {
        const numDiv = document.createElement('div');
        numDiv.textContent = i;
        numDiv.classList.add('number-pad-item');
        numDiv.dataset.number = i;
        numDiv.addEventListener('click', () => {
            // 點擊事件：切換數字的狀態
            if (numDiv.classList.contains('known-good')) {
                numDiv.classList.remove('known-good');
                numDiv.classList.add('known-bad');
            } else if (numDiv.classList.contains('known-bad')) {
                numDiv.classList.remove('known-bad');
            } else {
                numDiv.classList.add('known-good');
            }
        });
        numberPad.appendChild(numDiv);
    }
}

// 事件監聽
nextButton.addEventListener('click', handleNext);
startButton.addEventListener('click', startGame);
duoAnswerSubmit.addEventListener('click', handleDuoAnswerSubmit);
guessButton.addEventListener('click', handleGuess);
guessInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !guessButton.disabled) {
        handleGuess();
    }
});
duoAnswerInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleDuoAnswerSubmit();
    }
});