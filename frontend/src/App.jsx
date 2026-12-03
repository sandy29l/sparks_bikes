import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import { RequireAuth, RequireAdmin } from './components/Guards';
import Home from './pages/Home';
import Bikes from './pages/Bikes';
import BikeDetails from './pages/BikeDetails';
import { Login, Register, ForgotPassword, ResetPassword } from './pages/Auth';
import { About, Privacy, Terms, NotFound } from './pages/Static';

const Compare = lazy(() => import('./pages/Compare'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const TestRide = lazy(() => import('./pages/TestRide'));
const Contact = lazy(() => import('./pages/Contact'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation'));
const Profile = lazy(() => import('./pages/Profile'));
const AdminLayout = lazy(() => import('./pages/admin/AdminShell').then((m) => ({ default: m.AdminLayout })));
const AdminLogin = lazy(() => import('./pages/admin/AdminShell').then((m) => ({ default: m.AdminLogin })));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminBikes = lazy(() => import('./pages/admin/Bikes'));
const named = (name) => lazy(() => import('./pages/admin/Manage').then((m) => ({ default: m[name] })));
const AdminCategories = named('AdminCategories');
const AdminOffers = named('AdminOffers');
const AdminBookings = named('AdminBookings');
const AdminCustomers = named('AdminCustomers');
const AdminEnquiries = named('AdminEnquiries');
const AdminOrders = named('AdminOrders');

const Fallback = () => <div className="container section"><div className="skeleton" style={{ height: 260 }} /></div>;

export default function App() {
  return (
    <Suspense fallback={<Fallback />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="bikes" element={<Bikes />} />
          <Route path="bikes/:slug" element={<BikeDetails />} />
          <Route path="compare" element={<Compare />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="test-ride" element={<TestRide />} />
          <Route path="contact" element={<Contact />} />
          <Route path="about" element={<About />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password/:token" element={<ResetPassword />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
          <Route path="orders/:id" element={<RequireAuth><OrderConfirmation /></RequireAuth>} />
          <Route path="profile" element={<RequireAuth><Profile /></RequireAuth>} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
          <Route index element={<Dashboard />} />
          <Route path="bikes" element={<AdminBikes />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="offers" element={<AdminOffers />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="enquiries" element={<AdminEnquiries />} />
          <Route path="orders" element={<AdminOrders />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
