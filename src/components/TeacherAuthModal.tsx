import React, { useState, useEffect, useRef } from 'react';
import { Lock, X, KeyRound, AlertCircle } from 'lucide-react';
import { verifyTeacherPin } from '../utils/security';

interface TeacherAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const TeacherAuthModal: React.FC<TeacherAuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError(null);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!pin.trim()) {
      setError('❌ Mã PIN không chính xác.');
      inputRef.current?.focus();
      return;
    }

    setIsVerifying(true);
    setError(null);

    try {
      const isValid = await verifyTeacherPin(pin);
      if (isValid) {
        setPin('');
        setError(null);
        onSuccess();
      } else {
        setError('❌ Mã PIN không chính xác.');
        setPin('');
        inputRef.current?.focus();
      }
    } catch {
      setError('❌ Mã PIN không chính xác.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in"
      onKeyDown={handleKeyDown}
    >
      <div className="bg-white border border-slate-200 w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-amber-50/70 border-b border-amber-100">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-amber-100 text-amber-700 rounded-xl border border-amber-200 shadow-2xs">
              <Lock className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base tracking-wide flex items-center gap-1.5">
                <span>🔐</span> XÁC THỰC GIÁO VIÊN
              </h3>
              <p className="text-xs text-slate-500">Bảo vệ quyền truy cập khu vực quản trị</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-400 hover:text-slate-700 border border-slate-200 transition-colors cursor-pointer"
            title="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 bg-white">
          <div className="space-y-2 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shadow-2xs">
              <KeyRound className="w-6 h-6" />
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
              Nhập mã PIN giáo viên để truy cập các thiết lập và chế độ quản trị.
            </p>
          </div>

          <div className="space-y-2">
            <div className="relative">
              <input
                ref={inputRef}
                type="password"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Nhập mã PIN"
                maxLength={30}
                autoComplete="off"
                className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-center text-xl tracking-widest font-mono text-slate-900 placeholder:text-slate-400 placeholder:text-sm placeholder:font-sans placeholder:tracking-normal focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 shadow-2xs transition-all"
              />
            </div>

            {error && (
              <div className="flex items-center space-x-1.5 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors cursor-pointer"
            >
              HỦY
            </button>
            <button
              type="submit"
              disabled={isVerifying}
              className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 active:scale-98 text-white text-xs font-bold shadow-xs transition-all disabled:opacity-50 cursor-pointer"
            >
              {isVerifying ? 'ĐANG KIỂM TRA...' : 'XÁC NHẬN'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
