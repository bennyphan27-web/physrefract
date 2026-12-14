import React, { useState } from 'react';
import { WorkflowItem } from '../types';
import { ArrowUp, ArrowDown, CheckCircle, AlertCircle, RotateCcw, ListOrdered } from 'lucide-react';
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
    <div className="phys-card p-4 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#D9E7F5]">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-[14px] bg-[#EAF6FF] border border-[#D9E7F5] text-[#1557C0] flex items-center justify-center shrink-0">
            <ListOrdered className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-[#17243A] text-base sm:text-lg leading-snug">
              HOẠT ĐỘNG: SẮP XẾP QUY TRÌNH KHÁM PHÁ KHOA HỌC
            </h3>
            <p className="text-xs sm:text-sm text-[#53647D] mt-0.5">
              Sử dụng các nút mũi tên (↑ / ↓) để sắp xếp 8 bước nghiên cứu khoa học theo đúng trình tự logic.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={handleReset}
            className="phys-btn phys-btn-secondary flex-1 sm:flex-none"
            title="Xáo trộn lại các bước"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>Trộn lại</span>
          </button>
          <button
            type="button"
            onClick={handleCheck}
            className="phys-btn phys-btn-primary flex-1 sm:flex-none"
            title="Kiểm tra thứ tự các bước"
          >
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>Kiểm tra kết quả</span>
          </button>
        </div>
      </div>

      {/* Sorter Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {items.map((item, index) => {
          const isItemCorrect = checked && item.correctOrder === index + 1;
          const isItemWrong = checked && item.correctOrder !== index + 1;

          return (
            <div
              key={item.id}
              className={`flex items-center justify-between gap-2 p-3.5 rounded-[16px] border transition-all ${
                isItemCorrect
                  ? 'bg-[#ECFDF5] border-[#BCEAD5] text-[#17243A]'
                  : isItemWrong
                  ? 'bg-[#FFF1F3] border-[#F7C7CF] text-[#17243A]'
                  : 'bg-[#F7FAFE] border-[#D9E7F5] text-[#17243A] hover:border-[#B6D3EE] hover:bg-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-8 h-8 shrink-0 flex items-center justify-center rounded-[10px] text-xs font-bold phys-metric transition-colors ${
                    isItemCorrect
                      ? 'bg-[#16A36A] text-white'
                      : isItemWrong
                      ? 'bg-[#DC4C64] text-white'
                      : 'bg-[#EAF6FF] border border-[#B6D3EE] text-[#1557C0]'
                  }`}
                >
                  {index + 1}
                </span>
                <span className="text-xs sm:text-sm font-medium leading-snug text-[#17243A]">
                  {item.text}
                </span>
              </div>

              {/* Touch-Friendly Move Buttons */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => moveItem(index, 'up')}
                  disabled={index === 0}
                  className="w-10 h-10 flex items-center justify-center rounded-[10px] bg-white hover:bg-[#EAF6FF] disabled:bg-[#F7FAFE] disabled:opacity-40 disabled:cursor-not-allowed text-[#1557C0] disabled:text-[#7B8CA3] border border-[#D9E7F5] transition-colors cursor-pointer"
                  title="Di chuyển lên"
                  aria-label={`Di chuyển bước ${index + 1} lên`}
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveItem(index, 'down')}
                  disabled={index === items.length - 1}
                  className="w-10 h-10 flex items-center justify-center rounded-[10px] bg-white hover:bg-[#EAF6FF] disabled:bg-[#F7FAFE] disabled:opacity-40 disabled:cursor-not-allowed text-[#1557C0] disabled:text-[#7B8CA3] border border-[#D9E7F5] transition-colors cursor-pointer"
                  title="Di chuyển xuống"
                  aria-label={`Di chuyển bước ${index + 1} xuống`}
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Feedback Banner */}
      {checked && (
        <div
          className={`p-4 rounded-[16px] border flex items-start gap-3 transition-all ${
            isSuccess
              ? 'bg-[#ECFDF5] border-[#BCEAD5] text-[#17243A]'
              : 'bg-[#FFF8EB] border-[#F7DCAD] text-[#17243A]'
          }`}
        >
          {isSuccess ? (
            <>
              <CheckCircle className="w-5 h-5 text-[#16A36A] shrink-0 mt-0.5" />
              <div>
                <h5 className="font-bold text-sm text-[#166534]">
                  Xuất sắc! Em đã nắm vững quy trình thực nghiệm khoa học chuẩn mực.
                </h5>
                <p className="text-xs sm:text-sm text-[#53647D] mt-1 leading-relaxed">
                  Quy trình nghiên cứu khoa học luôn bắt đầu từ việc Dự đoán → Điều chỉnh thí nghiệm → Đo đạc chính xác → Xử lí số liệu & đồ thị → Rút ra định luật tổng quát.
                </p>
              </div>
            </>
          ) : (
            <>
              <AlertCircle className="w-5 h-5 text-[#E9A23B] shrink-0 mt-0.5" />
              <div>
                <h5 className="font-bold text-sm text-[#92400E]">
                  Một số bước chưa đúng vị trí. Hãy sắp xếp lại nhé!
                </h5>
                <p className="text-xs sm:text-sm text-[#53647D] mt-1 leading-relaxed">
                  Gợi ý: Luôn bắt đầu từ <em>Dự đoán</em>, sau đó <em>điều chỉnh góc và đo đạc</em>, tiếp theo <em>ghi số liệu & phân tích đồ thị</em> rồi mới <em>rút ra kết luận</em>.
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
