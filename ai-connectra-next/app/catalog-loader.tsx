"use client";
import {useEffect} from 'react';
export default function CatalogLoader(){useEffect(()=>{if(document.getElementById('connectra-loader'))return; const load=(src:string,id?:string)=>new Promise<void>((resolve,reject)=>{const s=document.createElement('script');s.src=src;if(id)s.id=id;s.onload=()=>resolve();s.onerror=reject;document.body.appendChild(s)});async function boot(){await load('/js/data.js','connectra-loader');await load('/js/dynamic-catalog.js');await load('/js/app.js');}boot().catch(console.error)},[]);return null}
