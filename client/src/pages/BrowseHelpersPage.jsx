import { useEffect, useState } from 'react';
import Navbar from '../components/layout/Navbar';
import { getHelpers } from '../api/helperApi';
import TaskFilterSidebar from '../components/helper/TaskFilterSidebar';
import HelperCard from '../components/helper/HelperCard';

export default function BrowseHelpersPage() {
  const [filters, setFilters] = useState({}); const [helpers, setHelpers] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  useEffect(() => { let active = true; setLoading(true); getHelpers(filters).then((response) => { if (active) setHelpers(response.data.helpers); }).catch(() => { if (active) setError('Unable to load Helpers'); }).finally(() => active && setLoading(false)); return () => { active = false; }; }, [filters]);
  return <div className="min-h-screen bg-paper text-ink"><Navbar /><main className="mx-auto max-w-7xl px-5 py-10 lg:px-10"><p className="font-bold text-flame">Find your fit</p><h1 className="mt-2 font-display text-5xl font-black tracking-[-0.05em]">Browse Helpers.</h1><div className="mt-10 grid gap-6 lg:grid-cols-[260px_1fr]"><TaskFilterSidebar filters={filters} setFilters={setFilters} /><section>{error && <p className="rounded-2xl bg-flame/10 p-4 font-bold text-flame">{error}</p>}{loading ? <p className="text-ink/50">Finding the right people...</p> : helpers.length ? <div className="grid gap-4 md:grid-cols-2">{helpers.map((profile) => <HelperCard key={profile._id} profile={profile} />)}</div> : <div className="rounded-3xl bg-white p-10 text-center ring-1 ring-ink/5"><h2 className="font-display text-2xl font-black">No Helpers match yet.</h2><p className="mt-2 text-ink/55">Try relaxing a filter or post a task so the right skill can find you.</p></div>}</section></div></main></div>;
}
