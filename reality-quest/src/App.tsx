import { useEffect } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { useAuthStore } from '@/store/useAuthStore';
import { useGameStore, seedSampleQuestsIfNeeded } from '@/store/useGameStore';
import Welcome from '@/pages/Welcome';
import Onboarding from '@/pages/Onboarding';
import Dashboard from '@/pages/Dashboard';
import Quests from '@/pages/Quests';
import Map from '@/pages/Map';
import Inventory from '@/pages/Inventory';
import Profile from '@/pages/Profile';
import Shop from '@/pages/Shop';
import MiniGames from '@/pages/MiniGames';
import Friends from '@/pages/Friends';

function AppRoutes() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const onboarded = useGameStore((s) => s.onboarded);
  const questCount = useGameStore((s) => s.quests.length);

  useEffect(() => {
    if (onboarded && questCount === 0) seedSampleQuestsIfNeeded();
  }, [onboarded, questCount]);

  if (!currentUser) return <Welcome />;
  if (!onboarded) return <Onboarding />;

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/quests" element={<Quests />} />
        <Route path="/map" element={<Map />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/minigames" element={<MiniGames />} />
        <Route path="/friends" element={<Friends />} />
        <Route path="*" element={<Dashboard />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppRoutes />
    </HashRouter>
  );
}
