
/* =========================================
   ELENA'S BIRTHDAY CHALLENGE
   Quattro livelli, punteggi e tentativi
========================================= */

(() => {
    "use strict";

    const game = document.getElementById("birthdayGame");
    const content = document.getElementById("birthdayGameContent");

    if (!game || !content) return;

    const progress = document.getElementById("birthdayProgress");
    const levelCounter = document.getElementById("levelCounter");

    let currentLevel = 1;
    let completedLevels = 0;
    let activeIntervals = [];
    let levelFinished = false;

    function clearTimers() {
        activeIntervals.forEach(clearInterval);
        activeIntervals = [];
    }

    function addTimer(callback, milliseconds) {
        const timer = setInterval(callback, milliseconds);
        activeIntervals.push(timer);
        return timer;
    }

    function updateProgress() {
        levelCounter.textContent = `LIVELLO ${currentLevel} / 4`;
        progress.style.width = `${completedLevels / 4 * 100}%`;
    }

    function startLevel(level) {
        clearTimers();
        currentLevel = level;
        levelFinished = false;
        updateProgress();

        if (level === 1) showBalloons();
        if (level === 2) showCandles();
        if (level === 3) showMemory();
        if (level === 4) showQuiz();
    }

    function showIntro(title, description, buttonText, action) {
        content.innerHTML = `
            <div class="birthday-level">
                <p class="level-eyebrow">LIVELLO ${currentLevel} · ${["PALLONCINI", "LA TORTA", "MEMORIA", "LA NOSTRA STORIA"][currentLevel - 1]}</p>
                <h3>${title}</h3>
                <p>${description}</p>
                <button class="birthday-game-button" id="levelStart">${buttonText}</button>
            </div>
        `;

        document.getElementById("levelStart").addEventListener("click", action);
    }

    function finishLevel(success, message, score = "") {
        if (levelFinished) return;

        levelFinished = true;
        clearTimers();

        if (success) {
            completedLevels = Math.max(completedLevels, currentLevel);
            updateProgress();

            content.innerHTML = `
                <div class="birthday-result">
                    <div class="result-symbol">♡</div>
                    <p class="level-eyebrow">LIVELLO SUPERATO!</p>
                    <h3>Bravissima Amore mio!</h3>
                    <p>${message}</p>
                    <p class="result-score">${score}</p>
                    <button class="birthday-game-button" id="nextLevel">
                        ${currentLevel === 4 ? "Ritira il tuo regalo ♡" : "Prossimo livello →"}
                    </button>
                </div>
            `;

            document.getElementById("nextLevel").addEventListener("click", () => {
                if (currentLevel < 4) {
                    startLevel(currentLevel + 1);
                } else {
                    showPrize();
                }
            });
        } else {
            content.innerHTML = `
                <div class="birthday-result">
                    <div class="result-symbol">🥲</div>
                    <p class="level-eyebrow">MISSIONE FALLITA</p>
                    <h3>Amore... ma che combini?</h3>
                    <p>${message}</p>
                    <p class="result-score">${score}</p>
                    <button class="birthday-game-button" id="retryLevel">
                        Riprova il livello ↻
                    </button>
                </div>
            `;

            document.getElementById("retryLevel").addEventListener("click", () => {
                startLevel(currentLevel);
            });
        }
    }

    /* =====================================
       LIVELLO 1 - SCOPPIA I PALLONCINI
    ===================================== */

    function showBalloons() {
        showIntro(
            "Scoppia i palloncini!",
            "Hai 15 secondi per scoppiare almeno 10 palloncini. Tocca quelli che vedi prima che finisca il tempo!",
            "Inizia la sfida!",
            playBalloons
        );
    }

    function playBalloons() {
        let score = 0;
        let time = 15;

        content.innerHTML = `
            <div class="birthday-level">
                <p class="level-eyebrow">SFIDA 1 · RIFLESSI</p>
                <h3>Scoppiali tutti!</h3>
                <div class="game-stats">
                    <span>Palloncini: <strong id="balloonScore">0</strong> / 10</span>
                    <span>Tempo: <strong id="balloonTime">15</strong>s</span>
                </div>
                <div class="balloon-field" id="balloonField"></div>
            </div>
        `;

        const field = document.getElementById("balloonField");

        for (let i = 0; i < 16; i++) {
            const balloon = document.createElement("button");
            balloon.className = "balloon";
            balloon.type = "button";
            balloon.textContent = "♡";
            balloon.setAttribute("aria-label", "Scoppia il palloncino");

            balloon.style.left = `${Math.random() * 85 + 2}%`;
            balloon.style.top = `${Math.random() * 72 + 5}%`;
            balloon.style.animationDelay = `${Math.random()}s`;

            balloon.addEventListener("click", () => {
                if (levelFinished || balloon.classList.contains("popped")) return;

                balloon.classList.add("popped");
                score++;
                document.getElementById("balloonScore").textContent = score;

                if (score >= 10) {
                    finishLevel(true, "Hai fatto scoppiare tutti i palloncini necessari. Che velocità!", `${score} palloncini scoppiati!`);
                }
            });

            field.appendChild(balloon);
        }

        addTimer(() => {
            time--;
            document.getElementById("balloonTime").textContent = time;

            if (time <= 0) {
                finishLevel(
                    false,
                    "I palloncini erano più veloci di te! Riprova, ce la puoi fare.",
                    `${score} / 10 palloncini`
                );
            }
        }, 1000);
    }

    /* =====================================
       LIVELLO 2 - RACCOGLI LE CANDELINE
    ===================================== */

    function showCandles() {
        showIntro(
            "Salva la torta!",
            "Le candeline stanno cadendo! Tocca almeno 8 candeline prima che scada il tempo. Attenzione alle bombe: quelle non sono decorazioni!",
            "Sono pronta!",
            playCandles
        );
    }

    function playCandles() {
        let score = 0;
        let time = 20;

        content.innerHTML = `
            <div class="birthday-level">
                <p class="level-eyebrow">SFIDA 2 · PRECISIONE</p>
                <h3>Prendi le candeline!</h3>
                <div class="game-stats">
                    <span>Candeline: <strong id="candleScore">0</strong> / 8</span>
                    <span>Tempo: <strong id="candleTime">20</strong>s</span>
                </div>
                <div class="candle-field" id="candleField"></div>
            </div>
        `;

        const field = document.getElementById("candleField");

        function createFallingItem() {
            if (levelFinished) return;

            const isBad = Math.random() < 0.25;
            const item = document.createElement("button");

            item.type = "button";
            item.className = isBad
                ? "falling-item bad-item"
                : "falling-item";

            item.textContent = isBad ? "💣" : "🕯️";
            item.style.left = `${Math.random() * 85 + 2}%`;

            item.addEventListener("click", () => {
                if (levelFinished || !item.isConnected) return;

                item.remove();

                if (isBad) {
                    time = Math.max(0, time - 2);
                    document.getElementById("candleTime").textContent = time;
                } else {
                    score++;
                    document.getElementById("candleScore").textContent = score;

                    if (score >= 8) {
                        finishLevel(true, "Hai salvato la torta! Ora possiamo festeggiare.", `${score} candeline raccolte!`);
                    }
                }

                if (time <= 0) {
                    finishLevel(false, "Hai perso troppo tempo con quelle bombe!", `${score} / 8 candeline`);
                }
            });

            item.addEventListener("animationend", () => item.remove());

            field.appendChild(item);
        }

        createFallingItem();
        addTimer(createFallingItem, 650);

        addTimer(() => {
            time--;
            document.getElementById("candleTime").textContent = time;

            if (time <= 0) {
                finishLevel(
                    false,
                    "La torta è salva... più o meno. Riprova!",
                    `${score} / 8 candeline`
                );
            }
        }, 1000);
    }

    /* =====================================
       LIVELLO 3 - MEMORY
    ===================================== */

    function showMemory() {
        showIntro(
            "Metti alla prova la memoria!",
            "Trova le 4 coppie di simboli uguali. Hai a disposizione soltanto 12 mosse. Ogni coppia di carte girate conta come una mossa.",
            "Giochiamo!",
            playMemory
        );
    }

    function playMemory() {
        const symbols = ["❤️", "🌹", "🎂", "⭐"];
        const cards = [...symbols, ...symbols].sort(() => Math.random() - 0.5);

        let firstCard = null;
        let secondCard = null;
        let moves = 0;
        let matches = 0;
        let locked = false;

        content.innerHTML = `
            <div class="birthday-level">
                <p class="level-eyebrow">SFIDA 3 · MEMORIA</p>
                <h3>Trova le coppie!</h3>
                <div class="game-stats">
                    <span>Mosse: <strong id="memoryMoves">0</strong> / 12</span>
                    <span>Coppie: <strong id="memoryMatches">0</strong> / 4</span>
                </div>
                <div class="memory-board" id="memoryBoard"></div>
            </div>
        `;

        const board = document.getElementById("memoryBoard");

        cards.forEach((symbol, index) => {
            const card = document.createElement("button");
            card.type = "button";
            card.className = "memory-card";
            card.textContent = "?";
            card.dataset.symbol = symbol;
            card.setAttribute("aria-label", "Carta coperta");

            card.addEventListener("click", () => {
                if (
                    locked ||
                    card.classList.contains("flipped") ||
                    card.classList.contains("matched") ||
                    levelFinished
                ) return;

                card.textContent = symbol;
                card.classList.add("flipped");

                if (!firstCard) {
                    firstCard = card;
                    return;
                }

                secondCard = card;
                moves++;

                document.getElementById("memoryMoves").textContent = moves;
                locked = true;

                if (firstCard.dataset.symbol === secondCard.dataset.symbol) {
                    firstCard.classList.add("matched");
                    secondCard.classList.add("matched");

                    matches++;
                    document.getElementById("memoryMatches").textContent = matches;

                    firstCard = null;
                    secondCard = null;
                    locked = false;

                    if (matches === 4) {
                        finishLevel(true, "non avevo dubbi amore mio.", `${moves} mosse utilizzate`);
                    } else if (moves >= 12) {
                        finishLevel(false, "MHHHH! Qualche ricordo è sfuggito. Prova a concentrarti meglio!", `${matches} / 4 coppie trovate`);
                    }
                } else {
                    setTimeout(() => {
                        firstCard.textContent = "?";
                        secondCard.textContent = "?";
                        firstCard.classList.remove("flipped");
                        secondCard.classList.remove("flipped");

                        firstCard = null;
                        secondCard = null;
                        locked = false;

                        if (moves >= 12 && matches < 4) {
                            finishLevel(false, "MHHHH! Qualche ricordo è sfuggito. Prova a concentrarti meglio!", `${matches} / 4 coppie trovate`);
                        }
                    }, 750);
                }
            });

            board.appendChild(card);
        });
    }

    /* =====================================
       LIVELLO 4 - QUIZ SULLA COPPIA
       Modifica domande e risposte qui sotto
    ===================================== */

    const quizQuestions = [
        {
            question: "In quale giorno è iniziata la nostra storia?",
            answers: [
                "14 febbraio 2023",
                "23 dicembre 2022",
                "1 gennaio 2023"
            ],
            correct: 1
        },
        {
            question: "in che luogo mi desi il primo bacio sulla guancia?",
            answers: [
                "Casa Mia ",
                "Casa tua ",
                "uscita ai modoni "
            ],
            correct: 1
        },
        {
            question: "Con quale scusa abbiamo iniziato a scriverci?",
            answers: [
                "Curiosità",
                "scommessa",
                "Sticker dei gattini"
            ],
            correct: 2
        },
        {
            question: "dove è stata la nostra prima serata da soli?",
            answers: [
                "Il posto",
                "Blubay",
                "settimo cielo"
            ],
            correct: 2
        },
        {
            question: "Qual è una delle cose che mi ha colpito di te principalmente?",
            answers: [
                "Il tuo sorriso",
                "I tuoi occhi",
                "I tuoi capelli"
            ],
            correct: 1
        }
    ];

    function showQuiz() {
        showIntro(
            "Quanto conosci la nostra storia?",
            "Ultima prova! Cinque domande su di noi. Per superare il livello devi rispondere correttamente ad almeno 4 domande.",
            "Accetto la sfida!",
            playQuiz
        );
    }

    function playQuiz() {
        let questionIndex = 0;
        let score = 0;

        function renderQuestion() {
            if (questionIndex >= quizQuestions.length) {
                if (score >= 4) {
                    finishLevel(
                        true,
                        "Brava principessa mia. Ora ti meriti il tuo regalo!",
                        `${score} risposte corrette su 5`
                    );
                } else {
                    finishLevel(
                        false,
                        "Qualche ricordo è un po' mh ehhh! Ti concedo un'altra possibilità. ❤️",
                        `${score} risposte corrette su 5 · Ne servivano 4`
                    );
                }
                return;
            }

            const question = quizQuestions[questionIndex];

            content.innerHTML = `
                <div class="birthday-level">
                    <p class="level-eyebrow">SFIDA 4 · DOMANDA ${questionIndex + 1} DI 5</p>
                    <h3>La nostra storia</h3>
                    <p class="quiz-question">${question.question}</p>
                    <div class="quiz-options" id="quizOptions"></div>
                    <p class="quiz-feedback" id="quizFeedback" aria-live="polite"></p>
                </div>
            `;

            const options = document.getElementById("quizOptions");
            const feedback = document.getElementById("quizFeedback");

            question.answers.forEach((answer, index) => {
                const button = document.createElement("button");
                button.type = "button";
                button.className = "quiz-option";
                button.textContent = answer;

                button.addEventListener("click", () => {
                    if (button.disabled || levelFinished) return;

                    options.querySelectorAll("button").forEach(btn => {
                        btn.disabled = true;
                    });

                    if (index === question.correct) {
                        score++;
                        feedback.textContent = "Esatto! Brava amore mio. ♡";
                    } else {
                        feedback.textContent = "Nooo! Questa volta non ci siamo. 😂";
                    }

                    questionIndex++;

                    const next = document.createElement("button");
                    next.className = "birthday-game-button";
                    next.textContent = questionIndex === 5
                        ? "Scopri il risultato"
                        : "Prossima domanda →";

                    next.addEventListener("click", renderQuestion);
                    feedback.appendChild(document.createElement("br"));
                    feedback.appendChild(next);
                });

                options.appendChild(button);
            });
        }

        renderQuestion();
    }

    /* =====================================
       PREMIO FINALE
    ===================================== */


    /* =====================================
       PREMIO FINALE + POSSIBILITÀ DI RIGIOCARE
    ===================================== */

    function showPrize() {
        clearTimers();
        progress.style.width = "100%";
        levelCounter.textContent = "COMPLETATO!";

        content.innerHTML = `
        <div class="birthday-result">
            <div class="result-symbol">🎁</div>
            <p class="level-eyebrow">MISSIONE COMPLETATA</p>
            <h3>Non avevo dubbi principessa!</h3>

            <p>
                Hai superato tutte le prove, sia in questo gioco, sia nella tua vita.
                Sono tanto orgoglioso di te, amore mio, continua ad essere te stessa 
                e non cambiare mai. Ricorda che nel bene e nel male, puoi contare su di me.
            </p>

            <p class="result-score">
                4 LIVELLI SUPERATI · 100% AMORE
            </p>

            <div class="result-symbol">❤️</div>

            <p>
                Buon compleanno, amore mio.<br>
                Ti amo, Mattia.
            </p>

            <button class="birthday-game-button" id="playAgain">
                Rigioca da capo ↻
            </button>
        </div>
    `;

        document.getElementById("playAgain").addEventListener("click", () => {
            completedLevels = 0;
            currentLevel = 1;
            startLevel(1);
        });
    }


    startLevel(1);
})();
