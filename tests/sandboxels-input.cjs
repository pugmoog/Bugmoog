const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../games/sandboxels/index.html'), 'utf8');
let rect = { left: 10, top: 20, width: 600, height: 400 };
const state = vm.createContext({
  canvas: { getBoundingClientRect: () => rect },
  width: 99, height: 79, mousePos: { x: 5, y: 6 }, lastPos: { x: 4, y: 5 },
  mouseIsDown: true, updateStats() {}, shaping: 0, placingImage: null,
  mouseAction() { throw Error('An invalid input must not paint'); },
});
vm.runInContext(source.slice(source.indexOf('function getMousePos('), source.indexOf('function mouseAction(')), state);
const event = { clientX: 310, clientY: 220 };
assert.deepEqual({ ...state.getMousePos(state.canvas, event) }, { x: 50, y: 40 });
rect = { ...rect, width: 0, height: 0 };
assert.equal(state.getMousePos(state.canvas, event), null);
assert.equal(state.updateMousePos(event), false);
assert.equal(state.mouseIsDown, false);
state.mouseMove(event);
assert.deepEqual({ ...state.mousePos }, { x: 5, y: 6 });
rect = { ...rect, width: 600, height: 400 };
assert.equal(state.getMousePos(state.canvas, { ...event, clientX: NaN }), null);
assert.equal(state.getMousePos(state.canvas, { touches: [], preventDefault() {} }), null);
state.mousePos = { x: Infinity, y: -Infinity };
assert.equal(state.updateMousePos(event), true);
assert.deepEqual({ ...state.lastPos }, { x: 50, y: 40 });
assert.deepEqual({ ...state.mousePos }, { x: 50, y: 40 });
vm.runInContext(source.slice(source.indexOf('function lineCoords('), source.indexOf('function rectCoords(')), state);
assert.equal(state.lineCoords(Infinity, 0, 2, 2).length, 0);
assert.equal(state.lineCoords(0, NaN, 2, 2).length, 0);

// The packaged standalone build must remain drawable inside GitHub Pages frames.
const condition = source.match(/\n\tif \((!standalone && location\.ancestorOrigins[^\n]+)\) \{/);
assert(condition, 'The upstream embed restriction must exclude standalone mode');
state.location = { ancestorOrigins: ['https://pugmoog.github.io'], hostname: 'pugmoog.github.io' };
state.standaloneType = 'web';
state.standalone = true;
assert.equal(vm.runInContext(condition[1], state), false);
state.standalone = false;
assert.equal(vm.runInContext(condition[1], state), true);
console.log('Sandboxels: standalone embedding, invalid-coordinate rejection and recovery passed.');
