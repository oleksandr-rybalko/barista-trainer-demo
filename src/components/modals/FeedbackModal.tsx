import React from 'react';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  BookOpen,
  Award,
  Home,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { guestsCatalog } from '../../data/catalog';
import { GuestAvatar } from '../../theme/AssetRenderer';

export const FeedbackModal: React.FC = () => {
  const lastValidation = useGameStore((s) => s.lastValidation);
  const shiftSummary = useGameStore((s) => s.shiftSummary);
  const activeOrder = useGameStore((s) => s.activeOrder);
  const mode = useGameStore((s) => s.mode);
  const examIndex = useGameStore((s) => s.examIndex);
  const examQueue = useGameStore((s) => s.examQueue);

  const nextOrder = useGameStore((s) => s.nextOrder);
  const retryCurrentOrder = useGameStore((s) => s.retryCurrentOrder);
  const startExamShift = useGameStore((s) => s.startExamShift);
  const returnToMenu = useGameStore((s) => s.returnToMenu);

  // 1. Shift Summary Modal after 8 orders in Exam mode
  if (shiftSummary) {
    return (
      <div className="fixed inset-0 z-50 bg-[#2C1B17]/80 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="w-full max-w-3xl max-h-[90vh] bg-[#FBF6EE] rounded-3xl border-4 border-[#3E2723] shadow-2xl flex flex-col overflow-hidden">
          <div className="bg-[#F3E7D3] border-b-2 border-[#3E2723] px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Award className="w-8 h-8 text-[#E06D3B]" />
              <div>
                <h2 className="font-display font-bold text-xl text-[#3E2723]">
                  Koniec zmiany egzaminacyjnej!
                </h2>
                <p className="text-xs font-bold text-[#3E2723]/75">
                  Podsumowanie {shiftSummary.totalOrders} zamówień bez podpowiedzi
                </p>
              </div>
            </div>
            <div className="px-4 py-2 rounded-2xl bg-[#3E2723] text-[#FFFDF9] font-display font-bold text-2xl">
              {shiftSummary.averageScore}%
            </div>
          </div>

          <div className="p-5 overflow-y-auto cafe-scroll space-y-3 flex-1">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-2xl bg-[#FFFDF9] border-2 border-[#3E2723] text-center">
                <div className="text-xs font-bold text-[#3E2723]/70">BezBłędne wydania (100%)</div>
                <div className="font-display font-bold text-2xl text-[#7A9E7E]">
                  {shiftSummary.perfectCount} / {shiftSummary.totalOrders}
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-[#FFFDF9] border-2 border-[#3E2723] text-center">
                <div className="text-xs font-bold text-[#3E2723]/70">Status egzaminu</div>
                <div
                  className={`font-display font-bold text-2xl ${
                    shiftSummary.averageScore >= 90 ? 'text-[#7A9E7E]' : 'text-[#C84B5B]'
                  }`}
                >
                  {shiftSummary.averageScore >= 90 ? 'ZDANY!' : 'DO POWTÓRKI'}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {shiftSummary.results.map((r, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#3E2723]/30"
                >
                  <span className="text-xs font-extrabold">
                    {idx + 1}. {r.targetName}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-lg text-xs font-black text-white ${
                      r.scorePercent === 100
                        ? 'bg-[#7A9E7E]'
                        : r.scorePercent >= 70
                        ? 'bg-[#C68B59]'
                        : 'bg-[#C84B5B]'
                    }`}
                  >
                    {r.scorePercent}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 bg-[#F3E7D3] border-t-2 border-[#3E2723] flex justify-end gap-3">
            <button
              type="button"
              onClick={returnToMenu}
              className="px-4 py-2.5 rounded-xl bg-[#FFFDF9] hover:bg-[#FBF6EE] text-[#3E2723] font-display font-bold text-sm border-2 border-[#3E2723] flex items-center gap-2"
            >
              <Home className="w-4 h-4" /> Menu główne
            </button>
            <button
              type="button"
              onClick={startExamShift}
              className="px-5 py-2.5 rounded-xl bg-[#E06D3B] hover:bg-[#CC5B2B] text-white font-display font-bold text-sm border-2 border-[#3E2723] flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> Nowa zmiana (8 zamówień)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Individual Order Feedback Modal
  if (!lastValidation || !activeOrder) return null;

  const guest =
    guestsCatalog.find((g) => g.id === activeOrder.guestId) ?? guestsCatalog[0];
  const score = lastValidation.scorePercent;
  const mood = score === 100 ? 'happy' : score >= 75 ? 'neutral' : 'mistake';
  const reactionText =
    score === 100
      ? guest.reactions.perfect
      : score >= 75
      ? guest.reactions.good
      : guest.reactions.mistake;

  const isLastInExam = mode === 'exam' && examIndex + 1 >= examQueue.length;

  return (
    <div className="fixed inset-0 z-50 bg-[#2C1B17]/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-4xl max-h-[90vh] bg-[#FBF6EE] rounded-3xl border-4 border-[#3E2723] shadow-2xl flex flex-col overflow-hidden">
        {/* Top Score & Guest Reaction Banner */}
        <div className="bg-[#F3E7D3] border-b-2 border-[#3E2723] px-5 py-3.5 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <GuestAvatar guestId={guest.id} mood={mood} className="w-16 h-16 shrink-0" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display font-bold text-base text-[#3E2723]">
                  {lastValidation.targetName}
                </span>
                {activeOrder.isDecafOrder && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-[#C84B5B] text-white">
                    BEZKOFEINOWE
                  </span>
                )}
                {activeOrder.usedManualPeek && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-[#E06D3B] text-white">
                    Użyto Manuala (do powtórki)
                  </span>
                )}
              </div>
              <p className="text-xs font-bold text-[#3E2723]/85 italic mt-0.5">
                „{reactionText}” — {guest.name}
              </p>
            </div>
          </div>

          <div
            className={`px-4 py-2 rounded-2xl border-2 border-[#3E2723] font-display font-bold text-2xl text-white shrink-0 ${
              score === 100
                ? 'bg-[#7A9E7E]'
                : score >= 70
                ? 'bg-[#C68B59]'
                : 'bg-[#C84B5B]'
            }`}
          >
            {score}%
          </div>
        </div>

        {/* Scrollable Checks & Verbatim Manual Lines */}
        <div className="flex-1 overflow-y-auto cafe-scroll p-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left 7 cols: Step-by-step Validation Checklist */}
          <div className="lg:col-span-7 space-y-2">
            <h3 className="font-display font-bold text-sm text-[#3E2723] mb-1">
              Szczegółowy rachunek poprawności ({lastValidation.checks.filter((c) => c.passed).length}/
              {lastValidation.checks.length}):
            </h3>

            {lastValidation.checks.map((chk) => (
              <div
                key={chk.id}
                className={`p-2.5 rounded-xl border-2 text-xs ${
                  chk.passed
                    ? 'bg-[#7A9E7E]/15 border-[#7A9E7E] text-[#3E2723]'
                    : 'bg-[#C84B5B]/12 border-[#C84B5B] text-[#3E2723]'
                }`}
              >
                <div className="flex items-start gap-2">
                  {chk.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-[#557C59] shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#C84B5B] shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <div className="font-extrabold">{chk.label}</div>
                    {chk.passed ? (
                      <div className="font-semibold text-[#3E2723]/80">{chk.actual}</div>
                    ) : (
                      <div className="font-bold text-[#9E2A38] mt-0.5">
                        Oczekiwano: <span className="underline">{chk.expected}</span> — Zrobiono:{' '}
                        <span>{chk.actual}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right 5 cols: Verbatim manualLines from official manual */}
          <div className="lg:col-span-5 space-y-3">
            <div className="bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-3.5 shadow-sm">
              <div className="flex items-center gap-1.5 font-display font-bold text-sm text-[#3E2723] mb-2 border-b border-[#3E2723]/15 pb-1.5">
                <BookOpen className="w-4 h-4 text-[#E06D3B]" />
                Oryginalny zapis z Manuala:
              </div>
              <div className="space-y-1.5 text-xs font-semibold text-[#3E2723] leading-relaxed">
                {lastValidation.manualLines.map((line, idx) => (
                  <p key={idx} className="p-1.5 rounded-lg bg-[#FBF6EE] border border-[#3E2723]/15">
                    {line}
                  </p>
                ))}
              </div>
            </div>

            {lastValidation.relatedRuleLines.map((rule, rIdx) => (
              <div
                key={rIdx}
                className="bg-[#F3E7D3] rounded-2xl border-2 border-[#C68B59] p-3 text-xs space-y-1"
              >
                <div className="font-display font-bold text-[#3E2723]">{rule.title}:</div>
                {rule.lines.map((ln, lIdx) => (
                  <p key={lIdx} className="font-semibold text-[#3E2723]/90 leading-relaxed">
                    {ln}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="px-5 py-3.5 bg-[#F3E7D3] border-t-2 border-[#3E2723] flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={retryCurrentOrder}
            className="px-4 py-2 rounded-xl bg-[#FFFDF9] hover:bg-[#FBF6EE] text-[#3E2723] font-display font-bold text-sm border-2 border-[#3E2723] flex items-center gap-2 transition"
          >
            <RotateCcw className="w-4 h-4" /> Powtórz ten przepis
          </button>

          <button
            type="button"
            onClick={nextOrder}
            className="px-6 py-2 rounded-xl bg-[#7A9E7E] hover:bg-[#66896A] text-white font-display font-bold text-sm border-2 border-[#3E2723] shadow flex items-center gap-2 transition"
          >
            {isLastInExam ? 'Podsumowanie zmiany' : 'Następny gość'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
