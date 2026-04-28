export function createAudio({ uiState, storage, dom }) {
  let audioContext;
  let musicTrack;

  function makeTone(frequency, duration = 0.08, gainValue = 0.05) {
    if (!uiState.sound) {
      return;
    }
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(gainValue, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  }

  function setMusicTrack(track) {
    musicTrack = track;
    syncAudioButtons();
  }

  function syncAudioButtons() {
    dom.soundToggle.classList.toggle("is-off", !uiState.sound);
    dom.musicToggle.classList.toggle("is-off", !uiState.music);
    dom.soundToggle.setAttribute("aria-pressed", String(uiState.sound));
    dom.musicToggle.setAttribute("aria-pressed", String(uiState.music));
    if (musicTrack) {
      musicTrack.setMute(!uiState.music);
      if (uiState.music && !musicTrack.isPlaying) {
        musicTrack.play({ loop: true, volume: 0.28 });
      }
    }
  }

  function toggleSound() {
    uiState.sound = !uiState.sound;
    localStorage.setItem(storage.sound, uiState.sound ? "on" : "off");
    syncAudioButtons();
    makeTone(uiState.sound ? 620 : 220, 0.08, 0.04);
  }

  function toggleMusic() {
    uiState.music = !uiState.music;
    localStorage.setItem(storage.music, uiState.music ? "on" : "off");
    syncAudioButtons();
    makeTone(420, 0.08, 0.035);
  }

  return {
    makeTone,
    setMusicTrack,
    syncAudioButtons,
    toggleSound,
    toggleMusic
  };
}
