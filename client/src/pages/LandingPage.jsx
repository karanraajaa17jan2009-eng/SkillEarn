import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';

const categories = ['Full-Stack Web Development', 'Video Editing', 'PPT Design', 'Research Presentation', 'App Building', 'Graphic Design'];

export default function LandingPage() {
  return <div className="min-h-screen bg-paper text-ink"><Navbar /><main>
    <section className="relative overflow-hidden px-5 pb-20 pt-16 lg:px-20 lg:pt-24">
      <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-flame/15 blur-3xl" />
      <p className="mb-5 text-sm font-black uppercase tracking-[0.2em] text-flame">Skills, matched with momentum</p>
      <h1 className="max-w-5xl font-display text-6xl font-black leading-[0.9] tracking-[-0.06em] md:text-8xl">Get it done.<br /><span className="text-flame">Earn while you learn.</span></h1>
      <p className="mt-8 max-w-xl text-lg leading-8 text-ink/60">SkillEarn connects Clients with capable Helpers for focused, meaningful work, from the first brief to the final delivery.</p>
      <div className="mt-9 flex flex-wrap gap-3"><Link to="/signup" className="rounded-full bg-flame px-6 py-3 font-bold text-white shadow-lg shadow-flame/20">Post a task</Link><Link to="/signup?role=helper" className="rounded-full border border-ink/15 px-6 py-3 font-bold">Become a Helper</Link></div>
    </section>
    <section className="border-y border-ink/10 bg-white px-5 py-16 lg:px-20"><p className="mb-6 font-bold text-flame">A clearer way to collaborate</p><div className="grid gap-8 md:grid-cols-3">{['Post a task', 'Get matched', 'Get it done'].map((title, index) => <div key={title}><span className="text-5xl font-black text-ink/15">0{index + 1}</span><h2 className="mt-4 font-display text-2xl font-black">{title}</h2><p className="mt-2 leading-7 text-ink/60">{['Describe the work, timeline, and budget in minutes.', 'Choose a Helper whose skills and working style fit.', 'Keep payments, milestones, and communication in one place.'][index]}</p></div>)}</div></section>
    <section className="px-5 py-16 lg:px-20"><div className="flex items-end justify-between gap-5"><div><p className="font-bold text-flame">Explore the brief</p><h2 className="mt-2 font-display text-4xl font-black">Skills in motion.</h2></div><span className="hidden text-sm text-ink/50 md:block">14 categories, one focused marketplace</span></div><div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">{categories.map((category) => <div key={category} className="min-h-32 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5"><span className="text-2xl text-flame">✦</span><h3 className="mt-8 font-bold">{category}</h3></div>)}</div></section>
  </main></div>;
}
