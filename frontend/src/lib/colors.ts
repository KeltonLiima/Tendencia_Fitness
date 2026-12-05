const SWATCHES: Record<string, string> = {
  preto: '#1c1b1f',
  branco: '#ffffff',
  'off-white': '#f4efe6',
  offwhite: '#f4efe6',
  lilas: '#c9b3f5',
  'lilás': '#c9b3f5',
  vinho: '#6d1f35',
  cinza: '#9b97a3',
  grafite: '#4b4a52',
  ameixa: '#5b2a55',
  'verde musgo': '#6b7355',
  'azul marinho': '#1f2f4d',
  rosa: '#e7a6bd',
  bege: '#d9c7ae',
  nude: '#d9b9a3',
};

export function colorSwatch(color: string): string {
  const key = color.trim().toLowerCase();
  return SWATCHES[key] ?? '#c4b5fd';
}
