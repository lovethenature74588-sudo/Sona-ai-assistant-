import { useState } from 'react';
import JSZip from 'jszip';
import { Copy, Check, Download, FileCode2, X } from 'lucide-react';
import { ANDROID_PROJECT_FILES } from '../data/androidProject';
import { AVATAR_SRC, type Language } from '../types/sona';
import { STRINGS } from '../data/i18n';

interface AndroidProjectViewerProps {
  language: Language;
  onClose: () => void;
}

export function AndroidProjectViewer({ language, onClose }: AndroidProjectViewerProps) {
  const t = STRINGS[language].settings;
  const [selectedPath, setSelectedPath] = useState(ANDROID_PROJECT_FILES[0].path);
  const [copied, setCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const selectedFile =
    ANDROID_PROJECT_FILES.find((f) => f.path === selectedPath) || ANDROID_PROJECT_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadZip = async () => {
    setIsDownloading(true);
    try {
      const zip = new JSZip();
      const root = zip.folder('SONA-AI-Android');
      if (!root) return;

      for (const file of ANDROID_PROJECT_FILES) {
        root.file(file.path, file.content);
      }

      // Bundle the generated SONA portrait directly as Android drawable resource
      try {
        const res = await fetch(AVATAR_SRC);
        if (res.ok) {
          const blob = await res.blob();
          root.file('app/src/main/res/drawable-nodpi/sona_avatar.jpg', blob);
        }
      } catch {
        // Skip image if unavailable offline
      }

      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'SONA-AI-Android.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#02050A]/92 backdrop-blur-md flex flex-col p-3 sm:p-6">
      <div className="flex flex-col flex-1 w-full max-w-6xl mx-auto rounded-3xl bg-[#060D17] border border-[#00D4FF]/25 overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-[#00D4FF]/15 shrink-0">
          <div className="min-w-0">
            <h3 className="font-display text-base sm:text-lg font-semibold text-white truncate">
              {t.androidProjectTitle}
            </h3>
            <p className="text-xs text-[#78A6CC] tabular-nums">
              {ANDROID_PROJECT_FILES.length} {t.filesLabel} · Kotlin · Jetpack Compose · Material 3
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={isDownloading}
              className="flex items-center gap-2 px-3.5 sm:px-4 h-10 rounded-xl bg-gradient-to-b from-[#00C8FF] to-[#0077FF] text-[#02050A] text-xs font-semibold hover:brightness-110 disabled:opacity-60 transition-all whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{isDownloading ? t.downloading : t.downloadZip}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-10 h-10 rounded-xl bg-[#0B1728] border border-[#00D4FF]/20 flex items-center justify-center text-[#9CC7E8] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* File browser + Code pane */}
        <div className="flex flex-col md:flex-row flex-1 min-h-0">
          {/* File list */}
          <div className="md:w-72 border-b md:border-b-0 md:border-r border-[#00D4FF]/12 overflow-y-auto overflow-x-auto md:overflow-x-hidden sona-scroll p-2.5 flex md:flex-col gap-1 shrink-0 max-h-40 md:max-h-none">
            {ANDROID_PROJECT_FILES.map((file) => {
              const active = file.path === selectedPath;
              const shortName = file.path.split('/').pop() || file.path;
              const dirHint = file.path.includes('/')
                ? file.path.slice(0, file.path.lastIndexOf('/'))
                : '';
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`flex items-start gap-2.5 px-3 py-2 rounded-xl text-left transition-colors shrink-0 md:w-full cursor-pointer ${
                    active
                      ? 'bg-[#00D4FF]/15 text-white border border-[#00D4FF]/35'
                      : 'text-[#89B5D8] hover:text-white hover:bg-[#0B182A] border border-transparent'
                  }`}
                >
                  <FileCode2 className="w-4 h-4 mt-0.5 shrink-0 text-[#00D4FF]" />
                  <div className="min-w-0">
                    <div className="text-xs font-medium truncate">{shortName}</div>
                    {dirHint && (
                      <div className="text-[10px] text-[#5B83A6] truncate max-w-[180px] hidden md:block">
                        {dirHint}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Code preview */}
          <div className="flex-1 flex flex-col min-w-0 min-h-0 bg-[#03070E]">
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-[#00D4FF]/10 shrink-0">
              <span className="font-mono text-xs text-[#9CD9FF] truncate">
                {selectedFile.path}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A1729] border border-[#00D4FF]/20 text-xs text-[#BFE5FF] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#00D4FF]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? t.copied : t.copyFile}</span>
              </button>
            </div>
            <pre className="flex-1 overflow-auto sona-scroll p-4 font-mono text-xs leading-relaxed text-[#CDE7FA] select-text">
              <code>{selectedFile.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
