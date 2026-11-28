import type { Metadata } from 'next';
import {db} from '@/lib/db';
import './platform.css';
export const dynamic='force-dynamic'; export async function generateMetadata():Promise<Metadata>{const rows=await db.siteSetting.findMany().catch(()=>[]);return {title:rows.find(r=>r.key==='siteTitle')?.value||'AI Connectra | AI Capstone Projects',description:rows.find(r=>r.key==='siteDescription')?.value||'Explore AI capstone projects across academic disciplines.'}};
export default function Layout({children}:{children:React.ReactNode}) {return <html lang="en" className="light"><head><link rel="stylesheet" href="/css/styles.css"/><link rel="icon" href="/favicon.ico"/><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700;800&display=swap"/></head><body>{children}</body></html>}
