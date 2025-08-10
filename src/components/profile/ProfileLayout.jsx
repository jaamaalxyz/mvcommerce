'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const ProfileLayout = ({ children }) => {
  const pathname = usePathname();

  const navItems = [
    { href: '/profile', label: 'Profile' },
    { href: '/profile/addresses', label: 'Addresses' },
    { href: '/orders', label: 'Orders' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 bg-gray-50">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <aside>
          <nav className="flex flex-col space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'px-4 py-2 rounded-md text-sm font-medium',
                  pathname === item.href
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="md:col-span-3">{children}</main>
      </div>
    </div>
  );
};

export default ProfileLayout;
