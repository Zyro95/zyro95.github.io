// Local convenience layer: once the player is actually in the world, apply the
// requested starting state through the game's own chat commands. Everything here
// is our own code on top of the frozen build; it never parses game state.
(() => {
  'use strict';
  if (window.__florrAuto) return;
  window.__florrAuto = true;

  const COMMANDS = ['/levelup 200', '/give 100000'];
  const log = [];
  const bar = document.createElement('div');
  bar.id = 'florr-auto-status';
  bar.style.cssText =
    'position:fixed;z-index:99;left:8px;bottom:56px;max-width:70vw;padding:6px 9px;' +
    'border-radius:6px;background:rgba(0,0,0,.72);color:#8ee08e;' +
    'font:600 12px/1.4 monospace;white-space:pre-wrap;pointer-events:none;display:none';
  const note = (text) => {
    log.push(text);
    bar.textContent = log.slice(-4).join('\n');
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

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  let started = false;
  const tick = async () => {
    if (started) return;
    const api = window.__worldOffline;
    const sockets = (() => {
      try {
        return api && typeof api.sockets === 'function' ? api.sockets() : 0;
      } catch {
        return 0;
      }
    })();
    if (!sockets) {
      setTimeout(tick, 500);
      return;
    }
    started = true;
    note('in-world, applying');
    for (const command of COMMANDS) {
      openChat();
      await wait(400);
      if (!input()) {
        note('no input, retry ' + command);
        openChat();
        await wait(500);
      }
      const ok = submit(command);
      note((ok ? 'sent ' : 'FAILED ') + command);
      await wait(1200);
      openChat();
      await wait(200);
      key(document, 'Escape', 'Escape', 27);
      await wait(400);
    }
    note('done');
  };

  const boot = () => {
    document.body.appendChild(bar);
    setTimeout(tick, 1500);
  };

  if (document.readyState === 'complete') boot();
  else window.addEventListener('load', boot);
})();
