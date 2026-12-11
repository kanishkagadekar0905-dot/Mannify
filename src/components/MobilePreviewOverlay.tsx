import React from 'react';
import { Smartphone, X } from 'lucide-react';
import { MannifyLogo } from './MannifyLogo';

interface MobilePreviewOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobilePreviewOverlay: React.FC<MobilePreviewOverlayProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const previewUrl =
    typeof window !== 'undefined'
      ? `${window.location.pathname}?mobilePreview=1`
      : '/?mobilePreview=1';

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/75 p-4 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Mannify Mobile App Interface Preview"
    >
      <div className="mb-3 flex w-full max-w-md items-center justify-between gap-3 rounded-2xl bg-white/95 px-4 py-2.5 shadow-md">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Smartphone className="h-4 w-4 text-sky-600" aria-hidden="true" />
          <span>Mannify Mobile Interface (390px)</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <X className="h-4 w-4" aria-hidden="true" />
          <span>Close Mobile View</span>
        </button>
      </div>

      {/* Interactive Smartphone Bezel Frame */}
      <div className="relative rounded-[3rem] border-[10px] border-slate-900 bg-slate-900 shadow-2xl">
        {/* Top Phone Speaker & Camera Pill */}
        <div className="mx-auto my-2 flex h-5 w-28 items-center justify-center rounded-full bg-slate-800">
          <div className="h-2 w-12 rounded-full bg-slate-700" />
        </div>

        {/* Live Responsive Mobile Viewport (390 x 720) */}
        <div className="overflow-hidden rounded-[2.2rem] bg-[#F4FAFF]">
          <iframe
            title="Mannify Live Mobile App Interface"
            src={previewUrl}
            className="h-[700px] max-h-[76vh] w-[360px] sm:w-[390px] border-0 bg-[#F4FAFF]"
          />
        </div>

        {/* Bottom Home Indicator Bar */}
        <div className="mx-auto my-2.5 flex items-center justify-center gap-2">
          <MannifyLogo size="sm" showWordmark={false} className="scale-75 opacity-80" />
          <div className="h-1.5 w-24 rounded-full bg-slate-600" />
        </div>
      </div>
    </div>
  );
};
