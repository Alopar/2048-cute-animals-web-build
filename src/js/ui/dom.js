export function getDom() {
  return {
    scoreEl: document.querySelector("#score"),
    nextTileEl: document.querySelector("#nextTile"),
    evolutionEl: document.querySelector("#evolution"),
    topMenuToggleButton: document.querySelector("#topMenuToggle"),
    topActionsMenu: document.querySelector("#topActionsMenu"),
    openTutorialButton: document.querySelector("#openTutorial"),
    openSettingsButton: document.querySelector("#openSettings"),
    soundToggle: document.querySelector("#soundToggle"),
    musicToggle: document.querySelector("#musicToggle"),
    newGameButton: document.querySelector("#newGame"),
    overlay: document.querySelector("#overlay"),
    tutorialModal: document.querySelector("#tutorialModal"),
    settingsModal: document.querySelector("#settingsModal"),
    restartConfirmModal: document.querySelector("#restartConfirmModal"),
    confirmRestartButton: document.querySelector("#confirmRestart"),
    closeModalButtons: document.querySelectorAll("[data-close-modal]"),
    overlayTitle: document.querySelector("#overlayTitle"),
    overlayText: document.querySelector("#overlayText"),
    overlayStats: document.querySelector("#overlayStats"),
    overlayActions: document.querySelector("#overlayActions"),
    toast: document.querySelector("#toast")
  };
}
