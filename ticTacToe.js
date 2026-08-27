// =====================================================
// TIC TAC TOE
// =====================================================

const WINNING_COMBINATIONS = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],

    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],

    [0, 4, 8],
    [2, 4, 6]
];


// =====================================================
// TIC TAC TOE CLASS
// =====================================================

export class TicTacToe {

    constructor(mode = "bot") {

        this.mode = mode;

        this.board = Array(9).fill(null);

        this.currentPlayer = "X";

        this.winner = null;

        this.gameOver = false;

    }


    // =================================================
    // RESET GAME
    // =================================================

    reset() {

        this.board =
            Array(9).fill(null);

        this.currentPlayer = "X";

        this.winner = null;

        this.gameOver = false;

        return this.getState();

    }


    // =================================================
    // MAKE MOVE
    // =================================================

    makeMove(index) {

        if (this.gameOver) {

            return {

                success: false,

                message:
                    "Game is already over."

            };

        }


        if (
            index < 0 ||
            index > 8
        ) {

            return {

                success: false,

                message:
                    "Invalid position."

            };

        }


        if (
            this.board[index] !== null
        ) {

            return {

                success: false,

                message:
                    "This position is already occupied."

            };

        }


        this.board[index] =
            this.currentPlayer;


        // Check winner

        if (
            this.checkWinner(
                this.currentPlayer
            )
        ) {

            this.winner =
                this.currentPlayer;

            this.gameOver = true;

            return {

                success: true,

                winner:
                    this.currentPlayer,

                board:
                    this.getBoard()

            };

        }


        // Check draw

        if (
            this.isDraw()
        ) {

            this.gameOver = true;

            this.winner = "draw";

            return {

                success: true,

                draw: true,

                board:
                    this.getBoard()

            };

        }


        // Change turn

        this.currentPlayer =
            this.currentPlayer === "X"
                ? "O"
                : "X";


        return {

            success: true,

            player:
                this.board[index],

            index,

            board:
                this.getBoard(),

            currentPlayer:
                this.currentPlayer

        };

    }


    // =================================================
    // CHECK WINNER
    // =================================================

    checkWinner(player) {

        return WINNING_COMBINATIONS
            .some(
                combination =>
                    combination.every(
                        index =>
                            this.board[index] ===
                            player
                    )
            );

    }


    // =================================================
    // GET WINNING COMBINATION
    // =================================================

    getWinningCombination() {

        return WINNING_COMBINATIONS.find(
            combination =>
                combination.every(
                    index =>
                        this.board[index] ===
                        this.winner
                )
        ) || [];

    }


    // =================================================
    // DRAW
    // =================================================

    isDraw() {

        return this.board.every(
            cell =>
                cell !== null
        );

    }


    // =================================================
    // VALID MOVES
    // =================================================

    getValidMoves() {

        return this.board
            .map(
                (cell, index) =>
                    cell === null
                        ? index
                        : null
            )
            .filter(
                index =>
                    index !== null
            );

    }


    // =================================================
    // BOT MOVE
    // =================================================

    getBotMove() {

        const validMoves =
            this.getValidMoves();


        if (
            validMoves.length === 0
        ) {

            return null;

        }


        // ---------------------------------------------
        // 1. BOT CAN WIN
        // ---------------------------------------------

        for (
            const index
            of validMoves
        ) {

            this.board[index] = "O";


            const win =
                this.checkWinner("O");


            this.board[index] = null;


            if (win) {

                return index;

            }

        }


        // ---------------------------------------------
        // 2. BLOCK PLAYER
        // ---------------------------------------------

        for (
            const index
            of validMoves
        ) {

            this.board[index] = "X";


            const win =
                this.checkWinner("X");


            this.board[index] = null;


            if (win) {

                return index;

            }

        }


        // ---------------------------------------------
        // 3. CENTER
        // ---------------------------------------------

        if (
            validMoves.includes(4)
        ) {

            return 4;

        }


        // ---------------------------------------------
        // 4. CORNERS
        // ---------------------------------------------

        const corners =
            [0, 2, 6, 8]
                .filter(
                    index =>
                        validMoves.includes(index)
                );


        if (
            corners.length > 0
        ) {

            return corners[
                Math.floor(
                    Math.random() *
                    corners.length
                )
            ];

        }


        // ---------------------------------------------
        // 5. RANDOM
        // ---------------------------------------------

        return validMoves[
            Math.floor(
                Math.random() *
                validMoves.length
            )
        ];

    }


    // =================================================
    // PLAY BOT
    // =================================================

    playBot() {

        if (
            this.mode !== "bot"
        ) {

            return {

                success: false,

                message:
                    "Bot mode is not enabled."

            };

        }


        if (
            this.gameOver
        ) {

            return {

                success: false,

                message:
                    "Game is already over."

            };

        }


        if (
            this.currentPlayer !== "O"
        ) {

            return {

                success: false,

                message:
                    "It is not the bot's turn."

            };

        }


        const index =
            this.getBotMove();


        if (
            index === null
        ) {

            return {

                success: false,

                message:
                    "No moves available."

            };

        }


        return this.makeMove(
            index
        );

    }


    // =================================================
    // GET BOARD
    // =================================================

    getBoard() {

        return [
            ...this.board
        ];

    }


    // =================================================
    // GET STATE
    // =================================================

    getState() {

        return {

            board:
                this.getBoard(),

            currentPlayer:
                this.currentPlayer,

            winner:
                this.winner,

            gameOver:
                this.gameOver,

            mode:
                this.mode,

            winningCombination:
                this.getWinningCombination()

        };

    }

}


// =====================================================
// CREATE GAME
// =====================================================

export function createTicTacToe(
    mode = "bot"
) {

    return new TicTacToe(
        mode
    );

}


// =====================================================
// CONSTANTS
// =====================================================

export const TIC_TAC_TOE_SIZE = 9;

export const TIC_TAC_TOE_WIN_LENGTH = 3;