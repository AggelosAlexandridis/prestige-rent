const Config = {
  // API_BASE_URL: 'http://localhost:4567/api/',
  // API_BASE_URL: 'https://api.prestige-rent.shop/api/',
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'https://api.prestige-rent.shop/api/',
  PRIMARY_COLOR: '#006fff',
  ACCENT_COLOR: 'rgba(226,227,226,0.66)',
  HOVER_COLOR: '#E6E6E6FF',
  DISABLE_COLOR: 'rgba(68,71,78,0.53)',
  SELECT_COLOR: 'rgba(5,104,236,0.53)',
  API_TOKEN: '',
  per_page: 35,
};

export default Config;
