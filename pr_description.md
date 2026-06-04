🧪 [testing improvement] Test toggleTrackPlay for audio playback toggling

🎯 What:
The `toggleTrackPlay` function in `index.html` relies heavily on global state (`currentAudio`, `currentPlayBtn`) and DOM manipulation, making it challenging to test. It lacked any testing, presenting a risk of regressions in the site's primary audio functionality. Additionally, there was a javascript syntax error inside `index.html` immediately after this block.

📊 Coverage:
A robust Jest test suite using `jest-environment-jsdom` is now introduced (`audio.test.js`). The test suite extracts and evaluates the inline `<script>` containing the function into a full DOM environment, resolving the syntax error previously present in `index.html` (`);btn.classList.add('on');`).

The following scenarios are now fully tested:
- Playing a track when it is currently paused.
- Pausing a track when it is currently playing.
- Interrupting a currently playing track when a new track is started.
- Ensuring the promise from `play()` is handled correctly to avoid uncaught exceptions.

✨ Result:
Improved test coverage on the critical audio playback function ensures confidence during any future refactoring of `index.html`. The repository now correctly integrates `jest` and `jsdom` via npm configuration.
