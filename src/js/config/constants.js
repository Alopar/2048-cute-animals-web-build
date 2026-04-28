export const STORAGE = {
  sound: "animals2048.sound",
  music: "animals2048.music",
  bestScore: "animals2048.best-score"
};

export const ANIMALS = [
  { value: 2, key: "shiba", name: "Сиба-ину", icon: "source/sprites/animals/shiba_level_icon.png", tile: "source/sprites/numbers/level_2_tile.png", color: 0xf8b24a },
  { value: 4, key: "husky", name: "Хаски", icon: "source/sprites/animals/husky_level_icon.png", tile: "source/sprites/numbers/level_4_tile.png", color: 0xb9c0c7 },
  { value: 8, key: "rabbit", name: "Зайчик", icon: "source/sprites/animals/rabbit_level_icon.png", tile: "source/sprites/numbers/level_8_tile.png", color: 0xffb7cc },
  { value: 16, key: "frog", name: "Лягушонок", icon: "source/sprites/animals/frog_level_icon.png", tile: "source/sprites/numbers/level_16_tile.png", color: 0x9dcc51 },
  { value: 32, key: "fox", name: "Лисёнок", icon: "source/sprites/animals/fox_level_icon.png", tile: "source/sprites/numbers/level_32_tile.png", color: 0xee8132 },
  { value: 64, key: "cat", name: "Котёнок", icon: "source/sprites/animals/cat_level_icon.png", tile: "source/sprites/numbers/level_64_tile.png", color: 0xa2a2a2 },
  { value: 128, key: "bear", name: "Медвежонок", icon: "source/sprites/animals/bear_level_icon.png", tile: "source/sprites/numbers/level_128_tile.png", color: 0xa7683d },
  { value: 256, key: "chick", name: "Цыплёнок", icon: "source/sprites/animals/chick_level_icon.png", tile: "source/sprites/numbers/level_256_tile.png", color: 0xffd44d },
  { value: 512, key: "penguin", name: "Пингвин", icon: "source/sprites/animals/penguin_level_icon.png", tile: "source/sprites/numbers/level_512_tile.png", color: 0xa37ec8 },
  { value: 1024, key: "koala", name: "Коала", icon: "source/sprites/animals/koala_level_icon.png", tile: "source/sprites/numbers/level_1024_tile.png", color: 0xd6d6d6 },
  { value: 2048, key: "lion", name: "Лев", icon: "source/sprites/animals/lion_level_icon.png", tile: "source/sprites/numbers/crown_2048_tile.png", color: 0xf4c443 }
];

export const animalByValue = new Map(ANIMALS.map((animal) => [animal.value, animal]));

export const directions = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 }
};
