import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Paperclip, Trash2, FileText, Image as ImageIcon, FileSpreadsheet, Presentation, Upload } from 'lucide-react';
import api from '../../api/axios';
import { useConfirm } from '../ui/ConfirmDialog';
import { friendlyMessage } from '../../utils/friendlyError';
import { FILE_TEXT } from '../../content/labels';

const MAX_BYTES = 10 * 1024 * 1024;
const MAX_AT_ONCE = 5;
const ACCEPT = '.png,.jpg,.jpeg,.gif,.webp,.pdf,.docx,.xlsx,.pptx,.txt,.csv,.md';
const ENDINGS = ACCEPT.split(',');

export const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const iconFor = (mime = '') => {
  if (mime.startsWith('image/')) return ImageIcon;
  if (mime.includes('spreadsheet') || mime === 'text/csv') return FileSpreadsheet;
  if (mime.includes('presentation')) return Presentation;
  return FileText;
};

// Checks done in the browser first for a quick, friendly answer. The server checks everything again.
export const checkChosenFiles = (files) => {
  if (files.length > MAX_AT_ONCE) return FILE_TEXT.tooMany;
  for (const f of files) {
    const dot = f.name.lastIndexOf('.');
    const ending = dot >= 0 ? f.name.slice(dot).toLowerCase() : '';
    if (f.size > MAX_BYTES) return `"${f.name}" ${FILE_TEXT.tooBig}`;
    if (!ENDINGS.includes(ending)) return `"${f.name}" ${FILE_TEXT.wrongKind}`;
    if (f.size === 0) return `"${f.name}" is empty.`;
  }
  return '';
};

export default function TaskAttachments({ taskId, currentUserId, canManage = false, readOnly = false, onCountChange }) {
  const confirm = useConfirm();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [available, setAvailable] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [progress, setProgress] = useState(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);
  const base = `/tasks/${taskId}/attachments`;

  const load = useCallback(async () => {
    try {
      const res = await api.get(base);
      setItems(res.data.data.attachments || []);
      setAvailable(res.data.data.uploadsAvailable !== false);
      onCountChange?.((res.data.data.attachments || []).length);
    } catch (err) {
      setError(friendlyMessage(err));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base]);

  useEffect(() => {
    load();
  }, [load]);

  const upload = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length || progress !== null) return;
    setError('');
    setStatus('');
    const problem = checkChosenFiles(files);
    if (problem) {
      setError(problem);
      return;
    }
    const form = new FormData();
    files.forEach((f) => form.append('files', f));
    setProgress(0);
    try {
      const res = await api.post(base, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => e.total && setProgress(Math.round((e.loaded / e.total) * 100)),
      });
      const next = [...items, ...(res.data.data.attachments || [])];
      setItems(next);
      onCountChange?.(next.length);
      setStatus(FILE_TEXT.added);
    } catch (err) {
      // 400 / 413 / 415 keep the server's exact words (they name the file); the others are made friendly
      setError(err.response?.data?.message || friendlyMessage(err));
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const remove = async (item) => {
    const ok = await confirm({
      title: `Remove "${item.name}"?`,
      lose: ['The file is removed from this task for everyone.', 'This cannot be undone.'],
      loseTitle: 'What will happen:',
      confirmLabel: 'Yes, remove the file',
      cancelLabel: 'No, keep it',
    });
    if (!ok) return;
    setError('');
    try {
      await api.delete(`${base}/${item._id}`);
      const next = items.filter((i) => i._id !== item._id);
      setItems(next);
      onCountChange?.(next.length);
      setStatus(FILE_TEXT.removed);
    } catch (err) {
      setError(friendlyMessage(err));
    }
  };

  const href = (item) => `${api.defaults.baseURL}${base}/${item._id}/download`;
  const uploading = progress !== null;

  return (
    <div className="space-y-4 animate-in fade-in duration-100">
      {readOnly ? (
        <p className="text-xs text-slate-600 dark:text-slate-300">{FILE_TEXT.readOnly}</p>
      ) : !available ? (
        <p className="text-xs rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800 px-3 py-2">{FILE_TEXT.notSetUp}</p>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            upload(e.dataTransfer.files);
          }}
          className={`rounded-2xl border-2 border-dashed p-4 text-center space-y-2 transition-colors ${
            dragging ? 'border-indigo-500 bg-indigo-50/60 dark:bg-indigo-950/30' : 'border-slate-300 dark:border-slate-700'
          }`}
        >
          <Upload className="w-5 h-5 mx-auto text-slate-400" aria-hidden="true" />
          <p className="text-sm text-slate-700 dark:text-slate-200">{FILE_TEXT.drop}</p>
          <input
            ref={inputRef}
            id={`file-input-${taskId}`}
            type="file"
            multiple
            accept={ACCEPT}
            className="sr-only"
            onChange={(e) => upload(e.target.files)}
            disabled={uploading}
            aria-describedby={`file-rules-${taskId}`}
          />
          <label
            htmlFor={`file-input-${taskId}`}
            className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-indigo-600 text-white text-sm font-bold cursor-pointer hover:bg-indigo-700 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2 ${uploading ? 'opacity-60 pointer-events-none' : ''}`}
          >
            <Paperclip className="w-4 h-4" aria-hidden="true" />
            {FILE_TEXT.choose}
          </label>
          <p id={`file-rules-${taskId}`} className="text-xs text-slate-600 dark:text-slate-300">{FILE_TEXT.rules}</p>
          {uploading && (
            <div role="progressbar" aria-label="Adding files" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div className="h-full bg-indigo-600 transition-all" style={{ width: `${progress}%` }} />
            </div>
          )}
        </div>
      )}

      <p role={error ? 'alert' : 'status'} aria-live="polite" className={`text-xs min-h-[1rem] ${error ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'}`}>
        {error || status}
      </p>

      {loading ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">Loading files...</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-slate-600 dark:text-slate-300">{FILE_TEXT.empty}</p>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl">
          {items.map((item) => {
            const Icon = iconFor(item.mimeType);
            const mine = String(item.uploadedBy?._id || item.uploadedBy) === String(currentUserId);
            return (
              <li key={item._id} className="flex items-center gap-3 p-3">
                <Icon className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <a href={href(item)} target="_blank" rel="noopener noreferrer" className="block truncate text-sm font-semibold text-indigo-700 dark:text-indigo-300 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded">
                    {item.name}
                  </a>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatSize(item.size)} - {item.uploadedBy?.name || 'Someone'} - {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
                {!readOnly && (mine || canManage) && (
                  <button
                    type="button"
                    onClick={() => remove(item)}
                    aria-label={`Remove ${item.name}`}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-slate-400 dark:hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
