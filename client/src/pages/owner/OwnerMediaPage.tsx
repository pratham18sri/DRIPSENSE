import React, { useEffect, useState, useRef } from 'react';
import {
  Image as ImageIcon,
  Upload,
  Copy,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Search,
  ExternalLink,
  Eye,
} from 'lucide-react';
import { apiRequest } from '../../lib/api.js';

interface IMediaAsset {
  _id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  altText?: string;
  createdAt: string;
}

export const OwnerMediaPage: React.FC = () => {
  const [assets, setAssets] = useState<IMediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [previewAsset, setPreviewAsset] = useState<IMediaAsset | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchAssets = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/owner/media');
      setAssets(res.assets || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch media assets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  const handleFileUpload = async (file: File) => {
    if (!file) return;
    setUploading(true);
    setError('');
    setSuccess('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('altText', file.name.replace(/\.[^/.]+$/, ''));

      const response = await fetch('/api/owner/media/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'Upload failed');
      }

      setSuccess(`File "${file.name}" uploaded successfully.`);
      fetchAssets();
    } catch (err: any) {
      setError(err.message || 'Failed to upload media asset');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to permanently delete "${name}"?`)) return;
    try {
      await apiRequest(`/owner/media/${id}`, { method: 'DELETE' });
      setSuccess(`Asset "${name}" deleted.`);
      fetchAssets();
    } catch (err: any) {
      setError(err.message || 'Failed to delete media asset');
    }
  };

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2500);
  };

  const filteredAssets = assets.filter((a) =>
    a.originalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (a.altText && a.altText.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-raw-border pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 bg-raw-accent"></span>
            <span className="font-mono text-xs uppercase tracking-widest text-raw-accent font-bold">
              ASSET STORAGE
            </span>
          </div>
          <h1 className="font-display font-black text-3xl md:text-4xl uppercase tracking-tighter text-raw-cream">
            MEDIA ASSET LIBRARY
          </h1>
          <p className="font-mono text-xs text-raw-muted mt-1">
            Manage campaign photography, garment lookbooks, and high-resolution web imagery.
          </p>
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-2 px-5 py-3 bg-raw-accent hover:bg-raw-accentHover text-white font-display font-bold text-xs uppercase tracking-widest transition-colors shadow-lg shadow-raw-accent/20"
        >
          {uploading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Upload className="w-4 h-4" />
          )}
          <span>{uploading ? 'UPLOADING...' : 'UPLOAD ASSET'}</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/svg+xml"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileUpload(file);
          }}
        />
      </div>

      {/* Notifications */}
      {error && (
        <div className="p-4 bg-red-950/40 border border-raw-accent text-raw-accent font-mono text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} className="p-1 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-500 text-emerald-400 font-mono text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
          <button onClick={() => setSuccess('')} className="p-1 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div className="p-4 bg-raw-surface border border-raw-border flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search assets by file name..."
            className="w-full bg-raw-bg border border-raw-border pl-8 pr-3 py-2 text-xs font-mono text-raw-cream focus:border-raw-accent outline-none"
          />
          <Search className="w-3.5 h-3.5 text-raw-muted absolute left-2.5 top-2.5" />
        </div>
        <span className="font-mono text-xs text-raw-muted">
          {filteredAssets.length} of {assets.length} Assets
        </span>
      </div>

      {/* Media Gallery Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center font-mono text-raw-muted gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-raw-accent" />
          <span className="text-xs uppercase tracking-widest">LOADING MEDIA ARCHIVE...</span>
        </div>
      ) : filteredAssets.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-raw-border bg-raw-surface p-8">
          <ImageIcon className="w-10 h-10 text-raw-muted mx-auto mb-3 opacity-40" />
          <h3 className="font-display font-bold text-lg text-raw-cream uppercase">
            NO MEDIA ASSETS FOUND
          </h3>
          <p className="font-mono text-xs text-raw-muted mt-1 max-w-md mx-auto">
            Upload garment images and editorial campaign assets to use throughout the catalogue.
          </p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 px-4 py-2 bg-raw-accent hover:bg-raw-accentHover text-white font-mono text-xs font-bold uppercase tracking-wider"
          >
            SELECT IMAGE FILE
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredAssets.map((asset) => (
            <div
              key={asset._id}
              className="bg-raw-surface border border-raw-border group overflow-hidden flex flex-col justify-between"
            >
              {/* Image Preview Box */}
              <div
                className="relative aspect-square bg-[#121212] overflow-hidden cursor-pointer"
                onClick={() => setPreviewAsset(asset)}
              >
                <img
                  src={asset.url}
                  alt={asset.altText || asset.originalName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <span className="px-2 py-1 bg-black/80 text-white font-mono text-[10px] uppercase flex items-center gap-1">
                    <Eye className="w-3 h-3" /> View
                  </span>
                </div>
              </div>

              {/* Info & Actions */}
              <div className="p-3 bg-raw-bg border-t border-raw-border space-y-2">
                <p className="font-mono text-[11px] text-raw-cream font-bold truncate" title={asset.originalName}>
                  {asset.originalName}
                </p>
                <div className="flex items-center justify-between text-[10px] font-mono text-raw-muted">
                  <span>{(asset.size / 1024).toFixed(0)} KB</span>
                  <span>{asset.mimeType.split('/')[1]?.toUpperCase()}</span>
                </div>

                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    onClick={() => copyToClipboard(asset.url)}
                    className="flex-1 py-1.5 px-2 bg-raw-surface border border-raw-border hover:border-raw-cream text-raw-cream font-mono text-[10px] uppercase tracking-wider flex items-center justify-center gap-1 transition-colors"
                  >
                    <Copy className="w-3 h-3 text-raw-accent" />
                    <span>{copiedUrl === asset.url ? 'COPIED!' : 'COPY URL'}</span>
                  </button>
                  <button
                    onClick={() => handleDelete(asset._id, asset.originalName)}
                    className="p-1.5 bg-raw-surface border border-raw-border hover:border-raw-accent text-raw-accent hover:bg-red-950/20 transition-colors"
                    title="Delete Image"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Preview Modal */}
      {previewAsset && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-raw-surface border border-raw-border max-w-3xl w-full overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-raw-border flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-wider text-raw-cream truncate max-w-md">
                {previewAsset.originalName}
              </span>
              <button
                onClick={() => setPreviewAsset(null)}
                className="text-raw-muted hover:text-raw-cream p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-black flex items-center justify-center max-h-[70vh] overflow-hidden">
              <img
                src={previewAsset.url}
                alt={previewAsset.altText || previewAsset.originalName}
                className="max-h-[65vh] w-auto object-contain"
              />
            </div>
            <div className="p-4 bg-raw-bg border-t border-raw-border flex items-center justify-between font-mono text-xs">
              <span className="text-raw-muted">URL: {previewAsset.url}</span>
              <button
                onClick={() => copyToClipboard(previewAsset.url)}
                className="px-3 py-1.5 bg-raw-accent hover:bg-raw-accentHover text-white font-bold uppercase text-[10px] flex items-center gap-1.5"
              >
                <Copy className="w-3 h-3" />
                <span>{copiedUrl === previewAsset.url ? 'COPIED TO CLIPBOARD' : 'COPY ASSET URL'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
