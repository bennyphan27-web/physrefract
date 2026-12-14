import React from 'react';
import { CheckCircle, AlertCircle, RotateCcw, Lightbulb, ArrowLeft, Award, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

export type ApplicationAnswers = {
  q1?: 'A' | 'B' | 'C' | 'D';
  q2?: 'A' | 'B' | 'C' | 'D';
  q3?: 'A' | 'B' | 'C' | 'D';
};

interface ApplicationStepProps {
  answers?: ApplicationAnswers;
  isSubmitted?: boolean;
  score?: number;
  onUpdateAnswers: (answers: ApplicationAnswers) => void;
  onSubmit: (score: number) => void;
  onReset: () => void;
  onBackToConclusion: () => void;
}

interface QuestionDef {
  id: 'q1' | 'q2' | 'q3';
  label: string;
  question: string;
  options: { id: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correct: 'A' | 'B' | 'C' | 'D';
  feedbackRight: string;
  feedbackWrong: string;
}

const QUESTIONS: QuestionDef[] = [
  {
    id: 'q1',
    label: 'Câu 1',
    question:
      'Một chiếc đũa thẳng được cắm nghiêng vào cốc nước. Khi nhìn từ không khí, chiếc đũa trông như bị gãy tại mặt nước. Nguyên nhân chính là:',
    options: [
      { id: 'A', text: 'A. Ánh sáng bị phản xạ hoàn toàn tại mặt nước.' },
      {
        id: 'B',
        text: 'B. Ánh sáng đổi hướng khi truyền qua mặt phân cách giữa nước và không khí.',
      },
      {
        id: 'C',
        text: 'C. Phần đũa nằm trong nước có kích thước lớn hơn phần ở ngoài không khí.',
      },
      { id: 'D', text: 'D. Nước làm cho chiếc đũa thực sự bị cong.' },
    ],
    correct: 'B',
    feedbackRight:
      'Chính xác! Ánh sáng bị khúc xạ khi truyền qua mặt phân cách giữa nước và không khí, làm vị trí nhìn thấy của phần đũa trong nước khác với vị trí thực.',
    feedbackWrong:
      'Chưa chính xác. Hãy nhớ lại hiện tượng xảy ra khi ánh sáng truyền xiên góc qua mặt phân cách giữa hai môi trường trong suốt.',
  },
  {
    id: 'q2',
    label: 'Câu 2',
    question:
      'Một đồng xu nằm dưới đáy chậu nước. Khi nhìn từ trên xuống theo phương xiên, ta thường thấy đồng xu:',
    options: [
      { id: 'A', text: 'A. Có vẻ ở gần mặt nước hơn vị trí thật.' },
      { id: 'B', text: 'B. Có vẻ ở sâu hơn vị trí thật.' },
      { id: 'C', text: 'C. Luôn nằm đúng vị trí thật.' },
      { id: 'D', text: 'D. Hoàn toàn không nhìn thấy được.' },
    ],
    correct: 'A',
    feedbackRight:
      'Chính xác! Do khúc xạ ánh sáng tại mặt phân cách nước – không khí, ảnh biểu kiến của đồng xu được nhìn thấy ở vị trí gần mặt nước hơn vị trí thật.',
    feedbackWrong:
      'Chưa chính xác. Hãy xét sự đổi hướng của tia sáng khi truyền từ nước ra không khí.',
  },
  {
    id: 'q3',
    label: 'Câu 3',
    question:
      'Một người đứng trên bờ nhìn thấy một con cá dưới nước. Nếu muốn dùng một que thẳng để chạm đúng vào con cá, người đó nên hướng que:',
    options: [
      { id: 'A', text: 'A. Đúng vào vị trí nhìn thấy của con cá.' },
      { id: 'B', text: 'B. Cao hơn vị trí nhìn thấy của con cá.' },
      { id: 'C', text: 'C. Thấp hơn vị trí nhìn thấy của con cá.' },
      { id: 'D', text: 'D. Theo phương ngang với mặt nước.' },
    ],
    correct: 'C',
    feedbackRight:
      'Chính xác! Do khúc xạ ánh sáng, con cá được nhìn thấy ở vị trí biểu kiến nông hơn vị trí thật. Vì vậy vị trí thật của cá nằm thấp hơn vị trí mà mắt quan sát thấy.',
    feedbackWrong:
      'Chưa chính xác. Vị trí nhìn thấy của vật dưới nước không trùng với vị trí thật do hiện tượng khúc xạ ánh sáng.',
  },
];

export const ApplicationStep: React.FC<ApplicationStepProps> = ({
  answers = {} as ApplicationAnswers,
  isSubmitted = false,
  score = 0,
  onUpdateAnswers,
  onSubmit,
  onReset,
  onBackToConclusion,
}) => {
  const currentAnswers: ApplicationAnswers = answers || {};
  const allAnswered = Boolean(currentAnswers.q1 && currentAnswers.q2 && currentAnswers.q3);

  const handleSelect = (qId: 'q1' | 'q2' | 'q3', optId: 'A' | 'B' | 'C' | 'D') => {
    if (isSubmitted) return;
    onUpdateAnswers({
      ...answers,
      [qId]: optId,
    });
  };

  const handleCheckResults = () => {
    if (!allAnswered || isSubmitted) return;

    let totalScore = 0;
    QUESTIONS.forEach((q) => {
      if (answers[q.id] === q.correct) {
        totalScore += 1;
      }
    });

    onSubmit(totalScore);

    if (totalScore === 3) {
      try {
        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.65 },
        });
      } catch {
        // Safe fallback
      }
    }
  };

  const getScoreMessage = (s: number) => {
    if (s === 3) {
      return 'Xuất sắc! Em đã vận dụng tốt kiến thức về khúc xạ ánh sáng.';
    }
    if (s === 2) {
      return 'Tốt! Em đã hiểu phần lớn kiến thức. Hãy xem lại câu chưa chính xác.';
    }
    return 'Em hãy xem lại kết luận về sự khúc xạ ánh sáng và thử lại.';
  };

  return (
    <div
      id="step-apply"
      className="phys-card p-4 sm:p-6 space-y-6 scroll-mt-36 transition-all"
    >
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D9E7F5]">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-[14px] bg-[#EAF6FF] border border-[#D9E7F5] text-[#1557C0] flex items-center justify-center shrink-0">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
              Bước 6 • Vận dụng kiến thức
            </div>
            <h3 className="font-extrabold text-[#17243A] text-base sm:text-lg leading-snug">
              BƯỚC 6: VẬN DỤNG THỰC TIỄN
            </h3>
            <p className="text-xs sm:text-sm text-[#53647D] mt-0.5">
              Vận dụng kiến thức về khúc xạ ánh sáng để giải thích và xử lí các tình huống trong thực tế.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onBackToConclusion}
          className="phys-btn phys-btn-secondary text-xs"
          title="Quay lại Bước 5: Kết luận"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Quay lại Bước 5</span>
        </button>
      </div>

      {/* 3 Question Cards */}
      <div className="space-y-4">
        {QUESTIONS.map((q, idx) => {
          const selected = answers[q.id];
          const isCorrect = selected === q.correct;

          return (
            <div
              key={q.id}
              className="phys-subpanel p-4 sm:p-5 space-y-3.5"
            >
              <div className="flex items-start gap-2.5">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-[10px] bg-[#EAF6FF] text-[#1557C0] border border-[#B6D3EE] text-xs font-bold phys-metric shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <p className="text-sm font-semibold text-[#17243A] leading-relaxed">
                  {q.question}
                </p>
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {q.options.map((opt) => {
                  const isOptSelected = selected === opt.id;
                  const isThisCorrect = opt.id === q.correct;

                  let btnStyle =
                    'bg-white border-[#D9E7F5] text-[#17243A] hover:border-[#49A8E8] hover:bg-[#EAF6FF]/60';

                  if (isSubmitted) {
                    if (isThisCorrect) {
                      btnStyle =
                        'bg-[#ECFDF5] border-[#16A36A] text-[#17243A] font-bold ring-2 ring-[#16A36A]/25';
                    } else if (isOptSelected && !isThisCorrect) {
                      btnStyle =
                        'bg-[#FFF1F3] border-[#DC4C64] text-[#17243A] font-bold ring-2 ring-[#DC4C64]/20';
                    } else {
                      btnStyle = 'bg-white/70 border-[#D9E7F5] text-[#7B8CA3] opacity-75';
                    }
                  } else if (isOptSelected) {
                    btnStyle =
                      'bg-[#EAF6FF] border-[#1557C0] text-[#1557C0] font-bold ring-2 ring-[#1557C0]/20';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelect(q.id, opt.id)}
                      disabled={isSubmitted}
                      className={`min-h-[44px] p-3.5 text-left rounded-[14px] text-xs sm:text-sm font-medium border transition-all flex items-start gap-2 cursor-pointer disabled:cursor-default ${btnStyle}`}
                    >
                      <span className="font-bold phys-metric shrink-0">{opt.id}.</span>
                      <span className="flex-1 leading-snug">{opt.text.replace(/^[A-D]\.\s*/, '')}</span>
                      {isSubmitted && isThisCorrect && (
                        <CheckCircle className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
                      )}
                      {isSubmitted && isOptSelected && !isThisCorrect && (
                        <AlertCircle className="w-4 h-4 text-[#DC4C64] shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Individual Question Feedback */}
              {isSubmitted && (
                <div
                  className={`p-3.5 rounded-[14px] border text-xs sm:text-sm leading-relaxed transition-all ${
                    isCorrect
                      ? 'bg-[#ECFDF5] border-[#BCEAD5] text-[#17243A]'
                      : 'bg-[#FFF1F3] border-[#F7C7CF] text-[#17243A]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {isCorrect ? (
                      <CheckCircle className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-[#DC4C64] shrink-0 mt-0.5" />
                    )}
                    <div>
                      <span className={`font-bold ${isCorrect ? 'text-[#166534]' : 'text-[#B4233C]'}`}>
                        {isCorrect ? 'Đúng: ' : 'Chưa đúng: '}
                      </span>
                      <span className="text-[#53647D]">{isCorrect ? q.feedbackRight : q.feedbackWrong}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Action / Result Bar */}
      <div className="pt-1">
        {!isSubmitted ? (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 phys-subpanel">
            <div className="text-xs sm:text-sm text-[#53647D]">
              {allAnswered ? (
                <span className="text-[#1557C0] font-semibold">
                  Đã chọn đủ 3/3 câu hỏi. Em có thể bấm kiểm tra kết quả!
                </span>
              ) : (
                <span>
                  Vui lòng chọn đáp án cho cả 3 câu trắc nghiệm để mở khóa kiểm tra.
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleCheckResults}
              disabled={!allAnswered}
              className="phys-btn phys-btn-primary w-full sm:w-auto px-6"
            >
              <span>KIỂM TRA KẾT QUẢ</span>
              <CheckCircle className="w-4 h-4 shrink-0" />
            </button>
          </div>
        ) : (
          <div className="p-5 bg-[#EAF6FF]/75 border border-[#B6D3EE] rounded-[18px] space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-[14px] bg-[#1557C0] text-white flex items-center justify-center shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-[#0284C7] uppercase tracking-wider">
                    KẾT QUẢ VẬN DỤNG
                  </div>
                  <div className="text-xl font-extrabold text-[#17243A]">
                    <span className="text-[#1557C0] phys-metric">{score}/3</span> câu đúng
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onReset}
                  className="phys-btn phys-btn-secondary text-xs"
                  title="Làm lại 3 câu trắc nghiệm vận dụng"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" />
                  <span>LÀM LẠI</span>
                </button>

                <button
                  type="button"
                  onClick={onBackToConclusion}
                  className="phys-btn phys-btn-secondary text-xs"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  <span>Xem lại Bước 5</span>
                </button>
              </div>
            </div>

            <p className="text-xs sm:text-sm font-semibold text-[#17243A] pt-2 border-t border-[#D9E7F5]">
              {getScoreMessage(score)}
            </p>

            {/* Final Complete Banner */}
            <div className="p-3.5 bg-white border border-[#D9E7F5] rounded-[14px] flex items-center gap-2.5 text-xs sm:text-sm text-[#17243A] font-medium">
              <Sparkles className="w-4 h-4 text-[#16A36A] shrink-0" />
              <span>
                <strong>Hoàn thành 6/6 bước!</strong> Em đã hoàn thành toàn diện chuỗi hoạt động khám phá khúc xạ ánh sáng và vận dụng kiến thức thực tế.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
