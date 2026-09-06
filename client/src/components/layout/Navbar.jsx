import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  async function handleSignOut() {
    await signOut();
    navigate('/');
  }
  return <header className="flex items-center justify-between border-b border-ink/10 px-5 py-4 lg:px-10">
    <Link to="/" className="font-display text-xl font-black tracking-tight">Skill<span className="text-flame">Earn</span></Link>
    <nav className="flex items-center gap-3 text-sm font-bold">
      {user ? <><Link to="/helpers" className="hidden rounded-full px-4 py-2 hover:bg-ink/5 sm:block">Explore</Link><Link to="/bookings" className="hidden rounded-full px-4 py-2 hover:bg-ink/5 md:block">Bookings</Link><Link to="/mission-room" className="hidden rounded-full px-4 py-2 hover:bg-ink/5 md:block">Mission Room</Link>{user.role === 'helper' && <Link to="/wallet" className="hidden rounded-full px-4 py-2 hover:bg-ink/5 lg:block">Wallet</Link>}{user.role === 'admin' && <Link to="/admin" className="hidden rounded-full px-4 py-2 hover:bg-ink/5 lg:block">Admin</Link>}<Link to="/referrals" className="hidden rounded-full px-4 py-2 hover:bg-ink/5 lg:block">Referrals</Link>{user.role === 'client' && <Link to="/post-task" className="rounded-full bg-flame px-4 py-2 text-white">Post task</Link>}<Link to="/dashboard" className="rounded-full px-4 py-2 hover:bg-ink/5">Dashboard</Link><button onClick={handleSignOut} className="rounded-full bg-ink px-4 py-2 text-white">Log out</button></> : <><Link to="/login" className="rounded-full px-4 py-2">Log in</Link><Link to="/signup" className="rounded-full bg-flame px-4 py-2 text-white">Join SkillEarn</Link></>}
    </nav>
  </header>;
}
