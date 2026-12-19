import { useLocation } from '@solidjs/router';
import { createEffect } from 'solid-js';
import { Header } from './Header.jsx';
import { Footer } from './Footer.jsx';
import { BottomNav } from './BottomNav.jsx';
import { FloatingActions } from './FloatingActions.jsx';
import { CartReminder } from './CartReminder.jsx';

export function Layout(props) {
  const location = useLocation();
  let previousPath = location.pathname;
  createEffect(() => {
    const currentPath = location.pathname;
    if (currentPath !== previousPath) {
      previousPath = currentPath;
      if (currentPath !== '/catalog') window.scrollTo({ top: 0, behavior: 'auto' });
    }
  });

  return (
    <div class="app-shell flex min-h-screen flex-col">
      <Header />
      <main class="app-shell__main flex-1">{props.children}</main>
      <Footer />
      <BottomNav />
      <FloatingActions />
      <CartReminder />
    </div>
  );
}
