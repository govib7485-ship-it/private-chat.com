// =====================================================
// PRIVATE CHAT - COMPLETE GAMES SYSTEM
// =====================================================

const GAME_LIST = [
    {
        id: "gadhedo-chor",
        name: "ગધેડો ચોર",
        icon: "🃏",
        category: "cards",
        players: "2-4 Players"
    },
    {
        id: "420",
        name: "420",
        icon: "🎴",
        category: "cards",
        players: "2-4 Players"
    },
    {
        id: "rummy",
        name: "Rummy",
        icon: "🂡",
        category: "cards",
        players: "2-4 Players"
    },
    {
        id: "teen-patti",
        name: "Teen Patti",
        icon: "♠️",
        category: "cards",
        players: "2-4 Players"
    },
    {
        id: "andar-bahar",
        name: "Andar Bahar",
        icon: "🃏",
        category: "cards",
        players: "2 Players"
    },
    {
        id: "high-card",
        name: "High Card",
        icon: "🎴",
        category: "cards",
        players: "2 Players"
    },
    {
        id: "war",
        name: "War",
        icon: "⚔️",
        category: "cards",
        players: "2 Players"
    },
    {
        id: "memory",
        name: "Memory Cards",
        icon: "🧠",
        category: "cards",
        players: "2 Players"
    },
    {
        id: "solitaire",
        name: "Solitaire",
        icon: "♣️",
        category: "single",
        players: "1 Player"
    },
    {
        id: "tic-tac-toe",
        name: "Tic Tac Toe",
        icon: "⭕",
        category: "board",
        players: "2 Players"
    },
    {
        id: "connect-four",
        name: "Connect 4",
        icon: "🔴",
        category: "board",
        players: "2 Players"
    },
    {
        id: "chess",
        name: "Chess",
        icon: "♟️",
        category: "board",
        players: "2 Players"
    },
    {
        id: "rock-paper-scissors",
        name: "Rock Paper Scissors",
        icon: "✊",
        category: "casual",
        players: "2 Players"
    },
    {
        id: "snake",
        name: "Snake",
        icon: "🐍",
        category: "casual",
        players: "1-2 Players"
    }
];


// =====================================================
// HELPERS
// =====================================================

export function getGame(id) {
    return GAME_LIST.find(g => g.id === id);
}

export function getAllGames() {
    return GAME_LIST;
}

function esc(text) {
    const div = document.createElement("div");
    div.innerText = text ?? "";
    return div.innerHTML;
}

function shuffle(arr) {
    return [...arr].sort(() => Math.random() - 0.5);
}

function deck() {
    const suits = ["♠", "♥", "♦", "♣"];
    const ranks = [
        "A", "2", "3", "4", "5", "6", "7",
        "8", "9", "10", "J", "Q", "K"
    ];

    const cards = [];

    suits.forEach(s => {
        ranks.forEach(r => {
            cards.push({
                suit: s,
                rank: r,
                value:
                    r === "A"
                        ? 14
                        : r === "K"
                            ? 13
                            : r === "Q"
                                ? 12
                                : r === "J"
                                    ? 11
                                    : Number(r)
            });
        });
    });

    return shuffle(cards);
}

function cardHTML(card, hidden = false) {
    if (hidden) {
        return `<div class="play-card hidden-card">🂠</div>`;
    }

    const red =
        card.suit === "♥" ||
        card.suit === "♦";

    return `
    <div class="play-card ${red ? "red-card" : ""}">
      <span>${card.rank}</span>
      <strong>${card.suit}</strong>
    </div>
  `;
}


// =====================================================
// GAMES HUB
// =====================================================

