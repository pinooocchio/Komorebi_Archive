import { Footer } from '../components/Footer';
import { Header } from '../components/Header';

export function AppLayout({ favoriteCount, activeCollection, onSelectSaved, children }) {
  return (
    <div id="top" className="min-h-screen text-paper">
      <Header
        favoriteCount={favoriteCount}
        activeCollection={activeCollection}
        onSelectSaved={onSelectSaved}
      />
      <main className="mx-auto w-[min(1200px,calc(100%-2rem))]">{children}</main>
      <Footer />
    </div>
  );
}
