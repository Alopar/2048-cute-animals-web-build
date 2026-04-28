export function createRenderers({ dom, uiState, animals, animalByValue, storage }) {
  uiState.maxUnlockedAnimalValue = uiState.maxUnlockedAnimalValue || 4;

  function formatNumber(value) {
    return new Intl.NumberFormat("ru-RU").format(value);
  }

  function updateScore(score) {
    uiState.score = score;
    if (uiState.score > uiState.bestScore) {
      uiState.bestScore = uiState.score;
      localStorage.setItem(storage.bestScore, String(uiState.bestScore));
    }
    if (dom.scoreEl) {
      dom.scoreEl.textContent = formatNumber(uiState.score);
    }
  }

  function updateNextPreview(value) {
    if (!dom.nextTileEl) {
      return;
    }
    const animal = animalByValue.get(value) || animals[0];
    dom.nextTileEl.src = animal.icon;
    dom.nextTileEl.alt = `Следующий тайл: ${animal.name}`;
  }

  function renderEvolution() {
    if (!dom.evolutionEl) {
      return;
    }
    dom.evolutionEl.innerHTML = animals.map((animal) => `
      <div class="evolution-item ${animal.value > uiState.maxUnlockedAnimalValue ? "is-locked" : ""}">
        <img src="${animal.icon}" alt="${animal.name}">
        <span>${animal.value}</span>
      </div>
    `).join("");
  }

  function updateEvolutionProgress(maxUnlockedValue) {
    uiState.maxUnlockedAnimalValue = Math.max(4, maxUnlockedValue || 4);
    renderEvolution();
  }

  function showToast(message) {
    if (!dom.toast) {
      return;
    }
    const isRichToast = typeof message === "object" && message !== null;
    if (isRichToast) {
      dom.toast.classList.add("is-reward");
      dom.toast.innerHTML = `
        <div class="toast-title">${message.title || "Новое животное!"}</div>
        <img class="toast-animal" src="${message.animalIcon}" alt="${message.animalName}">
        <div class="toast-name">${message.animalName}</div>
        <div class="toast-bonus">+${formatNumber(message.bonus || 0)} очков</div>
      `;
    } else {
      dom.toast.classList.remove("is-reward");
      dom.toast.textContent = String(message);
    }
    dom.toast.classList.add("is-visible");
    clearTimeout(showToast.timeoutId);
    const duration = isRichToast ? 1500 : 1400;
    showToast.timeoutId = setTimeout(() => {
      dom.toast.classList.remove("is-visible");
      dom.toast.classList.remove("is-reward");
    }, duration);
  }

  return {
    formatNumber,
    updateScore,
    updateNextPreview,
    renderEvolution,
    updateEvolutionProgress,
    showToast
  };
}