export function renderGamesHub({
    app,
    friends,
    getProfile,
    escapeHTML,
    onBack,
    onGameStart
}) {

    app.innerHTML = `

    <div class="games-page">

      <header class="games-header">

        <button id="gamesBackButton" class="games-back">
          ← Back
        </button>

        <div>
          <h1>🎮 Games</h1>
          <p>Choose a game and start playing</p>
        </div>

      </header>

      <section class="games-hero">

        <div>
          <span class="games-eyebrow">
            PRIVATE PLAY
          </span>

          <h2>
            Choose your game 🎮
          </h2>

          <p>
            Play cards, board and casual games.
          </p>
        </div>

        <div class="games-hero-icon">
          🎮
        </div>

      </section>

      <div class="games-category">
        <h2>🃏 Card Games</h2>
        <div id="cardGames" class="games-grid"></div>
      </div>

      <div class="games-category">
        <h2>🎯 Board Games</h2>
        <div id="boardGames" class="games-grid"></div>
      </div>

      <div class="games-category">
        <h2>⚡ Casual Games</h2>
        <div id="casualGames" class="games-grid"></div>
      </div>

      <div class="games-category">
        <h2>👤 Single Player</h2>
        <div id="singleGames" class="games-grid"></div>
      </div>

    </div>
  `;

    document.querySelector("#gamesBackButton").onclick = onBack;

    const containers = {
        cards: document.querySelector("#cardGames"),
        board: document.querySelector("#boardGames"),
        casual: document.querySelector("#casualGames"),
        single: document.querySelector("#singleGames")
    };

    GAME_LIST.forEach(game => {

        const button = document.createElement("button");

        button.className = "game-card";

        button.innerHTML = `
      <div class="game-card-icon">
        ${game.icon}
      </div>

      <div class="game-card-info">
        <h3>${esc(game.name)}</h3>
        <p>${esc(game.players)}</p>
      </div>

      <span class="game-card-arrow">
        →
      </span>
    `;

        button.onclick = () => {

            if (
                game.players.includes("2") &&
                friends &&
                friends.length > 0
            ) {

                const friend =
                    friends[0];

                startGame(
                    app,
                    game,
                    friend,
                    getProfile,
                    onBack
                );

            } else {

                startGame(
                    app,
                    game,
                    null,
                    getProfile,
                    onBack
                );

            }

        };

        containers[game.category].appendChild(button);

    });
}


// =====================================================
// GAME SCREEN
// =====================================================

function gameScreen(app, title, icon, onBack) {

    app.innerHTML = `

    <div class="real-game-page">

      <div class="real-game-top">

        <button
          id="realGameBack"
          class="games-back"
        >
          ← Games
        </button>

        <div class="real-game-title">
          <span>${icon}</span>
          <h1>${esc(title)}</h1>
        </div>

        <button
          id="restartGame"
          class="game-restart"
        >
          🔄 Restart
        </button>

      </div>

      <div
        id="realGameArea"
        class="real-game-area"
      ></div>

    </div>
  `;

    document.querySelector("#realGameBack").onclick = onBack;

    return document.querySelector("#realGameArea");
}


// =====================================================
// START GAME
// =====================================================

function startGame(
    app,
    game,
    friend,
    getProfile,
    onBack
) {

    let area;

    switch (game.id) {

        case "gadhedo-chor":
            area = gameScreen(
                app,
                "ગધેડો ચોર",
                "🃏",
                onBack
            );
            playGadhedoChor(area);
            break;

        case "420":
            area = gameScreen(
                app,
                "420",
                "🎴",
                onBack
            );
            play420(area);
            break;

        case "rummy":
            area = gameScreen(
                app,
                "Rummy",
                "🂡",
                onBack
            );
            playRummy(area);
            break;

        case "teen-patti":
            area = gameScreen(
                app,
                "Teen Patti",
                "♠️",
                onBack
            );
            playTeenPatti(area);
            break;

        case "andar-bahar":
            area = gameScreen(
                app,
                "Andar Bahar",
                "🃏",
                onBack
            );
            playAndarBahar(area);
            break;

        case "high-card":
            area = gameScreen(
                app,
                "High Card",
                "🎴",
                onBack
            );
            playHighCard(area);
            break;

        case "war":
            area = gameScreen(
                app,
                "War",
                "⚔️",
                onBack
            );
            playWar(area);
            break;

        case "memory":
            area = gameScreen(
                app,
                "Memory Cards",
                "🧠",
                onBack
            );
            playMemory(area);
            break;

        case "solitaire":
            area = gameScreen(
                app,
                "Solitaire",
                "♣️",
                onBack
            );
            playSolitaire(area);
            break;

        case "tic-tac-toe":
            area = gameScreen(
                app,
                "Tic Tac Toe",
                "⭕",
                onBack
            );
            playTicTacToe(area);
            break;

        case "connect-four":
            area = gameScreen(
                app,
                "Connect 4",
                "🔴",
                onBack
            );
            playConnectFour(area);
            break;

        case "chess":
            area = gameScreen(
                app,
                "Chess",
                "♟️",
                onBack
            );
            playChess(area);
            break;

        case "rock-paper-scissors":
            area = gameScreen(
                app,
                "Rock Paper Scissors",
                "✊",
                onBack
            );
            playRPS(area);
            break;

        case "snake":
            area = gameScreen(
                app,
                "Snake",
                "🐍",
                onBack
            );
            playSnake(area);
            break;
    }

    const restart =
        document.querySelector("#restartGame");

    if (restart) {

        restart.onclick = () => {

            startGame(
                app,
                game,
                friend,
                getProfile,
                onBack
            );

        };

    }
}


