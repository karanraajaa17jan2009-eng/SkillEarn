import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Loader from './components/common/Loader';
import PageTransition from './components/common/PageTransition';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const VerifyEmailPage = lazy(() => import('./pages/VerifyEmailPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const BrowseHelpersPage = lazy(() => import('./pages/BrowseHelpersPage'));
const HelperProfilePage = lazy(() => import('./pages/HelperProfilePage'));
const PostTaskPage = lazy(() => import('./pages/PostTaskPage'));
const MyBookingsPage = lazy(() => import('./pages/MyBookingsPage'));
const BookingDetailPage = lazy(() => import('./pages/BookingDetailPage'));
const MissionRoomPage = lazy(() => import('./pages/MissionRoomPage'));
const WalletPage = lazy(() => import('./pages/WalletPage'));
const ReferralPage = lazy(() => import('./pages/ReferralPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const OAuthCallbackPage = lazy(() => import('./pages/OAuthCallbackPage'));

export default function App() {
  return <BrowserRouter><AuthProvider><SocketProvider><PageTransition><Suspense fallback={<div className="min-h-screen bg-paper text-ink"><Loader /></div>}><Routes><Route path="/" element={<LandingPage />} /><Route path="/login" element={<LoginPage />} /><Route path="/signup" element={<SignupPage />} /><Route path="/verify-email" element={<VerifyEmailPage />} /><Route path="/oauth/callback" element={<OAuthCallbackPage />} /><Route element={<ProtectedRoute />}><Route path="/dashboard" element={<DashboardPage />} /><Route path="/helpers" element={<BrowseHelpersPage />} /><Route path="/helpers/:helperId" element={<HelperProfilePage />} /><Route path="/post-task" element={<PostTaskPage />} /><Route path="/bookings" element={<MyBookingsPage />} /><Route path="/bookings/:bookingId" element={<BookingDetailPage />} /><Route path="/mission-room" element={<MissionRoomPage />} /><Route path="/wallet" element={<WalletPage />} /><Route path="/referrals" element={<ReferralPage />} /></Route><Route element={<ProtectedRoute roles={['admin']} />}><Route path="/admin" element={<AdminDashboardPage />} /></Route><Route path="*" element={<LandingPage />} /></Routes></Suspense></PageTransition></SocketProvider></AuthProvider></BrowserRouter>;
  return <BrowserRouter><AuthProvider><SocketProvider><PageTransition><Suspense fallback={<div className="min-h-screen bg-paper text-ink"><Loader /></div>}><Routes><Route path="/" element={<LandingPage />} /><Route path="/login" element={<LoginPage />} /><Route path="/forgot-password" element={<ForgotPasswordPage />} /><Route path="/signup" element={<SignupPage />} /><Route path="/verify-email" element={<VerifyEmailPage />} /><Route path="/oauth/callback" element={<OAuthCallbackPage />} /><Route element={<ProtectedRoute />}><Route path="/dashboard" element={<DashboardPage />} /><Route path="/helpers" element={<BrowseHelpersPage />} /><Route path="/helpers/:helperId" element={<HelperProfilePage />} /><Route path="/post-task" element={<PostTaskPage />} /><Route path="/bookings" element={<MyBookingsPage />} /><Route path="/bookings/:bookingId" element={<BookingDetailPage />} /><Route path="/mission-room" element={<MissionRoomPage />} /><Route path="/wallet" element={<WalletPage />} /><Route path="/referrals" element={<ReferralPage />} /></Route><Route element={<ProtectedRoute roles={['admin']} />}><Route path="/admin" element={<AdminDashboardPage />} /></Route><Route path="*" element={<LandingPage />} /></Routes></Suspense></PageTransition></SocketProvider></AuthProvider></BrowserRouter>;
}
