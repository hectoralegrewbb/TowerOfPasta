// La fuente pixel (Press Start 2P) dibuja las mayusculas con tilde achicadas, y se leen como
// minusculas ("CaMARA"). En carteles en mayuscula se sacan las tildes; la Ñ se conserva.
export const pixelUpper = (text) => text
  .toUpperCase()
  .normalize('NFD')
  .replace(/[\u0301\u0300\u0308]/g, '')
  .normalize('NFC');