// =====================================================
// 1. GADHEDO CHOR
// =====================================================

function playGadhedoChor(area) {

    let cards = shuffle([
        "🐴",
        "🐴",
        "🐴",
        "🫏"
    ]);

    let selected = [];
    let message = "એક કાર્ડ પસંદ કરો.";

    function render() {

        area.innerHTML = `

      <div class="game-status">
        ${message}
      </div>

      <div class="card-row">

        ${cards.map((card, i) => `
          <button
            class="big-card"
            data-i="${i}"
          >
            🂠
          </button>
        `).join("")}

      </div>

      <p class="game-help">
        🫏 શોધો અને ગધેડો ચોર પકડો!
      </p>
    `;

        document
            .querySelectorAll(".big-card")
            .forEach(btn => {

                btn.onclick = () => {

                    const i =
                        Number(btn.dataset.i);

                    btn.innerText =
                        cards[i];

                    btn.disabled = true;

                    if (cards[i] === "🫏") {

                        message =
                            "🎉 ગધેડો ચોર મળી ગયો!";

                    } else {

                        message =
                            "😄 આ ગધેડો નથી. બીજું પસંદ કરો.";

                    }

                    render();

                };

            });

    }

    render();
}


// =====================================================
// 2. 420
// =====================================================

function play420(area) {

    let score = 0;
    let round = 0;

    function render() {

        area.innerHTML = `

      <div class="score-box">
        Score: ${score}
      </div>

      <div class="card-row">

        ${[1, 2, 3, 4, 5].map(i => `
          <button
            class="big-card choice420"
            data-value="${i}"
          >
            🎴
          </button>
        `).join("")}

      </div>

      <p id="420msg">
        સાચું કાર્ડ પસંદ કરો.
      </p>
    `;

        document
            .querySelectorAll(".choice420")
            .forEach(btn => {

                btn.onclick = () => {

                    const lucky =
                        Math.floor(
                            Math.random() * 5
                        ) + 1;

                    const selected =
                        Number(btn.dataset.value);

                    round++;

                    if (selected === lucky) {

                        score += 420;

                        document.querySelector("#420msg")
                            .innerText =
                            "🔥 420! સાચું!";

                    } else {

                        document.querySelector("#420msg")
                            .innerText =
                            `❌ ખોટું! સાચું નંબર ${lucky} હતું.`;

                    }

                    document.querySelector(".score-box")
                        .innerText =
                        `Score: ${score}`;

                };

            });

    }

    render();
}


// =====================================================
// 3. RUMMY MINI GAME
// =====================================================

function playRummy(area) {

    let hand =
        shuffle(deck()).slice(0, 7);

    let selected = [];

    function render() {

        area.innerHTML = `

      <div class="game-status">
        Your Cards
      </div>

      <div class="card-row">

        ${hand.map((card, i) => `

          <button
            class="play-card-button
              ${selected.includes(i)
                ? "selected-card"
                : ""}"
            data-i="${i}"
          >
            ${cardHTML(card)}
          </button>

        `).join("")}

      </div>

      <button
        id="rummyCheck"
        class="game-action"
      >
        Check Hand
      </button>

      <p id="rummyMessage">
        3 cards select કરીને Check Hand કરો.
      </p>

    `;

        document
            .querySelectorAll(".play-card-button")
            .forEach(btn => {

                btn.onclick = () => {

                    const i =
                        Number(btn.dataset.i);

                    if (selected.includes(i)) {

                        selected =
                            selected.filter(
                                x => x !== i
                            );

                    } else {

                        if (selected.length < 3) {

                            selected.push(i);

                        }

                    }

                    render();

                };

            });

        document.querySelector("#rummyCheck")
            .onclick = () => {

                if (selected.length !== 3) {

                    alert(
                        "3 cards select કરો."
                    );

                    return;

                }

                const cards =
                    selected.map(i => hand[i]);

                const sameSuit =
                    cards.every(
                        c => c.suit === cards[0].suit
                    );

                const values =
                    cards.map(c => c.value)
                        .sort((a, b) => a - b);

                const sequence =
                    values[1] === values[0] + 1 &&
                    values[2] === values[1] + 1;

                const sameRank =
                    cards.every(
                        c => c.rank === cards[0].rank
                    );

                const msg =
                    sameRank
                        ? "🔥 Three of a Kind!"
                        : sequence && sameSuit
                            ? "🔥 Pure Sequence!"
                            : sequence
                                ? "✨ Sequence!"
                                : sameSuit
                                    ? "♠️ Same Suit!"
                                    : "❌ No valid set.";

                document.querySelector("#rummyMessage")
                    .innerText = msg;

            };

    }

    render();
}


