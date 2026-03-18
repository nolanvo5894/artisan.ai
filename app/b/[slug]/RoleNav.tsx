'use client';

import Link from 'next/link';
import { useRole } from '@/lib/role-context';
import { useRouter } from 'next/navigation';

interface RoleNavProps {
  slug: string;
  proposalNoun: string;
}

export default function RoleNav({ slug, proposalNoun }: RoleNavProps) {
  const { role, clearRole } = useRole();
  const router = useRouter();

  return (
    <div className="flex items-center gap-4 text-[13px] font-medium">
      {role === 'owner' ? (
        <>
          <Link href={`/b/${slug}/dashboard`} className="text-clay hover:text-foreground transition-colors">
            Dashboard
          </Link>
          <Link href={`/b/${slug}`} className="text-clay hover:text-foreground transition-colors">
            Customer View
          </Link>
          <Link href="/owner" className="text-ash hover:text-foreground transition-colors">
            All Businesses
          </Link>
        </>
      ) : (
        <>
          <Link href={`/b/${slug}`} className="text-clay hover:text-foreground transition-colors">
            Get a {proposalNoun}
          </Link>
          <Link href="/browse" className="text-ash hover:text-foreground transition-colors">
            Browse All
          </Link>
        </>
      )}
      <span className={`text-[10px] tracking-wider uppercase px-2.5 py-0.5 rounded-full font-medium ${
        role === 'owner'
          ? 'text-olive bg-olive/[0.06]'
          : 'text-accent bg-accent/[0.06]'
      }`}>
        {role === 'owner' ? 'Owner' : 'Customer'}
      </span>
      <button
        onClick={() => { clearRole(); router.push('/'); }}
        className="text-ash hover:text-foreground transition-colors text-[12px]"
      >
        Switch
      </button>
    </div>
  );
}
