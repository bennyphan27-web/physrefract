import React from 'react';
import { X, BookOpen, Info } from 'lucide-react';
import { SGK_REFERENCE_DATA } from '../utils/physics';

interface SGKComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SGKComparisonModal: React.FC<SGKComparisonModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17243A]/45 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white border border-[#D9E7F5] w-full max-w-2xl rounded-[22px] shadow-[var(--pl-shadow-elevated)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 bg-[#F7FAFE] border-b border-[#D9E7F5] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[12px] bg-[#EAF6FF] text-[#1557C0] border border-[#B6D3EE] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-[#17243A] text-sm sm:text-base truncate">
                ĐỐI CHIẾU SỐ LIỆU VỚI SGK KHTN 9
              </h3>
              <p className="text-xs text-[#53647D]">
                So sánh kết quả mô phỏng số với bảng số liệu thực nghiệm SGK
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-[10px] bg-white hover:bg-[#EAF6FF] text-[#53647D] hover:text-[#17243A] border border-[#D9E7F5] transition-colors cursor-pointer shrink-0"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
          <div className="overflow-x-auto rounded-[16px] border border-[#D9E7F5] bg-white">
            <table className="w-full min-w-[540px] text-left text-xs phys-metric">
              <thead className="bg-[#F7FAFE] text-[#53647D] border-b border-[#D9E7F5] uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-3.5 py-3 font-bold">Lần đo</th>
                  <th className="px-3.5 py-3 text-[#1557C0] font-bold">Góc tới i</th>
                  <th className="px-3.5 py-3 text-[#0284C7] font-bold">r (Mô phỏng)</th>
                  <th className="px-3.5 py-3 text-[#16A36A] font-bold">r (SGK KHTN 9)</th>
                  <th className="px-3.5 py-3 font-bold">Độ chênh lệch</th>
                  <th className="px-3.5 py-3 text-[#1557C0] font-bold">sin(i)/sin(r)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9E7F5] text-[#17243A]">
                {SGK_REFERENCE_DATA.map((row, idx) => {
                  const diff = Math.abs(row.rSim - row.rSGK).toFixed(1);
                  return (
                    <tr key={idx} className="hover:bg-[#F7FAFE] transition-colors">
                      <td className="px-3.5 py-2.5 font-bold text-[#7B8CA3]">#{idx + 1}</td>
                      <td className="px-3.5 py-2.5 text-[#1557C0] font-bold">{row.i}°</td>
                      <td className="px-3.5 py-2.5 text-[#0284C7] font-bold">{row.rSim.toFixed(1)}°</td>
                      <td className="px-3.5 py-2.5 text-[#16A36A] font-bold">{row.rSGK}°</td>
                      <td className="px-3.5 py-2.5 text-[#53647D]">{diff}°</td>
                      <td className="px-3.5 py-2.5 text-[#17243A] font-bold text-sm">{row.ratio}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-4 sm:p-5 bg-[#EAF6FF]/75 border border-[#B6D3EE] rounded-[16px] space-y-2 text-xs sm:text-sm text-[#53647D] leading-relaxed">
            <div className="flex items-center gap-2 text-[#1557C0] font-bold">
              <Info className="w-4 h-4 shrink-0" />
              <span>Nhận xét sư phạm</span>
            </div>
            <p>
              • <strong className="text-[#17243A]">Độ chuẩn xác:</strong> Kết quả trên mô phỏng số được tính trực tiếp từ mô hình quang hình học chuẩn xác (chiết suất thủy tinh n = 1,50).
            </p>
            <p>
              • <strong className="text-[#17243A]">Sai số thực nghiệm:</strong> Bảng số liệu trong SGK là số đo thực tế trong phòng thí nghiệm, làm tròn đến độ nguyên (ví dụ: 13,2° ≈ 13°, 25,4° ≈ 25°, 35,3° ≈ 35°).
            </p>
            <p>
              • <strong className="text-[#17243A]">Kết luận chung:</strong> Cả hai bộ dữ liệu đều chỉ ra góc khúc xạ r luôn nhỏ hơn góc tới i khi truyền từ không khí vào thủy tinh, và tỉ số sin(i) / sin(r) ≈ 1,50 là không đổi.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end px-5 sm:px-6 py-3.5 bg-[#F7FAFE] border-t border-[#D9E7F5] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="phys-btn phys-btn-primary text-xs sm:text-sm"
          >
            Đã hiểu, quay lại thí nghiệm
          </button>
        </div>
      </div>
    </div>
  );
};
