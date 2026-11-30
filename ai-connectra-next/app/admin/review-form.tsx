'use client';
import {useEffect,useState} from 'react';

export function ReviewForm({token,project}:{token:string;project:{id:string;data:Record<string,unknown>}}) {
  const [role,setRole]=useState('Technical'),[note,setNote]=useState(''),[status,setStatus]=useState('');
  const [entries,setEntries]=useState<{role:string;note:string;createdAt:string}[]>([]),[version,setVersion]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    fetch('/api/admin/reviews?id='+encodeURIComponent(project.id),{headers:{Authorization:'Bearer '+token},signal:controller.signal})
      .then(async r=>{if(r.ok)setEntries(await r.json());else setEntries([])})
      .catch(()=>{if(!controller.signal.aborted)setStatus('Saved reviews could not be loaded.')});
    return ()=>controller.abort();
  },[project.id,token,version]);
  return <fieldset><legend>Sign off the saved guide</legend>
    {entries.map(entry=><p key={entry.role}><strong>{entry.role}</strong> · {entry.createdAt.slice(0,10)}<br/>{entry.note}</p>)}<label>Review type<select value={role} onChange={e=>setRole(e.target.value)}><option>Technical</option><option>Academic</option></select></label>
    <label>Review record<textarea value={note} maxLength={2000} onChange={e=>setNote(e.target.value)}
      placeholder="Identify the data, references or notebook run you inspected and record your conclusion."/></label>
    <button type="button" disabled={!note.trim()} onClick={async()=>{
      try {
        const res=await fetch('/api/admin/reviews',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
          body:JSON.stringify({id:project.id,data:project.data,role,note})});
        const result=await res.json();setStatus(res.ok?'Review recorded for this version.':result.error);
        if(res.ok){setNote('');setVersion(v=>v+1)}
      } catch {setStatus('Review could not be saved.');}
    }}>Record {role.toLowerCase()} approval</button><p role="status">{status}</p>
  </fieldset>;
}
