import {createClient} from '@supabase/supabase-js';
import {useEffect,useState} from 'react';
import {Sign} from './Brand';
// separate login storage per panel, so admin, kitchen and customer tabs in ONE browser don't overwrite each other's session
const part=location.pathname.startsWith('/admin')?'admin':location.pathname.startsWith('/kitchen')?'kitchen':'public';
export const sb=createClient(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_ANON_KEY,{auth:{storageKey:'ss-auth-'+part}});
export function useLive(load){useEffect(()=>{load();const ch=sb.channel('l'+Math.random()).on('postgres_changes',{event:'*',schema:'public'},()=>load()).subscribe();return()=>{sb.removeChannel(ch)}},[]);}
export const beep=()=>{try{const a=new AudioContext(),o=a.createOscillator();o.connect(a.destination);o.frequency.value=880;o.start();setTimeout(()=>o.stop(),400)}catch{}};
// Login gate: only users whose staff.role === role get in
export function Gate({role,title,children}){
 const [ok,setOk]=useState(null),[e,setE]=useState(''),[p,setP]=useState(''),[err,setErr]=useState('');
 const check=async()=>{const {data:{session}}=await sb.auth.getSession();if(!session)return setOk(false);
  const {data}=await sb.from('staff').select('role').maybeSingle();if(data?.role===role)return setOk(true);
  await sb.auth.signOut();setOk(false);setErr('This account cannot open this panel')};
 useEffect(()=>{check()},[]);
 const login=async ev=>{ev.preventDefault();setErr('');const {error}=await sb.auth.signInWithPassword({email:e,password:p});error?setErr(error.message):check()};
 if(ok===null)return <div className="p">Loading…</div>;
 if(!ok)return <div className="lgn"><div className="board"><Sign s={72}/></div><div className="rl">{title}</div><form className="lgf" onSubmit={login}><input placeholder="Email" value={e} onChange={x=>setE(x.target.value)}/><input type="password" placeholder="Password" value={p} onChange={x=>setP(x.target.value)}/><button className="btn">Log in</button>{err&&<p className="err">{err}</p>}</form></div>;
 return <><div className="top"><Sign s={34}/><span className="rl">{title}</span><button className="btn alt sm" onClick={async()=>{await sb.auth.signOut();setOk(false)}}>Logout</button></div>{children}</>}