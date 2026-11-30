import Link from 'next/link';
import {operatorDetails} from '@/lib/operator';

export default function Policies() {
  const {privacy, terms, refund} = operatorDetails();
  return <main className="wrap section"><h1>Privacy and enrollment policies</h1>
    <section className="plain-card"><h2>Learning and account data</h2>
      <p>Open Academy progress and theme preferences are stored in your browser. Signing in connects your bookmarks, course progress and profile to your account. Stripe processes subscription checkout when paid enrollment is available.</p>
      <p>Use the support channel for questions about your account or a correction to learning materials.</p><Link href="/contact">Contact support</Link>
    </section><section className="section"><h2>Operator policies</h2>
      {Object.entries({'Privacy policy':privacy,'Enrollment terms':terms,'Refund and cancellation policy':refund}).map(([label,url])=>
        <p key={label}>{url ? <a href={url}>{label}</a> : <span>{label} — awaiting publication by the site operator.</span>}</p>)}
    </section></main>;
}