// =====================================================
// 4. TEEN PATTI
// =====================================================

function playTeenPatti(area) {

    const player =
        shuffle(deck()).slice(0, 3);

    const computer =
        shuffle(deck()).slice(0, 3);

    let revealed = false;

    function strength(cards) {

        const values =
            cards.map(c => c.value)
                .sort((a, b) => b - a);

        const same =
            cards.every(
                c => c.rank === cards[0].rank
            );

        const pair =
            new Set(
                cards.map(c => c.rank)
            ).size === 2;

        const flush =
            cards.every(
                c => c.suit === cards[0].suit
            );

        if (same) return 6;
        if (flush) return 5;
        if (pair) return 2;

        return values[0];
    }

    area.innerHTML = `

    <h2>Your Cards</h2>

    <div class="card-row">
      ${player.map(c => cardHTML(c)).join("")}
    </div>

    <h2>Computer</h2>

    <div id="computerCards" class="card-row">
      ${computer.map(() =>
        cardHTML(null, true)
    ).join("")}
    </div>

    <button
      id="teenShow"
      class="game-action"
    >
      Show Cards
    </button>

    <h3 id="teenResult"></h3>

  `;

    document.querySelector("#teenShow")
        .onclick = () => {

            if (revealed) return;

            revealed = true;

            document.querySelector("#computerCards")
                .innerHTML =
                computer
                    .map(c => cardHTML(c))
                    .join("");

            const p =
                strength(player);

            const c =
                strength(computer);

            document.querySelector("#teenResult")
                .innerText =
                p > c
                    ? "🎉 You Win!"
                    : p < c
                        ? "😔 Computer Wins!"
                        : "🤝 Tie!";

        };
}


// =====================================================
// 5. ANDAR BAHAR
// =====================================================

function playAndarBahar(area) {

    let target;
    let result = "";

    function render() {

        area.innerHTML = `

      <div class="game-status">
        ${result || "Andar કે Bahar પસંદ કરો"}
      </div>

      <div class="card-row">

        <button id="andar" class="big-choice">
          🔵 ANDAR
        </button>

        <button id="bahar" class="big-choice">
          🔴 BAHAR
        </button>

      </div>

      <div id="abCards" class="card-row"></div>

    `;

        function play(choice) {

            const d =
                deck();

            target = d[0];

            const side =
                Math.random() > 0.5
                    ? "andar"
                    : "bahar";

            result =
                choice === side
                    ? `🎉 ${side.toUpperCase()} આવ્યું! You Win`
                    : `❌ ${side.toUpperCase()} આવ્યું!`;

            document.querySelector("#abCards")
                .innerHTML =
                cardHTML(target);

            render();

        }

        document.querySelector("#andar")
            .onclick =
            () => play("andar");

        document.querySelector("#bahar")
            .onclick =
            () => play("bahar");

    }

    render();
}


// =====================================================
// 6. HIGH CARD
// =====================================================

function playHighCard(area) {

    function play() {

        const player =
            deck()[0];

        const computer =
            deck()[1];

        area.innerHTML = `

      <div class="card-row">

        <div>
          <h3>You</h3>
          ${cardHTML(player)}
        </div>

        <div>
          <h3>Computer</h3>
          ${cardHTML(computer)}
        </div>

      </div>

      <h2>
        ${player.value > computer.value
                ? "🎉 You Win!"
                : player.value < computer.value
                    ? "😔 Computer Wins!"
                    : "🤝 Tie!"
            }
      </h2>

      <button
        id="highAgain"
        class="game-action"
      >
        Play Again
      </button>
    `;

        document.querySelector("#highAgain")
            .onclick = play;

    }

    play();
}


// =====================================================
// 7. WAR
// =====================================================

