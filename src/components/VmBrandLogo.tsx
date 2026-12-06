import React, { useState } from 'react';

export const VENTA_MARKETS_LOGO_PATH =
  '/assets/aistudio/WhatsApp_Image_2026-12-02_at_04.07.05_bb3d5289.jpeg';

interface VmBrandLogoProps {
  variant?: 'compact' | 'showcase';
  className?: string;
}

export const VmBrandLogo: React.FC<VmBrandLogoProps> = ({
  variant = 'compact',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (variant === 'showcase') {
    return (
      <div
        data-testid="vm-brand-showcase"
        className={`w-24 h-28 sm:w-28 sm:h-32 rounded-2xl bg-black border border-slate-800/90 shadow-sm overflow-hidden shrink-0 flex items-center justify-center p-1.5 ${className}`}
      >
        {!imgFailed ? (
          <img
            src={VENTA_MARKETS_LOGO_PATH}
            alt="Logo Venta Markets VM Simulasi"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-contain select-none"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-center px-1">
            <span className="font-display text-2xl font-extrabold tracking-tight text-slate-100">
              VM
            </span>
            <span className="text-[8px] font-bold tracking-widest text-slate-300 mt-1">
              VENTA MARKETS
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <span
      data-testid="vm-brand-compact"
      className={`w-8 h-8 rounded-lg bg-black border border-slate-800 overflow-hidden inline-flex items-center justify-center shrink-0 ${className}`}
    >
      {!imgFailed ? (
        <img
          src={VENTA_MARKETS_LOGO_PATH}
          alt="Logo Venta Markets"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-[50%_38%] scale-125 select-none"
        />
      ) : (
        <span className="font-display text-xs font-extrabold tracking-tight text-white">
          VM
        </span>
      )}
    </span>
  );
};
