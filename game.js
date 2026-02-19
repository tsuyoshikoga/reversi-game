const BLACK = 1;
const WHITE = 2;
const EMPTY = 0;
const DIRECTIONS = [
  [-1, -1], [-1, 0], [-1, 1],
  [ 0, -1],          [ 0, 1],
  [ 1, -1], [ 1, 0], [ 1, 1],
];

let board = [];
let currentPlayer = BLACK;
let gameOver = false;
let animating = false;

function initBoard() {
  board = Array.from({ length: 8 }, () => Array(8).fill(EMPTY));
  board[3][3] = WHITE;
  board[3][4] = BLACK;
  board[4][3] = BLACK;
  board[4][4] = WHITE;
}

function inBounds(r, c) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

// Returns list of stones that would be flipped if `player` places at (r, c)
function getFlips(r, c, player) {
  if (board[r][c] !== EMPTY) return [];
  const opponent = player === BLACK ? WHITE : BLACK;
  const flips = [];

  for (const [dr, dc] of DIRECTIONS) {
    const line = [];
    let nr = r + dr;
    let nc = c + dc;
    while (inBounds(nr, nc) && board[nr][nc] === opponent) {
      line.push([nr, nc]);
      nr += dr;
      nc += dc;
    }
    if (line.length > 0 && inBounds(nr, nc) && board[nr][nc] === player) {
      flips.push(...line);
    }
  }
  return flips;
}

function getValidMoves(player) {
  const moves = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (getFlips(r, c, player).length > 0) {
        moves.push([r, c]);
      }
    }
  }
  return moves;
}

function placeStone(r, c) {
  if (gameOver || animating) return;
  const flips = getFlips(r, c, currentPlayer);
  if (flips.length === 0) return;

  animating = true;

  // Place the new stone immediately
  board[r][c] = currentPlayer;
  render();

  // Start flip animation on each flipped stone
  const boardEl = document.getElementById('board');
  const targetClass = currentPlayer === BLACK ? 'flipping-to-black' : 'flipping-to-white';
  for (const [fr, fc] of flips) {
    const stoneEl = boardEl.children[fr * 8 + fc].querySelector('.stone');
    if (stoneEl) stoneEl.classList.add(targetClass);
  }

  // At midpoint: update model so stone class matches new color
  setTimeout(() => {
    for (const [fr, fc] of flips) {
      board[fr][fc] = currentPlayer;
    }
  }, 500);

  // After animation: clean up and advance turn
  setTimeout(() => {
    animating = false;
    nextTurn();
  }, 1000);
}

function nextTurn() {
  const opponent = currentPlayer === BLACK ? WHITE : BLACK;

  if (getValidMoves(opponent).length > 0) {
    currentPlayer = opponent;
  } else if (getValidMoves(currentPlayer).length > 0) {
    // opponent has no moves; current player goes again
    showMessage(`${playerName(opponent)}はパスです`);
    setTimeout(() => {
      hideMessage();
      render();
    }, 1200);
    render();
    return;
  } else {
    // neither player can move
    endGame();
    render();
    return;
  }

  render();
}

function countStones() {
  let black = 0, white = 0;
  for (const row of board) {
    for (const cell of row) {
      if (cell === BLACK) black++;
      else if (cell === WHITE) white++;
    }
  }
  return { black, white };
}

function endGame() {
  gameOver = true;
  const { black, white } = countStones();
  let msg;
  if (black > white) msg = `黒の勝ち！ (${black} vs ${white})`;
  else if (white > black) msg = `白の勝ち！ (${white} vs ${black})`;
  else msg = `引き分け！ (${black} vs ${white})`;
  showMessage(msg);
}

function playerName(player) {
  return player === BLACK ? '黒' : '白';
}

function showMessage(text) {
  const el = document.getElementById('message');
  el.textContent = text;
  el.classList.remove('hidden');
}

function hideMessage() {
  document.getElementById('message').classList.add('hidden');
}

// ---------- Rendering ----------

function render() {
  renderBoard();
  renderScores();
  renderTurnIndicator();
}

function renderBoard() {
  const boardEl = document.getElementById('board');
  const validMoves = gameOver ? [] : getValidMoves(currentPlayer);
  const validSet = new Set(validMoves.map(([r, c]) => `${r},${c}`));

  boardEl.innerHTML = '';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      if (board[r][c] !== EMPTY) {
        const stone = document.createElement('span');
        stone.className = `stone ${board[r][c] === BLACK ? 'black' : 'white'}`;
        cell.appendChild(stone);
      } else if (validSet.has(`${r},${c}`)) {
        cell.classList.add('valid-move');
        cell.addEventListener('click', () => placeStone(r, c));
      }
      boardEl.appendChild(cell);
    }
  }
}

function renderScores() {
  const { black, white } = countStones();
  document.getElementById('black-score').textContent = black;
  document.getElementById('white-score').textContent = white;

  document.getElementById('black-score-box').classList.toggle('active', currentPlayer === BLACK && !gameOver);
  document.getElementById('white-score-box').classList.toggle('active', currentPlayer === WHITE && !gameOver);
}

function renderTurnIndicator() {
  const el = document.getElementById('turn-indicator');
  el.textContent = gameOver ? 'ゲーム終了' : `${playerName(currentPlayer)}のターン`;
}

// ---------- Init ----------

function startGame() {
  gameOver = false;
  currentPlayer = BLACK;
  initBoard();
  hideMessage();
  render();
}

document.getElementById('restart-btn').addEventListener('click', startGame);

startGame();
