// =====================================================
// CONNECT FOUR
// =====================================================

const ROWS = 6;
const COLS = 7;

export class ConnectFour {

    constructor(mode = "bot") {

        this.mode = mode;

        this.board = this.createBoard();

        this.currentPlayer = 1;

        this.winner = null;

        this.gameOver = false;

    }


    // =================================================
    // CREATE BOARD
    // =================================================

    createBoard() {

        return Array.from(
            { length: ROWS },
            () => Array(COLS).fill(0)
        );

    }


    // =================================================
    // RESET
    // =================================================

    reset() {

        this.board = this.createBoard();

        this.currentPlayer = 1;

        this.winner = null;

        this.gameOver = false;

        return this.getState();

    }


    // =================================================
    // DROP PIECE
    // =================================================

    dropPiece(column) {

        if (this.gameOver) {

            return {
                success: false,
                message: "Game over."
            };

        }


        if (
            column < 0 ||
            column >= COLS
        ) {

            return {
                success: false,
                message: "Invalid column."
            };

        }


        // Find lowest empty position

        let row = -1;

        for (
            let r = ROWS - 1;
            r >= 0;
            r--
        ) {

            if (
                this.board[r][column] === 0
            ) {

                row = r;

                break;

            }

        }


        // Column full

        if (row === -1) {

            return {
                success: false,
                message: "Column is full."
            };

        }


        // Place piece

        this.board[row][column] =
            this.currentPlayer;


        // Check winner

        if (
            this.checkWinner(
                row,
                column,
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

        if (this.isBoardFull()) {

            this.gameOver = true;

            this.winner = 0;

            return {

                success: true,

                draw: true,

                board:
                    this.getBoard()

            };

        }


        // Change player

        this.currentPlayer =
            this.currentPlayer === 1
                ? 2
                : 1;


        return {

            success: true,

            row,

            column,

            player:
                this.board[row][column],

            board:
                this.getBoard(),

            currentPlayer:
                this.currentPlayer

        };

    }


    // =================================================
    // CHECK WINNER
    // =================================================

    checkWinner(
        row,
        col,
        player
    ) {

        const directions = [

            [0, 1],   // Horizontal

            [1, 0],   // Vertical

            [1, 1],   // Diagonal

            [1, -1]   // Reverse diagonal

        ];


        for (
            const [dr, dc]
            of directions
        ) {

            let count = 1;


            count +=
                this.countDirection(
                    row,
                    col,
                    dr,
                    dc,
                    player
                );


            count +=
                this.countDirection(
                    row,
                    col,
                    -dr,
                    -dc,
                    player
                );


            if (count >= 4) {

                return true;

            }

        }


        return false;

    }


    // =================================================
    // COUNT CONNECTED PIECES
    // =================================================

    countDirection(
        row,
        col,
        dr,
        dc,
        player
    ) {

        let count = 0;


        let r =
            row + dr;

        let c =
            col + dc;


        while (

            r >= 0 &&
            r < ROWS &&
            c >= 0 &&
            c < COLS &&
            this.board[r][c] === player

        ) {

            count++;

            r += dr;

            c += dc;

        }


        return count;

    }


    // =================================================
    // BOARD FULL
    // =================================================

    isBoardFull() {

        return this.board[0]
            .every(
                cell => cell !== 0
            );

    }


    // =================================================
    // GET BOARD
    // =================================================

    getBoard() {

        return this.board.map(
            row => [...row]
        );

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
                this.mode

        };

    }


    // =================================================
    // VALID MOVES
    // =================================================

    getValidMoves() {

        const moves = [];


        for (
            let column = 0;
            column < COLS;
            column++
        ) {

            if (
                this.board[0][column] === 0
            ) {

                moves.push(column);

            }

        }


        return moves;

    }


    // =================================================
    // BOT MOVE
    // =================================================

    getBotMove() {

        const validMoves =
            this.getValidMoves();


        if (!validMoves.length) {

            return null;

        }


        // 1. Try winning move

        for (
            const column
            of validMoves
        ) {

            const row =
                this.getDropRow(
                    column
                );


            this.board[row][column] = 2;


            const win =
                this.checkWinner(
                    row,
                    column,
                    2
                );


            this.board[row][column] = 0;


            if (win) {

                return column;

            }

        }


        // 2. Block player

        for (
            const column
            of validMoves
        ) {

            const row =
                this.getDropRow(
                    column
                );


            this.board[row][column] = 1;


            const win =
                this.checkWinner(
                    row,
                    column,
                    1
                );


            this.board[row][column] = 0;


            if (win) {

                return column;

            }

        }


        // 3. Prefer center

        if (
            validMoves.includes(3)
        ) {

            return 3;

        }


        // 4. Random valid move

        return validMoves[
            Math.floor(
                Math.random() *
                validMoves.length
            )
        ];

    }


    // =================================================
    // GET DROP ROW
    // =================================================

    getDropRow(column) {

        for (
            let row = ROWS - 1;
            row >= 0;
            row--
        ) {

            if (
                this.board[row][column] === 0
            ) {

                return row;

            }

        }


        return -1;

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
                    "Game is over."

            };

        }


        if (
            this.currentPlayer !== 2
        ) {

            return {

                success: false,

                message:
                    "It is not bot's turn."

            };

        }


        const column =
            this.getBotMove();


        if (column === null) {

            return {

                success: false,

                message:
                    "No moves available."

            };

        }


        return this.dropPiece(
            column
        );

    }

}


// =====================================================
// CREATE CONNECT FOUR
// =====================================================

export function createConnectFour(
    mode = "bot"
) {

    return new ConnectFour(
        mode
    );

}


// =====================================================
// CONSTANTS
// =====================================================

export const CONNECT_FOUR_ROWS = 6;

export const CONNECT_FOUR_COLS = 7;