import React, { useState } from 'react';
import {
  Coffee,
  Flame,
  Scale,
  Thermometer,
  CheckCircle2,
  RotateCcw,
  Plus,
  Minus,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { LiveDrinkPreview } from '../../theme/AssetRenderer';
import type { WorkspaceState } from '../../data/types';

type SubZone = 'espresso' | 'alternatywy' | 'kettle';

const BREWERS: { id: WorkspaceState['brewer']; label: string }[] = [
  { id: 'none', label: 'Brak' },
  { id: 'AeroPress', label: 'AeroPress' },
  { id: 'Chemex', label: 'Chemex' },
  { id: 'Moccamaster', label: 'Moccamaster' },
  { id: 'Drip', label: 'Drip' },
  { id: 'frenchpress', label: 'frenchpress' },
  { id: 'phin (zaparzacz)', label: 'phin (zaparzacz)' },
];

const DOSE_PRESETS = [11, 12, 16, 16.5, 22, 27.5, 55];
const POUR_TARGETS = [30, 50, 60, 120, 200, 300, 400, 500];

export const CoffeeTeaStation: React.FC = () => {
  const [subZone, setSubZone] = useState<SubZone>('espresso');
  const ws = useGameStore((s) => s.workspace);
  const location = useGameStore((s) => s.location);

  const setEspressoShots = useGameStore((s) => s.setEspressoShots);
  const toggleDecaf = useGameStore((s) => s.toggleDecaf);
  const checkExtraction = useGameStore((s) => s.checkExtraction);
  const addExtraCharge4Pln = useGameStore((s) => s.addExtraCharge4Pln);
  const resetExtraCharge = useGameStore((s) => s.resetExtraCharge);
  const setSteamWand = useGameStore((s) => s.setSteamWand);
  const setSteamWandLiquid = useGameStore((s) => s.setSteamWandLiquid);
  const toggleHeatUntilBubbling = useGameStore((s) => s.toggleHeatUntilBubbling);

  const setBrewer = useGameStore((s) => s.setBrewer);
  const setGrinder = useGameStore((s) => s.setGrinder);
  const setGrindValue = useGameStore((s) => s.setGrindValue);
  const setCoffeeDoseG = useGameStore((s) => s.setCoffeeDoseG);
  const addPourStep = useGameStore((s) => s.addPourStep);
  const toggleStirOnLastPour = useGameStore((s) => s.toggleStirOnLastPour);
  const popPourStep = useGameStore((s) => s.popPourStep);
  const clearPours = useGameStore((s) => s.clearPours);
  const setAeropressPressSec = useGameStore((s) => s.setAeropressPressSec);
  const setMoccamasterBatch = useGameStore((s) => s.setMoccamasterBatch);
  const toggleMoccamasterStirred = useGameStore((s) => s.toggleMoccamasterStirred);

  const setKettleTemp = useGameStore((s) => s.setKettleTemp);
  const setTeaDose = useGameStore((s) => s.setTeaDose);
  const setTeaMethod = useGameStore((s) => s.setTeaMethod);
  const setTeaTiming = useGameStore((s) => s.setTeaTiming);
  const setKettleWaterVolume = useGameStore((s) => s.setKettleWaterVolume);

  const espressoBadge =
    ws.espressoShots > 0 || ws.steamWand !== 'none' || ws.isDecaf || ws.extraChargePln > 0;
  const altBadge =
    ws.brewer !== 'none' || ws.grinder !== 'none' || ws.coffeeDoseG > 0 || ws.poursLog.length > 0;
  const kettleBadge =
    ws.kettleTemp !== 'none' ||
    ws.teaDose !== 'none' ||
    ws.teaMethod !== 'none' ||
    ws.kettleWaterVolume !== 'none';

  return (
    <div className="h-full flex flex-col gap-2.5 overflow-hidden">
      {/* Equipment Zone Selector */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setSubZone('espresso')}
          className={`flex-1 py-2 px-3 rounded-xl font-display font-bold text-xs sm:text-sm border-2 flex items-center justify-center gap-2 transition ${
            subZone === 'espresso'
              ? 'bg-[#3E2723] text-[#FFFDF9] border-[#3E2723] shadow'
              : 'bg-[#FFFDF9] text-[#3E2723] border-[#3E2723]/40 hover:bg-[#F3E7D3]'
          }`}
        >
          <Coffee className="w-4 h-4" />
          Ekspres & Dysze pary
          {espressoBadge && <span className="w-2.5 h-2.5 rounded-full bg-[#E06D3B]" />}
        </button>

        <button
          type="button"
          onClick={() => setSubZone('alternatywy')}
          className={`flex-1 py-2 px-3 rounded-xl font-display font-bold text-xs sm:text-sm border-2 flex items-center justify-center gap-2 transition ${
            subZone === 'alternatywy'
              ? 'bg-[#3E2723] text-[#FFFDF9] border-[#3E2723] shadow'
              : 'bg-[#FFFDF9] text-[#3E2723] border-[#3E2723]/40 hover:bg-[#F3E7D3]'
          }`}
        >
          <Scale className="w-4 h-4" />
          Młynki, Alternatywy & Waga
          {altBadge && <span className="w-2.5 h-2.5 rounded-full bg-[#7A9E7E]" />}
        </button>

        <button
          type="button"
          onClick={() => setSubZone('kettle')}
          className={`flex-1 py-2 px-3 rounded-xl font-display font-bold text-xs sm:text-sm border-2 flex items-center justify-center gap-2 transition ${
            subZone === 'kettle'
              ? 'bg-[#3E2723] text-[#FFFDF9] border-[#3E2723] shadow'
              : 'bg-[#FFFDF9] text-[#3E2723] border-[#3E2723]/40 hover:bg-[#F3E7D3]'
          }`}
        >
          <Thermometer className="w-4 h-4" />
          Czajnik & Herbaty
          {kettleBadge && <span className="w-2.5 h-2.5 rounded-full bg-[#C84B5B]" />}
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 grid grid-cols-12 gap-3 overflow-hidden">
        {/* Left 8 cols: Active Equipment Controls */}
        <div className="col-span-8 bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-3 overflow-y-auto cafe-scroll shadow-sm">
          {subZone === 'espresso' && (
            <div className="space-y-3">
              {/* Interactive SVG Espresso Machine with Left & Right Steam Wands */}
              <div className="p-2.5 rounded-2xl bg-[#FBF6EE] border-2 border-[#3E2723]/30 flex flex-col sm:flex-row items-center gap-3">
                <svg viewBox="0 0 240 130" className="w-52 h-28 shrink-0" fill="none">
                  {/* Machine body */}
                  <rect
                    x="35"
                    y="16"
                    width="170"
                    height="96"
                    rx="10"
                    fill="#D9C7B2"
                    stroke="#3E2723"
                    strokeWidth="3"
                  />
                  <rect
                    x="45"
                    y="24"
                    width="150"
                    height="24"
                    rx="5"
                    fill="#C68B59"
                    stroke="#3E2723"
                    strokeWidth="2"
                  />
                  {/* Group head */}
                  <rect
                    x="98"
                    y="48"
                    width="44"
                    height="18"
                    rx="3"
                    fill="#5D4037"
                    stroke="#3E2723"
                    strokeWidth="2.2"
                  />
                  <line x1="120" y1="57" x2="152" y2="62" stroke="#3E2723" strokeWidth="4" strokeLinecap="round" />
                  {/* Espresso stream */}
                  {ws.espressoShots > 0 && (
                    <path
                      d="M 114 66 V 96 M 126 66 V 96"
                      stroke="#4E2A1E"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  )}
                  {/* CLICKABLE LEFT STEAM WAND */}
                  <g
                    onClick={() => setSteamWand(ws.steamWand === 'left' ? 'none' : 'left')}
                    className="cursor-pointer"
                  >
                    <path
                      d="M 55 48 L 40 94"
                      stroke={ws.steamWand === 'left' ? '#E06D3B' : '#3E2723'}
                      strokeWidth={ws.steamWand === 'left' ? '6' : '4'}
                      strokeLinecap="round"
                    />
                    <rect
                      x="8"
                      y="92"
                      width="56"
                      height="20"
                      rx="5"
                      fill={ws.steamWand === 'left' ? '#E06D3B' : '#FFFDF9'}
                      stroke="#3E2723"
                      strokeWidth="2"
                    />
                    <text
                      x="36"
                      y="105"
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="bold"
                      fill={ws.steamWand === 'left' ? '#FFFDF9' : '#3E2723'}
                    >
                      Lewa dysza
                    </text>
                  </g>

                  {/* CLICKABLE RIGHT STEAM WAND */}
                  <g
                    onClick={() => setSteamWand(ws.steamWand === 'right' ? 'none' : 'right')}
                    className="cursor-pointer"
                  >
                    <path
                      d="M 185 48 L 200 94"
                      stroke={ws.steamWand === 'right' ? '#7A9E7E' : '#3E2723'}
                      strokeWidth={ws.steamWand === 'right' ? '6' : '4'}
                      strokeLinecap="round"
                    />
                    <rect
                      x="176"
                      y="92"
                      width="58"
                      height="20"
                      rx="5"
                      fill={ws.steamWand === 'right' ? '#7A9E7E' : '#FFFDF9'}
                      stroke="#3E2723"
                      strokeWidth="2"
                    />
                    <text
                      x="205"
                      y="105"
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="bold"
                      fill={ws.steamWand === 'right' ? '#FFFDF9' : '#3E2723'}
                    >
                      Prawa dysza
                    </text>
                  </g>
                </svg>

                <div className="flex-1 space-y-2 w-full">
                  <div>
                    <div className="text-xs font-extrabold mb-1">Ilość shotów espresso:</div>
                    <div className="flex gap-1.5">
                      {([0, 1, 2, 3] as const).map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setEspressoShots(n)}
                          className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                            ws.espressoShots === n
                              ? 'bg-[#3E2723] text-[#FFFDF9] border-[#3E2723]'
                              : 'bg-white text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                          }`}
                        >
                          {n === 0 ? '0' : `${n} shot`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Decaf & Extra Charge */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={toggleDecaf}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                        ws.isDecaf
                          ? 'bg-[#C84B5B] text-white border-[#3E2723]'
                          : 'bg-white text-[#3E2723] border-[#3E2723]/40 hover:bg-[#F3E7D3]'
                      }`}
                    >
                      Bezkofeinowe {ws.isDecaf ? '✓' : ''}
                    </button>

                    <button
                      type="button"
                      onClick={addExtraCharge4Pln}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                        ws.extraChargePln > 0
                          ? 'bg-[#E06D3B] text-white border-[#3E2723]'
                          : 'bg-white text-[#3E2723] border-[#3E2723]/40 hover:bg-[#F3E7D3]'
                      }`}
                    >
                      Dolicz +4 zł {ws.extraChargePln > 0 ? `(teraz: +${ws.extraChargePln} zł)` : ''}
                    </button>
                    {ws.extraChargePln > 0 && (
                      <button
                        type="button"
                        onClick={resetExtraCharge}
                        className="px-2 py-1.5 rounded-xl text-[11px] font-bold bg-[#F3E7D3] border border-[#3E2723]"
                      >
                        0 zł
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Extraction Check */}
              <div className="p-2.5 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/30 flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <div className="text-xs font-extrabold">Kontrola ekstrakcji (obowiązkowa dla bezkofeinowego!):</div>
                  {ws.extractionChecked && (
                    <div className="text-[11px] font-bold text-[#4F7942] mt-0.5">
                      Sprawdzono: czas 27s • uzysk 36g • smak zbalansowany ✓
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={checkExtraction}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 flex items-center gap-1.5 transition ${
                    ws.extractionChecked
                      ? 'bg-[#7A9E7E] text-white border-[#3E2723]'
                      : 'bg-white text-[#3E2723] border-[#3E2723] hover:bg-[#F3E7D3]'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Sprawdź ekstrakcję (czas, uzysk, smak)
                </button>
              </div>

              {/* Steam Wands Section */}
              <div className="p-2.5 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-[#E06D3B]" /> Podgrzewanie na dyszy ekspresu (Grzańce / Orange Americano)
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSteamWand(ws.steamWand === 'left' ? 'none' : 'left')}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                      ws.steamWand === 'left'
                        ? 'bg-[#E06D3B] text-white border-[#3E2723]'
                        : 'bg-white text-[#3E2723] border-[#3E2723]/40 hover:bg-[#F3E7D3]'
                    }`}
                  >
                    Lewa dysza {ws.steamWand === 'left' ? '✓' : ''}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSteamWand(ws.steamWand === 'right' ? 'none' : 'right')}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                      ws.steamWand === 'right'
                        ? 'bg-[#7A9E7E] text-white border-[#3E2723]'
                        : 'bg-white text-[#3E2723] border-[#3E2723]/40 hover:bg-[#F3E7D3]'
                    }`}
                  >
                    Prawa dysza {ws.steamWand === 'right' ? '✓' : ''}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {[
                    { id: 'none', label: 'Brak grzanego płynu' },
                    { id: 'grzaniec_winny', label: 'grzaniec winny (1/2 dzbanka)' },
                    { id: 'sok_jablkowy', label: 'sok jabłkowy (1/2 dzbanka)' },
                    {
                      id: 'orange_korzenny',
                      label: 'sok z pomarańczy (10ml) + przyprawy korzenne mix (1/2 łyżeczki od espresso)',
                    },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setSteamWandLiquid(opt.id as WorkspaceState['steamWandLiquid'])
                      }
                      className={`p-2 rounded-xl text-left text-[11px] font-bold border transition ${
                        ws.steamWandLiquid === opt.id && opt.id !== 'none'
                          ? 'bg-[#3E2723] text-[#FFFDF9] border-[#3E2723]'
                          : 'bg-white text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={toggleHeatUntilBubbling}
                  className={`w-full py-1.5 px-3 rounded-xl text-xs font-extrabold border-2 transition ${
                    ws.heatUntilBubbling
                      ? 'bg-[#C84B5B] text-white border-[#3E2723]'
                      : 'bg-white text-[#3E2723] border-[#3E2723]/40 hover:bg-[#F3E7D3]'
                  }`}
                >
                  Podgrzewaj aż zacznie bulgotać (bardzo gorący) {ws.heatUntilBubbling ? '✓' : ''}
                </button>
              </div>
            </div>
          )}

          {subZone === 'alternatywy' && (
            <div className="space-y-3">
              {/* Brewer selection */}
              <div>
                <div className="text-xs font-extrabold mb-1">1. Wybór urządzenia (Alternatywa / Zaparzacz):</div>
                <div className="flex flex-wrap gap-1.5">
                  {BREWERS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBrewer(b.id)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                        ws.brewer === b.id && b.id !== 'none'
                          ? 'bg-[#3E2723] text-[#FFFDF9] border-[#3E2723]'
                          : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Grinder selection & exact step control */}
              <div className="p-2.5 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/30 space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-extrabold">2. Młynek i grubość mielenia:</span>
                  <div className="flex gap-1.5">
                    {(['none', 'Comandante', 'EK'] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGrinder(g)}
                        className={`px-3 py-1 rounded-lg text-xs font-extrabold border-2 transition ${
                          ws.grinder === g && g !== 'none'
                            ? 'bg-[#C68B59] text-white border-[#3E2723]'
                            : 'bg-white text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                        }`}
                      >
                        {g === 'none' ? 'Brak' : g}
                      </button>
                    ))}
                  </div>
                </div>

                {ws.grinder !== 'none' && (
                  <div className="flex items-center gap-2 flex-wrap pt-1">
                    <button
                      type="button"
                      onClick={() => setGrindValue(ws.grindValue - 1)}
                      className="px-2 py-1 rounded-lg bg-white border border-[#3E2723] text-xs font-bold"
                    >
                      -1
                    </button>
                    {ws.grinder === 'EK' && (
                      <button
                        type="button"
                        onClick={() => setGrindValue(ws.grindValue - 0.1)}
                        className="px-2 py-1 rounded-lg bg-white border border-[#3E2723] text-xs font-bold"
                      >
                        -0,1
                      </button>
                    )}

                    <input
                      type="range"
                      min={ws.grinder === 'Comandante' ? 15 : 6}
                      max={ws.grinder === 'Comandante' ? 40 : 18}
                      step={ws.grinder === 'Comandante' ? 1 : 0.1}
                      value={ws.grindValue}
                      onChange={(e) => setGrindValue( parseFloat(e.target.value) )}
                      className="flex-1 accent-[#E06D3B]"
                    />

                    <span className="px-3 py-1 rounded-xl bg-[#3E2723] text-[#FFFDF9] text-xs font-black min-w-[64px] text-center">
                      {String(ws.grindValue).replace('.', ',')}
                    </span>

                    {ws.grinder === 'EK' && (
                      <button
                        type="button"
                        onClick={() => setGrindValue(ws.grindValue + 0.1)}
                        className="px-2 py-1 rounded-lg bg-white border border-[#3E2723] text-xs font-bold"
                      >
                        +0,1
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setGrindValue(ws.grindValue + 1)}
                      className="px-2 py-1 rounded-lg bg-white border border-[#3E2723] text-xs font-bold"
                    >
                      +1
                    </button>
                  </div>
                )}
              </div>

              {/* Coffee / Cascara Dose Weight */}
              <div className="p-2.5 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/30">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-extrabold">3. Waga dozy (kawa / cascara):</span>
                  <span className="text-xs font-black text-[#E06D3B]">
                    {String(ws.coffeeDoseG).replace('.', ',')} g
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 items-center">
                  <button
                    type="button"
                    onClick={() => setCoffeeDoseG(0)}
                    className="px-2 py-1 rounded-lg text-[11px] font-bold bg-white border border-[#3E2723]/40"
                  >
                    0g
                  </button>
                  {DOSE_PRESETS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setCoffeeDoseG(g)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border transition ${
                        Math.abs(ws.coffeeDoseG - g) < 0.01
                          ? 'bg-[#E06D3B] text-white border-[#3E2723]'
                          : 'bg-white text-[#3E2723] border-[#3E2723]/40 hover:bg-[#F3E7D3]'
                      }`}
                    >
                      {String(g).replace('.', ',')}g
                    </button>
                  ))}
                  <div className="flex items-center gap-1 ml-auto">
                    <button
                      type="button"
                      onClick={() => setCoffeeDoseG(ws.coffeeDoseG - 0.5)}
                      className="p-1 rounded bg-white border border-[#3E2723]/40"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCoffeeDoseG(ws.coffeeDoseG + 0.5)}
                      className="p-1 rounded bg-white border border-[#3E2723]/40"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Interactive Scale & Pours */}
              <div className="p-2.5 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold">4. Waga & Zalania krok po kroku:</span>
                  {ws.poursLog.length > 0 && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={popPourStep}
                        className="text-[11px] font-bold text-[#3E2723] underline"
                      >
                        Cofnij krok
                      </button>
                      <button
                        type="button"
                        onClick={clearPours}
                        className="text-[11px] font-bold text-[#C84B5B] flex items-center gap-0.5"
                      >
                        <RotateCcw className="w-3 h-3" /> Wyczyść
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {POUR_TARGETS.map((targetG) => (
                    <button
                      key={targetG}
                      type="button"
                      onClick={() => addPourStep({ targetG })}
                      className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-white border border-[#3E2723] hover:bg-[#F3E7D3] active:scale-95"
                    >
                      +{targetG}g
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => addPourStep({ waterLabel: 'do pełna' })}
                    className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-white border border-[#3E2723] hover:bg-[#F3E7D3]"
                  >
                    do pełna
                  </button>
                  <button
                    type="button"
                    disabled={ws.poursLog.length === 0}
                    onClick={toggleStirOnLastPour}
                    className={`px-3 py-1 rounded-lg text-xs font-extrabold border-2 transition ${
                      ws.poursLog.length > 0 && ws.poursLog[ws.poursLog.length - 1].stir
                        ? 'bg-[#7A9E7E] text-white border-[#3E2723]'
                        : 'bg-[#F3E7D3] text-[#3E2723] border-[#3E2723] disabled:opacity-40'
                    }`}
                  >
                    Zamieszaj (bieżące zalanie)
                  </button>
                </div>

                {/* Pour log display */}
                <div className="p-2 rounded-lg bg-white border border-[#3E2723]/25 min-h-[34px] text-xs font-bold text-[#3E2723]">
                  {ws.poursLog.length === 0
                    ? 'Brak zalań — klikaj docelowe wagi po kolei (np. 50g -> Zamieszaj -> 120g -> 200g)'
                    : ws.poursLog
                        .map((p) => `${p.targetG ? `${p.targetG}g` : p.waterLabel}${p.stir ? ' (zamieszano)' : ''}`)
                        .join(' → ')}
                </div>

                {/* AeroPress & Moccamaster extras */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <div className="p-2 rounded-lg bg-white border border-[#3E2723]/25">
                    <div className="text-[11px] font-extrabold mb-1">AeroPress — czas przeciskania:</div>
                    <div className="flex gap-1.5">
                      {[10, 15, 30].map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() =>
                            setAeropressPressSec(ws.aeropressPressSec === sec ? null : sec)
                          }
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                            ws.aeropressPressSec === sec
                              ? 'bg-[#3E2723] text-white border-[#3E2723]'
                              : 'bg-[#FBF6EE] border-[#3E2723]/35'
                          }`}
                        >
                          {sec} sek.
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-2 rounded-lg bg-white border border-[#3E2723]/25 space-y-1.5">
                    <div className="text-[11px] font-extrabold">Moccamaster:</div>
                    <div className="flex gap-1.5 flex-wrap">
                      {(['0,5 litra', '1 litr'] as const).map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() =>
                            setMoccamasterBatch(ws.moccamasterBatch === b ? 'none' : b)
                          }
                          className={`px-2 py-1 rounded-lg text-[11px] font-bold border ${
                            ws.moccamasterBatch === b
                              ? 'bg-[#3E2723] text-white border-[#3E2723]'
                              : 'bg-[#FBF6EE] border-[#3E2723]/35'
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={toggleMoccamasterStirred}
                        className={`px-2 py-1 rounded-lg text-[11px] font-bold border ${
                          ws.moccamasterStirred
                            ? 'bg-[#7A9E7E] text-white border-[#3E2723]'
                            : 'bg-[#FBF6EE] border-[#3E2723]/35'
                        }`}
                      >
                        Zamieszaj po ~100ml {ws.moccamasterStirred ? '✓' : ''}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {subZone === 'kettle' && (
            <div className="space-y-3">
              {/* Water Temp */}
              <div className="p-2.5 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/30">
                <div className="text-xs font-extrabold mb-1.5">1. Temperatura wody w czajniku:</div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'none', label: 'Brak' },
                    { id: '70', label: '70°C' },
                    { id: '70-80', label: '70-80°C' },
                    { id: '80', label: '80°C' },
                    { id: '94', label: '94°C' },
                    { id: '100', label: '100°C / wrzątek' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setKettleTemp(t.id as WorkspaceState['kettleTemp'])}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                        ws.kettleTemp === t.id && t.id !== 'none'
                          ? 'bg-[#E06D3B] text-white border-[#3E2723]'
                          : 'bg-white text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tea Dose */}
              <div className="p-2.5 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/30">
                <div className="text-xs font-extrabold mb-1.5">2. Gramatura herbaty:</div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'none', label: 'Brak herbaty' },
                    { id: '4g', label: '4g' },
                    { id: '6g', label: '6g' },
                    { id: '1/3 koszyczka', label: '1/3 koszyczka do herbaty (grzaniec)' },
                  ].map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setTeaDose(d.id as WorkspaceState['teaDose'])}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                        ws.teaDose === d.id && d.id !== 'none'
                          ? 'bg-[#7A9E7E] text-white border-[#3E2723]'
                          : 'bg-white text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tea Brewing Method for Current Location */}
              <div className="p-2.5 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/30">
                <div className="text-xs font-extrabold mb-1.5">
                  3. Sposób parzenia pod lokalizację (teraz:{' '}
                  <span className="text-[#E06D3B]">
                    {location === 'lokal_a' ? 'Lokal A' : 'Lokal B'}
                  </span>
                  ):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {[
                    { id: 'none', label: 'Brak / nie dotyczy' },
                    { id: 'woreczek', label: 'przygotowane wcześniej woreczki z herbatą' },
                    { id: 'szklany_czajniczek', label: 'szklany czajniczek' },
                    { id: 'czajnik_stalowy', label: 'bezpośrednio do czajnika stalowego' },
                    { id: 'french_press_stalowy', label: 'bezpośrednio do french pressa stalowego' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setTeaMethod(m.id as WorkspaceState['teaMethod'])}
                      className={`p-2 rounded-xl text-left text-xs font-bold border transition ${
                        ws.teaMethod === m.id && m.id !== 'none'
                          ? 'bg-[#3E2723] text-white border-[#3E2723]'
                          : 'bg-white text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Timings & Water Volume */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-2.5 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/30">
                  <div className="text-xs font-extrabold mb-1.5">4. Czasy parzenia herbaty:</div>
                  <div className="flex flex-col gap-1.5">
                    {[
                      { id: 'none', label: 'Brak' },
                      { id: '2_2_3', label: 'I: 2 min, II: 2 min, III: 3 min' },
                      { id: '3_min', label: 'około 3 min na zaparzenie (ya bao)' },
                      { id: '2_zalania', label: 'łącznie 2 zalania (gryczana)' },
                    ].map((tm) => (
                      <button
                        key={tm.id}
                        type="button"
                        onClick={() => setTeaTiming(tm.id as WorkspaceState['teaTiming'])}
                        className={`px-2.5 py-1.5 rounded-lg text-left text-xs font-bold border ${
                          ws.teaTiming === tm.id && tm.id !== 'none'
                            ? 'bg-[#C68B59] text-white border-[#3E2723]'
                            : 'bg-white border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                        }`}
                      >
                        {tm.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/30">
                  <div className="text-xs font-extrabold mb-1.5">5. Objętość / poziom wody:</div>
                  <div className="flex flex-col gap-1.5">
                    {[
                      { id: 'none', label: 'Standardowo / brak' },
                      { id: 'do_150ml', label: 'do 150ml całość (americano)' },
                      { id: '50g', label: '50g wody (matchawan)' },
                      { id: 'do_3_4', label: 'do 3/4 wysokości (herbata rozgrzewająca)' },
                      { id: 'do_pelna', label: 'do pełna' },
                    ].map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() =>
                          setKettleWaterVolume(v.id as WorkspaceState['kettleWaterVolume'])
                        }
                        className={`px-2.5 py-1.5 rounded-lg text-left text-xs font-bold border ${
                          ws.kettleWaterVolume === v.id && v.id !== 'none'
                            ? 'bg-[#E06D3B] text-white border-[#3E2723]'
                            : 'bg-white border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right 4 cols: Live Preview + Current Station 2 Summary */}
        <div className="col-span-4 flex flex-col gap-2.5 overflow-y-auto cafe-scroll">
          <LiveDrinkPreview ws={ws} />
          <div className="bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-3 text-xs space-y-1.5 flex-1">
            <div className="font-display font-bold text-sm border-b border-[#3E2723]/20 pb-1">
              Podsumowanie Stacji 2
            </div>
            <div>
              <strong>Espresso:</strong> {ws.espressoShots} shot{' '}
              {ws.isDecaf ? '(Bezkofeinowe)' : ''}
            </div>
            {ws.extraChargePln > 0 && (
              <div className="text-[#E06D3B] font-extrabold">
                Dopłata na rachunku: +{ws.extraChargePln} zł
              </div>
            )}
            {ws.steamWand !== 'none' && (
              <div>
                <strong>Dysza:</strong> {ws.steamWand === 'right' ? 'Prawa' : 'Lewa'} (
                {ws.steamWandLiquid}) {ws.heatUntilBubbling ? '• bulgocze!' : ''}
              </div>
            )}
            {ws.brewer !== 'none' && (
              <div>
                <strong>Alternatywa:</strong> {ws.brewer} • {ws.coffeeDoseG}g
              </div>
            )}
            {ws.grinder !== 'none' && (
              <div>
                <strong>Młynek:</strong> {ws.grinder} ({String(ws.grindValue).replace('.', ',')})
              </div>
            )}
            {ws.kettleTemp !== 'none' && (
              <div>
                <strong>Woda:</strong> {ws.kettleTemp}°C{' '}
                {ws.teaDose !== 'none' ? `• Herbata: ${ws.teaDose}` : ''}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