function playWar(area) {

    let playerScore = 0;
    let computerScore = 0;

    function battle() {

        const d =
            deck();

        const p =
            d[0];

        const c =
            d[1];

        if (p.value > c.value) {

            playerScore++;

        } else if (c.value > p.value) {

            computerScore++;

        }

        area.innerHTML = `

      <div class="score-box">
        You ${playerScore}
        -
        ${computerScore} Computer
      </div>

      <div class="card-row">

        <div>
          <h3>You</h3>
          ${cardHTML(p)}
        </div>

        <div>
          <h3>Computer</h3>
          ${cardHTML(c)}
        </div>

      </div>

      <h2>
        ${p.value > c.value
                ? "🔥 You win this round!"
                : p.value < c.value
                    ? "😔 Computer wins!"
                    : "🤝 War!"
            }
      </h2>

      <button
        id="warNext"
        class="game-action"
      >
        ⚔️ Battle
      </button>

    `;

        document.querySelector("#warNext")
            .onclick = battle;

    }

    battle();
}


// =====================================================
// 8. MEMORY
// =====================================================

function playMemory(area) {

    const icons =
        shuffle([
            "🍎", "🍎",
            "🍌", "🍌",
            "🍇", "🍇",
            "🍉", "🍉",
            "🥝", "🥝",
            "🍒", "🍒"
        ]);

    let opened = [];
    let matched = [];
    let lock = false;

    function render() {

        area.innerHTML = `

      <div class="memory-grid">

        ${icons.map((icon, i) => {

            const show =
                opened.includes(i) ||
                matched.includes(i);

            return `

            <button
              class="memory-card"
              data-i="${i}"
            >
              ${show ? icon : "?"}
            </button>

          `;

        }).join("")}

      </div>

      <p>
        Matches: ${matched.length / 2}
        / ${icons.length / 2}
      </p>

    `;

        document
            .querySelectorAll(".memory-card")
            .forEach(btn => {

                btn.onclick = () => {

                    const i =
                        Number(btn.dataset.i);

                    if (
                        lock ||
                        opened.includes(i) ||
                        matched.includes(i)
                    ) return;

                    opened.push(i);

                    render();

                    if (opened.length === 2) {

                        lock = true;

                        setTimeout(() => {

                            const [a, b] =
                                opened;

                            if (icons[a] === icons[b]) {

                                matched.push(a, b);

                            }

                            opened = [];

                            lock = false;

                            render();

                        }, 600);

                    }

                };

            });

    }

    render();
}


// =====================================================
// 9. SOLITAIRE
// =====================================================

function playSolitaire(area) {

    let cards =
        shuffle(deck()).slice(0, 10);

    let score = 0;

    function render() {

        area.innerHTML = `

      <div class="score-box">
        Score: ${score}
      </div>

      <div class="card-row">

        ${cards.map((c, i) => `

          <button
            class="play-card-button"
            data-i="${i}"
          >
            ${cardHTML(c)}
          </button>

        `).join("")}

      </div>

      <p>
        સૌથી નાનું card પહેલા પસંદ કરવાનો પ્રયાસ કરો.
      </p>

    `;

        document
            .querySelectorAll(".play-card-button")
            .forEach(btn => {

                btn.onclick = () => {

                    const i =
                        Number(btn.dataset.i);

                    const card =
                        cards[i];

                    if (card.value <= 5) {

                        score += 10;

                        cards.splice(i, 1);

                    } else {

                        score -= 2;

                    }

                    render();

                };

            });

    }

    render();
}


// =====================================================
// 10. TIC TAC TOE
// =====================================================

function playTicTacToe(area) {

    let board =
        Array(9).fill("");

    let turn = "X";
    let over = false;

    function winner() {

        const lines = [
            [0, 1, 2],
            [3, 4, 5],
            [6, 7, 8],
            [0, 3, 6],
            [1, 4, 7],
            [2, 5, 8],
            [0, 4, 8],
            [2, 4, 6]
        ];

        for (const [a, b, c] of lines) {

            if (
                board[a] &&
                board[a] === board[b] &&
                board[a] === board[c]
            ) {

                return board[a];

            }

        }

        if (board.every(Boolean))
            return "draw";

        return null;
    }

    function render() {

        const win =
            winner();

        if (win)
            over = true;

        area.innerHTML = `

      <h2>
        ${win === "draw"
                ? "🤝 Draw!"
                : win
                    ? `🎉 ${win} Wins!`
                    : `Turn: ${turn}`
            }
      </h2>

      <div class="ttt-grid">

        ${board.map((x, i) => `

          <button
            class="ttt-cell"
            data-i="${i}"
          >
            ${x}
          </button>

        `).join("")}

      </div>

    `;

        document
            .querySelectorAll(".ttt-cell")
            .forEach(btn => {

                btn.onclick = () => {

                    const i =
                        Number(btn.dataset.i);

                    if (
                        over ||
                        board[i]
                    ) return;

                    board[i] =
                        turn;

                    turn =
                        turn === "X"
                            ? "O"
                            : "X";

                    render();

                };

            });

    }

    render();
}


