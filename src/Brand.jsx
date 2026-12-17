export const Leaf=({s=52})=><svg width={s} height={s} viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="lg" cx="40%" cy="35%"><stop offset="0" stopColor="#f6dd7a"/><stop offset="1" stopColor="#d9a82b"/></radialGradient></defs>
 <path d="M50 6A44 44 0 1 1 20 82 44 44 0 0 1 50 6Z" fill="url(#lg)" transform="rotate(-20 50 50)"/>
 {[0,40,80,120,160,200,240,280,320].map(a=><line key={a} x1="50" y1="52" x2="50" y2="14" stroke="#2f332f" strokeWidth="2.2" strokeLinecap="round" transform={`rotate(${a} 50 52)`}/>)}<circle cx="50" cy="52" r="4" fill="#2f332f"/></svg>;
// signboard-style logo like the cafe's real board: gold leaf + SOUL SAGA + CAFÉ | BISTRO
export const Sign=({s=52})=><div className="sign"><Leaf s={s}/><div><div className="sname" style={{fontSize:s*.58}}>SOUL SAGA</div><div className="ssub" style={{fontSize:Math.max(7,s*.19)}}>CAFÉ · BISTRO</div></div></div>;
