import React from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  primaryDisabled?: boolean;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  primaryActionLabel = '确定',
  onPrimaryAction,
  secondaryActionLabel,
  onSecondaryAction,
  primaryDisabled = false,
}) => {
  if (!open) return null;

  const handlePrimary = () => {
    if (onPrimaryAction) {
      onPrimaryAction();
      return;
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm mx-6 rounded-2xl border border-white/10 bg-background-dark/90 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
        <div className="flex items-start justify-between">
          <div>
            {subtitle && (
              <p className="text-xs text-white/40 tracking-[0.3em] uppercase">{subtitle}</p>
            )}
            <h3 className="text-lg font-bold text-white mt-1">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/50 hover:text-white transition-colors"
            aria-label="关闭弹窗"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        {children && <div className="text-sm text-white/60 mt-4 leading-relaxed">{children}</div>}
        <div className={`mt-6 ${secondaryActionLabel ? 'flex gap-3' : ''}`}>
          {secondaryActionLabel && (
            <button
              onClick={onSecondaryAction || onClose}
              className="flex-1 border border-white/10 text-white/80 font-semibold py-3 rounded-xl hover:bg-white/5 transition-colors"
            >
              {secondaryActionLabel}
            </button>
          )}
          <button
            onClick={handlePrimary}
            disabled={primaryDisabled}
            className={`${secondaryActionLabel ? 'flex-1' : 'w-full'} bg-primary text-background-dark font-bold py-3 rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed`}
          >
            {primaryActionLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
