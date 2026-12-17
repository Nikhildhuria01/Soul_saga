import {useState,useRef} from 'react';import {sb,useLive,beep,Gate} from './supabase';
function K(){const [o,setO]=useState([]);const n=useRef(null);
 useLive(async()=>{const {data}=await sb.from('orders').select('*,order_items(*)').in('status',['placed','preparing']).order('created_at');if(!data)return;if(n.current!==null&&data.length>n.current)beep();n.current=data.length;setO(data)});
 const set=async(id,s)=>{const {error}=await sb.from('orders').update({status:s}).eq('id',id);if(error)alert(error.message)};const ago=t=>Math.floor((Date.now()-new Date(t))/60000)+' min ago';
 return <div className="p"><h2>Kitchen ({o.length})</h2><div className="grid">{o.map(x=><div className={'card '+x.status} key={x.id}><h3>Table {x.table_no} <small>#{x.id} · {ago(x.created_at)}</small></h3>
  {x.order_items.map(i=><div key={i.id}><b>{i.qty}×</b> {i.name}</div>)}{x.note&&<div className="nt">📝 <b>NOTE:</b> {x.note}</div>}<div style={{marginTop:10}}>{x.status==='placed'&&<button className="btn alt" onClick={()=>set(x.id,'preparing')}>Start</button>} <button className="btn" onClick={()=>set(x.id,'ready')}>✔ Done</button></div></div>)}</div>{!o.length&&<p>No pending orders.</p>}</div>}
export default()=><Gate role="kitchen" title="Kitchen"><K/></Gate>;
