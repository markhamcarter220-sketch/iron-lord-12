const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:10000';
export async function api(path, opts={}){
  const res = await fetch(`${BASE}${path}`, { headers:{'Content-Type':'application/json',...(opts.headers||{})}, ...opts });
  if(!res.ok) throw new Error(await res.text());
  return res.json();
}
export const getOdds = (sport='basketball_nba') => api(`/api/odds?sport=${sport}`);
export const scanArb = (sport='basketball_nba') => api(`/api/arb/scan?sport=${sport}`);
export const calcEV = (body) => api('/api/ev',{ method:'POST', body: JSON.stringify(body)});
export const calcBonus = (body) => api('/api/bonus/calc',{ method:'POST', body: JSON.stringify(body)});
export const listBets = () => api('/api/bets');
export const createBet = (body) => api('/api/bets',{ method:'POST', body: JSON.stringify(body)});
