export function createUiState(storage) {
  return {
    score: 0,
    bestScore: Number(localStorage.getItem(storage.bestScore) || 0),
    sound: localStorage.getItem(storage.sound) !== "off",
    music: localStorage.getItem(storage.music) !== "off"
  };
}
