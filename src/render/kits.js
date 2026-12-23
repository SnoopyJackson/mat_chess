// What each fighter looks like: textile, colours, hair, build.
export const KITS = {
  // For the player to choose from
  wave: { label: 'Wave', pattern: 'wave', top: '#e2703a', top2: '#f7e2bd', shorts: '#1c2c50', shorts2: '#e2703a', trim: '#f7e2bd', skin: '#e3ab82', hair: '#20180f', style: 'short' },
  arrow: { label: 'Fletching', pattern: 'arrow', top: '#17877d', top2: '#c9ecd9', shorts: '#23303a', shorts2: '#17877d', trim: '#f0c65a', skin: '#8d5a3b', hair: '#17110d', style: 'knot' },
  checker: { label: 'Checker', pattern: 'checker', top: '#c2487d', top2: '#fad7dc', shorts: '#3b1f3f', shorts2: '#c2487d', trim: '#fad7dc', skin: '#f0c5a0', hair: '#54301a', style: 'braid' },
  // Opponents
  tortoise: { label: 'Tortoise shell', pattern: 'tortoise', top: '#2c6a4a', top2: '#a8cf9a', shorts: '#2a2a22', shorts2: '#2c6a4a', trim: '#e6d9a4', skin: '#c98d62', hair: '#1a1410', style: 'bald', beard: 1 },
  web: { label: 'Hemp star', pattern: 'web', top: '#64429a', top2: '#dcc6f5', shorts: '#241a3a', shorts2: '#8e6bc4', trim: '#dcc6f5', skin: '#dba27a', hair: '#130e16', style: 'braid' },
  wolf: { label: 'Wolf fang', pattern: 'wolf', top: '#e4e9e6', top2: '#6d8796', shorts: '#39444d', shorts2: '#e4e9e6', trim: '#a33f3a', accent: '#54707f', skin: '#f2c9ad', hair: '#b98a4e', style: 'short', beard: 0.6 },
  tiger: { label: 'Tiger', pattern: 'tiger', top: '#e6a82a', top2: '#2b1c10', shorts: '#2b1c10', shorts2: '#e6a82a', trim: '#f5e3b5', skin: '#e0b088', hair: '#0f0c0c', style: 'knot' },
  rings: { label: 'Seven treasures', pattern: 'rings', top: '#2f5fa8', top2: '#f0e2c0', shorts: '#1b2440', shorts2: '#2f5fa8', trim: '#e2703a', skin: '#efc6a2', hair: '#141014', style: 'knot' },
  bolt: { label: 'Thunder', pattern: 'bolt', top: '#a8322a', top2: '#f2c14e', shorts: '#231a1c', shorts2: '#a8322a', trim: '#f2c14e', skin: '#6e452e', hair: '#120c0a', style: 'braid' },
  steam: { label: 'Rising steam', pattern: 'steam', top: '#5c6f8f', top2: '#e8e4d6', shorts: '#2a2f3d', shorts2: '#5c6f8f', trim: '#d9a441', skin: '#d8a27c', hair: '#3a2417', style: 'knot' },
  bamboo: { label: 'Bamboo', pattern: 'bamboo', top: '#6d5a2f', top2: '#d8c98a', shorts: '#2b2415', shorts2: '#6d5a2f', trim: '#a33f3a', skin: '#b97f56', hair: '#1a1310', style: 'bald', beard: 0.9 },
  // Real athletes. Invented designs, not copies of their actual gear.
  royal: { label: 'Royal', pattern: 'crown', top: '#1e1c26', top2: '#d4a437', shorts: '#15131b', shorts2: '#d4a437', trim: '#d4a437', accent: '#8a6414', skin: '#eec4a4', hair: '#3a2a1e', style: 'short', beard: 0.5 },
  reef: { label: 'Reef', pattern: 'steam', top: '#e8b93c', top2: '#1f6e58', shorts: '#1f3d34', shorts2: '#e8b93c', trim: '#1f6e58', accent: '#1f6e58', skin: '#f0c8a8', hair: '#7a5530', style: 'short', beard: 0.35 },
  laurel: { label: 'Laurel', pattern: 'rings', top: '#2f7d4f', top2: '#f1d65a', shorts: '#1d3527', shorts2: '#2f7d4f', trim: '#f1d65a', skin: '#d9a47c', hair: '#241812', style: 'short' },
  crest: { label: 'Crest', pattern: 'crown', top: '#ece6d6', top2: '#26407a', shorts: '#26407a', shorts2: '#ece6d6', trim: '#26407a', accent: '#26407a', skin: '#e4b48e', hair: '#2a1c14', style: 'short' },
  slice: { label: 'Slice', pattern: 'wolf', top: '#d9432f', top2: '#f6dc9a', shorts: '#3b1a16', shorts2: '#d9432f', trim: '#f6dc9a', skin: '#efc9a8', hair: '#2c1c12', style: 'short' },
  ember: { label: 'Ember', pattern: 'bolt', top: '#32323a', top2: '#e4622c', shorts: '#1d1c22', shorts2: '#e4622c', trim: '#e4622c', accent: '#b6481c', skin: '#eabf9c', hair: '#33221a', style: 'short', beard: 0.7 },
  fern: { label: 'Fern', pattern: 'bamboo', top: '#2f7a72', top2: '#e8d9a0', shorts: '#1b3634', shorts2: '#2f7a72', trim: '#e8d9a0', skin: '#efc5a2', hair: '#4a3220', style: 'short', beard: 0.3 },
  surf: { label: 'Surf', pattern: 'wave', top: '#3a9cb8', top2: '#fbeecb', shorts: '#17384a', shorts2: '#3a9cb8', trim: '#e9765b', skin: '#e2b088', hair: '#a87a42', style: 'short' },
  nebula: { label: 'Nebula', pattern: 'web', top: '#2b1b4a', top2: '#6fd3b2', shorts: '#170f2b', shorts2: '#6fd3b2', trim: '#6fd3b2', accent: '#4b2f86', skin: '#cf9a70', hair: '#17110e', style: 'short', beard: 0.5 },
  dragon: { label: 'Dragon', pattern: 'tortoise', top: '#b3302f', top2: '#f0eadb', shorts: '#1f4a35', shorts2: '#f0eadb', trim: '#f0eadb', skin: '#f3cdb0', hair: '#7a4526', style: 'braid' },
  bull: { label: 'Bull', pattern: 'arrow', top: '#29468c', top2: '#d9dfe8', shorts: '#17223f', shorts2: '#29468c', trim: '#f0c65a', skin: '#c98f66', hair: '#1b1310', style: 'bald', beard: 0.4 },
  steel: { label: 'Steel', pattern: 'checker', top: '#4b5560', top2: '#c7ccd0', shorts: '#23292f', shorts2: '#c7ccd0', trim: '#c23a22', skin: '#dba67e', hair: '#1c1512', style: 'short', beard: 0.5 },
  lagoon: { label: 'Lagoon', pattern: 'rings', top: '#176f8a', top2: '#dff0e4', shorts: '#102f40', shorts2: '#176f8a', trim: '#f0c65a', skin: '#deaa82', hair: '#1c1410', style: 'short' },
  coral: { label: 'Coral', pattern: 'wave', top: '#d95c6c', top2: '#fbe3c8', shorts: '#4a1f33', shorts2: '#d95c6c', trim: '#fbe3c8', skin: '#ecc09c', hair: '#4b2d1c', style: 'braid' },
  orchid: { label: 'Orchid', pattern: 'steam', top: '#8a3f8f', top2: '#f3d6ea', shorts: '#331a3d', shorts2: '#8a3f8f', trim: '#f0c65a', skin: '#d9a27a', hair: '#1f1410', style: 'knot' },
  dove: { label: 'Dove', pattern: 'web', top: '#f2ecdc', top2: '#b9a98a', shorts: '#e6dcc4', shorts2: '#8a7a5c', trim: '#2b2b33', accent: '#6d6146', skin: '#dfae88', hair: '#1f1713', style: 'short' },
};
export const PLAYER_KITS = ['wave', 'arrow', 'checker', 'rings', 'bolt', 'steam'];
export const BELT_COLORS = ['#f4f1e6', '#2f63b8', '#6f3f9c', '#6e4424', '#181512'];
