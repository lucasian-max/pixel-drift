import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks, stripTypeScriptTypes } from 'node:module';
import test from 'node:test';

const pixelUiUrl = new URL('../src/pixelui.ts', import.meta.url);
const hooks = registerHooks({
  resolve(specifier, context, next) {
    return next(specifier.startsWith('.') && !/\.[cm]?[jt]s$/.test(specifier)
      ? `${specifier}.ts` : specifier, context);
  },
  load(url, context, next) {
    if (url !== pixelUiUrl.href) return next(url, context);
    const source = stripTypeScriptTypes(readFileSync(pixelUiUrl, 'utf8'), { mode: 'transform' });
    return { format: 'module', shortCircuit: true, source };
  },
});
const { PixelUI } = await import(pixelUiUrl.href);
hooks.deregister();

function drawBoard(w, h, coastRows, page) {
  const text = new Map();
  const ui = Object.assign(Object.create(PixelUI.prototype), {
    w, h, buttons: [],
    ctx: {
      fillRect() {},
      measureText(s) { return { width: s.length * 5 }; },
      fillText(s, x, y) { text.set(s, { top: y, bottom: y + Number(/(\d+)px/.exec(this.font)[1]) }); },
    },
  });
  ui.drawFullBoard({
    fullBoard: {
      maps: [{ id: 'coast', rows: coastRows }, { id: 'sakura', rows: [] }],
      page, scroll: 0, me: '',
    },
  });
  const close = ui.buttons.find(({ id }) => id === 'fullboard-close');
  const hint = text.get('A D FLIP · WHEEL SCROLLS · L CLOSES');
  return { text, close, footerTop: Math.min(close.y, hint.top) };
}

for (const [w, h] of [[375, 560], [1280, 720]]) {
  test(`empty full leaderboard text clears the footer at ${w}x${h}`, () => {
    const { text, footerTop } = drawBoard(w, h, [], 1);
    const title = text.get('NO TIMES YET');
    const subtitle = text.get('BE THE FIRST');
    assert.ok(title.bottom < subtitle.top);
    assert.ok(subtitle.bottom < footerTop);
  });
}

test('switching from an empty page to a short populated page keeps the footer in place', () => {
  const rows = [
    { rank: 1, username: 'RacerOne', ms: 42310 },
    { rank: 2, username: 'RacerTwo', ms: 43160 },
  ];
  const empty = drawBoard(375, 560, rows, 1);
  const populated = drawBoard(375, 560, rows, 0);
  assert.ok(empty.text.get('BE THE FIRST').bottom < empty.footerTop);
  assert.deepEqual(populated.close, empty.close);
  assert.ok(populated.text.has('RACERONE'));
  assert.ok(populated.text.get('RACERTWO').bottom < populated.footerTop);
});
