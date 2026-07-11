function pack(row) {
  const result = [0, 0, 0, 0];
  let pos = 0;
  for (let i = 0; i < 4; i++) {
    if (row[i] !== 0) result[pos++] = row[i];
  }
  return result;
}

function slideRow(row) {
  row = pack(row);
  let score = 0;
  for (let i = 0; i < 3; i++) {
    if (row[i] !== 0 && row[i] === row[i + 1]) {
      row[i] *= 2;
      row[i + 1] = 0;
      score += row[i];
      i++;
    }
  }
  return { row: pack(row), score };
}

function addRandomTile(grid) {
  const empty = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      if (grid[r][c] === 0) empty.push([r, c]);
  if (empty.length === 0) return;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  grid[r][c] = Math.random() < 0.9 ? 2 : 4;
}

function move(grid, direction) {
  const newGrid = [[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];
  let totalScore = 0;

  if (direction === 'LEFT') {
    for (let r = 0; r < 4; r++) {
      const result = slideRow([grid[r][0], grid[r][1], grid[r][2], grid[r][3]]);
      newGrid[r] = result.row;
      totalScore += result.score;
    }
  } else if (direction === 'RIGHT') {
    for (let r = 0; r < 4; r++) {
      const result = slideRow([grid[r][3], grid[r][2], grid[r][1], grid[r][0]]);
      newGrid[r] = [result.row[3], result.row[2], result.row[1], result.row[0]];
      totalScore += result.score;
    }
  } else if (direction === 'UP') {
    for (let c = 0; c < 4; c++) {
      const result = slideRow([grid[0][c], grid[1][c], grid[2][c], grid[3][c]]);
      for (let r = 0; r < 4; r++) newGrid[r][c] = result.row[r];
      totalScore += result.score;
    }
  } else if (direction === 'DOWN') {
    for (let c = 0; c < 4; c++) {
      const result = slideRow([grid[3][c], grid[2][c], grid[1][c], grid[0][c]]);
      for (let r = 0; r < 4; r++) newGrid[3 - r][c] = result.row[r];
      totalScore += result.score;
    }
  }

  const changed = JSON.stringify(newGrid) !== JSON.stringify(grid);
  return { grid: newGrid, changed, score: totalScore };
}

function isGameOver(grid) {
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      if (grid[r][c] === 0) return false;

  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++) {
      if (c < 3 && grid[r][c] === grid[r][c + 1]) return false;
      if (r < 3 && grid[r][c] === grid[r + 1][c]) return false;
    }

  return true;
}

function render(grid, score) {
  document.getElementById('score').textContent = 'Score: ' + score;

  const container = document.getElementById('grid');
  container.innerHTML = '';

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const cell = document.createElement('div');
      const val = grid[r][c];
      if (val !== 0) {
        cell.textContent = val;
        cell.setAttribute('data-value', val);
      }
      container.appendChild(cell);
    }
  }
}

if (typeof document !== 'undefined') {
  let grid = [
    [0,0,0,0],
    [0,0,0,0],
    [0,0,0,0],
    [0,0,0,0]
  ];
  let score = 0;
  let prev = null;

  addRandomTile(grid);
  addRandomTile(grid);
  render(grid, score);

  let touchStartX = 0;
  let touchStartY = 0;

  document.addEventListener('touchstart', function(e) {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  });

  document.addEventListener('touchmove', function(e) {
    e.preventDefault();
  }, { passive: false });

  document.addEventListener('touchend', function(e) {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;

    if (Math.abs(dx) < 30 && Math.abs(dy) < 30) return;

    let direction;
    if (Math.abs(dx) > Math.abs(dy)) {
      direction = dx < 0 ? 'LEFT' : 'RIGHT';
    } else {
      direction = dy < 0 ? 'UP' : 'DOWN';
    }

    const result = move(grid, direction);
    if (!result.changed) return;

    prev = { grid: grid.map(r => [...r]), score };
    grid = result.grid;
    score += result.score;
    addRandomTile(grid);
    render(grid, score);

    if (isGameOver(grid)) {
      document.getElementById('message').textContent = 'Game Over!';
    }
  });

  document.addEventListener('keydown', function(e) {
    let direction = null;

    if (e.key === 'ArrowLeft'  || e.key === 'a') direction = 'LEFT';
    if (e.key === 'ArrowRight' || e.key === 'd') direction = 'RIGHT';
    if (e.key === 'ArrowUp'    || e.key === 'w') direction = 'UP';
    if (e.key === 'ArrowDown'  || e.key === 's') direction = 'DOWN';

    if (direction === null) return;

    const result = move(grid, direction);

    if (!result.changed) return;

    prev = { grid: grid.map(r => [...r]), score };
    grid = result.grid;
    score += result.score;
    addRandomTile(grid);
    render(grid, score);

    if (isGameOver(grid)) {
      document.getElementById('message').textContent = 'Game Over!';
    }
  });

  document.getElementById('undo').addEventListener('click', function() {
    if (!prev) return;
    grid = prev.grid;
    score = prev.score;
    prev = null;
    document.getElementById('message').textContent = '';
    render(grid, score);
  });

  document.getElementById('reset').addEventListener('click', function() {
    grid = [[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];
    score = 0;
    prev = null;
    addRandomTile(grid);
    addRandomTile(grid);
    document.getElementById('message').textContent = '';
    render(grid, score);
  });
}

if (typeof module !== 'undefined') module.exports = { pack, slideRow, move, isGameOver };
