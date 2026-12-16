import {useEffect,useState} from 'react';import {useParams,useSearchParams} from 'react-router-dom';import QRCode from 'qrcode';
// /qr/1 -> QR for table 1.  /qr/1?n=12 -> QRs for tables 1..12. Uses the address you opened this page on.
export default function Qr(){const {table='1'}=useParams();const [sp]=useSearchParams();const [list,setList]=useState([]);const n=+sp.get('n')||0;
 useEffect(()=>{(async()=>{const ts=n?Array.from({length:n},(_,i)=>i+1):[+table];setList(await Promise.all(ts.map(async t=>({t,u:location.origin+'/t/'+t,img:await QRCode.toDataURL(location.origin+'/t/'+t,{width:300,margin:1})}))))})()},[table,n]);
 return <div className="p center"><div className="grid">{list.map(q=><div className="card center" key={q.t}><h3>SOUL SAGA</h3><img src={q.img} width="220"/><b>Table {q.t}</b><br/><small>Scan to view menu & order</small><br/><small>{q.u}</small></div>)}</div><br/><button className="btn" onClick={()=>print()}>Print</button></div>}
