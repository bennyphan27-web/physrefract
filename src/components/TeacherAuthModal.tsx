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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17243A]/45 backdrop-blur-xs animate-in fade-in"
      onKeyDown={handleKeyDown}
    >
      <div className="bg-white border border-[#D9E7F5] w-full max-w-md rounded-[22px] shadow-[var(--pl-shadow-elevated)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 bg-[#F7FAFE] border-b border-[#D9E7F5]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[12px] bg-[#EAF6FF] text-[#1557C0] border border-[#B6D3EE] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-[#17243A] text-sm sm:text-base tracking-wide truncate">
                XÁC THỰC GIÁO VIÊN
              </h3>
              <p className="text-xs text-[#53647D]">Bảo vệ quyền truy cập khu vực quản trị</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-[10px] bg-white hover:bg-[#EAF6FF] text-[#53647D] hover:text-[#17243A] border border-[#D9E7F5] transition-colors cursor-pointer shrink-0"
            title="Đóng"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 bg-white">
          <div className="space-y-2.5 text-center">
            <div className="w-12 h-12 mx-auto rounded-[16px] bg-[#EAF6FF] border border-[#B6D3EE] flex items-center justify-center text-[#1557C0]">
              <KeyRound className="w-6 h-6" />
            </div>
            <p className="text-xs sm:text-sm text-[#53647D] leading-relaxed font-medium">
              Nhập mã PIN giáo viên để truy cập các thiết lập sư phạm và chế độ quản trị.
            </p>
          </div>

          <div className="space-y-2.5">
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
              className="w-full min-h-[48px] px-4 py-3 bg-[#F7FAFE] border border-[#B6D3EE] rounded-[14px] text-center text-xl tracking-widest phys-metric text-[#17243A] placeholder:text-[#7B8CA3] placeholder:text-sm placeholder:font-sans placeholder:tracking-normal focus:outline-none focus:border-[#1557C0] focus:bg-white focus:ring-2 focus:ring-[#1557C0]/20 transition-all"
            />

            {error && (
              <div className="flex items-center gap-2 p-3 bg-[#FFF1F3] border border-[#F7C7CF] rounded-[12px] text-xs text-[#B4233C] font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0 text-[#DC4C64]" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="phys-btn phys-btn-secondary text-xs"
            >
              HỦY
            </button>
            <button
              type="submit"
              disabled={isVerifying}
              className="phys-btn phys-btn-primary text-xs px-6"
            >
              {isVerifying ? 'ĐANG KIỂM TRA...' : 'XÁC NHẬN'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
