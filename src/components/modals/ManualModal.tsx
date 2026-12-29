import React, { useState } from 'react';
import { BookOpen, Search, X, Play, MapPin, AlertCircle } from 'lucide-react';
import {
  ALL_CATEGORIES,
  ALL_GLOBAL_RULES,
  ALL_PREPS,
  ALL_RECIPES,
  recipesData,
} from '../../data/catalog';
import { useGameStore } from '../../store/useGameStore';

type ManualTab = 'recipes' | 'rules' | 'preps';

export const ManualModal: React.FC = () => {
  const isOpen = useGameStore((s) => s.manualModalOpen);
  const closeManual = useGameStore((s) => s.closeManual);
  const screen = useGameStore((s) => s.screen);
  const mode = useGameStore((s) => s.mode);
  const startLearnMode = useGameStore((s) => s.startLearnMode);

  const [tab, setTab] = useState<ManualTab>('recipes');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [query, setQuery] = useState<string>('');

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();

  const filteredRecipes = ALL_RECIPES.filter((r) => {
    if (catFilter !== 'all' && r.category !== catFilter) return false;
    if (!q) return true;
    return (
      r.name.toLowerCase().includes(q) ||
      r.manualLines.some((line) => line.toLowerCase().includes(q))
    );
  });

  const filteredRules = ALL_GLOBAL_RULES.filter((g) => {
    if (!q) return true;
    return (
      g.title.toLowerCase().includes(q) ||
      g.manualLines.some((line) => line.toLowerCase().includes(q))
    );
  });

  const filteredPreps = ALL_PREPS.filter((p) => {
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.manualLines.some((line) => line.toLowerCase().includes(q))
    );
  });

  const canStartDirectPractice = screen === 'menu' || mode === 'learn';

  return (
    <div className="fixed inset-0 z-50 bg-[#2C1B17]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-5xl h-[88vh] bg-[#FBF6EE] rounded-3xl border-4 border-[#3E2723] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#F3E7D3] border-b-2 border-[#3E2723] px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-[#E06D3B]" />
            <div>
              <h2 className="font-display font-bold text-lg text-[#3E2723] leading-tight">
                Manual Barowy (Wersja Demo)
              </h2>
              <p className="text-[11px] font-bold text-[#3E2723]/70">
                {recipesData.meta.source}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeManual}
            className="p-2 rounded-xl bg-[#FFFDF9] hover:bg-[#E06D3B] hover:text-white border-2 border-[#3E2723] transition"
            title="Zamknij Manual"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Controls Bar */}
        <div className="px-5 py-3 bg-[#FFFDF9] border-b-2 border-[#3E2723]/15 flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setTab('recipes')}
              className={`px-3.5 py-1.5 rounded-xl font-display font-bold text-xs border-2 transition ${
                tab === 'recipes'
                  ? 'bg-[#3E2723] text-white border-[#3E2723]'
                  : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
              }`}
            >
              Receptury napojów ({ALL_RECIPES.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('rules')}
              className={`px-3.5 py-1.5 rounded-xl font-display font-bold text-xs border-2 transition ${
                tab === 'rules'
                  ? 'bg-[#C84B5B] text-white border-[#3E2723]'
                  : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
              }`}
            >
              Zasady ogólne ({ALL_GLOBAL_RULES.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('preps')}
              className={`px-3.5 py-1.5 rounded-xl font-display font-bold text-xs border-2 transition ${
                tab === 'preps'
                  ? 'bg-[#7A9E7E] text-white border-[#3E2723]'
                  : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
              }`}
            >
              Prepy i procedury ({ALL_PREPS.length})
            </button>
          </div>

          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#3E2723]/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Szukaj w manualu (np. wietnamka, Comandante, bezkofeinowe, syfon)..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-[#FBF6EE] border-2 border-[#3E2723]/35 focus:border-[#3E2723] focus:outline-none text-xs font-bold"
            />
          </div>
        </div>

        {/* Category Filter Pills for Recipes */}
        {tab === 'recipes' && (
          <div className="px-5 py-2 bg-[#F3E7D3]/60 border-b border-[#3E2723]/15 flex gap-1.5 overflow-x-auto cafe-scroll shrink-0">
            <button
              type="button"
              onClick={() => setCatFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold whitespace-nowrap border transition ${
                catFilter === 'all'
                  ? 'bg-[#E06D3B] text-white border-[#3E2723]'
                  : 'bg-white text-[#3E2723] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
              }`}
            >
              Całe menu ({ALL_RECIPES.length})
            </button>
            {ALL_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCatFilter(c.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold whitespace-nowrap border transition ${
                  catFilter === c.id
                    ? 'bg-[#E06D3B] text-white border-[#3E2723]'
                    : 'bg-white text-[#3E2723] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}

        {/* Verbatim Manual Content */}
        <div className="flex-1 overflow-y-auto cafe-scroll p-5 space-y-3">
          {tab === 'recipes' &&
            filteredRecipes.map((r) => {
              const catName =
                ALL_CATEGORIES.find((c) => c.id === r.category)?.name ?? r.category;
              return (
                <div
                  key={r.id}
                  className="bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-[#F3E7D3] border border-[#3E2723]/30">
                          {catName}
                        </span>
                        {r.supportsDecaf && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-[#C84B5B]/15 text-[#C84B5B] border border-[#C84B5B]/40">
                            Opcja bezkofeinowa (+4 zł, kontrola ekstrakcji)
                          </span>
                        )}
                        {r.locationOverrides && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-[#7A9E7E]/20 text-[#3E2723] border border-[#7A9E7E] flex items-center gap-1">
                            <MapPin className="w-3 h-3" /> Różnica: Lokal A / Lokal B
                          </span>
                        )}
                      </div>
                      <h3 className="font-display font-bold text-base text-[#3E2723] mt-1">
                        {r.name}
                      </h3>
                    </div>

                    {canStartDirectPractice && (
                      <button
                        type="button"
                        onClick={() => startLearnMode('recipe', r.id)}
                        className="px-3 py-1.5 rounded-xl bg-[#7A9E7E] hover:bg-[#688B6C] text-white text-xs font-extrabold border-2 border-[#3E2723] flex items-center gap-1 shrink-0"
                      >
                        <Play className="w-3.5 h-3.5" /> Trenuj
                      </button>
                    )}
                  </div>

                  {/* Verbatim manualLines */}
                  <div className="bg-[#FBF6EE] rounded-xl border border-[#3E2723]/25 p-3 space-y-1 font-body text-xs font-semibold text-[#3E2723]">
                    {r.manualLines.map((line, i) => (
                      <p key={i} className="leading-relaxed">
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              );
            })}

          {tab === 'rules' &&
            filteredRules.map((rule) => (
              <div
                key={rule.id}
                className="bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-[#C84B5B]" />
                    <h3 className="font-display font-bold text-base text-[#3E2723]">
                      {rule.title}
                    </h3>
                  </div>
                  {canStartDirectPractice && (
                    <button
                      type="button"
                      onClick={() => startLearnMode('rule', rule.id)}
                      className="px-3 py-1.5 rounded-xl bg-[#C84B5B] hover:bg-[#B23E4D] text-white text-xs font-extrabold border-2 border-[#3E2723] flex items-center gap-1 shrink-0"
                    >
                      <Play className="w-3.5 h-3.5" /> Sprawdź zasadę
                    </button>
                  )}
                </div>
                <div className="bg-[#FBF6EE] rounded-xl border border-[#3E2723]/25 p-3 space-y-1 text-xs font-semibold text-[#3E2723]">
                  {rule.manualLines.map((line, i) => (
                    <p key={i} className="leading-relaxed">
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            ))}

          {tab === 'preps' &&
            filteredPreps.map((prep) => (
              <div
                key={prep.id}
                className="bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3 mb-2">
                  <h3 className="font-display font-bold text-base text-[#3E2723]">
                    {prep.name}
                  </h3>
                  {canStartDirectPractice && (
                    <button
                      type="button"
                      onClick={() => startLearnMode('prep', prep.id)}
                      className="px-3 py-1.5 rounded-xl bg-[#7A9E7E] hover:bg-[#688B6C] text-white text-xs font-extrabold border-2 border-[#3E2723] flex items-center gap-1 shrink-0"
                    >
                      <Play className="w-3.5 h-3.5" /> Trenuj prep
                    </button>
                  )}
                </div>
                <div className="bg-[#FBF6EE] rounded-xl border border-[#3E2723]/25 p-3 space-y-1 text-xs font-semibold text-[#3E2723]">
                  {prep.manualLines.map((line, i) => (
                    <p key={i} className="leading-relaxed">
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
