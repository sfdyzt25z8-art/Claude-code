import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ShopGrid } from '@/components/shop/ShopGrid';

export default function Shop() {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col gap-5 pb-4">
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => navigate(-1)} aria-label="Back" className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]">
          <ArrowLeft size={20} />
        </button>
        <h1 className="font-display text-xl font-bold text-[var(--color-text)]">Shop</h1>
      </div>
      <ShopGrid />
    </div>
  );
}
