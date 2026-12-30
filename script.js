const gameBoard = (() => {
    let board = Array(9).fill(null);

    const getBoard = () => [...board];

    const placeMarker = (index, marker) => {
        if (index < 0 || index > 8 || board[index] !== null) return false;
        board[index] = marker;
        return true;
    };

    const reset = () => {
        board = Array(9).fill(null);
    };

    return { getBoard, placeMarker, reset };
})();

const createPlayer = (name, marker) => ({
    name,
    marker
});

const gameController = (() => {
    const players = [
        createPlayer('Player 1', 'X'),
        createPlayer('Player 2', 'O')
    ];

    let activePlayer = players[0];
    let gameOver = false;

    const WINNING_LINES = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    const getActivePlayer = () => activePlayer;

    const checkWinner = (board) => {
        for (const [a, b, c] of WINNING_LINES) {
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return board[a];
            }
        }
        return null;
    };

    const isTie = (board) => board.every((cell) => cell !== null);

    const printBoard = () => {
        const b = gameBoard.getBoard().map((cell) => cell ?? ' ');
        console.log(`${b[0]} | ${b[1]} | ${b[2]}`);
        console.log('--+---+--');
        console.log(`${b[3]} | ${b[4]} | ${b[5]}`);
        console.log('--+---+--');
        console.log(`${b[6]} | ${b[7]} | ${b[8]}`);
    };

    const playRound = (index) => {
        if (gameOver) return { status: 'Game over', winner: null };

        const placed = gameBoard.placeMarker(index, activePlayer.marker);
        if (!placed) return { status: 'Invalid', winner: null };

        const board = gameBoard.getBoard();
        const winner = checkWinner(board);

        if (winner) {
            gameOver = true;
            printBoard();
            return { status: 'Win', winner: activePlayer.name };
        }

        if (isTie(board)) {
            gameOver = true;
            printBoard();
            return { status: 'Tie', winner: null };
        }

        activePlayer = activePlayer === players[0] ? players[1] : players[0];
        printBoard();
        return { status: 'Continue', nextPlayer: activePlayer.name };
    };

    const resetGame = () => {
        gameBoard.reset();
        activePlayer = players[0];
        gameOver = false;
    };

    return { playRound, resetGame, getActivePlayer, printBoard };
})();

const displayController = (() => {
    const boardEl = document.getElementById('board');
    const statusEl = document.getElementById('status');
    const restartBtn = document.getElementById('restart-btn');

    const render = () => {
        const board = gameBoard.getBoard();
        boardEl.innerHTML = '';

        board.forEach((cell, index) => {
            const cellBtn = document.createElement('button');
            cellBtn.type = 'button';
            cellBtn.classList.add('cell');
            cellBtn.dataset.index = index;
            cellBtn.textContent = cell ?? '';

            if (cell === "X") cellBtn.classList.add('marker-x');
            if (cell === "O") cellBtn.classList.add('marker-o');
            if (cell !== null) cellBtn.disabled = true;
            
            boardEl.appendChild(cellBtn);
        });
    };

    const updateStatus = (result) => {
        if (!result) {
            const player = gameController.getActivePlayer();
            statusEl.textContent = `${player.name}'s turn (${player.marker})`;
            return;
        }

        if (result.status === 'Win') {
            statusEl.textContent = `${result.winner} wins!`;
        } else if (result.status === 'Tie') {
            statusEl.textContent = "It's a tie!";
        } else if (result.status === 'Invalid') {
            statusEl.textContent = 'Invalid move. Try again.';
        } else if (result.status === 'Game over') {
            statusEl.textContent = 'Game over.';
        } else {
            const player = gameController.getActivePlayer();
            statusEl.textContent = `${player.name}'s turn (${player.marker})`;
        }
    };

    const disableRemainingCells = () => {
        boardEl.querySelectorAll('.cell').forEach((btn) => {
            btn.disabled = true;
        });
    };

    const addBoardListener = () => {
        boardEl.addEventListener('click', (e) => {
            const cellBtn = e.target.closest('.cell');
            if (!cellBtn) return;

            const index = Number(cellBtn.dataset.index);
            const result = gameController.playRound(index);

            if (result.status === 'Invalid' || result.status === 'Game over') {
                updateStatus(result);
                return;
            }

            render();
            updateStatus(result);

            if (result.status === 'Win' || result.status === 'Tie') {
                disableRemainingCells();
            }
        });
    };

    restartBtn.addEventListener('click', () => {
        gameController.resetGame();
        render();
        updateStatus();
    });

    addBoardListener();
    render();
    updateStatus();
})();