// =====================================================
// 11. CONNECT FOUR
// =====================================================

function playConnectFour(area) {

    const rows = 6;
    const cols = 7;

    let board =
        Array.from(
            { length: rows },
            () => Array(cols).fill("")
        );

    let turn = "🔴";
    let over = false;

    function check() {

        for (
            let r = 0;
            r < rows;
            r++
        ) {

            for (
                let c = 0;
                c < cols;
                c++
            ) {

                const p =
                    board[r][c];

                if (!p) continue;

                const dirs = [
                    [0, 1],
                    [1, 0],
                    [1, 1],
                    [1, -1]
                ];

                for (const [dr, dc] of dirs) {

                    let count = 1;

                    for (
                        let k = 1;
                        k < 4;
                        k++
                    ) {

                        const nr =
                            r + dr * k;

                        const nc =
                            c + dc * k;

                        if (
                            nr >= 0 &&
                            nr < rows &&
                            nc >= 0 &&
                            nc < cols &&
                            board[nr][nc] === p
                        ) {

                            count++;

                        }

                    }

                    if (count >= 4)
                        return p;

                }

            }

        }

        return null;
    }

    function render() {

        const win =
            check();

        if (win)
            over = true;

        area.innerHTML = `

      <h2>
        ${win
                ? `${win} Wins! 🎉`
                : `Turn: ${turn}`
            }
      </h2>

      <div class="connect-board">

        ${board.map((row, r) =>
                row.map((cell, c) => `
            <button
              class="connect-cell"
              data-col="${c}"
            >
              ${cell}
            </button>
          `).join("")
            ).join("")}

      </div>

    `;

        document
            .querySelectorAll(".connect-cell")
            .forEach(btn => {

                btn.onclick = () => {

                    if (over) return;

                    const col =
                        Number(btn.dataset.col);

                    for (
                        let r = rows - 1;
                        r >= 0;
                        r--
                    ) {

                        if (!board[r][col]) {

                            board[r][col] =
                                turn;

                            turn =
                                turn === "🔴"
                                    ? "🟡"
                                    : "🔴";

                            render();

                            break;

                        }

                    }

                };

            });

    }

    render();
}


// =====================================================
// 12. CHESS - SIMPLE PLAYABLE BOARD
// =====================================================

function playChess(area) {

    const pieces = [
        "♜", "♞", "♝", "♛", "♚", "♝", "♞", "♜",
        "♟", "♟", "♟", "♟", "♟", "♟", "♟", "♟",
        "", "", "", "", "", "", "", "",
        "", "", "", "", "", "", "", "",
        "", "", "", "", "", "", "", "",
        "", "", "", "", "", "", "", "",
        "♙", "♙", "♙", "♙", "♙", "♙", "♙", "♙",
        "♖", "♘", "♗", "♕", "♔", "♗", "♘", "♖"
    ];

    let selected = null;

    function render() {

        area.innerHTML = `

      <p>
        Piece select કરો પછી destination square પસંદ કરો.
      </p>

      <div class="chess-board">

        ${pieces.map((p, i) => `

          <button
            class="chess-cell
              ${(Math.floor(i / 8) + i) % 2 === 0
                ? "light-square"
                : "dark-square"}
              ${selected === i
                ? "selected-square"
                : ""}"
            data-i="${i}"
          >
            ${p}
          </button>

        `).join("")}

      </div>

    `;

        document
            .querySelectorAll(".chess-cell")
            .forEach(btn => {

                btn.onclick = () => {

                    const i =
                        Number(btn.dataset.i);

                    if (selected === null) {

                        if (pieces[i]) {

                            selected = i;

                            render();

                        }

                    } else {

                        pieces[i] =
                            pieces[selected];

                        pieces[selected] =
                            "";

                        selected = null;

                        render();

                    }

                };

            });

    }

    render();
}


// =====================================================
// 13. ROCK PAPER SCISSORS
// =====================================================

