'use client';
import {useEffect,useState} from 'react';
import {authClient} from '@/lib/auth-client';
export default function Reset(){
 const [password,setPassword]=useState(''),[token,setToken]=useState(''),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false),[done,setDone]=useState(false);
 useEffect(()=>{const params=new URLSearchParams(location.search);setToken(params.get('token')||'');if(!params.get('token')||params.has('error'))setMsg('This reset link is missing or expired. Request a new link from the student workspace.');},[]);
 return <main className="platform"><h1>Reset password</h1><form onSubmit={async e=>{
  e.preventDefault();setBusy(true);setMsg('');
  try{const {error}=await authClient.resetPassword({newPassword:password,token});if(error)throw error;setDone(true);setPassword('');setMsg('Password updated. Return to sign in.');}
  catch(e){setMsg(e instanceof Error?e.message:typeof e==='object'&&e&&'message' in e?String(e.message):'Unable to update password');}
  finally{setBusy(false);}
 }}><label>New password<input type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={password} onChange={e=>setPassword(e.target.value)}/></label><button disabled={!token||busy||done}>Update password</button></form><p role="status">{msg}</p><a href="/student">Student workspace</a></main>;
}
