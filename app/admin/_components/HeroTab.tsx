'use client';

import { useEffect, useState, useCallback } from 'react';
import ImagePicker from './ImagePicker';

interface Slide {
  imageS3Url: string;
  title: string;
  description: string;
  order: number;
}

export default function HeroTab({ adminId, onMsg }: { adminId: string; onMsg: (msg: string) => void }) {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', imageUrl: '' });
  const [pickerTarget, setPickerTarget] = useState<'edit' | 'add' | null>(null);

  const fetchSlides = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/hero');
      const data = await res.json();
      if (data.success) setSlides(data.slides);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { fetchSlides(); }, [fetchSlides]);

  async function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const title = fd.get('title') as string;
    const description = fd.get('description') as string;
    if (!title) return;

    if (pickerTarget === 'add') {
      setPickerTarget(null);
      return;
    }

    const file = fd.get('image') as File;
    if (!file) return;

    setUploading(true);
    try {
      const uploadFd = new FormData();
      uploadFd.append('file', file);
      uploadFd.append('subfolder', 'hero-backgrounds');
      const upRes = await fetch('/api/admin/upload', { method: 'POST', body: uploadFd });
      const upData = await upRes.json();
      if (!upData.success) throw new Error(upData.error);

      const res = await fetch('/api/admin/hero', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ AdminUserID: adminId, imageS3Url: upData.publicUrl, title, description }),
      });
      const data = await res.json();
      if (data.success) { setSlides(data.slides); e.currentTarget.reset(); onMsg('Slide added.'); }
    } catch { onMsg('Upload failed.'); }
    setUploading(false);
  }

  function startEdit(i: number) {
    const s = slides[i];
    setEditForm({ title: s.title, description: s.description, imageUrl: s.imageS3Url });
    setEditingIndex(i);
  }

  function cancelEdit() { setEditingIndex(null); setEditForm({ title: '', description: '', imageUrl: '' }); }

  async function saveEdit() {
    if (editingIndex === null) return;
    const updated = slides.map((s, i) =>
      i === editingIndex ? { ...s, title: editForm.title, description: editForm.description, imageS3Url: editForm.imageUrl } : s
    );
    try {
      const res = await fetch('/api/admin/hero', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ AdminUserID: adminId, slides: updated }),
      });
      const data = await res.json();
      if (data.success) { setSlides(data.slides); onMsg('Slide updated.'); cancelEdit(); }
    } catch { onMsg('Save failed.'); }
  }

  async function handleDelete(url: string) {
    try {
      const res = await fetch('/api/admin/hero', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ AdminUserID: adminId, imageS3Url: url }),
      });
      const data = await res.json();
      if (data.success) { setSlides(data.slides); onMsg('Slide removed.'); }
    } catch { onMsg('Delete failed.'); }
  }

  async function moveSlide(index: number, dir: 'up' | 'down') {
    const reordered = [...slides];
    const target = dir === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= reordered.length) return;
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    try {
      const res = await fetch('/api/admin/hero', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ AdminUserID: adminId, slides: reordered }),
      });
      const data = await res.json();
      if (data.success) setSlides(data.slides);
    } catch { onMsg('Reorder failed.'); }
  }

  return (
    <div>
      <h2 className="text-lg font-bold text-white mb-6">Hero Loop</h2>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-2">
          <div className="p-6 bg-[#1a1a24] border border-white/10">
            <h3 className="text-white font-bold mb-4">Add Slide</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Image *</label>
                <input name="image" type="file" accept="image/jpeg,image/png" required
                  className="w-full text-sm text-gray-300 file:mr-3 file:px-4 file:py-2 file:border-0 file:bg-orange file:text-white file:font-bold file:cursor-pointer" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Title *</label>
                <input name="title" type="text" required placeholder="e.g. BUILD YOUR SKILLS"
                  className="w-full px-4 py-3 bg-[#0d0d14] border border-gray-700 text-white placeholder-gray-500 text-sm" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Description</label>
                <textarea name="description" rows={3} placeholder="Slide caption..."
                  className="w-full px-4 py-3 bg-[#0d0d14] border border-gray-700 text-white placeholder-gray-500 text-sm" />
              </div>
              <button type="submit" disabled={uploading}
                className="w-full py-3 bg-orange text-white font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2">
                {uploading && <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                {uploading ? 'Uploading...' : 'Add Slide'}
              </button>
            </form>
          </div>
        </div>
        <div className="lg:col-span-3">
          <h3 className="text-white font-bold mb-4">Slides ({slides.length})</h3>
          {loading ? (
            <div className="animate-pulse space-y-4">{[1, 2, 3].map((i) => <div key={i} className="h-24 bg-white/5 border border-white/10" />)}</div>
          ) : slides.length === 0 ? (
            <p className="text-gray-500 text-sm">No slides yet.</p>
          ) : (
            <div className="space-y-3">
              {slides.map((slide, i) => (
                editingIndex === i ? (
                  <div key={slide.order} className="p-4 bg-[#1a1a24] border border-orange/40 space-y-3">
                    <p className="text-xs text-orange font-bold tracking-wider uppercase">Editing Slide {i + 1}</p>
                    <div className="flex gap-3 items-end">
                      <div className="w-20 h-16 bg-cover bg-center flex-shrink-0 border border-white/10" style={{ backgroundImage: `url(${editForm.imageUrl})`, backgroundColor: '#333' }} />
                      <button onClick={() => setPickerTarget('edit')} className="text-xs text-blue-400 hover:underline">Change image</button>
                    </div>
                    <input type="text" value={editForm.title} onChange={(e) => setEditForm(f => ({ ...f, title: e.target.value }))} placeholder="Title"
                      className="w-full px-3 py-2 bg-[#0d0d14] border border-gray-700 text-white text-sm" />
                    <textarea value={editForm.description} onChange={(e) => setEditForm(f => ({ ...f, description: e.target.value }))} placeholder="Description" rows={2}
                      className="w-full px-3 py-2 bg-[#0d0d14] border border-gray-700 text-white text-sm" />
                    <div className="flex gap-2">
                      <button onClick={saveEdit} className="px-4 py-1.5 bg-green text-white text-xs font-bold">Save</button>
                      <button onClick={cancelEdit} className="px-4 py-1.5 bg-white/10 text-white text-xs">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div key={slide.order} className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-4 bg-[#1a1a24] border border-white/10 hover:border-white/20 transition-colors">
                    <div className="w-full sm:w-20 h-24 sm:h-16 bg-cover bg-center flex-shrink-0 border border-white/10 rounded" style={{ backgroundImage: `url(${slide.imageS3Url})`, backgroundColor: '#333' }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-semibold text-sm truncate">{slide.title || 'Untitled'}</p>
                      <p className="text-gray-500 text-xs truncate mt-0.5">{slide.description || ''}</p>
                      <p className="text-gray-600 text-xs mt-0.5">Order {slide.order}</p>
                    </div>
                    <div className="flex gap-1 flex-shrink-0 flex-wrap">
                      <button onClick={() => startEdit(i)} className="px-3 py-1.5 bg-white/5 text-white/60 hover:bg-white/10 text-xs rounded" title="Edit">✎</button>
                      <button onClick={() => moveSlide(i, 'up')} disabled={i === 0} className="px-3 py-1.5 bg-white/5 text-white/60 hover:bg-white/10 disabled:opacity-20 text-xs rounded" title="Move up">↑</button>
                      <button onClick={() => moveSlide(i, 'down')} disabled={i === slides.length - 1} className="px-3 py-1.5 bg-white/5 text-white/60 hover:bg-white/10 disabled:opacity-20 text-xs rounded" title="Move down">↓</button>
                      <button onClick={() => handleDelete(slide.imageS3Url)} className="px-3 py-1.5 bg-red/10 text-red-400 hover:bg-red/20 text-xs rounded" title="Delete">✕</button>
                    </div>
                  </div>
                )
              ))}
            </div>
          )}
        </div>
      </div>

      <ImagePicker
        open={pickerTarget === 'edit'}
        onPick={(url) => { setEditForm(f => ({ ...f, imageUrl: url })); setPickerTarget(null); }}
        onClose={() => setPickerTarget(null)}
      />
    </div>
  );
}
