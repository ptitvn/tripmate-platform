import Link from 'next/link';
import { Compass } from 'lucide-react';

export function Brand() {
  return (
    <Link href="/" className="brand">
      <span className="brand-icon"><Compass size={24} /></span>
      <span>
        Trip<span className="brand-accent">Mate</span>
        <small>GO TOGETHER</small>
      </span>
    </Link>
  );
}
