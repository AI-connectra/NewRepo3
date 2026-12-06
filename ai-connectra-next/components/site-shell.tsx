'use client';
import Link from 'next/link';import {useEffect,useState} from 'react';import {Icon} from './icon';
export function Header(){const [dark,setDark]=useState(false);const [menu,setMenu]=useState(false);useEffect(()=>{setDark(document.documentElement.dataset.theme==='dark')},[]);useEffect(()=>{
  function closeMenus(event:PointerEvent|KeyboardEvent){
    if(event instanceof KeyboardEvent && event.key!=='Escape')return;
    document.querySelectorAll<HTMLDetailsElement>('.site-header details[open]').forEach(detail=>{
      if(event instanceof KeyboardEvent || !(event.target instanceof Node && detail.contains(event.target))){
        if(event instanceof KeyboardEvent && detail.contains(document.activeElement))detail.querySelector('summary')?.focus();
        detail.open=false;
      }
    });
  }
  document.addEventListener('pointerdown',closeMenus);document.addEventListener('keydown',closeMenus);
  return ()=>{document.removeEventListener('pointerdown',closeMenus);document.removeEventListener('keydown',closeMenus)};
},[]);function toggle(){const next=!dark;setDark(next);document.documentElement.dataset.theme=next?'dark':'light';try{localStorage.setItem('connectra-theme',next?'dark':'light')}catch{}}return <header className="site-header"><div className="wrap nav-row"><Link className="brand" href="/"><span className="brand-mark"><Icon name="network" size={25}/></span><span>AI <b>Connectra</b><small>Learning · Research · Innovation</small></span></Link><button className="icon-btn mobile-toggle" aria-label="Toggle navigation" aria-expanded={menu} onClick={()=>setMenu(!menu)}><Icon name="menu"/></button><nav aria-label="Main navigation" className={menu?'main-nav open':'main-nav'} onClick={e=>{const target=e.target as HTMLElement;if(target.closest('a')){setMenu(false);e.currentTarget.querySelectorAll('details').forEach(d=>d.removeAttribute('open'))}}}><details className="nav-group"><summary>Explore</summary><div className="nav-pop"><Link href="/projects">All projects</Link><Link href="/#disciplines">Academic disciplines</Link><Link href="/projects?difficulty=Beginner">Beginner projects</Link><Link href="/projects?focus=research">Research-oriented projects</Link></div></details><details className="nav-group"><summary>Learn</summary><div className="nav-pop"><Link href="/academy">Learning pathway</Link><Link href="/academy#python">Python for AI</Link><Link href="/academy#math">Mathematics for AI</Link><Link href="/academy#ml">Machine learning</Link><Link href="/academy#dl">Deep learning</Link><Link href="/courses">Published courses</Link></div></details><details className="nav-group"><summary>Resources</summary><div className="nav-pop"><Link href="/resources#datasets">Dataset library</Link><Link href="/resources#research">Research guides</Link><Link href="/resources#notebooks">Starter notebooks</Link><Link href="/resources#project-guides">Project guides</Link></div></details><Link href="/about">About</Link></nav><div className="nav-actions"><Link className="icon-btn" href="/projects" aria-label="Search projects"><Icon name="search"/></Link><button className="icon-btn" aria-label={dark?'Light mode':'Dark mode'} onClick={toggle}><Icon name={dark?'sun':'moon'}/></button><details className="nav-group account-menu"><summary><Icon name="user" size={16}/> Account</summary><div className="nav-pop"><Link href="/student">Sign in / Student workspace</Link><Link href="/student?tab=Saved">Saved projects</Link><Link href="/student?tab=Account">Account settings</Link></div></details></div></div></header>}
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand-col">
          <Link href="/" className="brand">
            <span className="brand-mark footer-mark">
              <Icon name="network" />
            </span>
            AI Connectra
          </Link>
          <p>Where artificial intelligence meets every discipline.</p>
          <p className="muted">
            Research and learning materials are educational, not certified
            professional advice.
          </p>
        </div>

        <div className="footer-col">
          <h3>Discover</h3>
          <Link href="/projects">Project library</Link>
          <Link href="/academy">Learning pathways</Link>
          <Link href="/courses">Course catalog</Link>
        </div>

        <div className="footer-col">
          <h3>Resources</h3>
          <Link href="/resources#datasets">Dataset library</Link>
          <Link href="/resources#research">Research guides</Link>
          <Link href="/resources#notebooks">Starter notebooks</Link>
        </div>

        <div className="footer-col">
          <h3>Platform</h3>
          <Link href="/student">Student workspace</Link>
          <Link href="/about#access">Access and payments</Link>
          <Link href="/policies">Privacy and enrollment policies</Link>
          <Link href="/contact">Contact</Link>
        </div>

        <div className="footer-contact-card">
          <h3>Contact</h3>
          <a className="footer-contact-row" href="tel:+8801733342787">
            <span className="footer-contact-icon amber" aria-hidden="true">
              <Icon name="activity" size={16} />
            </span>
            <span>
              <small>Phone</small>
              <strong>01733342787</strong>
            </span>
          </a>
          <a
            className="footer-contact-row"
            href="https://www.facebook.com/AIConnectra"
            target="_blank"
            rel="noreferrer"
          >
            <span className="footer-contact-icon teal" aria-hidden="true">
              <Icon name="globe" size={16} />
            </span>
            <span>
              <small>Facebook</small>
              <strong>AIConnectra</strong>
            </span>
          </a>
        </div>
      </div>

      <div className="wrap footer-bottom">
        <span>© {new Date().getFullYear()} AI Connectra</span>
        <span>Discover. Learn. Build. Evaluate. Showcase.</span>
      </div>
    </footer>
  );
}
