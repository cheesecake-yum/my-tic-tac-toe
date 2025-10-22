// --- Game State Variables ---
let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let isGameActive = true;
let gameMode = null; // 'pvp' for Player vs Player, 'pvc' for Player vs Computer

// --- DOM Element References ---
const cells = document.querySelectorAll('.cell');
const statusDisplay = document.getElementById('status');
const resetButton = document.getElementById('reset-button');
const currentPlayerSpan = document.getElementById('current-player');
const currentPlayerText = document.getElementById('current-player-text'); // For "Player" or "Computer"
const modeSelectionScreen = document.getElementById('mode-selection');
const gameContainer = document.getElementById('game-container');
const playerVsPlayerBtn = document.getElementById('player-vs-player');
const playerVsComputerBtn = document.getElementById('player-vs-computer');

// --- Winning Combinations (Indices of the board array) ---
const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

// --- Game Mode Selection Handlers ---
playerVsPlayerBtn.addEventListener('click', () => startGame('pvp'));
playerVsComputerBtn.addEventListener('click', () => startGame('pvc'));

function startGame(mode) {
    gameMode = mode;
    modeSelectionScreen.classList.add('hidden'); // Hide mode selection
    gameContainer.classList.remove('hidden');    // Show game board
    resetGame(); // Start a new game with chosen mode
}

// --- Core Game Functions ---

function handleCellPlayed(clickedCell, clickedCellIndex) {
    board[clickedCellIndex] = currentPlayer;
    clickedCell.innerHTML = currentPlayer;
    clickedCell.classList.add(currentPlayer);
}

function handleResultValidation() {
    let roundWon = false;
    let winningCombo = [];

    for (let i = 0; i < winningConditions.length; i++) {
        const winCondition = winningConditions[i];
        let a = board[winCondition[0]];
        let b = board[winCondition[1]];
        let c = board[winCondition[2]];

        if (a === '' || b === '' || c === '') {
            continue;
        }

        if (a === b && b === c) {
            roundWon = true;
            winningCombo = winCondition;
            break;
        }
    }

    if (roundWon) {
        isGameActive = false;
        winningCombo.forEach(index => {
            cells[index].classList.add('winning-cell');
        });
        // Custom win message
        if (gameMode === 'pvc' && currentPlayer === 'O') { // Computer won
            statusDisplay.textContent = 'You lose! Try again!';
        } else { // Player X won in PvP or Player X/O won in PvP
            statusDisplay.textContent = 'You won!';
        }
        return;
    }

    let roundDraw = !board.includes('');
    if (roundDraw) {
        isGameActive = false;
        statusDisplay.textContent = 'It\'s a draw!';
        return;
    }

    handlePlayerChange();
}

function handlePlayerChange() {
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    currentPlayerSpan.textContent = currentPlayer;

    if (gameMode === 'pvc' && currentPlayer === 'O') {
        currentPlayerText.textContent = 'Computer';
        statusDisplay.innerHTML = `Computer's Turn`;
        // Make computer move after a short delay for better UX
        setTimeout(handleComputerMove, 500); 
    } else {
        currentPlayerText.textContent = 'Player';
        statusDisplay.innerHTML = `<span id="current-player-text">Player</span> <span id="current-player">${currentPlayer}</span>'s Turn`;
    }
}

function handleCellClick(event) {
    const clickedCell = event.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (board[clickedCellIndex] !== '' || !isGameActive) {
        return;
    }

    // If it's Player vs Computer mode, and it's the computer's turn,
    // prevent human player from clicking.
    if (gameMode === 'pvc' && currentPlayer === 'O') {
        return;
    }

    handleCellPlayed(clickedCell, clickedCellIndex);
    handleResultValidation();
}

function resetGame() {
    isGameActive = true;
    currentPlayer = 'X';
    board = ['', '', '', '', '', '', '', '', ''];

    // Update status display based on current player (X is always first)
    currentPlayerText.textContent = 'Player';
    currentPlayerSpan.textContent = 'X';
    statusDisplay.innerHTML = `<span id="current-player-text">Player</span> <span id="current-player">X</span>'s Turn`;
    
    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('X', 'O', 'winning-cell');
    });
}

function goToModeSelection() {
    gameContainer.classList.add('hidden');
    modeSelectionScreen.classList.remove('hidden');
    resetGame(); // Reset game state before going back to selection
}

// --- Computer AI Logic (Simple Strategy) ---
function handleComputerMove() {
    if (!isGameActive || currentPlayer !== 'O') {
        return;
    }

    let bestMove = -1;

    // 1. Check if computer can win
    for (let i = 0; i < board.length; i++) {
        if (board[i] === '') {
            board[i] = 'O'; // Try this move
            if (checkWin(board, 'O')) {
                bestMove = i;
                board[i] = ''; // Undo
                break;
            }
            board[i] = ''; // Undo
        }
    }

    // 2. Check if player X can win next, and block them
    if (bestMove === -1) {
        for (let i = 0; i < board.length; i++) {
            if (board[i] === '') {
                board[i] = 'X'; // Try to see if X would win
                if (checkWin(board, 'X')) {
                    bestMove = i;
                    board[i] = ''; // Undo
                    break;
                }
                board[i] = ''; // Undo
            }
        }
    }

    // 3. Take the center if available
    if (bestMove === -1 && board[4] === '') {
        bestMove = 4;
    }

    // 4. Take a corner if available
    if (bestMove === -1) {
        const corners = [0, 2, 6, 8];
        for (let i = 0; i < corners.length; i++) {
            if (board[corners[i]] === '') {
                bestMove = corners[i];
                break;
            }
        }
    }

    // 5. Take any available side
    if (bestMove === -1) {
        const sides = [1, 3, 5, 7];
        for (let i = 0; i < sides.length; i++) {
            if (board[sides[i]] === '') {
                bestMove = sides[i];
                break;
            }
        }
    }

    // If a valid move was found, execute it
    if (bestMove !== -1) {
        const cellToClick = cells[bestMove];
        handleCellPlayed(cellToClick, bestMove);
        handleResultValidation();
    }
}

// Helper function to check for a win given a temporary board state and player
function checkWin(currentBoard, player) {
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (currentBoard[a] === player && currentBoard[b] === player && currentBoard[c] === player) {
            return true;
        }
    }
    return false;
}


// --- Event Listeners ---
cells.forEach(cell => cell.addEventListener('click', handleCellClick));
// Change reset button to go back to mode selection
resetButton.addEventListener('click', goToModeSelection);