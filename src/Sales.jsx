import {useState,useEffect} from 'react';import * as XLSX from 'xlsx';import {sb} from './supabase';
const z=n=>String(n).padStart(2,'0');const ymd=d=>d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());
export default function Sales(){
 const [month,setMonth]=useState(ymd(new Date()).slice(0,7));const [day,setDay]=useState(ymd(new Date()));const [rows,setRows]=useState([]);const [k,setK]=useState(0);
 useEffect(()=>{const [y,m]=month.split('-').map(Number);
  sb.from('orders').select('id,table_no,phone,note,created_at,paid_at,order_items(name,qty,price)').eq('paid',true).gte('paid_at',new Date(y,m-1,1).toISOString()).lt('paid_at',new Date(y,m,1).toISOString()).order('paid_at').then(({data})=>setRows(data||[]))},[month,k]);
 const L=rows.flatMap(o=>o.order_items.map(i=>({Date:ymd(new Date(o.paid_at)),Time:new Date(o.paid_at).toLocaleTimeString(),Order:o.id,Table:o.table_no,Item:i.name,Qty:i.qty,Price:i.price,Total:i.qty*i.price})));
 const O=rows.map(o=>({Date:ymd(new Date(o.paid_at)),'Ordered at':new Date(o.created_at).toLocaleTimeString(),'Paid at':new Date(o.paid_at).toLocaleTimeString(),Order:o.id,Table:o.table_no,Phone:o.phone||'',Note:o.note||'',Items:o.order_items.map(i=>i.qty+'× '+i.name).join(', '),Total:o.order_items.reduce((s,i)=>s+i.qty*i.price,0)}));
 const [y,m]=month.split('-').map(Number);const days=Array.from({length:new Date(y,m,0).getDate()},(_,i)=>month+'-'+z(i+1));
 const S=days.map(d=>({Date:d,Orders:new Set(L.filter(l=>l.Date===d).map(l=>l.Order)).size,Sales:L.filter(l=>l.Date===d).reduce((s,l)=>s+l.Total,0)}));
 const sum=S.reduce((s,x)=>s+x.Sales,0),ord=S.reduce((s,x)=>s+x.Orders,0),mx=Math.max(1,...S.map(x=>x.Sales));
 const top=Object.entries(L.reduce((a,l)=>(a[l.Item]=(a[l.Item]||0)+l.Qty,a),{})).sort((a,b)=>b[1]-a[1]).slice(0,5);
 const pts=S.map((x,i)=>[30+i*(560/Math.max(1,S.length-1)),170-(x.Sales/mx)*150]);
 const dl=(name,sheets)=>{const wb=XLSX.utils.book_new();sheets.forEach(([n,d])=>XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(d),n));XLSX.writeFile(wb,name)};
 const dayLines=L.filter(l=>l.Date===day),dayO=O.filter(o=>o.Date===day);
 return <div className="noprint"><div className="cards"><div className="card"><small>{month} sales</small><h2>₹{sum}</h2></div><div className="card"><small>Orders</small><h2>{ord}</h2></div><div className="card"><small>Avg / order</small><h2>₹{ord?Math.round(sum/ord):0}</h2></div></div>
  <p><input type="month" value={month} onChange={e=>setMonth(e.target.value)}/> <button className="btn alt" onClick={()=>setK(k+1)}>↻ Refresh</button></p>
  <svg viewBox="0 0 620 200" style={{width:'100%',background:'#fff',borderRadius:10}}><polyline fill="none" stroke="#4a5a3c" strokeWidth="2.5" points={pts.map(p=>p.join(',')).join(' ')}/>{pts.map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r="3.5" fill="#4a5a3c"><title>{S[i].Date}: ₹{S[i].Sales}</title></circle>)}
   {[0,5,10,15,20,25,30].filter(i=>i<S.length).map(i=><text key={i} x={pts[i][0]} y="192" fontSize="10" textAnchor="middle">{i+1}</text>)}<text x="6" y="14" fontSize="10">Daily sales ₹ (max {mx})</text></svg>
  <h3>Download Excel</h3><p><input type="date" value={day} onChange={e=>setDay(e.target.value)}/> <button className="btn" onClick={()=>dl('SoulSaga-Sales-'+day+'.xlsx',[['Orders',dayO],['Items',dayLines],['Summary',S.filter(x=>x.Date===day)]])}>Daily file</button> <button className="btn" onClick={()=>dl('SoulSaga-Sales-'+month+'.xlsx',[['Orders',O],['Items',L],['Daily Summary',S]])}>Monthly file</button></p>
  <h3>Top items</h3>{top.map(([n,q])=><div className="row" key={n}><span>{n}</span><b>{q} sold</b></div>)}
  <h3>Orders on {day} (order by order)</h3><div style={{overflowX:'auto'}}><table><thead><tr><th>Order #</th><th>Table</th><th>Ordered</th><th>Items</th><th>Total</th></tr></thead><tbody>{dayO.map(o=><tr key={o.Order}><td>#{o.Order}</td><td>{o.Table}</td><td>{o['Ordered at']}</td><td>{o.Items}</td><td>₹{o.Total}</td></tr>)}</tbody></table></div>{!dayO.length&&<p className="note">No paid orders on this date.</p>}</div>}
