// Local convenience layer: apply the requested starting state through the game's
// own chat commands once the player is actually in the world. The browser socket
// opens at page load, so "in world" is detected by the chat input element that
// only exists after the world handshake completes.
(() => {
  'use strict';
  if (window.__florrAuto) return;
  window.__florrAuto = true;

  const COMMANDS = ['/levelup 200', '/give 100000'];
  const MAX_TRIES = 90; // ~2.5 min of retrying
  const lines = [];
  const bar = document.createElement('div');
  bar.style.cssText =
    'position:fixed;z-index:99;left:8px;bottom:56px;max-width:70vw;padding:6px 9px;' +
    'border-radius:6px;background:rgba(0,0,0,.75);color:#8ee08e;' +
    'font:600 12px/1.4 monospace;white-space:pre-wrap;pointer-events:none;display:none';
  const note = (text) => {
    lines.push(text);
    bar.textContent = lines.slice(-5).join('\n');
    bar.style.display = 'block';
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

  const input = () => document.querySelector('.textInput');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  function openChat() {
    key(document, 'Enter', 'Enter', 13);
    key(window, 'Enter', 'Enter', 13);
  }

  function submit(text) {
    const el = input();
    if (!el) return false;
    el.focus();
    el.value = text;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    key(el, 'Enter', 'Enter', 13);
    key(document, 'Enter', 'Enter', 13);
    return true;
  }

  let index = 0;
  let tries = 0;

  async function tick() {
    if (index >= COMMANDS.length) return;
    tries += 1;
    openChat();
    await wait(350);
    if (!input()) {
      if (tries % 10 === 0) note('waiting for world (' + tries + ')');
      if (tries > MAX_TRIES) {
        note('gave up: no chat input');
        return;
      }
      setTimeout(tick, 1500);
      return;
    }
    const command = COMMANDS[index];
    const ok = submit(command);
    index += 1;
    note((ok ? 'sent ' : 'FAILED ') + command);
    await wait(1500);
    key(document, 'Escape', 'Escape', 27);
    await wait(600);
    setTimeout(tick, 400);
  }

  const boot = () => {
    document.body.appendChild(bar);
    setTimeout(tick, 2000);
  };

  if (document.readyState === 'complete') boot();
  else window.addEventListener('load', boot);
})();
