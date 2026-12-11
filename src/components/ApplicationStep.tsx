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
      className="p-6 bg-white/95 border-2 border-pink-300 rounded-2xl shadow-sm space-y-6 scroll-mt-24 transition-all"
    >
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-pink-100">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-[#FCE7F3] text-[#9D174D] rounded-xl border border-[#F472B6] shadow-2xs">
            <Lightbulb className="w-6 h-6 text-[#BE185D]" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-pink-100 text-pink-900 uppercase tracking-wider border border-pink-200">
                ⑥ Bước cuối
              </span>
              <h3 className="font-extrabold text-slate-900 text-base sm:text-lg font-['Outfit',sans-serif]">
                BƯỚC 6: VẬN DỤNG
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Vận dụng kiến thức về khúc xạ ánh sáng để giải thích và xử lí các tình huống trong thực tế.
            </p>
          </div>
        </div>

        <button
          onClick={onBackToConclusion}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-pink-50/70 hover:bg-pink-100 text-slate-700 hover:text-pink-950 border border-pink-200/80 text-xs font-semibold transition-all shadow-2xs cursor-pointer"
          title="Quay lại Bước 5: Kết luận"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Quay lại Bước 5</span>
        </button>
      </div>

      {/* 3 Question Cards */}
      <div className="space-y-5">
        {QUESTIONS.map((q, idx) => {
          const selected = answers[q.id];
          const isCorrect = selected === q.correct;

          return (
            <div
              key={q.id}
              className="p-4 sm:p-5 bg-[#FFF9FB] border border-pink-200/80 rounded-xl space-y-3.5"
            >
              <div className="flex items-start space-x-2">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-pink-100 text-pink-900 text-xs font-bold shrink-0 mt-0.5 border border-pink-200">
                  {idx + 1}
                </span>
                <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-snug">
                  {q.question}
                </p>
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {q.options.map((opt) => {
                  const isOptSelected = selected === opt.id;
                  const isThisCorrect = opt.id === q.correct;

                  let btnStyle =
                    'bg-white border-pink-100 text-slate-700 hover:border-pink-300 hover:bg-pink-50/50';

                  if (isSubmitted) {
                    if (isThisCorrect) {
                      btnStyle =
                        'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold ring-2 ring-emerald-500/50 shadow-2xs';
                    } else if (isOptSelected && !isThisCorrect) {
                      btnStyle =
                        'bg-rose-50 border-rose-400 text-rose-950 font-bold ring-2 ring-rose-400/50 shadow-2xs';
                    } else {
                      btnStyle = 'bg-white/60 border-slate-200 text-slate-400 opacity-70';
                    }
                  } else if (isOptSelected) {
                    btnStyle =
                      'bg-pink-50 border-pink-500 text-pink-950 font-bold shadow-2xs ring-2 ring-pink-400/40';
                  }

                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleSelect(q.id, opt.id)}
                      disabled={isSubmitted}
                      className={`p-3 text-left rounded-xl text-xs sm:text-sm font-medium border transition-all flex items-start space-x-2 ${btnStyle}`}
                    >
                      <span className="font-bold shrink-0">{opt.id}.</span>
                      <span className="flex-1">{opt.text.replace(/^[A-D]\.\s*/, '')}</span>
                      {isSubmitted && isThisCorrect && (
                        <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      )}
                      {isSubmitted && isOptSelected && !isThisCorrect && (
                        <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Individual Question Feedback */}
              {isSubmitted && (
                <div
                  className={`p-3 rounded-xl border text-xs leading-relaxed transition-all ${
                    isCorrect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    {isCorrect ? (
                      <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <span className="font-bold">
                        {isCorrect ? 'Đúng: ' : 'Chưa đúng: '}
                      </span>
                      <span>{isCorrect ? q.feedbackRight : q.feedbackWrong}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Action / Result Bar */}
      <div className="pt-2">
        {!isSubmitted ? (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-[#FFF9FB] border border-pink-200/80 rounded-xl">
            <div className="text-xs text-slate-500">
              {allAnswered ? (
                <span className="text-pink-800 font-semibold">
                  ✓ Đã chọn đủ 3/3 câu hỏi. Em có thể bấm kiểm tra kết quả!
                </span>
              ) : (
                <span>
                  Vui lòng chọn đáp án cho cả 3 câu trắc nghiệm để mở khóa kiểm tra.
                </span>
              )}
            </div>

            <button
              onClick={handleCheckResults}
              disabled={!allAnswered}
              className="w-full sm:w-auto px-7 py-3 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-extrabold text-xs sm:text-sm shadow-md transition-all active:scale-98 flex items-center justify-center space-x-2 cursor-pointer"
            >
              <span>KIỂM TRA KẾT QUẢ</span>
              <CheckCircle className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Results Display */}
            <div className="p-5 bg-gradient-to-r from-pink-50/70 via-purple-50/50 to-white border-2 border-pink-300 rounded-xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center space-x-2.5">
                  <div className="p-2 bg-pink-600 text-white rounded-lg">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-pink-900 uppercase tracking-wider">
                      KẾT QUẢ VẬN DỤNG
                    </h4>
                    <div className="text-lg sm:text-xl font-extrabold text-slate-900">
                      <span className="text-pink-700 font-black">{score}/3</span> câu đúng
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={onReset}
                    className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-white hover:bg-pink-50 text-slate-700 border border-pink-200 text-xs font-bold transition-all shadow-2xs hover:border-pink-300 cursor-pointer"
                    title="Làm lại 3 câu trắc nghiệm vận dụng"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                    <span>LÀM LẠI</span>
                  </button>

                  <button
                    onClick={onBackToConclusion}
                    className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-pink-50/80 hover:bg-pink-100 text-slate-700 text-xs font-semibold transition-all border border-pink-200/70 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Xem lại Bước 5</span>
                  </button>
                </div>
              </div>

              <p className="text-xs sm:text-sm font-semibold text-slate-800 pt-1 border-t border-pink-200/60">
                {getScoreMessage(score)}
              </p>

              {/* Final Complete Badge */}
              <div className="p-3 bg-white/90 border border-pink-200 rounded-lg flex items-center space-x-2 text-xs text-pink-950 font-medium shadow-2xs">
                <Sparkles className="w-4 h-4 text-pink-600 shrink-0" />
                <span>
                  🎉 <strong>Hoàn thành 6/6 bước!</strong> Em đã hoàn thành toàn diện chuỗi hoạt động khám phá khúc xạ ánh sáng và vận dụng kiến thức thực tế.
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
