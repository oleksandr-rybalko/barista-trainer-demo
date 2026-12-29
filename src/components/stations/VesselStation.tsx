import React from 'react';
import { Snowflake, Sparkles, RotateCcw, Plus, Minus } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { IN_GLASS_CATALOG, VESSELS_SHELF } from '../../data/catalog';
import { LiveDrinkPreview, VesselIcon } from '../../theme/AssetRenderer';
import type { CupColor } from '../../data/types';

const CUP_COLORS: { id: CupColor; label: string; swatch: string }[] = [
  { id: 'niebieska', label: 'niebieska', swatch: '#6FA3C7' },
  { id: 'różowa', label: 'różowa', swatch: '#E598AD' },
  { id: 'zielona', label: 'zielona', swatch: '#7A9E7E' },
];

export const VesselStation: React.FC = () => {
  const ws = useGameStore((s) => s.workspace);
  const selectVessel = useGameStore((s) => s.selectVessel);
  const setCupColor = useGameStore((s) => s.setCupColor);
  const setIceCubesDelta = useGameStore((s) => s.setIceCubesDelta);
  const setIceDuzaIlosc = useGameStore((s) => s.setIceDuzaIlosc);
  const clearIce = useGameStore((s) => s.clearIce);
  const setCondensedMilkG = useGameStore((s) => s.setCondensedMilkG);
  const toggleInGlassItem = useGameStore((s) => s.toggleInGlassItem);

  const fruitsSpices = IN_GLASS_CATALOG.filter((i) => i.category === 'owoce_przyprawy');
  const powders = IN_GLASS_CATALOG.filter((i) => i.category === 'baza_proszek');

  return (
    <div className="h-full grid grid-cols-12 gap-3 overflow-hidden">
      {/* Left 7 cols: Visual Vessel Shelf */}
      <div className="col-span-7 flex flex-col bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-3 overflow-hidden shadow-sm">
        <div className="flex items-center justify-between mb-2 shrink-0">
          <h3 className="font-display font-bold text-base text-[#3E2723]">
            Półka z naczyniami ({VESSELS_SHELF.length})
          </h3>
          {ws.vesselId && (
            <button
              type="button"
              onClick={() => selectVessel(null)}
              className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#F3E7D3] hover:bg-[#E6D3B5] border border-[#3E2723] flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Odstaw naczynie
            </button>
          )}
        </div>

        {/* Color picker for kolorowa_filizanka */}
        {ws.vesselId === 'kolorowa_filizanka' && (
          <div className="mb-2 p-2 rounded-xl bg-[#F3E7D3] border-2 border-[#C68B59] flex items-center justify-between shrink-0">
            <span className="text-xs font-extrabold text-[#3E2723]">
              Kolor kolorowej filiżanki:
            </span>
            <div className="flex items-center gap-2">
              {CUP_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCupColor(c.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border-2 transition ${
                    ws.cupColor === c.id
                      ? 'bg-[#3E2723] text-[#FFFDF9] border-[#3E2723] scale-105'
                      : 'bg-[#FFFDF9] text-[#3E2723] border-[#3E2723]/40 hover:border-[#3E2723]'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-[#3E2723]"
                    style={{ backgroundColor: c.swatch }}
                  />
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 xl:grid-cols-4 gap-2 overflow-y-auto cafe-scroll pr-1 flex-1">
          {VESSELS_SHELF.map((v) => {
            const selected = ws.vesselId === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => selectVessel(v.id)}
                className={`flex flex-col items-center justify-between p-2 rounded-xl border-2 text-center transition ${
                  selected
                    ? 'bg-[#F3E7D3] border-[#E06D3B] ring-2 ring-[#E06D3B]/40 shadow'
                    : 'bg-[#FBF6EE] border-[#3E2723]/25 hover:border-[#3E2723] hover:bg-[#F3E7D3]/50'
                }`}
              >
                <VesselIcon
                  vesselId={v.id}
                  cupColor={v.id === 'kolorowa_filizanka' ? ws.cupColor : null}
                  className="w-11 h-11 shrink-0"
                />
                <span className="text-[11px] leading-tight font-bold text-[#3E2723] mt-1 line-clamp-2">
                  {v.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right 5 cols: Ice, In-Glass Before Pour & Live Preview */}
      <div className="col-span-5 flex flex-col gap-2.5 overflow-y-auto cafe-scroll pr-0.5">
        {/* Live Preview */}
        <LiveDrinkPreview ws={ws} compact />

        {/* Ice Section */}
        <div className="bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-2.5 shadow-sm">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-display font-bold text-sm flex items-center gap-1.5">
              <Snowflake className="w-4 h-4 text-[#5B9BD5]" /> Sekcja lodu (w szklance)
            </span>
            {(ws.iceMode !== 'none' || ws.iceCubes > 0) && (
              <button
                type="button"
                onClick={clearIce}
                className="text-[11px] font-bold text-[#C84B5B] hover:underline"
              >
                Wyczyść lód
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center bg-[#FBF6EE] border-2 border-[#3E2723] rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setIceCubesDelta(-1)}
                className="px-2.5 py-1.5 hover:bg-[#F3E7D3] active:bg-[#E6D3B5]"
                title="Mniej kostek"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-3 text-xs font-extrabold min-w-[74px] text-center">
                {ws.iceMode === 'cubes' ? `${ws.iceCubes} kostek` : '0 kostek'}
              </span>
              <button
                type="button"
                onClick={() => setIceCubesDelta(1)}
                className="px-2.5 py-1.5 hover:bg-[#F3E7D3] active:bg-[#E6D3B5]"
                title="Więcej kostek"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={setIceDuzaIlosc}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                ws.iceMode === 'duzo_lodu'
                  ? 'bg-[#3E2723] text-[#FFFDF9] border-[#3E2723]'
                  : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723] hover:bg-[#F3E7D3]'
              }`}
            >
              dużo lodu
            </button>
          </div>
        </div>

        {/* In-Glass Before Pour */}
        <div className="bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-2.5 shadow-sm flex-1">
          <h4 className="font-display font-bold text-sm flex items-center gap-1.5 mb-2">
            <Sparkles className="w-4 h-4 text-[#E06D3B]" /> Baza do szklanki przed nalaniem
          </h4>

          {/* Condensed milk for wietnamka */}
          <div className="mb-2.5 p-2 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/30">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-extrabold">Mleko skondensowane:</span>
              <span className="text-xs font-black text-[#E06D3B]">{ws.condensedMilkG} g</span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[0, 30, 45, 60].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setCondensedMilkG(g)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition ${
                    ws.condensedMilkG === g && g > 0
                      ? 'bg-[#E06D3B] text-white border-[#3E2723]'
                      : 'bg-white border-[#3E2723]/40 hover:bg-[#F3E7D3]'
                  }`}
                >
                  {g === 0 ? '0g (brak)' : `${g}g`}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setCondensedMilkG(ws.condensedMilkG + 5)}
                className="px-2 py-1 rounded-lg text-[11px] font-bold bg-white border border-[#3E2723]/40 hover:bg-[#F3E7D3]"
              >
                +5g
              </button>
            </div>
          </div>

          {/* Spices & Fruits */}
          <div className="mb-2">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#3E2723]/70 mb-1">
              Owoce i przyprawy (grzańce / spritz / tonic)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {fruitsSpices.map((item) => {
                const found = ws.inGlassItems.find((x) => x.id === item.id);
                const count = found?.count ?? 0;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleInGlassItem(item.id, item.label, item.maxCount)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold border text-left transition ${
                      count > 0
                        ? 'bg-[#7A9E7E] text-white border-[#3E2723]'
                        : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                    }`}
                  >
                    {item.label}
                    {count > 0 && item.maxCount > 1 ? ` (${count}x)` : count > 0 ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Powders */}
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#3E2723]/70 mb-1">
              Proszek / kawa bazowa
            </div>
            <div className="flex flex-wrap gap-1.5">
              {powders.map((item) => {
                const found = ws.inGlassItems.find((x) => x.id === item.id);
                const active = Boolean(found);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleInGlassItem(item.id, item.label, item.maxCount)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold border text-left transition ${
                      active
                        ? 'bg-[#C68B59] text-white border-[#3E2723]'
                        : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                    }`}
                  >
                    {item.label} {active ? '✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
