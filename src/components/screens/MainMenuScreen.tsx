import React from 'react';
import {
  BookOpen,
  GraduationCap,
  ClipboardList,
  AlertTriangle,
  MapPin,
  Coffee,
  Sparkles,
} from 'lucide-react';
import {
  ALL_CATEGORIES,
  ALL_GLOBAL_RULES,
  ALL_LOCATIONS,
  ALL_PREPS,
  ALL_RECIPES,
} from '../../data/catalog';
import { getMistakeTargetEntries, useGameStore } from '../../store/useGameStore';
import { GuestAvatar } from '../../theme/AssetRenderer';

export const MainMenuScreen: React.FC = () => {
  const location = useGameStore((s) => s.location);
  const setLocation = useGameStore((s) => s.setLocation);
  const hintsEnabled = useGameStore((s) => s.hintsEnabledInLearn);
  const setHintsEnabled = useGameStore((s) => s.setHintsEnabledInLearn);
  const selectedCategoryFilter = useGameStore((s) => s.selectedCategoryFilter);
  const setCategoryFilter = useGameStore((s) => s.setCategoryFilter);
  const selectedSpecificTargetId = useGameStore((s) => s.selectedSpecificTargetId);
  const setSpecificTargetId = useGameStore((s) => s.setSpecificTargetId);
  const statsById = useGameStore((s) => s.statsById);

  const openManual = useGameStore((s) => s.openManual);
  const startLearnMode = useGameStore((s) => s.startLearnMode);
  const startExamShift = useGameStore((s) => s.startExamShift);
  const startMistakesMode = useGameStore((s) => s.startMistakesMode);

  const mistakes = getMistakeTargetEntries(statsById);
  const totalCatalogCount =
    ALL_RECIPES.length + ALL_PREPS.length + ALL_GLOBAL_RULES.length;
  const masteredCount = Object.values(statsById).filter(
    (s) => s.bestScore === 100 && !s.needsReview
  ).length;

  // Items available in the specific item dropdown based on selected category
  const specificOptions: { id: string; label: string }[] =
    selectedCategoryFilter === '__preps__'
      ? ALL_PREPS.map((p) => ({ id: p.id, label: p.name }))
      : selectedCategoryFilter === '__rules__'
      ? ALL_GLOBAL_RULES.map((g) => ({ id: g.id, label: g.title }))
      : (selectedCategoryFilter === 'all'
          ? ALL_RECIPES
          : ALL_RECIPES.filter((r) => r.category === selectedCategoryFilter)
        ).map((r) => ({ id: r.id, label: r.name }));

  return (
    <div className="h-full w-full flex flex-col justify-between p-4 sm:p-6 bg-gradient-to-b from-[#FBF6EE] to-[#F3E7D3] overflow-y-auto cafe-scroll">
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] px-5 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#C68B59] border-2 border-[#3E2723] flex items-center justify-center text-white shadow-inner">
            <Coffee className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl sm:text-2xl text-[#3E2723] leading-none">
              Symulator Baristy — Trening i Egzamin (Demo)
            </h1>
            <p className="text-xs font-bold text-[#3E2723]/70 mt-1">
              {ALL_RECIPES.length} receptur • {ALL_GLOBAL_RULES.length} zasady ogólne •{' '}
              {ALL_PREPS.length} prepów i procedur (baza szkoleniowa demo)
            </p>
          </div>
        </div>

        {/* Location Switcher + Manual Button */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center bg-[#F3E7D3] p-1 rounded-xl border-2 border-[#3E2723]">
            <span className="px-2 text-xs font-extrabold flex items-center gap-1 text-[#3E2723]">
              <MapPin className="w-3.5 h-3.5 text-[#E06D3B]" /> Lokalizacja:
            </span>
            {ALL_LOCATIONS.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => setLocation(loc.id)}
                className={`px-3 py-1 rounded-lg font-display font-bold text-xs transition ${
                  location === loc.id
                    ? 'bg-[#3E2723] text-[#FFFDF9] shadow'
                    : 'text-[#3E2723] hover:bg-[#FFFDF9]/60'
                }`}
              >
                {loc.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={openManual}
            className="px-4 py-2 rounded-xl bg-[#E06D3B] hover:bg-[#CC5B2B] text-white font-display font-bold text-xs sm:text-sm border-2 border-[#3E2723] shadow flex items-center gap-1.5 transition"
          >
            <BookOpen className="w-4 h-4" /> Manual
          </button>
        </div>
      </div>

      {/* Middle Cozy Guests Showcase + Progress */}
      <div className="my-3 bg-[#FFFDF9]/90 rounded-2xl border-2 border-[#3E2723]/30 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            <GuestAvatar guestId="student" className="w-11 h-11" />
            <GuestAvatar guestId="designer" className="w-11 h-11" />
            <GuestAvatar guestId="office_worker" className="w-11 h-11" />
            <GuestAvatar guestId="beret_lady" className="w-11 h-11" />
          </div>
          <div className="text-xs font-bold text-[#3E2723]">
            <div>Przytulny bar gotowy na zmianę!</div>
            <div className="text-[#3E2723]/65">
              Aktywny lokal:{' '}
              <strong className="text-[#E06D3B]">
                {location === 'lokal_a' ? 'Lokal A' : 'Lokal B'}
              </strong>{' '}
              (wpływa m.in. na herbaty speciality i Orange Americano)
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-[#F3E7D3] px-3.5 py-1.5 rounded-xl border border-[#3E2723]/40">
          <Sparkles className="w-4 h-4 text-[#7A9E7E]" />
          <span className="text-xs font-extrabold text-[#3E2723]">
            Opanowano bezbłędnie: {masteredCount} / {totalCatalogCount}
          </span>
        </div>
      </div>

      {/* Mode Cards Grid */}
      <div
        className={`grid grid-cols-1 ${
          mistakes.length > 0 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
        } gap-4 flex-1 items-stretch`}
      >
        {/* Mode 1: Ucz się */}
        <div className="bg-[#FFFDF9] rounded-3xl border-3 border-2 border-[#3E2723] p-5 flex flex-col justify-between shadow-md">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-2xl bg-[#7A9E7E]/20 border-2 border-[#7A9E7E] text-[#3E2723]">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-[#3E2723]">
                  1. Ucz się (Trening)
                </h2>
                <p className="text-xs font-semibold text-[#3E2723]/70">
                  Wybierz kategorię lub pojedynczy przepis, korzystaj ze ściągi i wskazówek
                </p>
              </div>
            </div>

            {/* Category selector */}
            <div>
              <label className="block text-xs font-extrabold mb-1">
                Kategoria z manuala:
              </label>
              <select
                value={selectedCategoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FBF6EE] border-2 border-[#3E2723] text-xs font-extrabold focus:outline-none"
              >
                <option value="all">Całe menu ({ALL_RECIPES.length} napojów)</option>
                {ALL_CATEGORIES.map((c) => {
                  const cnt = ALL_RECIPES.filter((r) => r.category === c.id).length;
                  return (
                    <option key={c.id} value={c.id}>
                      {c.name} ({cnt})
                    </option>
                  );
                })}
                <option value="__preps__">
                  Prepy i procedury ({ALL_PREPS.length})
                </option>
                <option value="__rules__">
                  Zasady ogólne ({ALL_GLOBAL_RULES.length})
                </option>
              </select>
            </div>

            {/* Specific item selector */}
            <div>
              <label className="block text-xs font-extrabold mb-1">
                Konkretna pozycja (opcjonalnie):
              </label>
              <select
                value={selectedSpecificTargetId}
                onChange={(e) => setSpecificTargetId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FBF6EE] border-2 border-[#3E2723]/50 text-xs font-bold focus:outline-none"
              >
                <option value="random">Losuj z wybranej kategorii</option>
                {specificOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Step-by-step hints toggle */}
            <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#F3E7D3]/70 border border-[#3E2723]/30 cursor-pointer">
              <input
                type="checkbox"
                checked={hintsEnabled}
                onChange={(e) => setHintsEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#7A9E7E]"
              />
              <span className="text-xs font-extrabold text-[#3E2723]">
                Pokaż podpowiedzi krok po kroku na paragonie
              </span>
            </label>
          </div>

          <button
            type="button"
            onClick={() => startLearnMode()}
            className="mt-4 w-full py-3 rounded-2xl bg-[#7A9E7E] hover:bg-[#66896A] text-white font-display font-bold text-base border-2 border-[#3E2723] shadow transition active:scale-[0.99]"
          >
            Rozpocznij naukę
          </button>
        </div>

        {/* Mode 2: Egzamin / Zmiana */}
        <div className="bg-[#FFFDF9] rounded-3xl border-2 border-[#3E2723] p-5 flex flex-col justify-between shadow-md">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-2xl bg-[#C68B59]/25 border-2 border-[#C68B59] text-[#3E2723]">
                <ClipboardList className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-[#3E2723]">
                  2. Egzamin / Zmiana
                </h2>
                <p className="text-xs font-semibold text-[#3E2723]/70">
                  Pełna zmiana za barem — 8 zamówień z rzędu bez podpowiedzi
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FBF6EE] border border-[#3E2723]/25 space-y-2 text-xs font-bold text-[#3E2723]/85">
              <p>• 8 losowych zamówień z pełnej karty napojów (w tym zamówienia bezkofeinowe!).</p>
              <p>• Brak podpowiedzi na paragonie oraz zablokowany podgląd Manuala.</p>
              <p>
                • Obowiązują naczynia i zasady dla wybranej lokalizacji:{' '}
                <span className="text-[#E06D3B] font-extrabold">
                  {location === 'lokal_a' ? 'Lokal A' : 'Lokal B'}
                </span>
                .
              </p>
              <p>• Każdy błąd automatycznie zapisze przepis do trybu „Popraw błędy”.</p>
            </div>
          </div>

          <button
            type="button"
            onClick={startExamShift}
            className="mt-4 w-full py-3 rounded-2xl bg-[#E06D3B] hover:bg-[#CA5B2B] text-white font-display font-bold text-base border-2 border-[#3E2723] shadow transition active:scale-[0.99]"
          >
            Rozpocznij zmianę (8 zamówień)
          </button>
        </div>

        {/* Mode 3: Popraw błędy (N) — shown when mistakes exist */}
        {mistakes.length > 0 && (
          <div className="bg-[#FFFDF9] rounded-3xl border-2 border-[#C84B5B] p-5 flex flex-col justify-between shadow-md">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-[#C84B5B]/20 border-2 border-[#C84B5B] text-[#C84B5B]">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-lg text-[#3E2723]">
                    3. Popraw błędy ({mistakes.length})
                  </h2>
                  <p className="text-xs font-semibold text-[#3E2723]/70">
                    Przepisy z wynikiem &lt; 100% lub z podglądaniem Manuala
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-[#FBF6EE] border border-[#C84B5B]/30 max-h-44 overflow-y-auto cafe-scroll space-y-1.5">
                {mistakes.map((m) => {
                  const st = statsById[m.id];
                  const label =
                    ALL_RECIPES.find((r) => r.id === m.id)?.name ??
                    ALL_PREPS.find((p) => p.id === m.id)?.name ??
                    ALL_GLOBAL_RULES.find((g) => g.id === m.id)?.title ??
                    m.id;
                  return (
                    <div
                      key={m.id}
                      className="flex items-center justify-between text-xs font-bold bg-white px-2.5 py-1.5 rounded-lg border border-[#3E2723]/20"
                    >
                      <span className="truncate pr-2">{label}</span>
                      <span className="text-[#C84B5B] shrink-0">
                        {st?.everPeekedManualOnLast ? 'Manual' : `${st?.lastScore ?? 0}%`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={startMistakesMode}
              className="mt-4 w-full py-3 rounded-2xl bg-[#C84B5B] hover:bg-[#B23D4C] text-white font-display font-bold text-base border-2 border-[#3E2723] shadow transition active:scale-[0.99]"
            >
              Popraw błędy ({mistakes.length})
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