function playRPS(area) {

    const choices = [
        "✊",
        "✋",
        "✌️"
    ];

    area.innerHTML = `

    <h2>
      Choose your move
    </h2>

    <div class="rps-buttons">

      ${choices.map(c => `

        <button
          class="rps-button"
          data-choice="${c}"
        >
          ${c}
        </button>

      `).join("")}

    </div>

    <h2 id="rpsResult"></h2>

  `;

    document
        .querySelectorAll(".rps-button")
        .forEach(btn => {

            btn.onclick = () => {

                const player =
                    btn.dataset.choice;

                const computer =
                    choices[
                    Math.floor(
                        Math.random() *
                        choices.length
                    )
                    ];

                let result;

                if (player === computer) {

                    result = "🤝 Draw!";

                } else if (

                    (
                        player === "✊" &&
                        computer === "✌️"
                    ) ||

                    (
                        player === "✋" &&
                        computer === "✊"
                    ) ||

                    (
                        player === "✌️" &&
                        computer === "✋"
                    )

                ) {

                    result =
                        "🎉 You Win!";

                } else {

                    result =
                        "😔 Computer Wins!";

                }

                document.querySelector("#rpsResult")
                    .innerText =
                    `You ${player}  |  Computer ${computer}
           \n${result}`;

            };

        });

}


// =====================================================
// 14. SNAKE
// =====================================================

function playSnake(area) {

    area.innerHTML = `

    <div class="snake-score">
      Score: <span id="snakeScore">0</span>
    </div>

    <canvas
      id="snakeCanvas"
      width="360"
      height="360"
    ></canvas>

    <p>
      ⬆️ ⬇️ ⬅️ ➡️ keys થી snake ચલાવો.
    </p>

    <button
      id="snakeStart"
      class="game-action"
    >
      Start Snake
    </button>

  `;

    const canvas =
        document.querySelector(
            "#snakeCanvas"
        );

    const ctx =
        canvas.getContext("2d");

    const size = 18;

    let snake = [
        { x: 9, y: 9 }
    ];

    let food = {
        x:
            Math.floor(
                Math.random() * 20
            ),
        y:
            Math.floor(
                Math.random() * 20
            )
    };

    let dx = 1;
    let dy = 0;
    let timer = null;
    let score = 0;

    function draw() {

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        ctx.font = "18px Arial";

        snake.forEach(part => {

            ctx.fillText(
                "🟢",
                part.x * size,
                part.y * size + 18
            );

        });

        ctx.fillText(
            "🍎",
            food.x * size,
            food.y * size + 18
        );

    }

    function gameOver() {

        clearInterval(timer);

        alert(
            `Game Over! Score: ${score}`
        );

    }

    function move() {

        const head = {
            x: snake[0].x + dx,
            y: snake[0].y + dy
        };

        if (
            head.x < 0 ||
            head.y < 0 ||
            head.x >= 20 ||
            head.y >= 20
        ) {

            gameOver();

            return;

        }

        if (
            snake.some(
                p =>
                    p.x === head.x &&
                    p.y === head.y
            )
        ) {

            gameOver();

            return;

        }

        snake.unshift(head);

        if (
            head.x === food.x &&
            head.y === food.y
        ) {

            score++;

            document.querySelector(
                "#snakeScore"
            ).innerText = score;

            food = {
                x:
                    Math.floor(
                        Math.random() * 20
                    ),
                y:
                    Math.floor(
                        Math.random() * 20
                    )
            };

        } else {

            snake.pop();

        }

        draw();

    }

    document.onkeydown = event => {

        if (
            event.key === "ArrowUp" &&
            dy !== 1
        ) {

            dx = 0;
            dy = -1;

        }

        if (
            event.key === "ArrowDown" &&
            dy !== -1
        ) {

            dx = 0;
            dy = 1;

        }

        if (
            event.key === "ArrowLeft" &&
            dx !== 1
        ) {

            dx = -1;
            dy = 0;

        }

        if (
            event.key === "ArrowRight" &&
            dx !== -1
        ) {

            dx = 1;
            dy = 0;

        }

    };

    document.querySelector("#snakeStart")
        .onclick = () => {

            clearInterval(timer);

            snake = [
                { x: 9, y: 9 }
            ];

            dx = 1;
            dy = 0;

            score = 0;

            document.querySelector(
                "#snakeScore"
            ).innerText = "0";

            timer =
                setInterval(
                    move,
                    120
                );

        };

    draw();
}


