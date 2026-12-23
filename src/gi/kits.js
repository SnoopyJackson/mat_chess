// Kimonos. `gi` tells the shader to dress the body.
const base = { gi: true, pattern: 'weave', trim: '#f4f1e6' };
export const GI_KITS = {
  white: { ...base, label: 'White', top: '#f3efe2', top2: '#d3cdba', shorts: '#f0ecdf', shorts2: '#cfc9b6', skin: '#e3ab82', hair: '#20180f', style: 'short', accent: '#e2703a' },
  blue: { ...base, label: 'Blue', top: '#2d5f9e', top2: '#1d4377', shorts: '#2b5a96', shorts2: '#1b3f70', skin: '#b97f56', hair: '#17110d', style: 'bald', beard: 0.8, accent: '#2d5f9e' },
  black: { ...base, label: 'Black', top: '#2d2d36', top2: '#15151b', shorts: '#2a2a32', shorts2: '#131318', skin: '#f0c5a0', hair: '#54301a', style: 'braid', accent: '#2d2d36' },
};
