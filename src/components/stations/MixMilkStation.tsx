import React, { useState } from 'react';
import { Milk, Wine, Sparkles, X, RotateCcw } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { MIXOLOGY_INGREDIENTS, MIXOLOGY_MEASURES } from '../../data/catalog';
import { LiveDrinkPreview } from '../../theme/AssetRenderer';
import type { MixologyIngredientOption } from '../../data/catalog';
import type { ShakerStepId, WorkspaceState } from '../../data/types';

export const MixMilkStation: React.FC = () => {
  const ws = useGameStore((s) => s.workspace);

  const setMilkType = useGameStore((s) => s.setMilkType);
  const setMilkStyle = useGameStore((s) => s.setMilkStyle);
  const setMatchaPowder = useGameStore((s) => s.setMatchaPowder);
  const toggleMatchawanWater50g = useGameStore((s) => s.toggleMatchawanWater50g);
  const setKettleTemp = useGameStore((s) => s.setKettleTemp);
  const whiskWithChasan = useGameStore((s) => s.whiskWithChasan);

  const addMixologyItem = useGameStore((s) => s.addMixologyItem);
  const removeMixologyItem = useGameStore((s) => s.removeMixologyItem);
  const setShakerIce = useGameStore((s) => s.setShakerIce);
  const appendShakerStep = useGameStore((s) => s.appendShakerStep);
  const clearShakerSteps = useGameStore((s) => s.clearShakerSteps);

  const [groupFilter, setGroupFilter] =
    useState<MixologyIngredientOption['group']>('syropy_bazy');
  const [selectedIng, setSelectedIng] = useState<string>(MIXOLOGY_INGREDIENTS[0].id);
  const [selectedMeasure, setSelectedMeasure] = useState<string>('40 ml');

  const filteredIngredients = MIXOLOGY_INGREDIENTS.filter((i) => i.group === groupFilter);

  const handleGroupChange = (grp: MixologyIngredientOption['group']) => {
    setGroupFilter(grp);
    const first = MIXOLOGY_INGREDIENTS.find((i) => i.group === grp);
    if (first) setSelectedIng(first.id);
  };

  return (
    <div className="h-full grid grid-cols-12 gap-3 overflow-hidden">
      {/* Left 4 cols: Milk + Matchawan & Chasan + Preview */}
      <div className="col-span-4 flex flex-col gap-2.5 overflow-y-auto cafe-scroll pr-0.5">
        <LiveDrinkPreview ws={ws} compact />

        {/* Milk Section */}
        <div className="bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-2.5 shadow-sm space-y-2">
          <h3 className="font-display font-bold text-sm flex items-center gap-1.5">
            <Milk className="w-4 h-4 text-[#C68B59]" /> Mleko i spienianie
          </h3>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'none', label: 'Brak' },
              { id: 'zwykle', label: 'Zwykłe mleko' },
              { id: 'owsiane', label: 'OWSIANE mleko' },
              { id: 'zimne', label: 'zimne mleko' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMilkType(m.id as WorkspaceState['milkType'])}
                className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border-2 transition ${
                  ws.milkType === m.id && m.id !== 'none'
                    ? 'bg-[#3E2723] text-white border-[#3E2723]'
                    : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {ws.milkType !== 'none' && (
            <div className="pt-1 border-t border-[#3E2723]/15">
              <div className="text-[11px] font-extrabold mb-1">Sposób przygotowania:</div>
              <div className="flex flex-wrap gap-1">
                {[
                  { id: 'zimne', label: 'zimne (bez spieniania)' },
                  { id: 'spienione_klasyczne', label: 'spienione mleko' },
                  { id: 'spienione_cappuccino', label: 'spienione cappuccino' },
                  { id: 'flat_white', label: 'flat white' },
                  { id: 'latte', label: 'latte' },
                  { id: 'latte_art', label: 'latte art' },
                  { id: 'spieniacz_podgrzac', label: 'spieniacz + podgrzać (KAKAO)' },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setMilkStyle(st.id as WorkspaceState['milkStyle'])}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition ${
                      ws.milkStyle === st.id
                        ? 'bg-[#C68B59] text-white border-[#3E2723]'
                        : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Matchawan + Chasan Zone */}
        <div className="bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-2.5 shadow-sm space-y-2">
          <h3 className="font-display font-bold text-sm flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#7A9E7E]" /> Matchawan + Chasan
          </h3>

          <div className="flex gap-1.5 flex-wrap">
            {[
              { id: 'none', label: 'Brak' },
              { id: 'matcha_2g', label: '2g matchy' },
              { id: 'hoijcha_2g', label: '2g hoijchii' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setMatchaPowder(p.id as WorkspaceState['matchaPowder'])}
                className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border-2 transition ${
                  ws.matchaPowder === p.id && p.id !== 'none'
                    ? 'bg-[#7A9E7E] text-white border-[#3E2723]'
                    : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => {
                toggleMatchawanWater50g();
                if (ws.kettleTemp === 'none') {
                  setKettleTemp('70-80');
                }
              }}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition ${
                ws.matchawanWater50g
                  ? 'bg-[#E06D3B] text-white border-[#3E2723]'
                  : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/40 hover:bg-[#F3E7D3]'
              }`}
            >
              50g wody (70-80st) {ws.matchawanWater50g ? '✓' : ''}
            </button>

            <button
              type="button"
              onClick={whiskWithChasan}
              className={`w-full py-1.5 px-2.5 rounded-xl text-xs font-extrabold border-2 transition ${
                ws.whiskedChasan
                  ? 'bg-[#3E2723] text-white border-[#3E2723]'
                  : 'bg-[#F3E7D3] text-[#3E2723] border-[#3E2723] hover:bg-[#E5D2B5]'
              }`}
            >
              Wymieszaj chasanem (bez grudek) {ws.whiskedChasan ? '✓' : ''}
            </button>
          </div>
        </div>
      </div>

      {/* Middle 5 cols: Jigger & Mixology Bottles */}
      <div className="col-span-5 bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-3 flex flex-col gap-2 overflow-hidden shadow-sm">
        <h3 className="font-display font-bold text-sm flex items-center gap-1.5 shrink-0">
          <Wine className="w-4 h-4 text-[#C84B5B]" /> Jigger, Syropy, Lemoniady & Czekoladziarka
        </h3>

        {/* Group tabs */}
        <div className="grid grid-cols-2 gap-1 shrink-0">
          {[
            { id: 'syropy_bazy', label: 'Syropy & Lemoniady' },
            { id: 'alko_0proc', label: 'Alkohole & 0%' },
            { id: 'soki_puree', label: 'Soki & Puree' },
            { id: 'topup_czekolada', label: 'Top-up & Czekolada' },
          ].map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() =>
                handleGroupChange(g.id as MixologyIngredientOption['group'])
              }
              className={`py-1 px-2 rounded-lg text-[11px] font-extrabold border transition ${
                groupFilter === g.id
                  ? 'bg-[#3E2723] text-white border-[#3E2723]'
                  : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        {/* Ingredient picker */}
        <div className="flex flex-wrap gap-1.5 overflow-y-auto cafe-scroll max-h-32 p-1 bg-[#FBF6EE] rounded-xl border border-[#3E2723]/25">
          {filteredIngredients.map((ing) => (
            <button
              key={ing.id}
              type="button"
              onClick={() => setSelectedIng(ing.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border text-left transition ${
                selectedIng === ing.id
                  ? 'bg-[#E06D3B] text-white border-[#3E2723]'
                  : 'bg-white text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
              }`}
            >
              {ing.label}
            </button>
          ))}
        </div>

        {/* Measure (Jigger) picker */}
        <div className="shrink-0">
          <div className="text-[11px] font-extrabold mb-1">Miarka / Jigger / Ilość:</div>
          <div className="flex flex-wrap gap-1">
            {MIXOLOGY_MEASURES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setSelectedMeasure(m)}
                className={`px-2 py-1 rounded-lg text-[11px] font-extrabold border transition ${
                  selectedMeasure === m
                    ? 'bg-[#C68B59] text-white border-[#3E2723]'
                    : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Add to Glass vs Shaker buttons */}
        <div className="flex gap-2 shrink-0 pt-0.5">
          <button
            type="button"
            onClick={() => addMixologyItem(selectedIng, selectedMeasure, 'glass')}
            className="flex-1 py-1.5 px-2 rounded-xl bg-[#7A9E7E] hover:bg-[#698C6D] text-white text-xs font-extrabold border-2 border-[#3E2723] shadow-sm active:scale-95"
          >
            + Dodaj do szklanki
          </button>
          <button
            type="button"
            onClick={() => addMixologyItem(selectedIng, selectedMeasure, 'shaker')}
            className="flex-1 py-1.5 px-2 rounded-xl bg-[#C84B5B] hover:bg-[#B23D4C] text-white text-xs font-extrabold border-2 border-[#3E2723] shadow-sm active:scale-95"
          >
            + Dodaj do shakera
          </button>
        </div>

        {/* Added Mixology Items List */}
        <div className="flex-1 overflow-y-auto cafe-scroll bg-[#FBF6EE] rounded-xl border border-[#3E2723]/25 p-2 space-y-1">
          <div className="text-[11px] font-extrabold text-[#3E2723]/70">
            Dodane składniki ({ws.mixologyItems.length}):
          </div>
          {ws.mixologyItems.length === 0 ? (
            <div className="text-[11px] text-[#3E2723]/55 italic">
              Wybierz składnik, odmierz jiggerem i wlej do szklanki lub shakera.
            </div>
          ) : (
            ws.mixologyItems.map((entry) => (
              <div
                key={entry.uid}
                className="flex items-center justify-between gap-2 bg-white px-2 py-1 rounded-lg border border-[#3E2723]/25 text-[11px] font-bold"
              >
                <span>
                  <span
                    className={`inline-block px-1.5 py-0.5 rounded text-[10px] mr-1.5 text-white ${
                      entry.target === 'shaker' ? 'bg-[#C84B5B]' : 'bg-[#7A9E7E]'
                    }`}
                  >
                    {entry.target === 'shaker' ? 'SHAKER' : 'SZKLANKA'}
                  </span>
                  {entry.measure} — {entry.item}
                </span>
                <button
                  type="button"
                  onClick={() => removeMixologyItem(entry.uid)}
                  className="text-[#C84B5B] hover:bg-[#F3E7D3] p-0.5 rounded"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right 3 cols: Shaker Sequence Panel */}
      <div className="col-span-3 bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-3 flex flex-col gap-2.5 overflow-y-auto cafe-scroll shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-sm text-[#3E2723]">Stacja Shakera</h3>
          {ws.shakerSteps.length > 0 && (
            <button
              type="button"
              onClick={clearShakerSteps}
              className="text-[11px] font-bold text-[#C84B5B] flex items-center gap-0.5"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          )}
        </div>

        {/* Shaker SVG icon */}
        <div className="flex justify-center py-1">
          <svg viewBox="0 0 80 90" className="w-16 h-18" fill="none">
            <polygon
              points="24,28 56,28 50,82 30,82"
              fill="#CFD8DC"
              stroke="#3E2723"
              strokeWidth="2.8"
            />
            <path
              d="M 26 28 L 32 14 H 48 L 54 28 Z"
              fill="#B0BEC5"
              stroke="#3E2723"
              strokeWidth="2.6"
            />
            <rect
              x="35"
              y="6"
              width="10"
              height="8"
              rx="2"
              fill="#90A4AE"
              stroke="#3E2723"
              strokeWidth="2.4"
            />
          </svg>
        </div>

        {/* Ice inside Shaker */}
        <div className="space-y-1">
          <div className="text-[11px] font-extrabold">1. Lód do shakera:</div>
          {[
            { id: 'none', label: 'Brak lodu' },
            { id: 'ok_8_kostek', label: 'ok 8 kostek lodu (do wyższej części)' },
            { id: 'duzo_lodu', label: 'dużo lodu w kostkach' },
          ].map((ic) => (
            <button
              key={ic.id}
              type="button"
              onClick={() => setShakerIce(ic.id as WorkspaceState['shakerIce'])}
              className={`w-full py-1.5 px-2 rounded-lg text-left text-[11px] font-bold border transition ${
                ws.shakerIce === ic.id && ic.id !== 'none'
                  ? 'bg-[#3E2723] text-white border-[#3E2723]'
                  : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
              }`}
            >
              {ic.label}
            </button>
          ))}
        </div>

        {/* Shaker Sequence Action Buttons */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-extrabold">2. Kolejność akcji shakera:</div>
          {(
            [
              { id: 'wet_shake', label: 'Wet shake z lodem' },
              {
                id: 'strain_discard_ice',
                label: 'Przecedź przez strainer (wyrzuć lód)',
              },
              { id: 'add_egg_white_20g', label: 'Dodaj białko 20g (z osobnego naczynia)' },
              { id: 'dry_shake', label: 'Dry shake bez lodu' },
            ] as { id: ShakerStepId; label: string }[]
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => appendShakerStep(st.id)}
              className="w-full py-1.5 px-2.5 rounded-xl bg-[#F3E7D3] hover:bg-[#E5D2B5] active:scale-95 text-left text-[11px] font-extrabold border-2 border-[#3E2723]"
            >
              + {st.label}
            </button>
          ))}
        </div>

        {/* Log of Shaker Steps */}
        <div className="p-2 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/30 flex-1">
          <div className="text-[11px] font-extrabold mb-1">Log kroków shakera:</div>
          {ws.shakerSteps.length === 0 ? (
            <div className="text-[11px] text-[#3E2723]/55 italic">
              Brak kroków (np. Virgin Espresso Martini lub Raspberry Sour 0%)
            </div>
          ) : (
            <ol className="list-decimal list-inside space-y-0.5 text-[11px] font-bold text-[#3E2723]">
              {ws.shakerSteps.map((st, idx) => (
                <li key={`${st}_${idx}`}>
                  {st === 'wet_shake' && 'Wet shake z lodem'}
                  {st === 'strain_discard_ice' && 'Przecedź przez strainer (wyrzuć lód)'}
                  {st === 'add_egg_white_20g' && 'Dodaj białko 20g'}
                  {st === 'dry_shake' && 'Dry shake bez lodu'}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
};
