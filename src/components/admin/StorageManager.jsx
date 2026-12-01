'use client';

import React, { useEffect, useState } from 'react';
import {
  Database,
  HardDrive,
  Upload,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Film,
  Server,
} from 'lucide-react';

function isVideoFile(nameOrUrl = '') {
  return /\.(mp4|webm|mov)(\?|$)/i.test(nameOrUrl);
}

function formatBytes(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function StorageManager({ showToast }) {
  const [health, setHealth] = useState(null);
  const [mediaItems, setMediaItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [syncingDb, setSyncingDb] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState('');

  const loadStorageData = async () => {
    setLoading(true);
    try {
      const [hRes, mRes] = await Promise.all([
        fetch('/api/admin/storage', { cache: 'no-store' }),
        fetch('/api/upload?list=1', { cache: 'no-store' }),
      ]);
      if (hRes.ok) setHealth(await hRes.json());
      if (mRes.ok) {
        const mData = await mRes.json();
        setMediaItems(mData.items || []);
      }
    } catch (err) {
      console.error('Error loading storage status:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStorageData();
  }, []);

  const handleUploadFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    setUploading(true);
    let uploadedCount = 0;
    try {
      for (const file of files) {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const data = await res.json();
        if (res.ok && data.url) {
          uploadedCount++;
        } else {
          showToast?.(data.error || `Failed uploading ${file.name}`, true);
        }
      }
      if (uploadedCount > 0) {
        showToast?.(`Uploaded ${uploadedCount} file${uploadedCount > 1 ? 's' : ''} to storage!`);
        await loadStorageData();
      }
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteMedia = async (filename) => {
    if (!window.confirm(`Delete "${filename}" from storage?`)) return;
    try {
      const res = await fetch(`/api/upload?file=${encodeURIComponent(filename)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        showToast?.(`Deleted "${filename}"`);
        setMediaItems((prev) => prev.filter((item) => item.filename !== filename));
      } else {
        showToast?.('Failed to delete asset', true);
      }
    } catch {
      showToast?.('Error deleting asset', true);
    }
  };

  const handleCopyUrl = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      showToast?.('Copied media URL to clipboard!');
      setTimeout(() => setCopiedUrl(''), 2000);
    } catch {}
  };

  const handleSyncToPostgres = async () => {
    setSyncingDb(true);
    try {
      const res = await fetch('/api/admin/storage', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        showToast?.(data.message || 'Database seeded successfully!');
        if (data.health) setHealth(data.health);
      } else {
        showToast?.(data.error || 'Database sync failed', true);
      }
    } catch {
      showToast?.('Network error syncing database', true);
    } finally {
      setSyncingDb(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#303030]">
            Database &amp; Image Upload Storage
          </h1>
          <p className="text-xs text-[#616161]">
            Monitor Render PostgreSQL connection, manage uploaded images/videos/GIFs, and verify environment keys.
          </p>
        </div>

        <button
          type="button"
          onClick={loadStorageData}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#E3E3E3] text-xs font-semibold text-[#303030] hover:bg-[#FAFAFA] cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Status</span>
        </button>
      </div>

      {/* Database & Media Driver Overview Cards */}
      {health && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-[#E3E3E3] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#616161]">
                Database Engine
              </span>
              <Database className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-base font-bold text-[#303030] flex items-center gap-2">
              <span>
                {health.databaseDriver === 'postgresql'
                  ? 'Render PostgreSQL'
                  : health.databaseDriver === 'persistent-disk-json'
                  ? 'Persistent Disk JSON'
                  : 'Local Disk JSON'}
              </span>
              {health.databaseConnected ? (
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                  Connected
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">
                  Error
                </span>
              )}
            </div>
            {health.databaseError ? (
              <p className="text-[11px] text-rose-600">{health.databaseError}</p>
            ) : (
              <p className="text-[11px] text-[#616161]">
                {health.counts.products} products • {health.counts.orders} orders •{' '}
                {health.counts.customers} customers • {health.counts.reviews} reviews
              </p>
            )}

            {health.databaseDriver === 'postgresql' && (
              <button
                type="button"
                disabled={syncingDb}
                onClick={handleSyncToPostgres}
                className="mt-2 px-3 py-1.5 rounded-lg bg-[#303030] hover:bg-black text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50"
              >
                {syncingDb ? 'Syncing...' : 'Seed / Reset DB from Bundled JSON'}
              </button>
            )}
          </div>

          <div className="bg-white p-5 rounded-xl border border-[#E3E3E3] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#616161]">
                Image &amp; Video Storage
              </span>
              <HardDrive className="w-4 h-4 text-[#C9305C]" />
            </div>
            <div className="text-base font-bold text-[#303030]">
              {health.mediaDriver === 'cloudinary'
                ? 'Cloudinary CDN'
                : health.mediaDriver === 'persistent-disk'
                ? 'Render Persistent Disk'
                : health.mediaDriver === 'postgresql'
                ? 'PostgreSQL Media Store'
                : 'Local Uploads Folder'}
            </div>
            <p className="text-[11px] text-[#616161]">
              Stored files in DB/Disk: <strong>{mediaItems.length}</strong> (max 25MB/file)
            </p>
            <p className="text-[10.5px] text-emerald-700 font-semibold">
              {health.mediaDriver === 'local-disk'
                ? 'Set DATABASE_URL, DATA_DIR=/var/data, or CLOUDINARY_* on Render for permanent storage.'
                : 'Persistent media storage is active across deploys.'}
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-[#E3E3E3] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#616161]">
                Render Launch Env Checklist
              </span>
              <Server className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="space-y-1.5 text-[11px]">
              {[
                { label: 'DATABASE_URL (PostgreSQL)', ok: health.envChecklist.DATABASE_URL },
                { label: 'RAZORPAY_KEY_ID & SECRET', ok: health.envChecklist.RAZORPAY_KEYS },
                { label: 'ADMIN_PASSWORD (Custom)', ok: health.envChecklist.ADMIN_PASSWORD_CUSTOM },
                { label: 'FAST2SMS_API_KEY (Live OTP)', ok: health.envChecklist.FAST2SMS_API_KEY },
                { label: 'CLOUDINARY_* (Optional CDN)', ok: health.envChecklist.CLOUDINARY },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-[#303030] font-medium">{item.label}</span>
                  {item.ok ? (
                    <span className="text-emerald-700 font-bold inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Set
                    </span>
                  ) : (
                    <span className="text-amber-700 font-semibold inline-flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Pending
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Upload Dropzone + Media Library */}
      <div className="bg-white rounded-xl border border-[#E3E3E3] p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EFEFEF]">
          <div>
            <h2 className="text-sm font-bold text-[#303030]">
              Upload &amp; Manage Store Media (Images, GIFs, MP4 Videos)
            </h2>
            <p className="text-xs text-[#616161]">
              Upload assets once and copy their URL into any product, banner, category, or reel slot.
            </p>
          </div>

          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C9305C] hover:bg-[#b0224d] text-white text-xs font-bold cursor-pointer shadow-xs">
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'Uploading...' : 'Upload Images / Videos'}</span>
            <input
              type="file"
              multiple
              accept="image/*,video/mp4,video/webm,video/quicktime"
              className="hidden"
              onChange={(e) => handleUploadFiles(e.target.files)}
            />
          </label>
        </div>

        {mediaItems.length === 0 ? (
          <div className="py-12 text-center border-2 border-dashed border-[#E3E3E3] rounded-xl bg-[#FAFAFA]">
            <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
            <p className="text-xs font-semibold text-[#303030]">No uploaded media files stored yet</p>
            <p className="text-[11px] text-[#616161] mt-1">
              Click &ldquo;Upload Images / Videos&rdquo; above or upload directly inside Products / Reels CMS.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
            {mediaItems.map((item) => {
              const isVid = isVideoFile(item.filename);
              return (
                <div
                  key={item.filename}
                  className="rounded-xl border border-[#E3E3E3] bg-[#FAFAFA] overflow-hidden flex flex-col justify-between"
                >
                  <div className="aspect-[4/5] bg-black/5 relative overflow-hidden flex items-center justify-center">
                    {isVid ? (
                      <div className="w-full h-full bg-[#12040B] flex flex-col items-center justify-center text-white gap-1">
                        <Film className="w-7 h-7 text-[#C9305C]" />
                        <span className="text-[10px] font-bold uppercase">Video</span>
                      </div>
                    ) : (
                      <img src={item.url} alt={item.filename} className="w-full h-full object-cover" />
                    )}
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 text-white text-[9px] font-bold uppercase">
                      {item.storage}
                    </span>
                  </div>

                  <div className="p-2.5 space-y-2 bg-white">
                    <div className="text-[10.5px] font-mono font-semibold text-[#303030] truncate" title={item.filename}>
                      {item.filename}
                    </div>
                    <div className="text-[10px] text-[#616161] font-mono">
                      {formatBytes(item.sizeBytes)}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopyUrl(item.url)}
                        className="flex-1 py-1.5 rounded-lg border border-[#D4D4D4] hover:bg-[#FAFAFA] text-[10px] font-bold text-[#303030] flex items-center justify-center gap-1 cursor-pointer"
                      >
                        {copiedUrl === item.url ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy URL</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMedia(item.filename)}
                        className="p-1.5 rounded-lg border border-[#D4D4D4] hover:bg-rose-50 hover:border-rose-200 text-rose-600 cursor-pointer"
                        title="Delete media"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
