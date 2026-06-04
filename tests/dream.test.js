const fs = require('fs');

describe('Audio functionality in dream.html', () => {
  let originalCode;
  let patchedCode;

  beforeAll(() => {
    // Extract functions from dream.html
    const html = fs.readFileSync('dream.html', 'utf8');
    const audioMatch = html.match(/var audioCtx=null[\s\S]*?function getAud\(\)\{[\s\S]*?return[\s\S]*?\}\s*\}/);
    if (audioMatch) {
      originalCode = audioMatch[0].split('/* ═══════ CINEMATIC STUDIO DRAW ════════*/')[0];

      // We add 'window.' prefixes to make globals accessible outside
      patchedCode = originalCode
        .replace(/var audioCtx=null,analyser=null,freqData=new Uint8Array\(128\),currentAudio=null;/,
                 'window.audioCtx=null; window.analyser=null; window.freqData=new Uint8Array(128); window.currentAudio=null;')
        .replace(/function initAudio\(\)/, 'window.initAudio = function()')
        .replace(/function playSong\(song\)/, 'window.playSong = function(song)')
        .replace(/function stopMusic\(\)/, 'window.stopMusic = function()')
        .replace(/function getAud\(\)/, 'window.getAud = function()');
    } else {
      throw new Error("Could not find audio functions in dream.html");
    }
  });

  beforeEach(() => {
    // Reset DOM
    document.body.innerHTML = `
      <div id="np-dot"></div>
      <div id="np-name"></div>
      <div id="np"></div>
      <audio id="audio1"></audio>
      <audio id="audio2"></audio>
    `;

    // Clear window variables before each test
    window.audioCtx = null;
    window.analyser = null;
    window.freqData = null;
    window.currentAudio = null;

    // Mock for Web Audio API
    window.AudioContext = jest.fn().mockImplementation(() => {
      return {
        state: 'running',
        resume: jest.fn().mockResolvedValue(undefined),
        createAnalyser: jest.fn().mockReturnValue({
          fftSize: 2048,
          smoothingTimeConstant: 0.8,
          frequencyBinCount: 1024,
          connect: jest.fn(),
          getByteFrequencyData: jest.fn()
        }),
        createMediaElementSource: jest.fn().mockReturnValue({
          connect: jest.fn()
        }),
        destination: {}
      };
    });
    window.webkitAudioContext = window.AudioContext;

    // Mock HTMLMediaElement play and pause
    window.HTMLMediaElement.prototype.play = jest.fn().mockResolvedValue(undefined);
    window.HTMLMediaElement.prototype.pause = jest.fn();

    window.console.warn = jest.fn();

    // Execute the code in the current context using eval
    // This runs in the jsdom environment set up by Jest
    eval(patchedCode);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('initAudio', () => {
    it('creates an AudioContext and Analyser only once', () => {
      window.initAudio();
      expect(window.AudioContext).toHaveBeenCalledTimes(1);
      expect(window.audioCtx).toBeDefined();
      expect(window.analyser).toBeDefined();

      // Call again to verify it doesn't create a new one
      window.initAudio();
      expect(window.AudioContext).toHaveBeenCalledTimes(1);
    });
  });

  describe('playSong', () => {
    it('initializes audio context if not already done', () => {
      const song = { aud: 'audio1', glow: '255,0,0', name: 'Test Song' };
      window.playSong(song);
      expect(window.AudioContext).toHaveBeenCalledTimes(1);
      expect(window.audioCtx).toBeDefined();
    });

    it('resumes suspended audio context', () => {
      const song = { aud: 'audio1', glow: '255,0,0', name: 'Test Song' };
      window.initAudio();
      window.audioCtx.state = 'suspended';
      window.playSong(song);
      expect(window.audioCtx.resume).toHaveBeenCalled();
    });

    it('pauses current audio if playing a new song', () => {
      const song1 = { aud: 'audio1', glow: '255,0,0', name: 'Song 1' };
      const song2 = { aud: 'audio2', glow: '0,255,0', name: 'Song 2' };

      const el1 = document.getElementById('audio1');

      window.playSong(song1);
      expect(window.currentAudio).toBe(el1);

      window.playSong(song2);
      expect(el1.pause).toHaveBeenCalled();
      expect(el1.currentTime).toBe(0);
      expect(window.currentAudio).toBe(document.getElementById('audio2'));
    });

    it('connects audio element to analyser if not already connected', () => {
      const song = { aud: 'audio1', glow: '255,0,0', name: 'Test Song' };
      const el = document.getElementById('audio1');

      window.playSong(song);

      expect(window.audioCtx.createMediaElementSource).toHaveBeenCalledWith(el);
      expect(el._src).toBeDefined();
      expect(el._src.connect).toHaveBeenCalledWith(window.analyser);
      expect(window.analyser.connect).toHaveBeenCalledWith(window.audioCtx.destination);
    });

    it('plays the audio element and updates UI', () => {
      const song = { aud: 'audio1', glow: '255, 0, 0', name: 'Test Song' };
      const el = document.getElementById('audio1');

      window.playSong(song);

      expect(el.play).toHaveBeenCalled();
      expect(document.getElementById('np-dot').style.background).toBe('rgb(255, 0, 0)');
      expect(document.getElementById('np-name').textContent).toBe('Test Song');
      expect(document.getElementById('np').classList.contains('show')).toBe(true);
    });

    it('catches play errors', async () => {
      const song = { aud: 'audio1', glow: '255,0,0', name: 'Test Song' };
      const el = document.getElementById('audio1');
      const error = new Error('Not allowed');
      el.play.mockRejectedValue(error);

      // Need to wait for the promise to reject in the implementation
      window.playSong(song);

      // Allow microtasks to complete
      await new Promise(process.nextTick);

      expect(window.console.warn).toHaveBeenCalledWith('play blocked:', error);
    });

    it('handles non-existent audio element gracefully', () => {
      const song = { aud: 'non-existent', glow: '255,0,0', name: 'Test Song' };

      // Should not throw
      expect(() => {
        window.playSong(song);
      }).not.toThrow();
    });
  });
});
