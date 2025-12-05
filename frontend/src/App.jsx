import React, { useEffect, useMemo, useState } from 'react'
import { getOdds, scanArb, calcBonus, listBets, createBet } from './api'

export default function App(){
  const [sport, setSport] = useState('basketball_nba')
  const [odds, setOdds] = useState([])
  const [arbs, setArbs] = useState([])
  const [bets, setBets] = useState([])
  const [stake, setStake] = useState(50)
  const [status, setStatus] = useState('Idle')

  useEffect(()=>{ refresh() },[])

  async function refresh(){
    setStatus('Loading odds...')
    try {
      const [o, a, b] = await Promise.all([getOdds(sport), scanArb(sport), listBets()])
      setOdds(o); setArbs(a.opportunities || []); setBets(b); setStatus('Ready')
    } catch(e){ setStatus('Error loading'); console.error(e) }
  }

  return (<>
    <header>
      <h1>Better Bets – IronLord12</h1>
      <div className="grid" style={{gridTemplateColumns:'1fr auto', gap:8}}>
        <select value={sport} onChange={e=>setSport(e.target.value)}>
          <option value="basketball_nba">NBA</option>
          <option value="americanfootball_nfl">NFL</option>
          <option value="icehockey_nhl">NHL</option>
          <option value="baseball_mlb">MLB</option>
        </select>
        <button onClick={refresh}>Scan</button>
      </div>
    </header>
    <div className="container">
      <div className="row">
        <div className="card" style={{minWidth:260}}>
          <h3>Scan Center</h3>
          <p className="small">{status}</p>
          <div className="grid">
            <button onClick={refresh}>EV/CLV/Bonus/Arb Scan</button>
            <input value={stake} onChange={e=>setStake(Number(e.target.value)||0)} placeholder="Default Stake" />
          </div>
          <p className="small">Default stake is used when logging from cards.</p>
        </div>
        <div className="card">
          <h3>Your Bets</h3>
          <table><thead><tr><th>Matchup</th><th>Pick</th><th>Odds</th><th>Kelly</th><th>CLV%</th><th>Status</th></tr></thead>
          <tbody>
            {bets.map(b=>(<tr key={b._id}><td>{b.matchup}</td><td>{b.selection}</td><td>{b.american}</td><td>{((b.kelly||0)*100).toFixed(1)}%</td><td>{(b.clvPct||0).toFixed(2)}</td><td>{b.status}</td></tr>))}
          </tbody></table>
        </div>
      </div>
      <div className="row">
        <div className="card" style={{flex:2}}>
          <h3>Live Odds</h3>
          <OddsList data={odds} stake={stake} onLog={async (bet)=>{
            const saved = await createBet(bet)
            setBets([saved, ...bets])
          }}/>
        </div>
        <div className="card">
          <h3>Arbitrage Finder</h3>
          <p className="small">Best 2-way opportunities</p>
          <table><thead><tr><th>Matchup</th><th>Edge%</th></tr></thead>
            <tbody>{arbs.map((a,i)=>(<tr key={i}><td>{a.away} @ {a.home}</td><td><span className="badge good">{a.edgePct.toFixed(2)}%</span></td></tr>))}</tbody>
          </table>
        </div>
      </div>
      <div className="row">
        <div className="card">
          <h3>Bonus Bets Tool</h3>
          <BonusTool />
        </div>
      </div>
    </div>
  </>)
}

function OddsList({ data, stake, onLog }){
  const events = data || []
  return (
    <div className="grid" style={{gridTemplateColumns:'1fr 1fr'}}>
      {events.slice(0,12).map((ev)=>{
        const mk = (ev.bookmakers?.[0]?.markets?.[0]) || null
        const oA = mk?.outcomes?.[0]; const oB = mk?.outcomes?.[1]
        if (!oA || !oB) return null
        return <BetCard key={ev.id} ev={ev} oA={oA} oB={oB} stake={stake} onLog={onLog} />
      })}
    </div>
  )
}

function BetCard({ ev, oA, oB, stake, onLog }){
  const [side,setSide]=React.useState(oA.name)
  const current = side===oA.name ? oA : oB
  const [trueProb,setTrueProb]=React.useState(0.55)

  const kelly = React.useMemo(()=>{
    const b = (Math.abs(current.price)>0? (current.price>0? current.price/100: 100/Math.abs(current.price)) : 0)
    const p = trueProb; const q = 1-p
    const f = (b*p - q)/b
    return Math.max(0, f||0)
  },[current,trueProb])

  const evv = React.useMemo(()=>{
    const dec = current.price>0? 1+current.price/100: 1+100/Math.abs(current.price)
    const b = dec-1; const p = trueProb; const q=1-p
    return (p*b - q) * stake
  },[current,trueProb,stake])

  const isGood = evv>=0

  return (
    <div className="card" style={{borderColor:isGood? 'var(--green)':'var(--red)'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div><div style={{fontWeight:700}}>{ev.away_team} @ {ev.home_team}</div>
        <div className="small">{new Date(ev.commence_time).toLocaleString()}</div></div>
        <span className={'badge '+(isGood?'good':'bad')}>{isGood?'+EV':'-EV'}</span>
      </div>
      <div className="grid">
        <select value={side} onChange={e=>setSide(e.target.value)}>
          <option value={oA.name}>{oA.name}</option>
          <option value={oB.name}>{oB.name}</option>
        </select>
        <input value={trueProb} onChange={e=>setTrueProb(Number(e.target.value)||0)} step="0.01" min="0" max="1" />
      </div>
      <div className="grid">
        <div>Odds: <b>{current.price}</b></div>
        <div>Kelly: <b>{(kelly*100).toFixed(1)}%</b></div>
        <div>EV on ${stake}: <b style={{color:isGood?'var(--green)':'var(--red)'}}>{evv.toFixed(2)}</b></div>
      </div>
      <button className="primary" onClick={()=> onLog({
        sport:'', league:'', eventId:ev.id, matchup:`${ev.away_team} @ ${ev.home_team}`,
        selection: side, book: ev.bookmakers?.[0]?.title || 'Unknown', american: current.price,
        stake, trueProb, kelly
      })}>Log Bet</button>
    </div>
  )
}

function BonusTool(){
  const [stake,setStake]=React.useState(100)
  const [american,setAmerican]=React.useState(150)
  const [trueProb,setTrueProb]=React.useState(0.55)
  const [ev,setEv]=React.useState(null)
  async function calc(){
    const r = await calcBonus({ type:'bet_credit', stake, american, trueProb })
    setEv(r.ev)
  }
  return (<div>
    <div className="grid">
      <input value={stake} onChange={e=>setStake(Number(e.target.value)||0)} placeholder="Stake" />
      <input value={american} onChange={e=>setAmerican(Number(e.target.value)||0)} placeholder="American Odds" />
      <input value={trueProb} onChange={e=>setTrueProb(Number(e.target.value)||0)} step="0.01" />
    </div>
    <button onClick={calc}>Calculate EV</button>
    {ev!==null && <p>EV: <b style={{color:ev>=0?'var(--green)':'var(--red)'}}>${ev.toFixed(2)}</b></p>}
  </div>)
}
