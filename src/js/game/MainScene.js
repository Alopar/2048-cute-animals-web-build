export function createMainScene({
  animals,
  animalByValue,
  directions,
  uiState,
  onScoreChange,
  onNextValueChange,
  onHideOverlay,
  onRequestOverlay,
  onShowToast,
  onEvolutionProgressChange,
  onMakeTone,
  onMusicTrackReady,
  onSceneReady,
  isOverlayVisible
}) {
  return class MainScene extends Phaser.Scene {
    constructor() {
      super("MainScene");
      this.size = 480;
      this.gridSize = 4;
      this.gap = 10;
      this.tileSprites = new Map();
      this.unlockedValues = new Set([2, 4]);
      this.inputLocked = false;
      this.hasWon = false;
      this.touchStart = null;
    }

    preload() {
      animals.forEach((animal) => {
        this.load.image(animal.key, animal.icon);
        this.load.image(`${animal.key}-tile`, animal.tile);
      });
      this.load.audio("music-one", "source/music/background_music_first.mp3");
      this.load.audio("music-two", "source/music/background_music_second.mp3");
    }

    create() {
      onSceneReady(this);
      this.cameras.main.setBackgroundColor("rgba(0,0,0,0)");
      this.gridLayer = this.add.container(0, 0);
      this.tileLayer = this.add.container(0, 0);
      this.fxLayer = this.add.container(0, 0);
      this.drawBoard();
      this.setupInput();
      this.restartGame();

      const track = this.sound.add(Math.random() > 0.5 ? "music-one" : "music-two", {
        loop: true,
        volume: 0.28,
        mute: !uiState.music
      });
      if (uiState.music) {
        track.play();
      }
      onMusicTrackReady(track);
    }

    drawBoard() {
      this.gridLayer.removeAll(true);
      const board = this.add.graphics();
      board.fillStyle(0xead8bf, 1);
      board.fillRoundedRect(0, 0, this.size, this.size, 18);
      this.gridLayer.add(board);

      for (let y = 0; y < this.gridSize; y += 1) {
        for (let x = 0; x < this.gridSize; x += 1) {
          const pos = this.cellToPixel(x, y);
          const cell = this.add.graphics();
          cell.fillStyle(0xd8c1a0, 1);
          cell.lineStyle(2, 0xc9ad88, 0.34);
          cell.fillRoundedRect(pos.x, pos.y, this.tileSize(), this.tileSize(), 12);
          cell.strokeRoundedRect(pos.x, pos.y, this.tileSize(), this.tileSize(), 12);
          this.gridLayer.add(cell);
        }
      }
    }

    setupInput() {
      window.addEventListener("keydown", (event) => {
        if (!directions[event.key]) {
          return;
        }
        event.preventDefault();
        this.tryMove(directions[event.key]);
      });

      this.input.on("pointerdown", (pointer) => {
        this.touchStart = { x: pointer.x, y: pointer.y };
      });

      this.input.on("pointerup", (pointer) => {
        if (!this.touchStart) {
          return;
        }
        const dx = pointer.x - this.touchStart.x;
        const dy = pointer.y - this.touchStart.y;
        this.touchStart = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 28) {
          return;
        }
        if (Math.abs(dx) > Math.abs(dy)) {
          this.tryMove({ x: dx > 0 ? 1 : -1, y: 0 });
        } else {
          this.tryMove({ x: 0, y: dy > 0 ? 1 : -1 });
        }
      });
    }

    restartGame() {
      this.board = Array.from({ length: this.gridSize }, () => Array(this.gridSize).fill(null));
      this.score = 0;
      this.nextValue = this.rollNextValue();
      this.unlockedValues = new Set([2, 4]);
      this.inputLocked = false;
      this.hasWon = false;
      this.tileSprites.forEach((sprite) => sprite.destroy());
      this.tileSprites.clear();
      this.spawnTile(false);
      this.spawnTile(false);
      onScoreChange(0);
      onNextValueChange(this.nextValue);
      onEvolutionProgressChange(4);
      onHideOverlay();
    }

    continueAfterWin() {
      this.inputLocked = false;
    }

    tileSize() {
      return (this.size - this.gap * (this.gridSize + 1)) / this.gridSize;
    }

    cellToPixel(x, y) {
      const tileSize = this.tileSize();
      return {
        x: this.gap + x * (tileSize + this.gap),
        y: this.gap + y * (tileSize + this.gap)
      };
    }

    centerForCell(x, y) {
      const pos = this.cellToPixel(x, y);
      const half = this.tileSize() / 2;
      return { x: pos.x + half, y: pos.y + half };
    }

    rollNextValue() {
      return Math.random() < 0.9 ? 2 : 4;
    }

    emptyCells() {
      const cells = [];
      for (let y = 0; y < this.gridSize; y += 1) {
        for (let x = 0; x < this.gridSize; x += 1) {
          if (!this.board[y][x]) {
            cells.push({ x, y });
          }
        }
      }
      return cells;
    }

    spawnTile(animate = true) {
      const empty = this.emptyCells();
      if (!empty.length) {
        return null;
      }
      const cell = empty[Math.floor(Math.random() * empty.length)];
      const tile = {
        id: window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
        value: this.nextValue,
        x: cell.x,
        y: cell.y
      };
      this.board[cell.y][cell.x] = tile;
      this.nextValue = this.rollNextValue();
      this.createTileSprite(tile, animate);
      onNextValueChange(this.nextValue);
      if (animate) {
        onMakeTone(520, 0.045, 0.025);
      }
      return tile;
    }

    createTileSprite(tile, animate = true) {
      const animal = animalByValue.get(tile.value);
      const center = this.centerForCell(tile.x, tile.y);
      const sprite = this.add.image(center.x, center.y, animal.key);
      sprite.setDisplaySize(this.tileSize() * 0.9, this.tileSize() * 0.9);
      sprite.setData("baseScaleX", sprite.scaleX);
      sprite.setData("baseScaleY", sprite.scaleY);
      sprite.setDepth(tile.value);
      this.tileLayer.add(sprite);
      this.tileSprites.set(tile.id, sprite);

      if (animate) {
        sprite.setScale(0);
        this.tweens.add({
          targets: sprite,
          scaleX: sprite.getData("baseScaleX"),
          scaleY: sprite.getData("baseScaleY"),
          ease: "Back.Out",
          duration: 170
        });
      }
    }

    tryMove(direction) {
      if (this.inputLocked || isOverlayVisible()) {
        return;
      }
      const result = this.computeMove(direction);
      if (!result.moved) {
        onMakeTone(180, 0.05, 0.025);
        return;
      }
      this.inputLocked = true;
      this.board = result.board;
      this.score += result.scoreGain;
      onScoreChange(this.score);
      onMakeTone(result.merges.length ? 660 : 360, 0.06, 0.08);
      this.animateMove(result).then(() => {
        this.spawnTile(true);
        const gamePaused = this.checkState();
        if (!gamePaused) {
          this.inputLocked = false;
        }
      });
    }

    computeMove(direction) {
      const newBoard = Array.from({ length: this.gridSize }, () => Array(this.gridSize).fill(null));
      const moves = [];
      const merges = [];
      let moved = false;
      let scoreGain = 0;

      const primary = [0, 1, 2, 3];
      const secondary = [0, 1, 2, 3];
      const rows = direction.y > 0 ? [...secondary].reverse() : secondary;
      const cols = direction.x > 0 ? [...primary].reverse() : primary;
      const outer = direction.x === 0 ? cols : rows;
      const inner = direction.x === 0 ? rows : cols;

      outer.forEach((outerIndex) => {
        const line = [];
        inner.forEach((innerIndex) => {
          const x = direction.x === 0 ? outerIndex : innerIndex;
          const y = direction.x === 0 ? innerIndex : outerIndex;
          const tile = this.board[y][x];
          if (tile) {
            line.push(tile);
          }
        });

        const targetLine = [];
        for (let i = 0; i < line.length; i += 1) {
          const tile = line[i];
          const next = line[i + 1];
          const targetIndex = targetLine.length;
          const targetX = direction.x === 0 ? outerIndex : inner[targetIndex];
          const targetY = direction.x === 0 ? inner[targetIndex] : outerIndex;

          if (next && next.value === tile.value) {
            const mergedValue = tile.value * 2;
            const merged = { ...tile, value: mergedValue, x: targetX, y: targetY };
            targetLine.push(merged);
            newBoard[targetY][targetX] = merged;
            moves.push({ tile, toX: targetX, toY: targetY, remove: true });
            moves.push({ tile: next, toX: targetX, toY: targetY, mergeInto: merged });
            merges.push(merged);
            scoreGain += mergedValue;
            moved = true;
            i += 1;
          } else {
            const movedTile = { ...tile, x: targetX, y: targetY };
            targetLine.push(movedTile);
            newBoard[targetY][targetX] = movedTile;
            moves.push({ tile, toX: targetX, toY: targetY, keep: movedTile });
            moved = moved || tile.x !== targetX || tile.y !== targetY;
          }
        }
      });

      return { moved, moves, merges, board: newBoard, scoreGain };
    }

    animateMove(result) {
      const animations = result.moves.map((move) => new Promise((resolve) => {
        const sprite = this.tileSprites.get(move.tile.id);
        if (!sprite) {
          resolve();
          return;
        }
        const center = this.centerForCell(move.toX, move.toY);
        this.tweens.add({
          targets: sprite,
          x: center.x,
          y: center.y,
          ease: "Cubic.easeOut",
          duration: 190,
          onComplete: () => {
            if (move.remove) {
              this.tileSprites.delete(move.tile.id);
              sprite.destroy();
            } else if (move.mergeInto) {
              this.tileSprites.delete(move.tile.id);
              sprite.destroy();
            } else if (move.keep) {
              this.tileSprites.delete(move.tile.id);
              this.tileSprites.set(move.keep.id, sprite);
            }
            resolve();
          }
        });
      }));

      return Promise.all(animations).then(() => {
        result.merges.forEach((tile) => {
          this.createTileSprite(tile, false);
          const sprite = this.tileSprites.get(tile.id);
          const animal = animalByValue.get(tile.value);
          const baseScaleX = sprite.getData("baseScaleX");
          const baseScaleY = sprite.getData("baseScaleY");
          const isNewAnimal = !this.unlockedValues.has(tile.value);
          sprite.setTexture(animal.key);
          sprite.setScale(baseScaleX, baseScaleY);
          this.tweens.add({
            targets: sprite,
            scaleX: baseScaleX * 1.28,
            scaleY: baseScaleY * 1.28,
            yoyo: true,
            ease: "Back.Out",
            duration: 170
          });
          this.playMergeImpact(tile.x, tile.y, tile.value, { major: isNewAnimal });
          if (isNewAnimal) {
            this.unlockedValues.add(tile.value);
            onEvolutionProgressChange(tile.value);
            const animalIndex = animals.findIndex((item) => item.value === tile.value) + 1;
            const unlockBonus = 100 * animalIndex;
            this.score += unlockBonus;
            onScoreChange(this.score);
            this.playNewAnimalReveal(tile.x, tile.y, animal, unlockBonus);
          }
          this.floatScore(tile.x, tile.y, tile.value);
        });
      });
    }

    playMergeImpact(x, y, value, options = {}) {
      const center = this.centerForCell(x, y);
      const major = Boolean(options.major);
      const ring = this.add.circle(center.x, center.y, 30, 0xfff2d5, major ? 0.78 : 0.66);
      ring.setDepth(996);
      this.fxLayer.add(ring);
      this.tweens.add({
        targets: ring,
        radius: major ? 110 : 86,
        alpha: 0,
        ease: "Sine.easeOut",
        duration: major ? 360 : 260,
        onComplete: () => ring.destroy()
      });

      const pulse = this.add.circle(center.x, center.y, major ? 62 : 50, 0xf9cf88, major ? 0.44 : 0.34);
      pulse.setDepth(995);
      this.fxLayer.add(pulse);
      this.tweens.add({
        targets: pulse,
        scaleX: 1.85,
        scaleY: 1.85,
        alpha: 0,
        ease: "Quad.easeOut",
        duration: major ? 260 : 200,
        onComplete: () => pulse.destroy()
      });

      const pieces = major ? 34 : 22;
      for (let i = 0; i < pieces; i += 1) {
        const angle = (Math.PI * 2 * i) / pieces + Phaser.Math.FloatBetween(-0.14, 0.14);
        const speed = Phaser.Math.Between(54, major ? 138 : 108);
        const particle = this.add.circle(center.x, center.y, Phaser.Math.Between(3, 6), Phaser.Utils.Array.GetRandom([0xfff3cf, 0xffd88c, 0xffb58d, 0xffffff]), major ? 1 : 0.92);
        particle.setDepth(997);
        this.fxLayer.add(particle);
        this.tweens.add({
          targets: particle,
          x: center.x + Math.cos(angle) * speed,
          y: center.y + Math.sin(angle) * speed,
          alpha: 0,
          scaleX: 0.48,
          scaleY: 0.48,
          ease: "Cubic.easeOut",
          duration: Phaser.Math.Between(220, major ? 520 : 360),
          onComplete: () => particle.destroy()
        });
      }

      onMakeTone(major ? 820 : 700, major ? 0.11 : 0.07, major ? 0.11 : 0.07);
    }

    playNewAnimalReveal(x, y, animal, unlockBonus) {
      const center = this.centerForCell(x, y);
      const glow = this.add.circle(center.x, center.y, 28, 0xfff0a8, 0.68);
      glow.setDepth(998);
      this.fxLayer.add(glow);
      this.tweens.add({
        targets: glow,
        radius: 138,
        alpha: 0,
        ease: "Sine.easeOut",
        duration: 520,
        onComplete: () => glow.destroy()
      });

      for (let i = 0; i < 30; i += 1) {
        const confetti = this.add.rectangle(
          center.x + Phaser.Math.Between(-14, 14),
          center.y + Phaser.Math.Between(-14, 14),
          Phaser.Math.Between(6, 11),
          Phaser.Math.Between(6, 12),
          Phaser.Utils.Array.GetRandom([0xffd44d, 0xffa45e, 0xffffff, 0xaee5ff, 0xff8bb8])
        );
        confetti.setDepth(999);
        this.fxLayer.add(confetti);
        this.tweens.add({
          targets: confetti,
          x: confetti.x + Phaser.Math.Between(-180, 180),
          y: confetti.y + Phaser.Math.Between(-165, 165),
          angle: Phaser.Math.Between(120, 720),
          alpha: 0,
          ease: "Quad.easeOut",
          duration: Phaser.Math.Between(420, 780),
          onComplete: () => confetti.destroy()
        });
      }

      onShowToast({
        title: "Новое животное!",
        animalName: animal.name,
        animalIcon: animal.icon,
        bonus: unlockBonus
      });
      onMakeTone(980, 0.13, 0.06);
    }

    floatScore(x, y, value) {
      const center = this.centerForCell(x, y);
      const text = this.add.text(center.x, center.y - 8, `+${value}`, {
        fontFamily: "Fredoka, Nunito, sans-serif",
        fontSize: "24px",
        color: "#fff8e7",
        stroke: "#7b4b24",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(999);
      this.fxLayer.add(text);
      this.tweens.add({
        targets: text,
        y: center.y - 62,
        alpha: 0,
        ease: "Sine.easeOut",
        duration: 650,
        onComplete: () => text.destroy()
      });
    }

    checkState() {
      if (!this.hasWon && this.board.some((row) => row.some((tile) => tile?.value === 2048))) {
        this.hasWon = true;
        this.inputLocked = true;
        this.flashWin();
        onMakeTone(880, 0.12, 0.06);
        setTimeout(() => onRequestOverlay("win", this.score), 420);
        return true;
      }

      if (!this.canMove()) {
        this.inputLocked = true;
        onMakeTone(160, 0.18, 0.05);
        setTimeout(() => onRequestOverlay("lose", this.score), 260);
        return true;
      }

      return false;
    }

    canMove() {
      if (this.emptyCells().length) {
        return true;
      }
      for (let y = 0; y < this.gridSize; y += 1) {
        for (let x = 0; x < this.gridSize; x += 1) {
          const tile = this.board[y][x];
          if ((x < this.gridSize - 1 && this.board[y][x + 1]?.value === tile.value) ||
              (y < this.gridSize - 1 && this.board[y + 1][x]?.value === tile.value)) {
            return true;
          }
        }
      }
      return false;
    }

    flashWin() {
      const flash = this.add.graphics();
      flash.fillStyle(0xffffff, 0.85);
      flash.fillRoundedRect(0, 0, this.size, this.size, 18);
      this.fxLayer.add(flash);
      this.tweens.add({
        targets: flash,
        alpha: 0,
        duration: 460,
        ease: "Sine.easeOut",
        onComplete: () => flash.destroy()
      });

      for (let i = 0; i < 38; i += 1) {
        const piece = this.add.rectangle(
          Phaser.Math.Between(20, this.size - 20),
          Phaser.Math.Between(15, 120),
          Phaser.Math.Between(7, 13),
          Phaser.Math.Between(7, 13),
          Phaser.Utils.Array.GetRandom([0xf8b24a, 0xffb7cc, 0x9dcc51, 0xa37ec8, 0xffd44d])
        );
        piece.setDepth(1000);
        this.fxLayer.add(piece);
        this.tweens.add({
          targets: piece,
          y: this.size + 40,
          x: piece.x + Phaser.Math.Between(-50, 50),
          angle: Phaser.Math.Between(180, 720),
          alpha: 0,
          duration: Phaser.Math.Between(850, 1300),
          ease: "Quad.easeIn",
          onComplete: () => piece.destroy()
        });
      }
    }
  };
}
