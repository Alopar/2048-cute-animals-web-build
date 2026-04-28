import { ANIMALS, STORAGE, animalByValue, directions } from "../config/constants.js";
import { createUiState } from "../state/uiState.js";
import { getDom } from "../ui/dom.js";
import { createRenderers } from "../ui/renderers.js";
import { createModals } from "../ui/modals.js";
import { createAudio } from "../audio/audio.js";
import { createMainScene } from "../game/MainScene.js";
import { createPhaserConfig } from "../game/phaserConfig.js";

const dom = getDom();
const uiState = createUiState(STORAGE);

const renderers = createRenderers({
  dom,
  uiState,
  animals: ANIMALS,
  animalByValue,
  storage: STORAGE
});

const audio = createAudio({
  uiState,
  storage: STORAGE,
  dom
});

let gameScene;

const modals = createModals({
  dom,
  formatNumber: renderers.formatNumber,
  uiState,
  makeTone: audio.makeTone,
  getGameScene: () => gameScene
});

const MainSceneClass = createMainScene({
  animals: ANIMALS,
  animalByValue,
  directions,
  uiState,
  onScoreChange: renderers.updateScore,
  onNextValueChange: renderers.updateNextPreview,
  onEvolutionProgressChange: renderers.updateEvolutionProgress,
  onHideOverlay: modals.hideGameOverlay,
  onRequestOverlay: modals.showGameOverlay,
  onShowToast: renderers.showToast,
  onMakeTone: audio.makeTone,
  onMusicTrackReady: audio.setMusicTrack,
  onSceneReady: (scene) => {
    gameScene = scene;
  },
  isOverlayVisible: () => dom.overlay.classList.contains("is-visible")
});

function bindUiEvents() {
  dom.soundToggle.addEventListener("click", audio.toggleSound);
  dom.musicToggle.addEventListener("click", audio.toggleMusic);
  dom.newGameButton.addEventListener("click", () => modals.openModal(dom.restartConfirmModal));
  dom.confirmRestartButton.addEventListener("click", () => {
    modals.closeModal(dom.restartConfirmModal);
    gameScene?.restartGame();
    audio.makeTone(520, 0.08, 0.045);
  });
  dom.openTutorialButton.addEventListener("click", () => modals.openModal(dom.tutorialModal));
  dom.openSettingsButton.addEventListener("click", () => modals.openModal(dom.settingsModal));
  dom.closeModalButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const target = document.querySelector(button.getAttribute("data-close-modal"));
      modals.closeModal(target);
    });
  });
  [dom.tutorialModal, dom.settingsModal, dom.restartConfirmModal].forEach((modal) => {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        modals.closeModal(modal);
      }
    });
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      modals.closeModal(dom.tutorialModal);
      modals.closeModal(dom.settingsModal);
      modals.closeModal(dom.restartConfirmModal);
    }
  });
}

function bootGame() {
  if (!window.Phaser) {
    renderers.showToast("Не удалось загрузить Phaser 4");
    return;
  }
  new Phaser.Game(createPhaserConfig(MainSceneClass));
}

renderers.renderEvolution();
renderers.updateScore(0);
audio.syncAudioButtons();
bindUiEvents();
window.addEventListener("load", bootGame);
