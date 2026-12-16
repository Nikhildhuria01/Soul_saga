import {useState,useEffect} from 'react';import {useParams} from 'react-router-dom';import {sb,useLive} from './supabase';
export default function Menu(){
 const {table}=useParams();const [items,setItems]=useState([]);const [cart,setCart]=useState({});const [open,setOpen]=useState(false);const [done,setDone]=useState(false);const [busy,setBusy]=useState(false);
 useLive(async()=>{const {data}=await sb.from('menu_items').select('*').order('id');setItems(data||[])});
 useEffect(()=>{setCart(c=>{const n={};for(const it of items)if(it.available&&c[it.id])n[it.id]=c[it.id];return n})},[items]); // drop items switched off meanwhile
 const cats=[...new Set(items.map(i=>i.category))];const L=items.filter(i=>cart[i.id]);const n=L.reduce((s,i)=>s+cart[i.id],0),total=L.reduce((s,i)=>s+cart[i.id]*i.price,0);
 const add=(id,d)=>setCart(c=>{const q=Math.max(0,(c[id]||0)+d),x={...c};q?x[id]=q:delete x[id];return x});
 async function place(){setBusy(true);const {error}=await sb.rpc('place_order',{p_table:+table,p_items:L.map(i=>({id:i.id,qty:cart[i.id]}))});setBusy(false);
  if(error){alert(error.message.includes('UNAVAILABLE')?'Sorry, an item just became unavailable. Please review your order.':'Network issue, please try again');return}
  setCart({});setOpen(false);setDone(true)}
 if(done)return <div className="m center"><div className="hero"><h1>SOUL SAGA</h1><small>CAFÉ · BISTRO</small></div><div className="p"><div style={{fontSize:56}}>🌿</div><h2>Order placed!</h2><p>Table {table} · we’re preparing your food.<br/>Pay at the counter when you’re done.</p>
  <a className="btn big" href={import.meta.env.VITE_GOOGLE_REVIEW_URL} target="_blank">⭐ Rate us on Google</a><br/><br/><button className="btn alt big" onClick={()=>setDone(false)}>Order more</button></div></div>;
 return <div className="m"><div className="hero"><h1>SOUL SAGA</h1><small>CAFÉ · BISTRO · Table {table}</small></div>
  <div className="chips">{cats.map(c=><a key={c} onClick={()=>document.getElementById(c)?.scrollIntoView({behavior:'smooth',block:'start'})}>{c}</a>)}</div>
  <div className="p" style={{paddingBottom:100}}>{cats.map(c=><div key={c} id={c} className="sec"><h3>{c}</h3>{items.filter(i=>i.category===c).map(it=>
   <div className={'item'+(it.available?'':' off')} key={it.id}><div><div className="nm">{it.name}</div><div className="pr">₹{it.price}</div></div>
   {!it.available?<span className="tag">Unavailable</span>:cart[it.id]?<div className="qty"><button onClick={()=>add(it.id,-1)}>−</button><b>{cart[it.id]}</b><button onClick={()=>add(it.id,1)}>+</button></div>:<button className="add" onClick={()=>add(it.id,1)}>ADD</button>}</div>)}</div>)}</div>
  {n>0&&!open&&<div className="bar" onClick={()=>setOpen(true)}><span>{n} item{n>1?'s':''} · ₹{total}</span><b>View order ›</b></div>}
  {open&&<div className="ov" onClick={()=>setOpen(false)}><div className="sheet" onClick={e=>e.stopPropagation()}><h3>Your order · Table {table}</h3>
   {L.map(i=><div className="item" key={i.id}><div><div className="nm">{i.name}</div><div className="pr">₹{i.price*cart[i.id]}</div></div><div className="qty"><button onClick={()=>add(i.id,-1)}>−</button><b>{cart[i.id]}</b><button onClick={()=>add(i.id,1)}>+</button></div></div>)}
   {!n&&<p>Cart is empty</p>}<div className="item"><b>Total</b><b>₹{total}</b></div><button className="btn big" disabled={busy||!n} onClick={place}>{busy?'Placing…':'Place Order'}</button></div></div>}</div>}
