import { Outlet } from 'react-router-dom';
import { TopBar } from '@/components/layout/TopBar';
import { BottomNav } from '@/components/layout/BottomNav';
import { Toaster } from '@/components/ui/Toaster';
import { CelebrationHost } from '@/components/celebrations/CelebrationHost';

export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <TopBar />
      <main className="flex-1 px-4 pb-24 pt-5 sm:px-6">
        <div className="mx-auto w-full max-w-3xl animate-fade-in">
          <Outlet />
        </div>
      </main>
      <BottomNav />
      <Toaster />
      <CelebrationHost />
    </div>
  );
}
