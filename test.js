// Run with: node test.js
// All tests will FAIL until game.js is implemented.

const { pack, slideRow, move, isGameOver } = require('./game.js');

let passed = 0;
let failed = 0;

function assert(description, actual, expected) {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  if (pass) {
    console.log('PASS: ' + description);
    passed++;
  } else {
    console.log('FAIL: ' + description);
    console.log('  expected:', JSON.stringify(expected));
    console.log('  got:     ', JSON.stringify(actual));a
    failed++;
  }
}

// ---------------------------------------------------------------------------
// pack()
// ---------------------------------------------------------------------------
console.log('\n--- pack() ---');
assert('zeros in middle',        pack([0,2,0,4]),    [2,4,0,0]);
assert('zeros at start',         pack([0,0,2,2]),    [2,2,0,0]);
assert('single value at end',    pack([0,0,0,4]),    [4,0,0,0]);
assert('no zeros',               pack([2,4,8,16]),   [2,4,8,16]);
assert('all zeros',              pack([0,0,0,0]),    [0,0,0,0]);

// ---------------------------------------------------------------------------
// slideRow() — returns { row, score }
// ---------------------------------------------------------------------------
console.log('\n--- slideRow() ---');
assert('basic merge',            slideRow([2,2,0,0]).row,   [4,0,0,0]);
assert('basic merge score',      slideRow([2,2,0,0]).score, 4);

assert('merge with trailing',    slideRow([2,2,4,0]).row,   [4,4,0,0]);
assert('merge with trailing sc', slideRow([2,2,4,0]).score, 4);

assert('leading zero then merge',slideRow([0,2,2,4]).row,   [4,4,0,0]);
assert('leading zero score',     slideRow([0,2,2,4]).score, 4);

assert('all same — no dbl merge',slideRow([2,2,2,2]).row,   [4,4,0,0]);
assert('all same score',         slideRow([2,2,2,2]).score, 8);

assert('no merges',              slideRow([2,4,8,16]).row,  [2,4,8,16]);
assert('no merges score',        slideRow([2,4,8,16]).score,0);

assert('zeros then pair',        slideRow([0,0,2,2]).row,   [4,0,0,0]);
assert('zeros then pair score',  slideRow([0,0,2,2]).score, 4);

assert('four same fours',        slideRow([4,4,4,4]).row,   [8,8,0,0]);
assert('four same fours score',  slideRow([4,4,4,4]).score, 16);

assert('two pairs',              slideRow([2,2,4,4]).row,   [4,8,0,0]);
assert('two pairs score',        slideRow([2,2,4,4]).score, 12);

// ---------------------------------------------------------------------------
// move() — returns { grid, changed, score }
// grid arg is always a fresh 4x4 array; move() must not mutate it
// ---------------------------------------------------------------------------
console.log('\n--- move() ---');

const emptyRows = [[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];

// LEFT
const leftResult = move([[2,2,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]], 'LEFT');
assert('LEFT merge row 0',    leftResult.grid[0], [4,0,0,0]);
assert('LEFT unchanged rows', leftResult.grid[1], [0,0,0,0]);
assert('LEFT changed=true',   leftResult.changed, true);
assert('LEFT score',          leftResult.score,   4);

// RIGHT
const rightResult = move([[0,0,2,2],[0,0,0,0],[0,0,0,0],[0,0,0,0]], 'RIGHT');
assert('RIGHT merge row 0',   rightResult.grid[0], [0,0,0,4]);
assert('RIGHT changed=true',  rightResult.changed, true);
assert('RIGHT score',         rightResult.score,   4);

// UP — column 0 has [2,2,0,0], should merge to [4,0,0,0]
const upGrid = [[2,0,0,0],[2,0,0,0],[0,0,0,0],[0,0,0,0]];
const upResult = move(upGrid, 'UP');
assert('UP merge col 0',      upResult.grid[0][0], 4);
assert('UP row 1 col 0 = 0',  upResult.grid[1][0], 0);
assert('UP changed=true',     upResult.changed, true);
assert('UP score',            upResult.score, 4);

// DOWN — column 0 has [0,0,2,2], should merge to bottom → [0,0,0,4]
const downGrid = [[0,0,0,0],[0,0,0,0],[2,0,0,0],[2,0,0,0]];
const downResult = move(downGrid, 'DOWN');
assert('DOWN merge col 0',    downResult.grid[3][0], 4);
assert('DOWN row 2 col 0 =0', downResult.grid[2][0], 0);
assert('DOWN changed=true',   downResult.changed, true);
assert('DOWN score',          downResult.score, 4);

// No change
const noChangeGrid = [[2,4,8,16],[16,8,4,2],[2,4,8,16],[16,8,4,2]];
const noChangeResult = move(noChangeGrid, 'LEFT');
assert('no change returns false', noChangeResult.changed, false);
assert('no change score = 0',     noChangeResult.score,   0);

// ---------------------------------------------------------------------------
// isGameOver()
// ---------------------------------------------------------------------------
console.log('\n--- isGameOver() ---');

const fullNoMerge = [
  [2,  4,  2,  4],
  [4,  2,  4,  2],
  [2,  4,  2,  4],
  [4,  2,  4,  2],
];
assert('full board, no merges → game over', isGameOver(fullNoMerge), true);

const fullHorizMerge = [
  [2,  2,  4,  8],
  [4,  8, 16, 32],
  [2,  4,  8, 16],
  [4,  8, 16, 32],
];
assert('full board, horiz merge available → not over', isGameOver(fullHorizMerge), false);

const fullVertMerge = [
  [2,  4,  8, 16],
  [2,  8, 16, 32],
  [4,  2,  4,  8],
  [8,  4,  8, 16],
];
assert('full board, vert merge available → not over', isGameOver(fullVertMerge), false);

const hasEmpty = [
  [2,4,8,16],
  [0,0,0,0],
  [2,4,8,16],
  [2,4,8,16],
];
assert('board has empty cells → not over', isGameOver(hasEmpty), false);

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------
console.log('\n' + '='.repeat(40));
console.log(`Results: ${passed} passed, ${failed} failed`);
if (failed === 0) console.log('All tests passed!');
