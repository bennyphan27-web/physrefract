import React from 'react';
import { X, BookOpen, CheckCircle, Info } from 'lucide-react';
import { SGK_REFERENCE_DATA } from '../utils/physics';

interface SGKComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SGKComparisonModal: React.FC<SGKComparisonModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white border border-pink-200 w-full max-w-2xl rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-pink-100">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-[#E0F2FE] text-[#0369A1] rounded-xl border border-[#BAE6FD]">
              <BookOpen className="w-5 h-5 text-[#0284C7]" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">ĐỐI CHIẾU SỐ LIỆU VỚI SGK KHTN 9</h3>
              <p className="text-xs text-slate-500">So sánh kết quả mô phỏng số với bảng số liệu thực nghiệm SGK</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-pink-50/70 hover:bg-pink-100 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div className="overflow-x-auto rounded-xl border border-pink-200/70 bg-white">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#ECFEFF]/70 text-[#0E7490] border-b border-pink-200/70 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-3.5 py-3">Lần đo</th>
                  <th className="px-3.5 py-3 text-amber-800 font-bold">Góc tới i</th>
                  <th className="px-3.5 py-3 text-cyan-800 font-bold">r (Mô phỏng)</th>
                  <th className="px-3.5 py-3 text-emerald-800 font-bold">r (SGK KHTN 9)</th>
                  <th className="px-3.5 py-3 text-slate-600">Độ chênh lệch</th>
                  <th className="px-3.5 py-3 text-purple-800 font-bold">sin(i)/sin(r)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-pink-100 text-slate-700">
                {SGK_REFERENCE_DATA.map((row, idx) => {
                  const diff = Math.abs(row.rSim - row.rSGK).toFixed(1);
                  return (
                    <tr key={idx} className="hover:bg-pink-50/30 transition-colors">
                      <td className="px-3.5 py-2.5 font-bold text-slate-500">#{idx + 1}</td>
                      <td className="px-3.5 py-2.5 text-amber-800 font-bold">{row.i}°</td>
                      <td className="px-3.5 py-2.5 text-cyan-800 font-bold">{row.rSim.toFixed(1)}°</td>
                      <td className="px-3.5 py-2.5 text-emerald-800 font-bold">{row.rSGK}°</td>
                      <td className="px-3.5 py-2.5 text-slate-500">{diff}°</td>
                      <td className="px-3.5 py-2.5 text-purple-900 font-bold text-sm">{row.ratio}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-4 bg-[#FFFBEB]/70 border border-[#FEF3C7] rounded-xl space-y-2 text-xs text-slate-700 leading-relaxed">
            <div className="flex items-center space-x-2 text-amber-800 font-bold text-sm">
              <Info className="w-4 h-4 text-amber-600" />
              <span>Nhận xét sư phạm</span>
            </div>
            <p>
              • <strong>Độ chuẩn xác:</strong> Kết quả trên mô phỏng số được tính trực tiếp từ mô hình quang hình học chuẩn xác (chiết suất thủy tinh n = 1,50).
            </p>
            <p>
              • <strong>Sai số thực nghiệm:</strong> Bảng số liệu trong SGK là số đo thực tế của các nhà khoa học trong phòng thí nghiệm, làm tròn đến độ nguyên (ví dụ: 13,2° ≈ 13°, 25,4° ≈ 25°, 35,3° ≈ 35°).
            </p>
            <p>
              • <strong>Kết luận chung:</strong> Cả hai bộ dữ liệu đều chỉ ra rằng góc khúc xạ r luôn nhỏ hơn góc tới i khi truyền từ không khí vào thủy tinh, và tỉ số sin(i) / sin(r) ≈ 1,50 là không đổi.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end px-6 py-3.5 bg-pink-50/40 border-t border-pink-100">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            Đã hiểu, quay lại thí nghiệm
          </button>
        </div>
      </div>
    </div>
  );
};
