import { useState } from 'react';
import { addPortfolioWork, removePortfolioWork, uploadPortfolioImage } from '../../api/helperApi';

export default function PortfolioManager({ works = [], onChange, editable = false }) {
  const [form, setForm] = useState({ title: '', description: '', externalUrl: '' });
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const imageUrl = file ? (await uploadPortfolioImage(file)).data.url : undefined;
      await addPortfolioWork({ ...form, imageUrl });
      setForm({ title: '', description: '', externalUrl: '' });
      setFile(null);
      event.target.reset();
      await onChange();
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Unable to add portfolio work');
    } finally {
      setBusy(false);
    }
  }

  async function remove(workId) {
    await removePortfolioWork(workId);
    await onChange();
  }

  return (
    <div className="rounded-3xl bg-white p-6 ring-1 ring-ink/5">
      <h2 className="font-display text-2xl font-black">{editable ? 'Your work gallery' : 'Selected work'}</h2>
      <p className="mt-2 text-sm text-ink/55">
        {editable ? 'Share finished work so Clients can understand your style before booking.' : "A look at this Helper's published work."}
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {works.map((work) => (
          <article key={work._id} className="overflow-hidden rounded-2xl bg-paper">
            {work.imageUrl && <img src={work.imageUrl} alt={work.title} className="h-36 w-full object-cover" />}
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-bold">{work.title}</h3>
                {editable && <button type="button" onClick={() => remove(work._id)} className="text-xs font-bold text-flame">Remove</button>}
              </div>
              {work.description && <p className="mt-2 text-sm text-ink/55">{work.description}</p>}
              {work.externalUrl && <a href={work.externalUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-bold text-flame">Open project link</a>}
            </div>
          </article>
        ))}
      </div>
      {editable && (
        <form onSubmit={submit} className="mt-6 grid gap-3 border-t border-ink/10 pt-5">
          <input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Work title" className="rounded-2xl bg-paper px-4 py-3 outline-none" />
          <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Short description" rows="2" className="rounded-2xl bg-paper px-4 py-3 outline-none" />
          <input type="url" value={form.externalUrl} onChange={(event) => setForm({ ...form, externalUrl: event.target.value })} placeholder="Project link (optional)" className="rounded-2xl bg-paper px-4 py-3 outline-none" />
          <label className="text-sm font-bold">
            Preview image (optional)
            <input type="file" accept="image/*" onChange={(event) => setFile(event.target.files?.[0] || null)} className="mt-2 block w-full rounded-2xl border border-ink/10 bg-paper px-4 py-3 text-sm font-normal" />
          </label>
          {error && <p className="rounded-2xl bg-flame/10 p-3 text-sm font-bold text-flame">{error}</p>}
          <button disabled={busy} className="w-fit rounded-full bg-flame px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{busy ? 'Publishing...' : 'Publish work'}</button>
        </form>
      )}
    </div>
  );
}
