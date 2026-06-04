/**
 * @jest-environment jsdom
 */

const fs = require('fs');
const path = require('path');

describe('toggleTrackPlay in DOM', () => {
  let playMock;
  let pauseMock;

  beforeAll(() => {
    // Add required DOM elements that the script might expect before parsing it
    document.body.innerHTML = `
      <div id="loading" style="display:none;"></div>
      <div id="progress" style="width:0;"></div>
      <div id="content" style="display:none;"></div>
      <div id="track-count-n"></div>

      <!-- For toggleTrackPlay test -->
      <div class="tcard">
        <button id="test-btn">▶</button>
      </div>
      <div class="tcard">
        <button id="test-btn-2">▶</button>
      </div>
      <audio id="test-audio-1"></audio>
      <audio id="test-audio-2"></audio>
    `;

    const html = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf8');

    // We cannot instantiate JSDOM directly inside the test due to Jest transpilation / ESM issues
    // with sub-dependencies, so we use the @jest-environment jsdom setup, then use a native script element.

    let scripts = [];
    let i = 0;
    while ((i = html.indexOf('<script', i)) !== -1) {
      let startIdx = html.indexOf('>', i) + 1;
      let endIdx = html.indexOf('</script>', startIdx);
      if (endIdx !== -1) {
        scripts.push(html.substring(startIdx, endIdx));
        i = endIdx + 9;
      } else {
        break;
      }
    }

    const scriptWithToggle = scripts.find(s => s.includes('function toggleTrackPlay'));

    if (scriptWithToggle) {
        try {
            // Using eval in the window context
            window.eval(scriptWithToggle);
        } catch(e) {
            // Ignore initialization errors for DOM elements we don't care about
        }
    }
  });

  beforeEach(() => {
    playMock = jest.fn().mockReturnValue(Promise.resolve());
    pauseMock = jest.fn();

    window.HTMLMediaElement.prototype.play = playMock;
    window.HTMLMediaElement.prototype.pause = pauseMock;

    window.currentAudio = null;
    window.currentPlayBtn = null;
  });

  afterAll(() => {
    delete window.HTMLMediaElement.prototype.play;
    delete window.HTMLMediaElement.prototype.pause;
  });

  test('toggleTrackPlay exists', () => {
    expect(typeof window.toggleTrackPlay).toBe('function');
  });

  test('should play track when it is currently paused', () => {
    const btn = document.getElementById('test-btn');
    const aud = document.getElementById('test-audio-1');

    Object.defineProperty(aud, 'paused', { value: true, writable: true });

    window.toggleTrackPlay(btn, 'test-audio-1');

    expect(playMock).toHaveBeenCalled();
    expect(btn.textContent).toBe('■');
    expect(btn.classList.contains('playing')).toBe(true);
    expect(btn.closest('.tcard').classList.contains('playing')).toBe(true);

    expect(window.currentAudio).toBe(aud);
    expect(window.currentPlayBtn).toBe(btn);
  });

  test('should pause track when it is currently playing', () => {
    const btn = document.getElementById('test-btn');
    const aud = document.getElementById('test-audio-1');

    Object.defineProperty(aud, 'paused', { value: false, writable: true });

    window.currentAudio = aud;
    window.currentPlayBtn = btn;
    btn.textContent = '■';
    btn.classList.add('playing');
    btn.closest('.tcard').classList.add('playing');

    window.toggleTrackPlay(btn, 'test-audio-1');

    expect(pauseMock).toHaveBeenCalled();
    expect(aud.currentTime).toBe(0);

    expect(btn.textContent).toBe('▶');
    expect(btn.classList.contains('playing')).toBe(false);
    expect(btn.closest('.tcard').classList.contains('playing')).toBe(false);

    expect(window.currentAudio).toBeNull();
    expect(window.currentPlayBtn).toBeNull();
  });

  test('should pause currently playing track when a new track is started', () => {
    const btn1 = document.getElementById('test-btn');
    const aud1 = document.getElementById('test-audio-1');
    const btn2 = document.getElementById('test-btn-2');
    const aud2 = document.getElementById('test-audio-2');

    Object.defineProperty(aud1, 'paused', { value: false, writable: true });
    Object.defineProperty(aud2, 'paused', { value: true, writable: true });

    window.currentAudio = aud1;
    window.currentPlayBtn = btn1;
    btn1.textContent = '■';
    btn1.classList.add('playing');
    btn1.closest('.tcard').classList.add('playing');

    window.toggleTrackPlay(btn2, 'test-audio-2');

    expect(pauseMock).toHaveBeenCalled();
    expect(aud1.currentTime).toBe(0);
    expect(btn1.textContent).toBe('▶');
    expect(btn1.classList.contains('playing')).toBe(false);
    expect(btn1.closest('.tcard').classList.contains('playing')).toBe(false);

    expect(playMock).toHaveBeenCalled();
    expect(btn2.textContent).toBe('■');
    expect(btn2.classList.contains('playing')).toBe(true);
    expect(btn2.closest('.tcard').classList.contains('playing')).toBe(true);

    expect(window.currentAudio).toBe(aud2);
    expect(window.currentPlayBtn).toBe(btn2);
  });
});
