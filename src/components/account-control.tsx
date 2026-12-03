'use client';

import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {createBrowserClient} from '@supabase/ssr';
import type {User} from '@supabase/supabase-js';
import {ChevronDown,LogOut} from 'lucide-react';
import './account-control.css';

const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const client=url&&key?createBrowserClient(url,key):null;

export default function AccountControl(){
  const [user,setUser]=useState<User|null>(null);
  const [open,setOpen]=useState(false);
  const [ready,setReady]=useState(false);
  const router=useRouter();
  const menuRef=useRef<HTMLDivElement>(null);
  const triggerRef=useRef<HTMLButtonElement>(null);

  useEffect(()=>{
    if(!client){
      setReady(true);
      return;
    }
    client.auth.getUser().then(({data})=>{
      setUser(data.user);
      setReady(true);
    });
    const {data:{subscription}}=client.auth.onAuthStateChange((_event,session)=>setUser(session?.user??null));
    return ()=>subscription.unsubscribe();
  },[]);

  useEffect(()=>{
    if(!open)return;
    function dismissOutside(event:PointerEvent){
      if(event.target instanceof Node&&!menuRef.current?.contains(event.target))setOpen(false);
    }
    function dismissEscape(event:KeyboardEvent){
      if(event.key==='Escape'){
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener('pointerdown',dismissOutside);
    document.addEventListener('keydown',dismissEscape);
    return ()=>{
      document.removeEventListener('pointerdown',dismissOutside);
      document.removeEventListener('keydown',dismissEscape);
    };
  },[open]);

  async function signOut(){
    if(!client)return;
    await client.auth.signOut();
    setOpen(false);
    router.refresh();
  }

  if(!client)return <Link className="account-link" href="/login">Local mode · Sign in</Link>;
  if(!ready)return null;
  if(!user)return <Link className="account-link" href="/login">Log in</Link>;

  return <div className="account-menu" ref={menuRef}>
    <button
      ref={triggerRef}
      className="account-trigger"
      type="button"
      aria-label={`Account: ${user.email||'user'}`}
      aria-expanded={open}
      aria-controls="account-popover"
      onClick={()=>setOpen(value=>!value)}
    >
      <span className="avatar" aria-hidden="true">{(user.email||'U')[0].toUpperCase()}</span>
      <span className="account-email">{user.email}</span>
      <ChevronDown size={15} aria-hidden="true"/>
    </button>
    {open&&<div className="account-popover" id="account-popover">
      <span>{user.email}</span>
      <Link href="/app/profile" onClick={()=>setOpen(false)}>My profile</Link>
      <Link href="/pricing" onClick={()=>setOpen(false)}>Billing</Link>
      <button type="button" onClick={()=>void signOut()}><LogOut size={15} aria-hidden="true"/> Sign out</button>
    </div>}
  </div>;
}
