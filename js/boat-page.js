(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const sketch = $('#boatSketch');
  const sketchStatus = $('#boatSketchStatus');
  const pinStatus = $('#boatPinStatus');
  const copyButton = $('#boatCopy');
  const storageKey = 'bit-by-bit-boat-pins';
  let starterCode = '';
  let pins = { sig1: '7', sig2: '8', sig3: '9', sig4: '10' };

  function readStarterPins(source) {
    const result = {};
    for (let n = 1; n <= 4; n++) {
      const match = source.match(new RegExp(`\\b(?:int|byte|uint8_t)\\s+sig${n}\\s*=\\s*([^;]+);`));
      result[`sig${n}`] = match && /^(?:[0-9]|10)$/.test(match[1].trim()) ? match[1].trim() : String(6 + n);
    }
    return result;
  }

  function safePins(candidate, defaults) {
    const result = {}, used = new Set();
    for (let n = 1; n <= 4; n++) {
      const signal = `sig${n}`;
      let value = String(candidate[signal] ?? defaults[signal]);
      if (!/^(?:[0-9]|10)$/.test(value) || used.has(value)) value = defaults[signal];
      if (used.has(value)) value = Array.from({ length: 11 }, (_, i) => String(i)).find(pin => !used.has(pin));
      result[signal] = value;
      used.add(value);
    }
    return result;
  }

  function codeWithPins() {
    let result = starterCode;
    for (let n = 1; n <= 4; n++) {
      const signal = `sig${n}`;
      const declaration = new RegExp(`(\\b(?:int|byte|uint8_t)\\s+${signal}\\s*=\\s*)[^;]+;`);
      result = result.replace(declaration, (_match, prefix) => `${prefix}${pins[signal]};`);
    }
    return result;
  }

  function renderPins() {
    const options = Array.from({ length: 11 }, (_, i) => String(i));
    for (let n = 1; n <= 4; n++) {
      const signal = `sig${n}`;
      const select = $(`#boatPinSig${n}`);
      select.innerHTML = options.map(pin => `<option value="${pin}">${pin}</option>`).join('');
      select.value = pins[signal];
      select.onchange = () => {
        const chosen = select.value;
        if (Object.entries(pins).some(([other, value]) => other !== signal && value === chosen)) {
          pinStatus.textContent = 'Each signal needs a different pin. Choose another number.';
          renderPins();
          return;
        }
        pins[signal] = chosen;
        try { localStorage.setItem(storageKey, JSON.stringify(pins)); } catch (_) {}
        pinStatus.textContent = 'Pin selections updated the sketch below.';
        renderPins();
        sketch.textContent = codeWithPins();
      };
    }
    for (let n = 1; n <= 4; n++) {
      const signal = `sig${n}`;
      const select = $(`#boatPinSig${n}`);
      for (const option of select.options) {
        option.disabled = Object.entries(pins).some(([other, value]) => other !== signal && value === option.value);
      }
    }
  }

  async function loadStarterCode() {
    try {
      const response = await fetch('../special-commands/Boat%20Starter%20Code.txt', { cache: 'no-store' });
      if (!response.ok) throw new Error('Could not load the boat starter code.');
      starterCode = await response.text();
      const defaults = readStarterPins(starterCode);
      let saved = {};
      try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}'); } catch (_) {}
      pins = safePins(saved, defaults);
      renderPins();
      sketch.textContent = codeWithPins();
      sketchStatus.textContent = '';
    } catch (error) {
      sketch.textContent = 'Could not load the boat starter code.';
      sketchStatus.textContent = `${error.message} Start the site with start-website.bat, then refresh.`;
      pinStatus.textContent = 'Pin selectors are unavailable until the starter code loads.';
    }
  }

  async function copySketch() {
    if (!starterCode) return;
    const source = codeWithPins();
    try {
      await navigator.clipboard.writeText(source);
    } catch (_) {
      const field = document.createElement('textarea');
      field.value = source;
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.append(field);
      field.select();
      document.execCommand('copy');
      field.remove();
    }
    copyButton.textContent = 'Copied!';
    sketchStatus.textContent = 'Boat code copied to the clipboard.';
    setTimeout(() => { copyButton.textContent = 'Copy code'; }, 1500);
  }

  copyButton.addEventListener('click', copySketch);

  loadStarterCode();
})();
