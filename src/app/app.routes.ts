import { Routes } from '@angular/router';
import { HomePage } from './pages/home';
import { CategoryPage } from './pages/category';
import { ProductPage } from './pages/product';
import { CartPage, CheckoutPage, OrderPage } from './pages/commerce';
import { AccountPage, HelpPage, NotFoundPage, SavedPage, SearchPage } from './pages/misc';

export const routes: Routes = [
  { path: '', component: HomePage, title: 'Ondo — electronics, sharpened' },
  { path: 'c/:slug', component: CategoryPage, title: 'Shop · Ondo' },
  { path: 'p/:id', component: ProductPage, title: 'Product · Ondo' },
  { path: 'cart', component: CartPage, title: 'Cart · Ondo' },
  { path: 'checkout', component: CheckoutPage, title: 'Checkout · Ondo' },
  { path: 'order/:no', component: OrderPage, title: 'Order placed · Ondo' },
  { path: 'search', component: SearchPage, title: 'Search · Ondo' },
  { path: 'saved', component: SavedPage, title: 'Saved · Ondo' },
  { path: 'account', component: AccountPage, title: 'Account · Ondo' },
  { path: 'help', component: HelpPage, title: 'Help · Ondo' },
  { path: '**', component: NotFoundPage, title: 'Not found · Ondo' },
];
