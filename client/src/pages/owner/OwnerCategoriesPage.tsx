import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, RefreshCw, FolderTree, AlertCircle } from 'lucide-react';
import { apiRequest } from '../../lib/api.js';

export const OwnerCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedCat, setSelectedCat] = useState<any>(null);
  const [replacementSlug, setReplacementSlug] = useState('');
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    sortOrder: 0,
  });

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ categories: any[] }>('/owner/categories');
      setCategories(res.categories || []);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Failed to fetch categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreate = () => {
    setSelectedCat(null);
    setForm({ name: '', slug: '', description: '', sortOrder: categories.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (cat: any) => {
    setSelectedCat(cat);
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      sortOrder: cat.sortOrder || 0,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (selectedCat) {
        await apiRequest(`/owner/categories/${selectedCat._id}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
      } else {
        await apiRequest('/owner/categories', {
          method: 'POST',
          body: JSON.stringify(form),
        });
      }
      setModalOpen(false);
      fetchCategories();
    } catch (err: any) {
      alert(err.message || 'Failed to save category.');
    }
  };

  const handleDelete = async () => {
    if (!selectedCat) return;
    try {
      const query = replacementSlug ? `?replacementSlug=${replacementSlug}` : '';
      await apiRequest(`/owner/categories/${selectedCat._id}${query}`, {
        method: 'DELETE',
      });
      setDeleteModalOpen(false);
      fetchCategories();
    } catch (err: any) {
      alert(err.message || 'Failed to delete category.');
    }
  };

  return (
    <div className="space-y-6 font-mono text-xs text-raw-cream">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-raw-border pb-6">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-raw-accent font-bold block mb-1">
            CATALOGUE TAXONOMY
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight">
            CATEGORIES
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchCategories}
            className="p-2.5 bg-raw-surface hover:bg-raw-border border border-raw-border text-raw-cream"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={openCreate}
            className="px-4 py-2.5 bg-raw-accent hover:bg-raw-accentHover text-white flex items-center gap-2 uppercase tracking-wider font-bold"
          >
            <Plus className="w-4 h-4" /> Add Category
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-raw-accent/15 border border-raw-accent text-raw-accent">
          {error}
        </div>
      )}

      {/* Categories Table */}
      <div className="bg-raw-surface border border-raw-border overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-raw-bg border-b border-raw-border text-[10px] uppercase text-raw-muted">
            <tr>
              <th className="p-4">Sort</th>
              <th className="p-4">Category Name</th>
              <th className="p-4">Slug</th>
              <th className="p-4">Description</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-raw-border">
            {loading ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-raw-muted">
                  Loading categories...
                </td>
              </tr>
            ) : categories.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-raw-muted">
                  No categories defined.
                </td>
              </tr>
            ) : (
              categories.map((cat) => (
                <tr key={cat._id} className="hover:bg-raw-bg/50">
                  <td className="p-4 font-bold text-raw-muted">{cat.sortOrder}</td>
                  <td className="p-4 font-bold text-raw-cream flex items-center gap-2">
                    <FolderTree className="w-4 h-4 text-raw-accent" />
                    {cat.name}
                  </td>
                  <td className="p-4 text-raw-muted">{cat.slug}</td>
                  <td className="p-4 text-raw-muted max-w-xs truncate">{cat.description || '—'}</td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      onClick={() => openEdit(cat)}
                      className="p-1.5 hover:bg-raw-border text-raw-cream"
                      title="Edit Category"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedCat(cat);
                        setReplacementSlug('');
                        setDeleteModalOpen(true);
                      }}
                      className="p-1.5 hover:bg-raw-accent/20 text-raw-accent"
                      title="Delete Category"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit / Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-raw-surface border border-raw-border w-full max-w-md p-6 space-y-4">
            <h3 className="font-display font-black text-xl uppercase tracking-tight text-raw-cream">
              {selectedCat ? 'Edit Category' : 'Create New Category'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-raw-muted uppercase tracking-wider mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                    setForm({ ...form, name, slug: selectedCat ? form.slug : slug });
                  }}
                  className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
                />
              </div>

              <div>
                <label className="block text-raw-muted uppercase tracking-wider mb-1">
                  Slug *
                </label>
                <input
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
                />
              </div>

              <div>
                <label className="block text-raw-muted uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
                />
              </div>

              <div>
                <label className="block text-raw-muted uppercase tracking-wider mb-1">
                  Sort Order
                </label>
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-raw-border">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-raw-border text-raw-muted hover:text-raw-cream uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-raw-accent hover:bg-raw-accentHover text-white uppercase font-bold"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete / Reassignment Modal */}
      {deleteModalOpen && selectedCat && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-raw-surface border border-raw-border w-full max-w-md p-6 space-y-4">
            <div className="flex items-center gap-2 text-raw-accent">
              <AlertCircle className="w-5 h-5" />
              <h3 className="font-display font-black text-xl uppercase tracking-tight text-raw-cream">
                Delete Category
              </h3>
            </div>

            <p className="text-raw-muted text-xs">
              Are you sure you want to remove category <strong className="text-raw-cream">"{selectedCat.name}"</strong>?
            </p>

            <div>
              <label className="block text-raw-muted uppercase tracking-wider mb-1 text-[11px]">
                Reassign products to another category (Recommended):
              </label>
              <select
                value={replacementSlug}
                onChange={(e) => setReplacementSlug(e.target.value)}
                className="w-full px-3 py-2 bg-raw-bg border border-raw-border text-raw-cream focus:outline-none focus:border-raw-accent"
              >
                <option value="">-- No reassignment (fails if products exist) --</option>
                {categories
                  .filter((c) => c.slug !== selectedCat.slug)
                  .map((c) => (
                    <option key={c._id} value={c.slug}>
                      {c.name} ({c.slug})
                    </option>
                  ))}
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-raw-border">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="px-4 py-2 border border-raw-border text-raw-muted hover:text-raw-cream uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-5 py-2 bg-raw-accent hover:bg-raw-accentHover text-white uppercase font-bold"
              >
                Confirm Deletion
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
