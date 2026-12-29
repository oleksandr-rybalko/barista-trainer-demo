import React from 'react';
import { MessageCircleHeart, Sparkles, Utensils } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import {
  GARNISH_CATALOG,
  HERBATA_ROZGRZEWAJACA_BOARD_ITEMS,
  SERVING_BASES,
} from '../../data/catalog';
import { LiveDrinkPreview } from '../../theme/AssetRenderer';
import type { SaucerColor, WorkspaceState } from '../../data/types';

const SAUCER_COLORS: { id: SaucerColor; label: string; swatch: string }[] = [
  { id: 'niebieski', label: 'niebieski', swatch: '#6FA3C7' },
  { id: 'różowy', label: 'różowy', swatch: '#E598AD' },
  { id: 'zielony', label: 'zielony', swatch: '#7A9E7E' },
];

export const ServingStation: React.FC = () => {
  const ws = useGameStore((s) => s.workspace);
  const setServingBase = useGameStore((s) => s.setServingBase);
  const setSaucerColor = useGameStore((s) => s.setSaucerColor);
  const toggleBoardItem = useGameStore((s) => s.toggleBoardItem);
  const setSugar = useGameStore((s) => s.setSugar);
  const setSpoon = useGameStore((s) => s.setSpoon);
  const setStraw = useGameStore((s) => s.setStraw);
  const toggleGarnish = useGameStore((s) => s.toggleGarnish);
  const setGuestDialogue = useGameStore((s) => s.setGuestDialogue);

  return (
    <div className="h-full grid grid-cols-12 gap-3 overflow-hidden">
      {/* Left 5 cols: Serving Base, Sugar, Spoon, Straw */}
      <div className="col-span-5 bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-3 flex flex-col gap-2.5 overflow-y-auto cafe-scroll shadow-sm">
        <h3 className="font-display font-bold text-sm flex items-center gap-1.5">
          <Utensils className="w-4 h-4 text-[#C68B59]" /> Podstawa, Cukier, Łyżeczka & Rurka
        </h3>

        {/* Base / Saucer */}
        <div>
          <div className="text-xs font-extrabold mb-1">Podstawa / podkładka / talerzyk:</div>
          <div className="flex flex-col gap-1">
            {SERVING_BASES.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() =>
                  setServingBase(b.id as WorkspaceState['servingBase'])
                }
                className={`px-2.5 py-1.5 rounded-xl text-left text-xs font-bold border transition ${
                  ws.servingBase === b.id && b.id !== 'none'
                    ? 'bg-[#3E2723] text-white border-[#3E2723]'
                    : ws.servingBase === 'none' && b.id === 'none'
                    ? 'bg-[#F3E7D3] text-[#3E2723] border-[#3E2723]'
                    : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          {/* Saucer Color Picker */}
          {ws.servingBase === 'kolorowy_talerzyk' && (
            <div className="mt-2 p-2 rounded-xl bg-[#F3E7D3] border-2 border-[#C68B59] flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold">Kolor talerzyka:</span>
              <div className="flex gap-1.5">
                {SAUCER_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSaucerColor(c.id)}
                    className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold border-2 ${
                      ws.saucerColor === c.id
                        ? 'bg-[#3E2723] text-white border-[#3E2723]'
                        : 'bg-white text-[#3E2723] border-[#3E2723]/40'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-[#3E2723]"
                      style={{ backgroundColor: c.swatch }}
                    />
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 6 Board Items for HERBATA ROZGRZEWAJĄCA */}
          {ws.servingBase === 'deska_6_elementow' && (
            <div className="mt-2 p-2.5 rounded-xl bg-[#FBF6EE] border-2 border-[#E06D3B] space-y-1">
              <div className="text-xs font-extrabold text-[#3E2723]">
                Ustaw na desce wszystkie 6 elementów:
              </div>
              {HERBATA_ROZGRZEWAJACA_BOARD_ITEMS.map((line, idx) => {
                const checked = ws.boardItemsSelected.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleBoardItem(idx)}
                    className={`w-full p-1.5 rounded-lg text-left text-[11px] font-bold border transition ${
                      checked
                        ? 'bg-[#7A9E7E] text-white border-[#3E2723]'
                        : 'bg-white text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                    }`}
                  >
                    {checked ? '✓ ' : '☐ '} {line}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Sugar */}
        <div>
          <div className="text-xs font-extrabold mb-1">Cukier:</div>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { id: 'brak', label: 'brak' },
              { id: '1_brazowy', label: '1 brązowy' },
              { id: '1_bialy_1_brazowy', label: '1 biały + 1 brązowy' },
              { id: '2_cukry', label: '2 cukry' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSugar(s.id as WorkspaceState['sugar'])}
                className={`py-1.5 px-2 rounded-xl text-xs font-extrabold border-2 transition ${
                  ws.sugar === s.id && s.id !== 'brak'
                    ? 'bg-[#C68B59] text-white border-[#3E2723]'
                    : ws.sugar === 'brak' && s.id === 'brak'
                    ? 'bg-[#F3E7D3] text-[#3E2723] border-[#3E2723]'
                    : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Spoon & Straw */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <div className="text-xs font-extrabold mb-1">Łyżeczka:</div>
            <div className="flex flex-col gap-1">
              {[
                { id: 'brak', label: 'brak' },
                { id: 'malutka', label: 'malutka' },
                { id: 'srednia', label: 'średnia' },
                { id: 'dluga', label: 'długa' },
              ].map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => setSpoon(sp.id as WorkspaceState['spoon'])}
                  className={`py-1 px-2 rounded-lg text-xs font-bold border ${
                    ws.spoon === sp.id && sp.id !== 'brak'
                      ? 'bg-[#3E2723] text-white border-[#3E2723]'
                      : ws.spoon === 'brak' && sp.id === 'brak'
                      ? 'bg-[#F3E7D3] border-[#3E2723]'
                      : 'bg-[#FBF6EE] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-extrabold mb-1">Rurka:</div>
            <div className="flex flex-col gap-1">
              {[
                { id: 'brak', label: 'brak' },
                { id: 'rurka', label: 'rurka' },
                { id: 'zlota_rurka', label: 'złota rurka' },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStraw(st.id as WorkspaceState['straw'])}
                  className={`py-1 px-2 rounded-lg text-xs font-bold border ${
                    ws.straw === st.id && st.id !== 'brak'
                      ? 'bg-[#E06D3B] text-white border-[#3E2723]'
                      : ws.straw === 'brak' && st.id === 'brak'
                      ? 'bg-[#F3E7D3] border-[#3E2723]'
                      : 'bg-[#FBF6EE] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right 7 cols: Garnishes, Guest Dialogue & Live Final Preview */}
      <div className="col-span-7 flex flex-col gap-2.5 overflow-y-auto cafe-scroll pr-0.5">
        <div className="grid grid-cols-12 gap-2.5">
          {/* Garnishes */}
          <div className="col-span-7 bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-3 shadow-sm">
            <h3 className="font-display font-bold text-sm flex items-center gap-1.5 mb-2">
              <Sparkles className="w-4 h-4 text-[#C84B5B]" /> Garnish / Dekoracja (wielokrotny wybór)
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {GARNISH_CATALOG.map((g) => {
                const active = ws.garnishes.includes(g.label);
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => toggleGarnish(g.label)}
                    className={`px-2.5 py-1.5 rounded-xl text-left text-[11px] font-bold border-2 transition ${
                      active
                        ? 'bg-[#7A9E7E] text-white border-[#3E2723]'
                        : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                    }`}
                  >
                    {g.label} {active ? '✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Preview */}
          <div className="col-span-5 flex flex-col justify-center">
            <LiveDrinkPreview ws={ws} />
          </div>
        </div>

        {/* Guest Dialogue Section */}
        <div className="bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-3 shadow-sm flex-1">
          <h3 className="font-display font-bold text-sm flex items-center gap-1.5 mb-2">
            <MessageCircleHeart className="w-4 h-4 text-[#E06D3B]" /> Komunikat dla gościa przy podaniu
          </h3>
          <div className="space-y-1.5">
            {[
              {
                id: 'smile_default',
                label: 'Podane z uśmiechem (standardowo bez dodatkowej instrukcji)',
              },
              {
                id: 'wietnamka_first_time',
                label:
                  'Wietnamka: Pytamy czy ktoś będzie pił pierwszy raz — jeśli tak, tłumaczymy że jak przestanie kapać (lub woda zleci pod przykryciem), zdejmują cały zaparzacz i mieszają z mlekiem skondensowanym; jeśli nie — nic nie mówimy',
              },
              {
                id: 'ya_bao_3_min',
                label:
                  'Ya bao wild buds: Informujemy przy podaniu, że herbata potrzebuje około 3 min na zaparzenie się',
              },
              {
                id: 'gryczana_2_zalania',
                label: 'Herbata gryczana: Mówimy przy podaniu, że są łącznie 2 zalania',
              },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  setGuestDialogue(opt.id as WorkspaceState['guestDialogue'])
                }
                className={`w-full p-2 rounded-xl text-left text-xs font-bold border-2 transition ${
                  ws.guestDialogue === opt.id
                    ? 'bg-[#3E2723] text-[#FFFDF9] border-[#3E2723]'
                    : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
