export function createModals({ dom, formatNumber, uiState, makeTone, getGameScene }) {
  function syncModalBodyState() {
    const hasVisibleModal = document.querySelector(".overlay.is-visible");
    document.body.classList.toggle("has-modal-open", Boolean(hasVisibleModal));
  }

  function openModal(modal) {
    modal?.classList.add("is-visible");
    syncModalBodyState();
  }

  function closeModal(modal) {
    modal?.classList.remove("is-visible");
    syncModalBodyState();
  }

  function hideGameOverlay() {
    dom.overlay.classList.remove("is-visible");
    dom.overlay.classList.remove("is-lose");
    dom.overlayStats.innerHTML = "";
    dom.overlayActions.innerHTML = "";
    syncModalBodyState();
  }

  function showGameOverlay(type, score) {
    const isWin = type === "win";
    dom.overlay.classList.toggle("is-lose", !isWin);
    dom.overlayTitle.textContent = isWin ? "Ты собрал ЛЬВА!" : "Нет больше ходов!";
    dom.overlayText.textContent = isWin
      ? `Счёт: ${formatNumber(score)}`
      : "Попробуй еще раз и побей рекорд!";
    dom.overlayStats.innerHTML = isWin
      ? ""
      : `
        <div class="overlay-stat-card">
          <span class="overlay-stat-label">Рекорд</span>
          <span class="overlay-stat-value">${formatNumber(uiState.bestScore)}</span>
        </div>
        <div class="overlay-stat-card">
          <span class="overlay-stat-label">Текущий счёт</span>
          <span class="overlay-stat-value">${formatNumber(score)}</span>
        </div>
      `;
    dom.overlayActions.innerHTML = "";

    if (isWin) {
      const continueButton = document.createElement("button");
      continueButton.className = "overlay-button";
      continueButton.type = "button";
      continueButton.textContent = "Продолжить";
      continueButton.addEventListener("click", () => {
        hideGameOverlay();
        getGameScene()?.continueAfterWin();
        makeTone(660, 0.08, 0.045);
      });
      dom.overlayActions.append(continueButton);
    }

    const restartButton = document.createElement("button");
    restartButton.className = "overlay-button primary";
    restartButton.type = "button";
    restartButton.textContent = isWin ? "Заново" : "Попробовать снова";
    restartButton.addEventListener("click", () => {
      hideGameOverlay();
      getGameScene()?.restartGame();
      makeTone(520, 0.08, 0.045);
    });
    dom.overlayActions.append(restartButton);
    dom.overlay.classList.add("is-visible");
    syncModalBodyState();
  }

  return {
    openModal,
    closeModal,
    hideGameOverlay,
    showGameOverlay
  };
}
