// Local convenience layer: apply the requested starting state through the game's
// own chat commands once the player is actually in the world.
(() => {
  'use strict';
  if (window.__florrAuto) return;
  window.__florrAuto = true;

  // Commands can be overridden from the URL hash, e.g. #cmd=%2Fhelp
  const fromHash = (() => {
    try {
      const raw = new URLSearchParams(location.hash.slice(1)).get('cmd');
      return raw ? decodeURIComponent(raw).split('|').filter(Boolean) : null;
    } catch {
      return null;
    }
  })();
  const COMMANDS = fromHash || ['/levelup 200', '/give 100000'];
  const state = { index: 0, tries: 0, t0: performance.now() };

  const bar = document.createElement('div');
  bar.style.cssText =
    'position:fixed;z-index:99;left:8px;bottom:56px;max-width:70vw;padding:6px 9px;' +
    'border-radius:6px;background:rgba(0,0,0,.75);color:#8ee08e;' +
    'font:600 12px/1.4 monospace;white-space:pre-wrap;pointer-events:none';
  const lines = [];
  const note = (text) => {
    lines.push(text);
    if (lines.length > 6) lines.shift();
    bar.textContent = lines.join('\n');
  };

  const key = (target, k, code, keyCode) =>
    target.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: k,
        code,
        keyCode,
        which: keyCode,
        bubbles: true,
        cancelable: true,
        view: window,
      }),
    );

  const inputs = () => document.querySelectorAll('input, textarea').length;
  const chatInput = () => document.querySelector('.textInput');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  function openChat() {
    key(document, 'Enter', 'Enter', 13);
    key(window, 'Enter', 'Enter', 13);
    key(document.body, 'Enter', 'Enter', 13);
  }

  function submit(text) {
    const el = chatInput();
    if (!el) return false;
    el.focus();
    el.value = text;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    key(el, 'Enter', 'Enter', 13);
    key(document, 'Enter', 'Enter', 13);
    return true;
  }

  async function tick() {
    state.tries += 1;
    const seconds = Math.round((performance.now() - state.t0) / 1000);
    bar.textContent =
      `t=${seconds}s try=${state.tries} inputs=${inputs()} in=${state.index}/${COMMANDS.length}\n` +
      lines.slice(-4).join('\n');

    if (state.index >= COMMANDS.length) return;

    openChat();
    await wait(300);
    if (!chatInput()) {
      note('no chat input yet');
      if (state.tries < 600) setTimeout(tick, 1200);
      return;
    }
    const command = COMMANDS[state.index];
    note((submit(command) ? 'sent ' : 'FAILED ') + command);
    state.index += 1;
    await wait(1500);
    key(document, 'Escape', 'Escape', 27);
    await wait(500);
    setTimeout(tick, 300);
  }

  const boot = () => {
    document.body.appendChild(bar);
    note('armed');
    setTimeout(tick, 1500);
  };

  if (document.readyState === 'complete') boot();
  else window.addEventListener('load', boot);
})();
