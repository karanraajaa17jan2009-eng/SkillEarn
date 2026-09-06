import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { getHelper } from '../api/helperApi';
import { useAuth } from '../hooks/useAuth';
import PortfolioManager from '../components/helper/PortfolioManager';

export default function HelperProfilePage() {
  const { user: viewer } = useAuth();
  const { helperId } = useParams();
  const [profile, setProfile] = useState(null);

  async function load() {
    const response = await getHelper(helperId);
    setProfile(response.data.profile);
  }

  useEffect(() => {
    load();
  }, [helperId]);

  if (!profile) return <div className="grid min-h-screen place-items-center bg-paper">Loading profile...</div>;

  const user = profile.user;
  const isOwner = viewer?._id === user._id;

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />
      <main className="mx-auto max-w-5xl px-5 py-12 lg:px-10">
        <Link to="/helpers" className="text-sm font-bold text-flame">Back to Helpers</Link>
        <section className="mt-7 rounded-[2rem] bg-ink p-7 text-white md:p-10">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <div className="grid h-20 w-20 place-items-center rounded-3xl bg-flame text-3xl font-black">{user.name[0]}</div>
              <h1 className="mt-6 font-display text-5xl font-black">{user.name}</h1>
              <p className="mt-2 text-white/60">{profile.bio || 'A capable Helper ready for the next mission.'}</p>
            </div>
            <span className="rounded-full bg-amber-300 px-4 py-2 font-black capitalize text-ink">{profile.level} · {profile.avgRating.toFixed(1)} rating</span>
          </div>
          <div className="mt-10 grid gap-4 border-t border-white/15 pt-6 sm:grid-cols-3">
            <Stat label="Tasks completed" value={profile.completedTasksCount} />
            <Stat label="On-time rate" value={`${profile.onTimeRate.toFixed(0)}%`} />
            <Stat label="Active now" value={profile.currentlyActive ? 'Yes' : 'No'} />
          </div>
        </section>
        <section className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl bg-white p-6 ring-1 ring-ink/5">
            <h2 className="font-display text-2xl font-black">Skills & tools</h2>
            <div className="mt-4 flex flex-wrap gap-2">{[...(profile.skills || []), ...(profile.tools || [])].map((item) => <span key={item} className="rounded-full bg-paper px-3 py-2 text-sm font-bold">{item}</span>)}</div>
          </div>
          <div className="rounded-3xl bg-white p-6 ring-1 ring-ink/5">
            <h2 className="font-display text-2xl font-black">Payment options</h2>
            <p className="mt-4 text-ink/60">{profile.cashOnDeliveryEnabled ? 'Cash on delivery accepted' : 'Advance or wallet payment'} · {profile.advancePaymentEnabled ? 'Advance accepted' : 'Advance not available'}</p>
          </div>
        </section>
        <section className="mt-6"><PortfolioManager works={profile.portfolioWorks} onChange={load} editable={isOwner} /></section>
      </main>
    </div>
  );
}

function Stat({ label, value }) {
  return <div><strong className="block text-2xl">{value}</strong><span className="text-sm text-white/50">{label}</span></div>;
}
