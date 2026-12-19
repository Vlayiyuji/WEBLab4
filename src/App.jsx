import { Router, Route } from '@solidjs/router';
import { Layout } from './components/Layout.jsx';
import { Home } from './pages/Home.jsx';
import { Catalog } from './pages/Catalog.jsx';
import { Product } from './pages/Product.jsx';
import { Cart } from './pages/Cart.jsx';
import { Checkout } from './pages/Checkout.jsx';
import { About } from './pages/About.jsx';
import { Favorites } from './pages/Favorites.jsx';

if (typeof window !== 'undefined') {
  window.history.scrollRestoration = 'manual';
}

export default function App() {
  return (
    <Router root={Layout}>
      <Route path="/" component={Home} />
      <Route path="/catalog" component={Catalog} />
      <Route path="/product/:id" component={Product} />
      <Route path="/cart" component={Cart} />
      <Route path="/favorites" component={Favorites} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/about" component={About} />
      <Route path="*" component={Home} />
    </Router>
  );
}
