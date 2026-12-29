import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Home,
  MapPin,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  CheckCircle,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import {
  getGlobalRuleById,
  getPrepById,
  getRecipeById,
  guestsCatalog,
} from '../../data/catalog';
import { getNextGuidedHint } from '../../engine/hintEngine';
import { GuestAvatar } from '../../theme/AssetRenderer';
import { PrepRuleWorkbench } from '../stations/PrepRuleWorkbench';
import {
  AnimatedBarMatDrink,
  type PourAnimationEvent,
} from '../bar/AnimatedBarMatDrink';
import { VesselShelfPopover } from '../bar/VesselShelfPopover';
import { EspressoMachineZone } from '../bar/EspressoMachineZone';
import { ColdBarRightZone } from '../bar/ColdBarRightZone';
import {
  CountertopStationModals,
  type ActiveStationModal,
} from '../bar/CountertopStationModals';
import { BottomServiceTray } from '../bar/BottomServiceTray';
import { soundEngine, useSoundEnabled } from '../../utils/soundEngine';

export const OrderPlayScreen: React.FC = () => {
  const activeOrder = useGameStore((s) => s.activeOrder);
  const mode = useGameStore((s) => s.mode);
  const location = useGameStore((s) => s.location);
  const setLocation = useGameStore((s) => s.setLocation);
  const hintsEnabledInLearn = useGameStore((s) => s.hintsEnabledInLearn);
  const examIndex = useGameStore((s) => s.examIndex);
  const examQueue = useGameStore((s) => s.examQueue);
  const ws = useGameStore((s) => s.workspace);

  const openManual = useGameStore((s) => s.openManual);
  const returnToMenu = useGameStore((s) => s.returnToMenu);
  const submitCurrentOrder = useGameStore((s) => s.submitCurrentOrder);
  const resetWorkspace = useGameStore((s) => s.resetWorkspace);

  const [soundOn, toggleSound] = useSoundEnabled();
  const [vesselShelfOpen, setVesselShelfOpen] = useState(false);
  const [stationModal, setStationModal] = useState<ActiveStationModal>(null);
  const [pourEvent, setPourEvent] = useState<PourAnimationEvent | null>(null);

  if (!activeOrder) return null;

  const guest =
    guestsCatalog.find((g) => g.id === activeOrder.guestId) ?? guestsCatalog[0];

  const recipe =
    activeOrder.kind === 'recipe' ? getRecipeById(activeOrder.targetId) : undefined;
  const prep =
    activeOrder.kind === 'prep' ? getPrepById(activeOrder.targetId) : undefined;
  const rule =
    activeOrder.kind === 'rule' ? getGlobalRuleById(activeOrder.targetId) : undefined;

  const targetDisplayName =
    recipe?.name ?? prep?.name ?? rule?.title ?? activeOrder.targetId;

  const templateIdx = activeOrder.orderUid.charCodeAt(0) % guest.orderTemplates.length;
  const speechLine =
    activeOrder.kind === 'recipe'
      ? guest.orderTemplates[templateIdx]
          .replace('{drink}', targetDisplayName)
          .replace('{decaf}', activeOrder.isDecafOrder ? ' (bezkofeinowe)' : '')
      : activeOrder.kind === 'prep'
      ? `Przygotujmy na zapleczu: ${targetDisplayName}`
      : `Sprawdźmy znajomość zasady: ${targetDisplayName}`;

  const showGuidedHints = mode === 'learn' && hintsEnabledInLearn;
  const guidedHint = showGuidedHints
    ? getNextGuidedHint(activeOrder, ws, location)
    : null;

  const triggerPour = (color: string) => {
    const id = Date.now() + Math.random();
    setPourEvent({ id, color });
    setTimeout(() => {
      setPourEvent((curr) => (curr?.id === id ? null : curr));
    }, 620);
  };

  const handleServeOrder = () => {
    soundEngine.serviceBell();
    submitCurrentOrder();
    setTimeout(() => {
      const res = useGameStore.getState().lastValidation;
      if (!res) return;
      if (res.scorePercent === 100) {
        soundEngine.successChord();
      } else {
        soundEngine.mistake();
      }
    }, 200);
  };

  const goldGlow =
    'ring-4 ring-[#F5B041] shadow-[0_0_20px_rgba(245,176,65,0.95)] animate-pulse';

  // Non-recipe mode (5 Preps & 3 Global Rules Workbench)
  if (activeOrder.kind !== 'recipe') {
    return (
      <div className="h-full w-full flex flex-col bg-[#FBF6EE] overflow-hidden">
        <header className="bg-[#F3E7D3] border-b-2 border-[#3E2723] px-4 py-2.5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <GuestAvatar guestId={guest.id} className="w-11 h-11 shrink-0" />
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#E06D3B]">
                {activeOrder.kind === 'prep' ? 'Prepy & Procedury' : 'Zasady Ogólne'}
              </span>
              <h2 className="font-display font-bold text-sm sm:text-base text-[#3E2723]">
                {targetDisplayName}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleSound()}
              className="p-2 rounded-xl bg-[#FFFDF9] border-2 border-[#3E2723]"
              title={soundOn ? 'Wycisz dźwięk' : 'Włącz dźwięk'}
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            {mode !== 'exam' && (
              <button
                type="button"
                onClick={openManual}
                className="px-3 py-1.5 rounded-xl bg-[#C68B59] text-white font-display font-bold text-xs border-2 border-[#3E2723] flex items-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5" /> Manual
              </button>
            )}
            <button
              type="button"
              onClick={returnToMenu}
              className="px-3 py-1.5 rounded-xl bg-[#FFFDF9] text-[#3E2723] font-display font-bold text-xs border-2 border-[#3E2723] flex items-center gap-1"
            >
              <Home className="w-3.5 h-3.5" /> Menu
            </button>
          </div>
        </header>

        <div className="flex-1 p-3 overflow-hidden">
          <PrepRuleWorkbench order={activeOrder} />
        </div>

        <footer className="bg-[#F3E7D3] border-t-2 border-[#3E2723] px-4 py-2.5 flex justify-between items-center shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.click();
              resetWorkspace();
            }}
            className="px-3.5 py-2 rounded-xl bg-[#FFFDF9] border-2 border-[#3E2723] font-display font-bold text-xs flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" /> Wyczyść odpowiedzi
          </button>
          <button
            type="button"
            onClick={handleServeOrder}
            className="px-6 py-2 rounded-xl bg-[#7A9E7E] hover:bg-[#66896A] text-white font-display font-bold text-sm border-2 border-[#3E2723] shadow flex items-center gap-2"
          >
            <CheckCircle className="w-4 h-4" /> Sprawdź wykonanie
          </button>
        </footer>
      </div>
    );
  }

  // ========================================================================
  // MAIN 2D TACTILE CAFE BAR SCENE (All 46 Drink Recipes)
  // ========================================================================
  return (
    <div className="relative h-full w-full flex flex-col overflow-hidden select-none bg-[#5A3E33]">
      {/* COZY 2D ILLUSTRATED CAFE WALL BACKDROP */}
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-90"
      >
        <defs>
          <linearGradient id="cafe_wall_grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6D4B3D" />
            <stop offset="68%" stopColor="#8A624E" />
            <stop offset="100%" stopColor="#4E3328" />
          </linearGradient>
          <radialGradient id="lamp_glow" cx="50%" cy="22%" r="40%">
            <stop offset="0%" stopColor="#FFE5A3" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FFE5A3" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1600" height="900" fill="url(#cafe_wall_grad)" />
        <circle cx="460" cy="210" r="340" fill="url(#lamp_glow)" />
        <circle cx="1140" cy="210" r="340" fill="url(#lamp_glow)" />

        {/* Subtle warm brick/tile lines */}
        <g stroke="#3E2723" strokeOpacity="0.18" strokeWidth="2">
          <line x1="0" y1="180" x2="1600" y2="180" />
          <line x1="0" y1="280" x2="1600" y2="280" />
          <line x1="0" y1="380" x2="1600" y2="380" />
          <line x1="0" y1="480" x2="1600" y2="480" />
        </g>

        {/* Wooden Countertop Surface across lower scene */}
        <rect
          x="0"
          y="615"
          width="1600"
          height="285"
          fill="#C68B59"
          stroke="#3E2723"
          strokeWidth="5"
        />
        <line x1="0" y1="640" x2="1600" y2="640" stroke="#A66D3F" strokeWidth="3" />
      </svg>

      {/* ================================================================== */}
      {/* COMPACT GAME TOP BAR: Guest + Hanging Ticket | Guided Step | Icons */}
      {/* ================================================================== */}
      <header className="relative z-20 px-3 py-1.5 bg-[#3E2723]/92 border-b-2 border-[#241613] flex items-center justify-between gap-2 shrink-0">
        {/* Left: Animated Guest + Compact Hanging Paper Ticket */}
        <div className="flex items-center gap-2.5 min-w-0">
          <motion.div
            key={activeOrder.orderUid}
            initial={{ y: 18, opacity: 0 }}
            animate={{ y: [0, -2, 0], opacity: 1 }}
            transition={{
              y: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
              opacity: { duration: 0.25 },
            }}
            className="shrink-0"
          >
            <GuestAvatar guestId={guest.id} className="w-12 h-12" />
          </motion.div>

          {/* Speech Bubble */}
          <div className="hidden xl:block max-w-[250px] bg-[#FFFDF9] rounded-2xl rounded-bl-sm border-2 border-[#3E2723] px-2.5 py-1 shadow-sm">
            <div className="text-[10px] font-extrabold text-[#C68B59] leading-none">
              {guest.name} ({guest.role})
            </div>
            <div className="text-[11px] font-bold text-[#3E2723] leading-tight line-clamp-2 mt-0.5">
              „{speechLine}”
            </div>
          </div>

          {/* Hanging Paper Order Ticket (no duplicate buttons!) */}
          <motion.div
            key={`ticket_${activeOrder.orderUid}`}
            initial={{ rotate: -4, y: -12, opacity: 0 }}
            animate={{ rotate: 0, y: 0, opacity: 1 }}
            className="bg-[#FFFDF9] rounded-xl border-2 border-[#3E2723] px-3 py-1 shadow-md flex items-center gap-2"
          >
            <div>
              <div className="text-[9px] font-black uppercase tracking-wider text-[#3E2723]/60">
                {mode === 'exam'
                  ? `ZMIANA ${examIndex + 1}/${examQueue.length}`
                  : mode === 'mistakes'
                  ? 'POPRAWA BŁĘDÓW'
                  : 'ZAMÓWIENIE'}
              </div>
              <div className="font-display font-bold text-xs sm:text-sm text-[#3E2723] leading-tight">
                {targetDisplayName}
              </div>
            </div>

            {activeOrder.isDecafOrder && (
              <span className="px-2 py-0.5 rounded-md bg-[#C84B5B] text-white text-[10px] font-black uppercase">
                DECAF
              </span>
            )}
            {activeOrder.moccamasterRequestedBatch && (
              <span className="px-2 py-0.5 rounded-md bg-[#C68B59] text-white text-[10px] font-black">
                {activeOrder.moccamasterRequestedBatch}
              </span>
            )}
          </motion.div>
        </div>

        {/* Center: Guided Learn Step Pill (ONLY in Learn mode with hints ON) */}
        <AnimatePresence mode="wait">
          {guidedHint && (
            <motion.div
              key={guidedHint.text}
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 8, opacity: 0 }}
              className={`px-3.5 py-1.5 rounded-2xl border-2 border-[#3E2723] shadow-lg flex items-center gap-2 max-w-[430px] ${
                guidedHint.isReadyToServe
                  ? 'bg-[#7A9E7E] text-white'
                  : 'bg-[#FFE599] text-[#3E2723]'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0 text-[#E06D3B]" />
              <span className="text-xs font-extrabold leading-tight line-clamp-2">
                {guidedHint.text}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Right: Location + Sound + Reset + Manual + Menu */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={mode === 'exam'}
            onClick={() => {
              soundEngine.click();
              setLocation(location === 'lokal_a' ? 'lokal_b' : 'lokal_a');
            }}
            className="px-2.5 py-1.5 rounded-xl bg-[#FBF6EE] border-2 border-[#3E2723] text-xs font-extrabold text-[#3E2723] flex items-center gap-1"
            title={
              mode === 'exam'
                ? 'Lokalizacja zablokowana na czas egzaminu'
                : 'Kliknij, aby zmienić lokalizację'
            }
          >
            <MapPin className="w-3.5 h-3.5 text-[#E06D3B]" />
            {location === 'lokal_a' ? 'Lokal A' : 'Lokal B'}
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !soundOn;
              toggleSound();
              if (next) soundEngine.click();
            }}
            className="p-1.5 rounded-xl bg-[#FBF6EE] hover:bg-[#F3E7D3] border-2 border-[#3E2723] text-[#3E2723]"
            title={soundOn ? 'Wyłącz dźwięki' : 'Włącz dźwięki'}
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-[#C84B5B]" />}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.click();
              resetWorkspace();
            }}
            className="p-1.5 rounded-xl bg-[#FBF6EE] hover:bg-[#F3E7D3] border-2 border-[#3E2723] text-[#3E2723]"
            title="Wyczyść blat i zacznij napój od nowa"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {mode !== 'exam' && (
            <button
              type="button"
              onClick={() => {
                soundEngine.click();
                openManual();
              }}
              className="px-2.5 py-1.5 rounded-xl bg-[#C68B59] hover:bg-[#B47947] text-white font-display font-bold text-xs border-2 border-[#241613] flex items-center gap-1"
            >
              <BookOpen className="w-3.5 h-3.5" /> Manual
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              soundEngine.click();
              returnToMenu();
            }}
            className="px-2.5 py-1.5 rounded-xl bg-[#FBF6EE] hover:bg-[#E06D3B] hover:text-white text-[#3E2723] font-display font-bold text-xs border-2 border-[#3E2723] flex items-center gap-1 transition"
          >
            <Home className="w-3.5 h-3.5" /> Menu
          </button>
        </div>
      </header>

      {/* ================================================================== */}
      {/* MAIN 3-COLUMN 2D BAR WORKSPACE                                     */}
      {/* ================================================================== */}
      <main className="relative z-10 flex-1 min-h-0 grid grid-cols-12 gap-3 px-3 pt-2 pb-1.5 overflow-hidden">
        {/* LEFT COLUMN (4 cols ~32%): Large Interactive SVG Espresso Machine */}
        <section className="col-span-4 h-full min-h-0 flex flex-col justify-end">
          <EspressoMachineZone
            guidedZone={guidedHint?.zone}
            onTriggerPour={triggerPour}
          />
        </section>

        {/* CENTER COLUMN (4 cols ~34%): Shelf & Station Tools Row + Hero Drink on Bar Mat */}
        <section className="col-span-4 h-full min-h-0 flex flex-col justify-between items-center">
          {/* Top Shelf & Countertop Station Objects */}
          <div className="w-full grid grid-cols-4 gap-1.5 shrink-0">
            {/* 1. Półka Naczyń */}
            <button
              type="button"
              onClick={() => {
                soundEngine.glassClink();
                setVesselShelfOpen(true);
              }}
              className={`bg-[#FFFDF9]/95 hover:bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-1.5 flex flex-col items-center justify-center shadow-md transition active:scale-95 ${
                guidedHint?.zone === 'vessel_shelf' ? goldGlow : ''
              }`}
            >
              <svg viewBox="0 0 40 28" className="w-8 h-6" fill="none">
                <rect x="6" y="6" width="11" height="15" rx="2" fill="#6FA3C7" stroke="#3E2723" strokeWidth="2" />
                <rect x="21" y="4" width="12" height="17" rx="2" fill="#E4F2F7" stroke="#3E2723" strokeWidth="2" />
                <line x1="3" y1="23" x2="37" y2="23" stroke="#8C5832" strokeWidth="3" strokeLinecap="round" />
              </svg>
              <span className="font-display font-bold text-[10px] text-[#3E2723] leading-tight">
                Naczynia
              </span>
            </button>

            {/* 2. Stacja Alternatyw */}
            <button
              type="button"
              onClick={() => {
                soundEngine.click();
                setStationModal('alternatywy');
              }}
              className={`bg-[#FFFDF9]/95 hover:bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-1.5 flex flex-col items-center justify-center shadow-md transition active:scale-95 ${
                guidedHint?.zone === 'alternatywy_tool' ? goldGlow : ''
              }`}
            >
              <svg viewBox="0 0 40 28" className="w-8 h-6" fill="none">
                <polygon points="9,4 31,4 24,15 30,25 10,25 16,15" fill="#E4F2F7" stroke="#3E2723" strokeWidth="2" />
                <rect x="14" y="13" width="12" height="4" fill="#C68B59" />
              </svg>
              <span className="font-display font-bold text-[10px] text-[#3E2723] leading-tight truncate max-w-full">
                {ws.brewer !== 'none' ? ws.brewer : 'Alternatywy'}
              </span>
            </button>

            {/* 3. Czajnik & Herbaty */}
            <button
              type="button"
              onClick={() => {
                soundEngine.click();
                setStationModal('kettle');
              }}
              className={`bg-[#FFFDF9]/95 hover:bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-1.5 flex flex-col items-center justify-center shadow-md transition active:scale-95 ${
                guidedHint?.zone === 'kettle_tool' ? goldGlow : ''
              }`}
            >
              <svg viewBox="0 0 40 28" className="w-8 h-6" fill="none">
                <path d="M 12 20 C 5 20, 7 8, 3 8" stroke="#3E2723" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M 13 8 H 29 L 31 24 H 11 Z" fill="#E06D3B" stroke="#3E2723" strokeWidth="2" />
                <path d="M 30 11 C 36 11, 36 21, 30 21" stroke="#3E2723" strokeWidth="2" />
              </svg>
              <span className="font-display font-bold text-[10px] text-[#3E2723] leading-tight">
                {ws.kettleTemp !== 'none' ? `${ws.kettleTemp}°C` : 'Czajnik'}
              </span>
            </button>

            {/* 4. Stacja Shakera */}
            <button
              type="button"
              onClick={() => {
                soundEngine.click();
                setStationModal('shaker');
              }}
              className={`bg-[#FFFDF9]/95 hover:bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-1.5 flex flex-col items-center justify-center shadow-md transition active:scale-95 ${
                guidedHint?.zone === 'shaker_tool' ? goldGlow : ''
              }`}
            >
              <svg viewBox="0 0 40 28" className="w-8 h-6" fill="none">
                <polygon points="13,10 27,10 25,25 15,25" fill="#CFD8DC" stroke="#3E2723" strokeWidth="2" />
                <path d="M 14 10 L 17 4 H 23 L 26 10 Z" fill="#90A4AE" stroke="#3E2723" strokeWidth="1.8" />
              </svg>
              <span className="font-display font-bold text-[10px] text-[#3E2723] leading-tight">
                {ws.shakerSteps.length > 0 ? `Shaker (${ws.shakerSteps.length})` : 'Shaker'}
              </span>
            </button>
          </div>

          {/* CENTER HERO: LARGE ANIMATED DRINK ON BAR MAT */}
          <div className="flex-1 min-h-0 w-full flex items-end justify-center pb-1">
            <AnimatedBarMatDrink
              ws={ws}
              pourEvent={pourEvent}
              highlightVesselMat={guidedHint?.zone === 'vessel_shelf'}
              onOpenVesselShelf={() => {
                soundEngine.glassClink();
                setVesselShelfOpen(true);
              }}
            />
          </div>
        </section>

        {/* RIGHT COLUMN (4 cols ~34%): Ice Bucket, Tray, Milk/Matcha & Bottle Rack */}
        <section className="col-span-4 h-full min-h-0 flex flex-col justify-end">
          <ColdBarRightZone
            guidedZone={guidedHint?.zone}
            guidedSubTarget={guidedHint?.subTarget}
            onTriggerPour={triggerPour}
          />
        </section>
      </main>

      {/* ================================================================== */}
      {/* BOTTOM WOODEN SERVICE TRAY + BELL "WYDAJ ZAMÓWIENIE"               */}
      {/* ================================================================== */}
      <BottomServiceTray
        guidedZone={guidedHint?.zone}
        onServeOrder={handleServeOrder}
      />

      {/* OVERLAY POPOVERS (Vessel Shelf & Countertop Tools) */}
      <VesselShelfPopover
        isOpen={vesselShelfOpen}
        onClose={() => setVesselShelfOpen(false)}
        highlightedVesselId={
          guidedHint?.zone === 'vessel_shelf' ? guidedHint.subTarget : undefined
        }
      />

      <CountertopStationModals
        activeModal={stationModal}
        onClose={() => setStationModal(null)}
        onTriggerPour={triggerPour}
      />
    </div>
  );
};
