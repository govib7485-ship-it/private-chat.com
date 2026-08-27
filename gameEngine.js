// =====================================================
// GAME ENGINE
// =====================================================

export class GameEngine {

    constructor(gameType, players = {}) {

        this.gameType = gameType;

        this.players = players;

        this.started = false;

        this.finished = false;

        this.currentPlayer = "player1";

        this.winner = null;

        this.moves = [];

        this.createdAt = Date.now();

    }


    // =================================================
    // START GAME
    // =================================================

    start() {

        this.started = true;

        this.finished = false;

        this.winner = null;

        this.currentPlayer = "player1";

        this.moves = [];

        return this.getState();

    }


    // =================================================
    // MAKE MOVE
    // =================================================

    makeMove(move) {

        if (!this.started) {

            return {
                success: false,
                message: "Game has not started."
            };

        }


        if (this.finished) {

            return {
                success: false,
                message: "Game is already finished."
            };

        }


        if (!move) {

            return {
                success: false,
                message: "Invalid move."
            };

        }


        const moveData = {

            player: this.currentPlayer,

            move,

            time: Date.now()

        };


        this.moves.push(moveData);


        this.switchPlayer();


        return {

            success: true,

            move: moveData,

            state: this.getState()

        };

    }


    // =================================================
    // SWITCH PLAYER
    // =================================================

    switchPlayer() {

        this.currentPlayer =
            this.currentPlayer === "player1"
                ? "player2"
                : "player1";

    }


    // =================================================
    // END GAME
    // =================================================

    endGame(winner = null) {

        this.finished = true;

        this.winner = winner;

        return this.getState();

    }


    // =================================================
    // RESET
    // =================================================

    reset() {

        this.started = false;

        this.finished = false;

        this.currentPlayer = "player1";

        this.winner = null;

        this.moves = [];

        return this.getState();

    }


    // =================================================
    // GET STATE
    // =================================================

    getState() {

        return {

            gameType: this.gameType,

            players: this.players,

            started: this.started,

            finished: this.finished,

            currentPlayer: this.currentPlayer,

            winner: this.winner,

            moves: [...this.moves],

            createdAt: this.createdAt

        };

    }

}


// =====================================================
// BOT ENGINE
// =====================================================

export class BotEngine {

    constructor(gameType) {

        this.gameType = gameType;

    }


    // =================================================
    // RANDOM MOVE
    // =================================================

    getRandomMove(validMoves = []) {

        if (!validMoves.length) {

            return null;

        }


        const index =
            Math.floor(
                Math.random() * validMoves.length
            );


        return validMoves[index];

    }


    // =================================================
    // DELAY
    // =================================================

    async wait(min = 500, max = 1000) {

        const delay =
            Math.floor(
                Math.random() * (max - min + 1)
            ) + min;


        await new Promise(
            resolve =>
                setTimeout(resolve, delay)
        );

    }

}


// =====================================================
// GAME RESULT
// =====================================================

export function createGameResult({

    winner = null,

    loser = null,

    draw = false,

    scores = {}

} = {}) {

    return {

        winner,

        loser,

        draw,

        scores,

        finishedAt:
            new Date().toISOString()

    };

}


// =====================================================
// VALIDATE PLAYER
// =====================================================

export function isValidPlayer(player) {

    return (
        player === "player1" ||
        player === "player2"
    );

}


// =====================================================
// SWITCH PLAYER HELPER
// =====================================================

export function getNextPlayer(player) {

    if (player === "player1") {

        return "player2";

    }


    return "player1";

}


// =====================================================
// GAME TYPES
// =====================================================

export const GAME_TYPES = {

    TIC_TAC_TOE: "tic-tac-toe",

    CONNECT_FOUR: "connect-four",

    CHESS: "chess",

    RUMMY: "rummy",

    ANDAR_BAHAR: "andar-bahar",

    HIGH_CARD: "high-card",

    WAR: "war",

    MEMORY: "memory",

    ROCK_PAPER_SCISSORS:
        "rock-paper-scissors",

    SNAKE: "snake",

    SOLITAIRE: "solitaire",

    GADHEDO_CHOR: "gadhedo-chor",

    FOUR_TWENTY: "420"

};


// =====================================================
// PLAY MODES
// =====================================================

export const PLAY_MODES = {

    BOT: "bot",

    MULTIPLAYER: "multiplayer",

    SINGLE: "single"

};


// =====================================================
// CREATE GAME
// =====================================================

export function createGame(
    gameType,
    mode,
    player1,
    player2 = null
) {

    const players = {

        player1,

        player2

    };


    const engine =
        new GameEngine(
            gameType,
            players
        );


    engine.mode = mode;


    engine.start();


    return engine;

}