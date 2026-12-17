import {useState,useEffect} from 'react';import {useParams} from 'react-router-dom';import {sb,useLive} from './supabase';
import {Sign} from './Brand';
const EM={'All-Day Breakfast':'🍳','Salads':'🥗','Sandwiches':'🥪','Hand Pulled Pizzetta':'🍕','Pastas':'🍝','Desserts & Bakes':'🍰','Classic Coffee':'☕','Iced Coffee':'🧊','Signature Coffee':'☕','Coolers & Refreshers':'🍹','Shakes':'🥤','Matcha Drinks':'🍵','Smoothies':'🥭'};
const ST={placed:'Received',preparing:'Preparing 👨‍🍳',ready:'Ready ✅'};
const Img=({it})=>it.image_url?<img className="th" src={it.image_url} loading="lazy"/>:<div className="th ph">{EM[it.category]||'🍽️'}</div>;
// defined OUTSIDE Menu: if it lived inside, every keystroke re-created it and the input lost focus
const Sheet=({close,children})=><div className="ov" onClick={close}><div className="sheet" onClick={e=>e.stopPropagation()}>{children}</div></div>;
export default function Menu(){
 const {table}=useParams();const [items,setItems]=useState([]);const [cart,setCart]=useState({});const [sheet,setSheet]=useState(null);const [done,setDone]=useState(false);const [busy,setBusy]=useState(false);
 const [phone,setPhone]=useState(localStorage.ss_phone||'');const [pin,setPin]=useState('');const [my,setMy]=useState([]);const [note,setNote]=useState('');
 const load=async()=>{const {data}=await sb.from('menu_items').select('*').order('id');setItems(data||[])};
 useLive(load);useEffect(()=>{const t=setInterval(load,15000);return()=>clearInterval(t)},[]); // backup refresh
 useEffect(()=>{setCart(c=>{const n={};for(const it of items)if(it.available&&c[it.id])n[it.id]=c[it.id];return n})},[items]);
 const loadMy=async()=>{const {data}=await sb.rpc('my_orders',{p_phone:phone});setMy(data||[])};
 useEffect(()=>{if(sheet!=='orders'||!phone)return;loadMy();const t=setInterval(loadMy,8000);return()=>clearInterval(t)},[sheet,phone]);
 const cats=[...new Set(items.map(i=>i.category))];const L=items.filter(i=>cart[i.id]);const n=L.reduce((s,i)=>s+cart[i.id],0),total=L.reduce((s,i)=>s+cart[i.id]*i.price,0);
 const add=(id,d)=>setCart(c=>{const q=Math.max(0,(c[id]||0)+d),x={...c};q?x[id]=q:delete x[id];return x});
 const login=()=>{if(!/^\d{10}$/.test(pin))return alert('Enter a 10-digit mobile number');localStorage.ss_phone=pin;setPhone(pin);setSheet('orders')};
 const logout=()=>{localStorage.removeItem('ss_phone');setPhone('');setPin('');setMy([]);setSheet(null)};
 async function place(){let ph=phone;if(!ph){if(!/^\d{10}$/.test(pin))return alert('Please enter your 10-digit mobile number to place the order');ph=pin;localStorage.ss_phone=pin;setPhone(pin)}setBusy(true);const {error}=await sb.rpc('place_order',{p_table:+table,p_items:L.map(i=>({id:i.id,qty:cart[i.id]})),p_phone:ph,p_note:note});setBusy(false);
  if(error){alert(error.message.includes('PHONE')?'A valid 10-digit mobile number is required.':error.message.includes('UNAVAILABLE')?'Sorry, an item just became unavailable. Please review your order.':'Could not place order: '+error.message);load();return}
  setCart({});setNote('');setSheet(null);setDone(true)}
 const Hdr=()=><div className="hero"><div className="board"><Sign s={64}/></div><div className="tbl">TABLE {table}</div><button className="ph-btn" onClick={()=>setSheet(phone?'orders':'login')}>{phone?'📱 '+phone.slice(0,2)+'••••'+phone.slice(-2)+' · My orders':'📱 Login to see past orders'}</button></div>;
 if(done)return <div className="m center"><Hdr/><div className="p"><div style={{fontSize:56}}>🌿</div><h2>Order placed!</h2><p>Table {table} · we’re preparing your food.<br/>Pay at the counter when you’re done.</p>
  <a className="btn big" href={import.meta.env.VITE_GOOGLE_REVIEW_URL} target="_blank">⭐ Rate us on Google</a><br/><br/><button className="btn alt big" onClick={()=>setDone(false)}>Order more</button></div>{sheet==='login'&&<Sheet close={()=>setSheet(null)}/>}</div>;
 return <div className="m"><Hdr/>
  <div className="chips">{cats.map(c=><a key={c} onClick={()=>document.getElementById(c)?.scrollIntoView({behavior:'smooth',block:'start'})}>{EM[c]} {c}</a>)}</div>
  <div className="p" style={{paddingBottom:100}}>{cats.map(c=><div key={c} id={c} className="sec"><h3>{EM[c]} {c}</h3>{items.filter(i=>i.category===c).map(it=>
   <div className={'item'+(it.available?'':' off')} key={it.id}><Img it={it}/><div className="inf"><div className="nm">{it.name}</div><div className="pr">₹{it.price}</div></div>
   {!it.available?<span className="tag">Unavailable</span>:cart[it.id]?<div className="qty"><button onClick={()=>add(it.id,-1)}>−</button><b>{cart[it.id]}</b><button onClick={()=>add(it.id,1)}>+</button></div>:<button className="add" onClick={()=>add(it.id,1)}>ADD</button>}</div>)}</div>)}</div>
  {n>0&&!sheet&&<div className="bar" onClick={()=>setSheet('cart')}><span>{n} item{n>1?'s':''} · ₹{total}</span><b>View order ›</b></div>}
  {sheet==='cart'&&<Sheet close={()=>setSheet(null)}><h3>Your order · Table {table}</h3>{L.map(i=><div className="item" key={i.id}><div className="inf"><div className="nm">{i.name}</div><div className="pr">₹{i.price*cart[i.id]}</div></div><div className="qty"><button onClick={()=>add(i.id,-1)}>−</button><b>{cart[i.id]}</b><button onClick={()=>add(i.id,1)}>+</button></div></div>)}
   <div className="item"><b>Total</b><b>₹{total}</b></div>{!phone&&<><p className="note"><b>Mobile number is required</b> so you can track your order.</p><input className="srch" type="tel" inputMode="numeric" maxLength={10} placeholder="10-digit mobile number" value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,''))}/><br/><br/></>}<textarea className="srch" maxLength={300} placeholder="Special note (optional): allergies, no onion, less spicy…" value={note} onChange={e=>setNote(e.target.value)}/><br/><br/><button className="btn big" disabled={busy||!n} onClick={place}>{busy?'Placing…':'Place Order'}</button></Sheet>}
  {sheet==='login'&&<Sheet close={()=>setSheet(null)}><h3>Login with phone</h3><p className="note">See your orders from the last 24 hours.</p><input className="srch" type="tel" inputMode="numeric" maxLength={10} placeholder="10-digit mobile number" value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,''))}/><br/><br/><button className="btn big" onClick={login}>Continue</button></Sheet>}
  {sheet==='orders'&&<Sheet close={()=>setSheet(null)}><h3>My orders (last 24 hrs)</h3>{my.length===0&&<p className="note">No orders in the last 24 hours.</p>}
   {my.map(o=><div className="item" key={o.id} style={{display:'block'}}><div style={{display:'flex',justifyContent:'space-between'}}><b>Table {o.table} · {new Date(o.at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</b><span className="tag">{ST[o.status]||o.status}</span></div>
    {o.items.map((i,k)=><div key={k}>{i.qty}× {i.name} <span style={{float:'right'}}>₹{i.qty*i.price}</span></div>)}<div><b>Total ₹{o.items.reduce((s,i)=>s+i.qty*i.price,0)}</b></div>{o.note&&<div className="note">📝 {o.note}</div>}</div>)}
   <button className="btn alt big" onClick={logout}>Logout</button></Sheet>}</div>}