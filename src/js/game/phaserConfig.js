export function createPhaserConfig(MainSceneClass) {
  return {
    type: Phaser.AUTO,
    parent: "game",
    width: 480,
    height: 480,
    backgroundColor: "rgba(0,0,0,0)",
    transparent: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    audio: {
      disableWebAudio: false
    },
    scene: MainSceneClass
  };
}
