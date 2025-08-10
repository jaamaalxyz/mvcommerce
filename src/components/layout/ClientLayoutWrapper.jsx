'use client';

import { usePathname } from 'next/navigation';
import Navbar from './Navbar';
import Footer from './Footer';

const ClientLayoutWrapper = ({ children }) => {
  const pathname = usePathname();
  
  // Check if current route is an admin route
  const isAdminRoute = pathname.startsWith('/admin');
  
  // For admin routes, render children without navbar/footer
  if (isAdminRoute) {
    return <>{children}</>;
  }
  
  // For regular routes, render with navbar and footer
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default ClientLayoutWrapper;