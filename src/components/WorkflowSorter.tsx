import React, { useState } from 'react';
import { WorkflowItem } from '../types';
import { ArrowUp, ArrowDown, CheckCircle, AlertCircle, RotateCcw, Sparkles, GripVertical } from 'lucide-react';
import confetti from 'canvas-confetti';

const INITIAL_WORKFLOW_ITEMS: WorkflowItem[] = [
  { id: '1', text: 'Dự đoán hiện tượng và quy luật', correctOrder: 1 },
  { id: '2', text: 'Điều chỉnh góc tới i', correctOrder: 2 },
  { id: '3', text: 'Quan sát tia khúc xạ trong bán trụ', correctOrder: 3 },
  { id: '4', text: 'Đo góc khúc xạ r trên đĩa chia độ', correctOrder: 4 },
  { id: '5', text: 'Ghi số liệu vào bảng thực nghiệm', correctOrder: 5 },
  { id: '6', text: 'Tính sin(i), sin(r) và tỉ số sin(i)/sin(r)', correctOrder: 6 },
  { id: '7', text: 'Nhận xét và phân tích đồ thị', correctOrder: 7 },
  { id: '8', text: 'Rút ra kết luận (Định luật khúc xạ)', correctOrder: 8 },
];

export const WorkflowSorter: React.FC = () => {
  // Scramble the items initially
  const [items, setItems] = useState<WorkflowItem[]>(() => {
    return [
      INITIAL_WORKFLOW_ITEMS[2],
      INITIAL_WORKFLOW_ITEMS[0],
      INITIAL_WORKFLOW_ITEMS[4],
      INITIAL_WORKFLOW_ITEMS[1],
      INITIAL_WORKFLOW_ITEMS[6],
      INITIAL_WORKFLOW_ITEMS[3],
      INITIAL_WORKFLOW_ITEMS[7],
      INITIAL_WORKFLOW_ITEMS[5],
    ];
  });

  const [checked, setChecked] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const newItems = [...items];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newItems.length) return;

    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;

    setItems(newItems);
    setChecked(false);
  };

  const handleCheck = () => {
    let allCorrect = true;
    items.forEach((item, idx) => {
      if (item.correctOrder !== idx + 1) {
        allCorrect = false;
      }
    });

    setChecked(true);
    setIsSuccess(allCorrect);

    if (allCorrect) {
      confetti({
        particleCount: 80,
        spread: 65,
        origin: { y: 0.7 },
      });
    }
  };

  const handleReset = () => {
    setItems([
      INITIAL_WORKFLOW_ITEMS[2],
      INITIAL_WORKFLOW_ITEMS[0],
      INITIAL_WORKFLOW_ITEMS[4],
      INITIAL_WORKFLOW_ITEMS[1],
      INITIAL_WORKFLOW_ITEMS[6],
      INITIAL_WORKFLOW_ITEMS[3],
      INITIAL_WORKFLOW_ITEMS[7],
      INITIAL_WORKFLOW_ITEMS[5],
    ]);
    setChecked(false);
    setIsSuccess(false);
  };

  return (
    <div className="bg-white border border-pink-200/80 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-pink-100">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-[#EDE9FE] text-[#7C3AED] rounded-xl border border-[#DDD6FE] shadow-2xs">
            <Sparkles className="w-5 h-5 text-[#7C3AED]" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">HOẠT ĐỘNG: SẮP XẾP QUY TRÌNH KHÁM PHÁ KHOA HỌC</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Sử dụng các nút mũi tên (↑ / ↓) để sắp xếp các bước nghiên cứu khoa học theo đúng thứ tự logic.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleReset}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-pink-50/70 hover:bg-pink-100 text-slate-700 hover:text-slate-900 text-xs font-semibold border border-pink-200/70 transition-all shadow-2xs cursor-pointer active:scale-95"
            title="Xáo trộn lại các bước"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Trộn lại</span>
          </button>
          <button
            onClick={handleCheck}
            className="flex items-center space-x-1.5 px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition-all active:scale-95 cursor-pointer"
            title="Kiểm tra thứ tự các bước"
          >
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Kiểm tra kết quả</span>
          </button>
        </div>
      </div>

      {/* Sorter Cards List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
        {items.map((item, index) => {
          const isItemCorrect = checked && item.correctOrder === index + 1;
          const isItemWrong = checked && item.correctOrder !== index + 1;

          return (
            <div
              key={item.id}
              className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                isItemCorrect
                  ? 'bg-emerald-50/80 border-emerald-300 text-emerald-900 shadow-2xs'
                  : isItemWrong
                  ? 'bg-rose-50/80 border-rose-200 text-rose-900'
                  : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300 hover:shadow-2xs'
              }`}
            >
              <div className="flex items-center space-x-3 min-w-0 pr-2">
                <span
                  className={`w-7 h-7 shrink-0 flex items-center justify-center rounded-lg text-xs font-bold font-mono transition-colors ${
                    isItemCorrect
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : isItemWrong
                      ? 'bg-rose-500 text-white'
                      : 'bg-cyan-50 border border-cyan-200/80 text-cyan-800'
                  }`}
                >
                  {index + 1}
                </span>
                <span className="text-xs sm:text-sm font-medium leading-snug">{item.text}</span>
              </div>

              {/* Move Buttons */}
              <div className="flex items-center space-x-1 shrink-0">
                <button
                  onClick={() => moveItem(index, 'up')}
                  disabled={index === 0}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:bg-slate-50 disabled:border-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 disabled:text-slate-300 border border-slate-200 transition-colors"
                  title="Di chuyển lên"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => moveItem(index, 'down')}
                  disabled={index === items.length - 1}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:bg-slate-50 disabled:border-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 disabled:text-slate-300 border border-slate-200 transition-colors"
                  title="Di chuyển xuống"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Feedback Banner */}
      {checked && (
        <div
          className={`p-4 rounded-xl border flex items-start space-x-3 transition-all ${
            isSuccess
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900 shadow-2xs'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          {isSuccess ? (
            <>
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h5 className="font-bold text-sm text-emerald-800">
                  🎯 Xuất sắc! Em đã nắm vững quy trình thực nghiệm khoa học chuẩn mực.
                </h5>
                <p className="text-xs text-emerald-700 mt-1 leading-relaxed">
                  Quy trình nghiên cứu khoa học luôn bắt đầu từ việc Dự đoán → Bố trí thí nghiệm → Đo đạc chính xác → Xử lí số liệu & đồ thị → Rút ra định luật tổng quát.
                </p>
              </div>
            </>
          ) : (
            <>
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h5 className="font-bold text-sm text-amber-800">
                  💡 Một số bước chưa đúng vị trí. Hãy quan sát lại!
                </h5>
                <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                  Gợi ý: Luôn bắt đầu từ <em>Dự đoán</em>, sau đó <em>điều chỉnh góc và đo đạc</em>, tiếp theo <em>ghi số liệu & vẽ đồ thị</em> rồi mới <em>rút ra kết luận</em>.
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
