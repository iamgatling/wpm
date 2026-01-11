const RANDOM_QUOTES = [
    "The quick brown fox jumps over the lazy dog.",
    "To be or not to be, that is the question.",
    "All that glitters is not gold.",
    "A journey of a thousand miles begins with a single step.",
    "Knowledge is power.",
    "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    "In the middle of difficulty lies opportunity.",
    "It does not matter how slowly you go as long as you do not stop.",
    "If you want to lift yourself up, lift up someone else."
];

const quoteDisplayElement = document.getElementById('quote-display');
const quoteInputElement = document.getElementById('quote-input');
const wpmElement = document.getElementById('wpm');
const accuracyElement = document.getElementById('accuracy');
const timeElement = document.getElementById('time');
const restartBtn = document.getElementById('restart-btn');
const modal = document.getElementById('result-modal');
const modalRestartBtn = document.getElementById('modal-restart-btn');
const finalWpmElement = document.getElementById('final-wpm');
const finalAccuracyElement = document.getElementById('final-accuracy');
const finalCharsElement = document.getElementById('final-chars');
const finalErrorsElement = document.getElementById('final-errors');

let timer;
let maxTime = 60;
let timeLeft = maxTime;
let charIndex = 0;
let mistakes = 0;
let isTyping = false;

function randomQuote() {
    const randomIndex = Math.floor(Math.random() * RANDOM_QUOTES.length);
    return RANDOM_QUOTES[randomIndex];
}

function loadParagraph() {
    let text = "";
    for (let i = 0; i < 3; i++) {
        text += randomQuote() + " ";
    }
    text = text.trim();

    quoteDisplayElement.innerHTML = "";
    text.split("").forEach((char, index) => {
        let span = document.createElement("span");
        span.innerText = char;
        if (index === 0) span.classList.add("active");
        quoteDisplayElement.appendChild(span);
    });
    quoteInputElement.value = "";
    quoteInputElement.focus();
}

function initTyping() {
    const characters = quoteDisplayElement.querySelectorAll('span');
    let currValue = quoteInputElement.value;

    if (timeLeft > 0 && !isTyping) {
        timer = setInterval(initTimer, 1000);
        isTyping = true;
    }

    if (timeLeft > 0) {
        if (currValue.length < charIndex) {
            for (let i = charIndex - 1; i >= currValue.length; i--) {
                if (characters[i]) {
                    characters[i].classList.remove("correct", "incorrect");
                }
            }
            charIndex = currValue.length;
        }
        else {
            for (let i = charIndex; i < currValue.length; i++) {
                if (i < characters.length) {
                    let char = currValue[i];
                    if (characters[i].innerText === char) {
                        characters[i].classList.add("correct");
                        characters[i].classList.remove("incorrect");
                    } else {
                        characters[i].classList.add("incorrect");
                        characters[i].classList.remove("correct");
                        mistakes++;
                    }
                }
            }
            charIndex = currValue.length;
        }

        characters.forEach(span => span.classList.remove("active"));
        if (charIndex < characters.length) {
            characters[charIndex].classList.add("active");
        } else {
            if (charIndex === characters.length) {
                finishGame();
            }
        }

        let currentErrors = 0;
        for (let i = 0; i < charIndex; i++) {
            if (characters[i].classList.contains("incorrect")) {
                currentErrors++;
            }
        }

        let correctChars = charIndex - currentErrors;
        let timeElapsed = maxTime - timeLeft;
        if (timeElapsed === 0) timeElapsed = 1;

        let wpm = Math.round((correctChars / 5) / (timeElapsed / 60));
        wpm = wpm < 0 || !wpm || wpm === Infinity ? 0 : wpm;
        wpmElement.innerText = wpm;

        let currentAccuracy = 0;
        if (charIndex > 0) {
            currentAccuracy = Math.round(((charIndex - currentErrors) / charIndex) * 100);
        } else {
            currentAccuracy = 100;
        }
        accuracyElement.innerText = currentAccuracy + "%";
    } else {
        quoteInputElement.value = quoteInputElement.value.substring(0, charIndex);
    }
}

function initTimer() {
    if (timeLeft > 0) {
        timeLeft--;
        timeElement.innerText = timeLeft + "s";

        let currentErrors = quoteDisplayElement.querySelectorAll('.incorrect').length;
        let correctChars = charIndex - currentErrors;
        let timeElapsed = maxTime - timeLeft;
        if (timeElapsed === 0) timeElapsed = 1;

        let wpm = Math.round((correctChars / 5) / (timeElapsed / 60));
        wpmElement.innerText = wpm;
    } else {
        finishGame();
    }
}

function finishGame() {
    clearInterval(timer);
    quoteInputElement.disabled = true;
    showResult();
}

function showResult() {
    modal.classList.remove("hidden");

    const timeTaken = maxTime - timeLeft;
    let currentErrors = quoteDisplayElement.querySelectorAll('.incorrect').length;
    let correctChars = charIndex - currentErrors;

    let wpm = Math.round((correctChars / 5) / (timeTaken / 60));
    wpm = wpm < 0 || !wpm || wpm === Infinity ? 0 : wpm;

    let accuracy = 0;
    if (charIndex > 0) {
        accuracy = Math.round((correctChars / charIndex) * 100);
    } else {
        accuracy = 0;
    }

    finalWpmElement.innerText = wpm;
    finalAccuracyElement.innerText = accuracy + "%";
    finalCharsElement.innerText = `${charIndex}/${quoteDisplayElement.innerText.length}`;
    finalErrorsElement.innerText = currentErrors;
}

function resetGame() {
    loadParagraph();
    clearInterval(timer);
    timeLeft = maxTime;
    charIndex = 0;
    mistakes = 0;
    isTyping = false;
    quoteInputElement.disabled = false;
    timeElement.innerText = timeLeft + "s";
    wpmElement.innerText = 0;
    accuracyElement.innerText = 100 + "%";
    modal.classList.add("hidden");
}

loadParagraph();
quoteInputElement.addEventListener("input", initTyping);
restartBtn.addEventListener("click", resetGame);
modalRestartBtn.addEventListener("click", resetGame);
