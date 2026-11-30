import Link from 'next/link';
import {operatorDetails} from '@/lib/operator';

export default function Contact() {
  const {email} = operatorDetails();
  return <main className="wrap section"><h1>Contact AI Connectra</h1>
    <section className="plain-card"><h2>Student and editorial support</h2>
      <p>For a catalog correction, include the project ID, the section and a reference. For account or billing questions, include the course title. Keep passwords and payment details private.</p>
      {email ? <a className="button primary" href={'mailto:' + email}>{email}</a> :
        <p role="status">The site operator has yet to publish a support address.</p>}
      <p><Link href="/policies">Privacy and enrollment policies</Link></p>
    </section></main>;
}
