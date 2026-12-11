import { useState } from 'react';
import InstructorNavbar from '@/components/layout/InstructorNavbar';
import InstructorSidebar from '@/components/layout/InstructorSidebar';

export default function DashboardLayout({
  children,
  SidebarComponent = InstructorSidebar,
  NavbarComponent = InstructorNavbar,
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background text-text-primary">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[10px] focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <SidebarComponent
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col lg:pl-[250px]">
        <NavbarComponent onOpenSidebar={() => setIsSidebarOpen(true)} />

        <main id="main-content" className="flex-1 pt-[72px]">
          <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}