// =====================================================
// GAME CSS
// =====================================================

const gameStyle =
    document.createElement("style");

gameStyle.innerHTML = `

.real-game-page {
  min-height: 100vh;
  padding: 25px;
  background: #f5f7fb;
}

.real-game-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 30px;
}

.real-game-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.real-game-title span {
  font-size: 35px;
}

.real-game-title h1 {
  margin: 0;
}

.game-restart,
.game-action,
.big-choice {
  border: none;
  padding: 12px 20px;
  border-radius: 12px;
  cursor: pointer;
  font-weight: 700;
  background: #111827;
  color: white;
}

.real-game-area {
  max-width: 900px;
  margin: auto;
  background: white;
  border-radius: 22px;
  padding: 30px;
  box-shadow: 0 15px 45px rgba(0,0,0,.08);
  text-align: center;
}

.card-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 15px;
  margin: 25px 0;
}

.play-card {
  width: 75px;
  height: 105px;
  border-radius: 12px;
  background: white;
  border: 1px solid #ddd;
  box-shadow: 0 5px 15px rgba(0,0,0,.12);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  font-size: 25px;
}

.play-card strong {
  font-size: 35px;
}

.red-card {
  color: #e11d48;
}

.hidden-card {
  background: #312e81;
  color: white;
}

.big-card {
  width: 110px;
  height: 150px;
  font-size: 45px;
  border: none;
  border-radius: 18px;
  cursor: pointer;
  background: #312e81;
  color: white;
}

.big-choice {
  min-width: 170px;
  min-height: 90px;
  font-size: 18px;
}

.score-box,
.game-status {
  padding: 15px;
  background: #eef2ff;
  border-radius: 12px;
  font-weight: 700;
  margin-bottom: 20px;
}

.play-card-button {
  border: none;
  background: transparent;
  cursor: pointer;
  padding: 4px;
}

.selected-card {
  transform: translateY(-12px);
}

.memory-grid {
  display: grid;
  grid-template-columns: repeat(4, 75px);
  gap: 12px;
  justify-content: center;
  margin: 20px;
}

.memory-card {
  height: 75px;
  font-size: 30px;
  border: none;
  border-radius: 12px;
  background: #312e81;
  color: white;
  cursor: pointer;
}

.ttt-grid {
  display: grid;
  grid-template-columns: repeat(3, 100px);
  gap: 8px;
  justify-content: center;
  margin: 25px auto;
}

.ttt-cell {
  width: 100px;
  height: 100px;
  border: none;
  background: #eef2ff;
  border-radius: 12px;
  font-size: 45px;
  cursor: pointer;
}

.connect-board {
  display: grid;
  grid-template-columns: repeat(7, 55px);
  gap: 6px;
  justify-content: center;
  background: #2563eb;
  padding: 12px;
  border-radius: 15px;
  margin: 25px auto;
}

.connect-cell {
  width: 55px;
  height: 55px;
  border: none;
  border-radius: 50%;
  background: white;
  font-size: 30px;
  cursor: pointer;
}

.chess-board {
  display: grid;
  grid-template-columns: repeat(8, 60px);
  width: fit-content;
  margin: 25px auto;
}

.chess-cell {
  width: 60px;
  height: 60px;
  border: none;
  font-size: 35px;
  cursor: pointer;
}

.light-square {
  background: #f0d9b5;
}

.dark-square {
  background: #b58863;
}

.selected-square {
  outline: 4px solid #22c55e;
  outline-offset: -4px;
}

.rps-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin: 30px;
}

.rps-button {
  width: 100px;
  height: 100px;
  border: none;
  border-radius: 20px;
  background: #eef2ff;
  font-size: 45px;
  cursor: pointer;
}

#snakeCanvas {
  background: #111827;
  border-radius: 15px;
  max-width: 100%;
}

.snake-score {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 15px;
}

@media(max-width:700px) {

  .real-game-page {
    padding: 12px;
  }

  .real-game-area {
    padding: 18px;
  }

  .real-game-top {
    flex-wrap: wrap;
  }

  .chess-board {
    transform-origin: top center;
    transform: scale(.7);
    margin-bottom: -100px;
  }

  .connect-board {
    transform: scale(.8);
    margin-left: -30px;
    margin-right: -30px;
  }

  .memory-grid {
    grid-template-columns: repeat(4, 60px);
  }

  .memory-card {
    width: 60px;
    height: 60px;
  }

}

`;

document.head.appendChild(gameStyle);