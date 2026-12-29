import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Gauge, Bell, X, Check } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { soundEngine } from '../../utils/soundEngine';
import type { HighlightZone } from '../../engine/hintEngine';
import type { WorkspaceState } from '../../data/types';

interface EspressoMachineZoneProps {
  guidedZone?: HighlightZone;
  onTriggerPour: (color: string) => void;
}

export const EspressoMachineZone: React.FC<EspressoMachineZoneProps> = ({
  guidedZone,
  onTriggerPour,
}) => {
  const ws = useGameStore((s) => s.workspace);
  const setEspressoShots = useGameStore((s) => s.setEspressoShots);
  const toggleDecaf = useGameStore((s) => s.toggleDecaf);
  const checkExtraction = useGameStore((s) => s.checkExtraction);
  const addExtraCharge4Pln = useGameStore((s) => s.addExtraCharge4Pln);
  const resetExtraCharge = useGameStore((s) => s.resetExtraCharge);
  const setSteamWand = useGameStore((s) => s.setSteamWand);
  const setSteamWandLiquid = useGameStore((s) => s.setSteamWandLiquid);
  const toggleHeatUntilBubbling = useGameStore((s) => s.toggleHeatUntilBubbling);
  const setMilkType = useGameStore((s) => s.setMilkType);
  const setMilkStyle = useGameStore((s) => s.setMilkStyle);

  const [wandPopoverSide, setWandPopoverSide] = useState<'left' | 'right' | null>(null);
  const [brewingAnim, setBrewingAnim] = useState(false);
  const [cashFloaters, setCashFloaters] = useState<number[]>([]);

  const triggerBrewShot = (nextShots: 0 | 1 | 2 | 3) => {
    setEspressoShots(nextShots);
    if (nextShots > 0) {
      soundEngine.espresso();
      setBrewingAnim(true);
      onTriggerPour('#3C1F14');
      setTimeout(() => setBrewingAnim(false), 650);
    } else {
      soundEngine.click();
    }
  };

  const handlePortafilterClick = () => {
    const next = ((ws.espressoShots + 1) % 4) as 0 | 1 | 2 | 3;
    triggerBrewShot(next);
  };

  const handleCashBellClick = () => {
    soundEngine.cashRegister();
    addExtraCharge4Pln();
    const id = Date.now();
    setCashFloaters((prev) => [...prev, id]);
    setTimeout(() => {
      setCashFloaters((prev) => prev.filter((x) => x !== id));
    }, 900);
  };

  const openWand = (side: 'left' | 'right') => {
    soundEngine.steam(ws.heatUntilBubbling);
    setSteamWand(side);
    setWandPopoverSide(side);
  };

  const goldGlow = 'ring-4 ring-[#F5B041] shadow-[0_0_20px_rgba(245,176,65,0.9)] animate-pulse';

  return (
    <div className="relative h-full flex flex-col justify-end select-none">
      {/* Main Tactile Espresso Machine Chassis */}
      <div className="relative bg-gradient-to-b from-[#DFCBB5] via-[#D2B99E] to-[#BFA080] rounded-t-3xl rounded-b-xl border-3 border-2 border-[#3E2723] p-2.5 xl:p-3 shadow-xl flex flex-col justify-between h-[94%] max-h-[470px]">
        {/* Top Cup Warmer Rail */}
        <div className="flex items-center justify-between px-2 pb-1.5 border-b-2 border-[#3E2723]/25">
          <div className="flex items-center gap-1">
            <div className="w-4 h-3 rounded-t-sm bg-[#FFFDF9] border border-[#3E2723]" />
            <div className="w-4 h-3 rounded-t-sm bg-[#6FA3C7] border border-[#3E2723]" />
            <div className="w-4 h-3 rounded-t-sm bg-[#E598AD] border border-[#3E2723]" />
          </div>
          <span className="font-display font-bold text-[11px] tracking-wider uppercase text-[#3E2723]/80">
            La Caffè Barista Pro
          </span>
        </div>

        {/* Faceplate Controls: DECAF Rocker + Pressure Gauge + Cash Bell */}
        <div className="grid grid-cols-3 gap-1.5 my-1.5">
          {/* 1. DECAF Toggle Switch */}
          <button
            type="button"
            onClick={() => {
              soundEngine.click();
              toggleDecaf();
            }}
            className={`relative p-2 rounded-xl border-2 flex flex-col items-center justify-center gap-1 transition active:scale-95 ${
              ws.isDecaf
                ? 'bg-[#C84B5B] text-white border-[#3E2723] shadow-inner'
                : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723] hover:bg-[#F3E7D3]'
            } ${guidedZone === 'espresso_decaf' ? goldGlow : ''}`}
            title="Przełącz ziarno Bezkofeinowe (DECAF)"
          >
            <span
              className={`w-3 h-3 rounded-full border border-[#3E2723] transition ${
                ws.isDecaf
                  ? 'bg-[#FFE066] shadow-[0_0_8px_#FFE066]'
                  : 'bg-[#3E2723]/25'
              }`}
            />
            <span className="font-display font-bold text-[10px] leading-none">DECAF</span>
            <span className="text-[9px] font-extrabold opacity-85">
              {ws.isDecaf ? 'WŁĄCZONE' : 'Zwykłe'}
            </span>
          </button>

          {/* 2. Extraction Manometer / Timer Check */}
          <button
            type="button"
            onClick={() => {
              soundEngine.click();
              checkExtraction();
            }}
            className={`relative p-2 rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 transition active:scale-95 ${
              ws.extractionChecked
                ? 'bg-[#7A9E7E] text-white border-[#3E2723]'
                : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723] hover:bg-[#F3E7D3]'
            } ${guidedZone === 'espresso_check' ? goldGlow : ''}`}
            title="Sprawdź ekstrakcję przed wydaniem (czas, uzysk, smak)"
          >
            <motion.div
              animate={{ rotate: ws.extractionChecked ? 45 : -35 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16 }}
            >
              <Gauge className="w-4 h-4" />
            </motion.div>
            <span className="font-display font-bold text-[10px] leading-tight text-center">
              Test ekstr.
            </span>
            <span className="text-[9px] font-extrabold">
              {ws.extractionChecked ? '27s•36g OK' : 'czas/smak'}
            </span>
          </button>

          {/* 3. Brass Cash Register Bell (+4 zł) */}
          <div className="relative">
            <AnimatePresence>
              {cashFloaters.map((fid) => (
                <motion.div
                  key={fid}
                  initial={{ y: 0, opacity: 1, scale: 0.8 }}
                  animate={{ y: -38, opacity: 0, scale: 1.15 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8 }}
                  className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 z-30 px-2 py-0.5 rounded-full bg-[#E06D3B] text-white font-display font-bold text-xs border border-[#3E2723] shadow"
                >
                  +4 zł!
                </motion.div>
              ))}
            </AnimatePresence>

            <button
              type="button"
              onClick={handleCashBellClick}
              className={`w-full h-full p-2 rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 transition active:scale-95 ${
                ws.extraChargePln > 0
                  ? 'bg-[#E06D3B] text-white border-[#3E2723]'
                  : 'bg-[#F8E5B8] text-[#3E2723] border-[#3E2723] hover:bg-[#F2D591]'
              } ${guidedZone === 'cash_bell' ? goldGlow : ''}`}
              title="Dolicz dopłatę +4 zł (bezkofeinowe / duże americano)"
            >
              <Bell className="w-4 h-4" />
              <span className="font-display font-bold text-[10px] leading-none">
                +4 zł
              </span>
              <span className="text-[9px] font-black">
                {ws.extraChargePln > 0 ? `Suma: +${ws.extraChargePln} zł` : 'Dopłata'}
              </span>
            </button>

            {ws.extraChargePln > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  soundEngine.click();
                  resetExtraCharge();
                }}
                className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#3E2723] text-white text-[9px] font-bold flex items-center justify-center hover:bg-[#C84B5B]"
                title="Wyzeruj dopłatę"
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* Interactive Machine Bay: Left Wand + Center Group Head + Right Wand */}
        <div className="relative flex-1 bg-[#4A352F] rounded-2xl border-2 border-[#3E2723] p-2 flex flex-col justify-between overflow-hidden shadow-inner">
          {/* Quick Shot Selector Chrome Buttons on Group Head */}
          <div
            className={`flex items-center justify-center gap-1.5 z-10 rounded-xl p-1 ${
              guidedZone === 'espresso_group' ? goldGlow : ''
            }`}
          >
            {([1, 2, 3, 0] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => triggerBrewShot(n)}
                className={`px-2.5 py-1 rounded-lg font-display font-bold text-xs border transition active:scale-95 ${
                  ws.espressoShots === n && n > 0
                    ? 'bg-[#E06D3B] text-white border-[#FFFDF9] shadow'
                    : n === 0 && ws.espressoShots === 0
                    ? 'bg-[#3E2723] text-[#FFFDF9]/80 border-[#FFFDF9]/30'
                    : 'bg-[#FFFDF9] text-[#3E2723] border-[#3E2723] hover:bg-[#F3E7D3]'
                }`}
              >
                {n === 0 ? '0' : `${n}x`}
              </button>
            ))}
          </div>

          {/* Interactive SVG Bay: Left Wand | Portafilter | Right Wand */}
          <svg viewBox="0 0 260 155" className="w-full h-full max-h-[195px]" fill="none">
            {/* Back stainless steel splash plate */}
            <rect x="16" y="6" width="228" height="132" rx="8" fill="#5D443D" />

            {/* CLICKABLE LEFT STEAM WAND */}
            <g
              onClick={() => openWand('left')}
              className="cursor-pointer"
            >
              <circle
                cx="42"
                cy="18"
                r="11"
                fill={ws.steamWand === 'left' ? '#E06D3B' : '#90A4AE'}
                stroke="#241613"
                strokeWidth="2.5"
              />
              <path
                d="M 42 29 L 26 96 L 34 112"
                stroke={
                  guidedZone === 'left_wand'
                    ? '#F5B041'
                    : ws.steamWand === 'left'
                    ? '#E06D3B'
                    : '#CFD8DC'
                }
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Steam puff if active */}
              {ws.steamWand === 'left' && (
                <motion.circle
                  cx="34"
                  cy="122"
                  r="9"
                  fill="#FFFDF9"
                  opacity="0.6"
                  animate={{ scale: [0.8, 1.45, 0.9], opacity: [0.65, 0.15, 0.65] }}
                  transition={{ duration: 1.1, repeat: Infinity }}
                />
              )}
              <rect
                x="6"
                y="116"
                width="64"
                height="22"
                rx="6"
                fill={
                  guidedZone === 'left_wand'
                    ? '#F5B041'
                    : ws.steamWand === 'left'
                    ? '#E06D3B'
                    : '#FFFDF9'
                }
                stroke="#241613"
                strokeWidth="2"
              />
              <text
                x="38"
                y="130"
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="800"
                fill={ws.steamWand === 'left' && guidedZone !== 'left_wand' ? '#FFFDF9' : '#3E2723'}
              >
                Lewa dysza
              </text>
            </g>

            {/* CLICKABLE CENTER PORTAFILTER / GROUP HEAD */}
            <g onClick={handlePortafilterClick} className="cursor-pointer">
              <rect
                x="96"
                y="8"
                width="68"
                height="26"
                rx="5"
                fill="#B0BEC5"
                stroke="#241613"
                strokeWidth="2.6"
              />
              <rect
                x="106"
                y="34"
                width="48"
                height="20"
                rx="4"
                fill="#78909C"
                stroke="#241613"
                strokeWidth="2.6"
              />
              {/* Wooden portafilter handle */}
              <line
                x1="130"
                y1="44"
                x2="176"
                y2="54"
                stroke="#241613"
                strokeWidth="9"
                strokeLinecap="round"
              />
              <line
                x1="146"
                y1="47.5"
                x2="175"
                y2="53.8"
                stroke="#C68B59"
                strokeWidth="5.5"
                strokeLinecap="round"
              />

              {/* Spouts */}
              <path d="M 121 54 V 62 M 139 54 V 62" stroke="#CFD8DC" strokeWidth="4" />

              {/* Animated Espresso Stream */}
              {(brewingAnim || ws.espressoShots > 0) && (
                <g>
                  <motion.line
                    x1="121"
                    y1="62"
                    x2="121"
                    y2="124"
                    stroke="#3A1D12"
                    strokeWidth={brewingAnim ? 4.5 : 2.5}
                    strokeDasharray={brewingAnim ? 'none' : '4 4'}
                    animate={{ opacity: brewingAnim ? 1 : [0.45, 0.85, 0.45] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                  {ws.espressoShots >= 2 && (
                    <motion.line
                      x1="139"
                      y1="62"
                      x2="139"
                      y2="124"
                      stroke="#3A1D12"
                      strokeWidth={brewingAnim ? 4.5 : 2.5}
                      strokeDasharray={brewingAnim ? 'none' : '4 4'}
                      animate={{ opacity: brewingAnim ? 1 : [0.45, 0.85, 0.45] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    />
                  )}
                </g>
              )}

              {/* Shot count pill on drip tray */}
              <rect
                x="95"
                y="116"
                width="70"
                height="22"
                rx="6"
                fill={ws.espressoShots > 0 ? '#3E2723' : '#FFFDF9'}
                stroke="#241613"
                strokeWidth="2"
              />
              <text
                x="130"
                y="130"
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="800"
                fill={ws.espressoShots > 0 ? '#F5B041' : '#3E2723'}
              >
                {ws.espressoShots > 0 ? `${ws.espressoShots}x Espresso` : 'Kliknij kolbę'}
              </text>
            </g>

            {/* CLICKABLE RIGHT STEAM WAND */}
            <g
              onClick={() => openWand('right')}
              className="cursor-pointer"
            >
              <circle
                cx="218"
                cy="18"
                r="11"
                fill={ws.steamWand === 'right' ? '#7A9E7E' : '#90A4AE'}
                stroke="#241613"
                strokeWidth="2.5"
              />
              <path
                d="M 218 29 L 234 96 L 226 112"
                stroke={
                  guidedZone === 'right_wand'
                    ? '#F5B041'
                    : ws.steamWand === 'right'
                    ? '#7A9E7E'
                    : '#CFD8DC'
                }
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {ws.steamWand === 'right' && (
                <motion.circle
                  cx="226"
                  cy="122"
                  r="10"
                  fill={ws.heatUntilBubbling ? '#E06D3B' : '#FFFDF9'}
                  opacity="0.65"
                  animate={{ scale: [0.8, 1.5, 0.9], opacity: [0.7, 0.2, 0.7] }}
                  transition={{ duration: 0.95, repeat: Infinity }}
                />
              )}
              <rect
                x="186"
                y="116"
                width="68"
                height="22"
                rx="6"
                fill={
                  guidedZone === 'right_wand'
                    ? '#F5B041'
                    : ws.steamWand === 'right'
                    ? '#7A9E7E'
                    : '#FFFDF9'
                }
                stroke="#241613"
                strokeWidth="2"
              />
              <text
                x="220"
                y="130"
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="800"
                fill={ws.steamWand === 'right' && guidedZone !== 'right_wand' ? '#FFFDF9' : '#3E2723'}
              >
                Prawa dysza
              </text>
            </g>

            {/* Drip Tray Grill */}
            <rect
              x="12"
              y="142"
              width="236"
              height="9"
              rx="3"
              fill="#90A4AE"
              stroke="#241613"
              strokeWidth="2"
            />
          </svg>

          {/* Compact Status Strip for Active Steam Wand */}
          {ws.steamWand !== 'none' && (
            <div className="mt-1 px-2 py-1 rounded-lg bg-[#2C1B17]/85 text-[#FFFDF9] text-[10px] font-bold flex items-center justify-between">
              <span className="truncate">
                <Flame className="w-3 h-3 inline text-[#E06D3B] mr-1" />
                {ws.steamWand === 'right' ? 'Prawa dysza' : 'Lewa dysza'}
                {ws.steamWandLiquid !== 'none' ? ` • ${ws.steamWandLiquid}` : ''}
                {ws.heatUntilBubbling ? ' • bulgocze!' : ''}
              </span>
              <button
                type="button"
                onClick={() => {
                  soundEngine.click();
                  setSteamWand('none');
                  setSteamWandLiquid('none');
                  if (ws.heatUntilBubbling) toggleHeatUntilBubbling();
                }}
                className="text-[#F5B041] ml-1 font-extrabold hover:underline"
              >
                Wyłącz
              </button>
            </div>
          )}
        </div>
      </div>

      {/* FLOATING COMPACT STEAM WAND POPOVER right next to the machine */}
      <AnimatePresence>
        {wandPopoverSide && (
          <motion.div
            initial={{ opacity: 0, x: -16, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -12, scale: 0.94 }}
            className="absolute left-full top-8 ml-2 z-30 w-72 bg-[#FFFDF9] rounded-2xl border-3 border-2 border-[#3E2723] shadow-2xl p-3 space-y-2.5"
          >
            <div className="flex items-center justify-between border-b border-[#3E2723]/15 pb-1.5">
              <div className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-[#E06D3B]" />
                <span className="font-display font-bold text-sm text-[#3E2723]">
                  {wandPopoverSide === 'right' ? 'Prawa dysza pary' : 'Lewa dysza pary'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setWandPopoverSide(null)}
                className="p-1 rounded-lg hover:bg-[#F3E7D3]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Switch side quick pill */}
            <div className="flex gap-1.5">
              {(['left', 'right'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    soundEngine.steam(ws.heatUntilBubbling);
                    setSteamWand(s);
                    setWandPopoverSide(s);
                  }}
                  className={`flex-1 py-1 rounded-lg text-xs font-extrabold border transition ${
                    ws.steamWand === s
                      ? 'bg-[#3E2723] text-white border-[#3E2723]'
                      : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/35'
                  }`}
                >
                  {s === 'left' ? 'Lewa dysza' : 'Prawa dysza'}
                </button>
              ))}
            </div>

            {/* Seasonal Heated Liquids */}
            <div className="space-y-1">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#3E2723]/65">
                Grzanie w dzbanku na dyszy (Sezonowe):
              </div>
              {[
                { id: 'none', label: 'Brak (tylko para / mleko)', color: '#FFFDF9' },
                {
                  id: 'grzaniec_winny',
                  label: 'grzaniec winny (1/2 dzbanka)',
                  color: '#7B1E34',
                },
                {
                  id: 'sok_jablkowy',
                  label: 'sok jabłkowy (1/2 dzbanka)',
                  color: '#D48C2E',
                },
                {
                  id: 'orange_korzenny',
                  label: 'sok z pomarańczy (10ml) + przyprawy korzenne mix (1/2 łyżeczki)',
                  color: '#E67E22',
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    soundEngine.steam(ws.heatUntilBubbling);
                    setSteamWandLiquid(opt.id as WorkspaceState['steamWandLiquid']);
                    if (opt.id !== 'none') onTriggerPour(opt.color);
                  }}
                  className={`w-full p-1.5 rounded-xl text-left text-[11px] font-bold border flex items-center gap-2 transition ${
                    ws.steamWandLiquid === opt.id && opt.id !== 'none'
                      ? 'bg-[#3E2723] text-white border-[#3E2723]'
                      : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-[#3E2723] shrink-0"
                    style={{ backgroundColor: opt.color }}
                  />
                  <span className="leading-tight">{opt.label}</span>
                </button>
              ))}
            </div>

            {/* Heat until bubbling toggle */}
            <button
              type="button"
              onClick={() => {
                soundEngine.steam(!ws.heatUntilBubbling);
                toggleHeatUntilBubbling();
              }}
              className={`w-full py-2 px-2.5 rounded-xl text-xs font-extrabold border-2 flex items-center justify-center gap-1.5 transition ${
                ws.heatUntilBubbling
                  ? 'bg-[#C84B5B] text-white border-[#3E2723]'
                  : 'bg-[#F3E7D3] text-[#3E2723] border-[#3E2723] hover:bg-[#E6D2B5]'
              }`}
            >
              <Flame className="w-4 h-4" />
              Podgrzej aż zacznie bulgotać {ws.heatUntilBubbling ? '✓' : ''}
            </button>

            {/* Quick Milk Steaming shortcut right from wand too */}
            <div className="pt-1 border-t border-[#3E2723]/15 space-y-1">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#3E2723]/65">
                Lub spień mleko na dyszy:
              </div>
              <div className="flex flex-wrap gap-1">
                {[
                  { t: 'zwykle' as const, s: 'spienione_cappuccino' as const, l: 'Cappuccino' },
                  { t: 'zwykle' as const, s: 'flat_white' as const, l: 'Flat white' },
                  { t: 'zwykle' as const, s: 'latte' as const, l: 'Latte' },
                  { t: 'owsiane' as const, s: 'latte_art' as const, l: 'Owsiane (Art)' },
                ].map((m) => (
                  <button
                    key={m.l}
                    type="button"
                    onClick={() => {
                      soundEngine.steam(false);
                      setMilkType(m.t);
                      setMilkStyle(m.s);
                      onTriggerPour(m.t === 'owsiane' ? '#F3E5CE' : '#FFFBF2');
                    }}
                    className="px-2 py-1 rounded-lg bg-[#FBF6EE] hover:bg-[#F3E7D3] border border-[#3E2723]/40 text-[10px] font-extrabold"
                  >
                    {m.l}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setWandPopoverSide(null)}
              className="w-full py-1.5 rounded-xl bg-[#7A9E7E] text-white font-display font-bold text-xs border-2 border-[#3E2723] flex items-center justify-center gap-1"
            >
              <Check className="w-3.5 h-3.5" /> Gotowe
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
