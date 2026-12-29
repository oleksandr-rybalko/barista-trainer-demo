import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, RotateCcw, RefreshCw, Check, Minus, Plus } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { soundEngine } from '../../utils/soundEngine';
import type { ShakerStepId, WorkspaceState } from '../../data/types';

export type ActiveStationModal = 'alternatywy' | 'kettle' | 'shaker' | null;

interface CountertopStationModalsProps {
  activeModal: ActiveStationModal;
  onClose: () => void;
  onTriggerPour: (color: string) => void;
}

const BREWERS: { id: WorkspaceState['brewer']; label: string }[] = [
  { id: 'AeroPress', label: 'AeroPress' },
  { id: 'Chemex', label: 'Chemex' },
  { id: 'Moccamaster', label: 'Moccamaster' },
  { id: 'Drip', label: 'Drip (V60)' },
  { id: 'frenchpress', label: 'frenchpress' },
  { id: 'phin (zaparzacz)', label: 'phin (zaparzacz)' },
];

const DOSE_PRESETS = [11, 12, 16, 16.5, 22, 27.5, 55];
const POUR_TARGETS = [30, 50, 60, 120, 200, 300, 400, 500];

export const CountertopStationModals: React.FC<CountertopStationModalsProps> = ({
  activeModal,
  onClose,
  onTriggerPour,
}) => {
  const ws = useGameStore((s) => s.workspace);
  const location = useGameStore((s) => s.location);

  // Alternatywy actions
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

  // Kettle actions
  const setKettleTemp = useGameStore((s) => s.setKettleTemp);
  const setTeaDose = useGameStore((s) => s.setTeaDose);
  const setTeaMethod = useGameStore((s) => s.setTeaMethod);
  const setTeaTiming = useGameStore((s) => s.setTeaTiming);
  const setKettleWaterVolume = useGameStore((s) => s.setKettleWaterVolume);

  // Shaker actions
  const setShakerIce = useGameStore((s) => s.setShakerIce);
  const appendShakerStep = useGameStore((s) => s.appendShakerStep);
  const clearShakerSteps = useGameStore((s) => s.clearShakerSteps);

  const [shakeAnimKey, setShakeAnimKey] = useState(0);
  const [stirSpin, setStirSpin] = useState(0);

  if (!activeModal) return null;

  const currentScaleWeight =
    ws.poursLog.length > 0
      ? ws.poursLog[ws.poursLog.length - 1].targetG ??
        ws.poursLog[ws.poursLog.length - 1].waterLabel ??
        0
      : 0;

  // Dial angle for grinder knob
  const dialAngle =
    ws.grinder === 'Comandante'
      ? (ws.grindValue - 15) * 11
      : ws.grinder === 'EK'
      ? (ws.grindValue - 6) * 24
      : 0;

  return (
    <div
      className="absolute inset-0 z-40 bg-[#2C1B17]/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 14 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[86vh] bg-[#FBF6EE] rounded-3xl border-4 border-[#3E2723] shadow-2xl overflow-hidden flex flex-col"
      >
        {/* ============================================================ */}
        {/* 1. ALTERNATYWY, MŁYNKI & WAGA                                */}
        {/* ============================================================ */}
        {activeModal === 'alternatywy' && (
          <>
            <div className="bg-[#C68B59] border-b-2 border-[#3E2723] px-5 py-3 flex items-center justify-between shrink-0">
              <span className="font-display font-bold text-lg text-[#FFFDF9]">
                Stacja Alternatyw, Młynki & Waga Barmańska
              </span>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl bg-[#FFFDF9] hover:bg-[#C84B5B] hover:text-white border-2 border-[#3E2723]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto cafe-scroll space-y-3">
              {/* Brewers Visual Strip */}
              <div className="grid grid-cols-6 gap-2">
                {BREWERS.map((b) => {
                  const active = ws.brewer === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        soundEngine.glassClink();
                        setBrewer(active ? 'none' : b.id);
                      }}
                      className={`p-2 rounded-2xl border-2 flex flex-col items-center gap-1 transition ${
                        active
                          ? 'bg-[#3E2723] text-[#FFFDF9] border-[#3E2723] shadow-md scale-105'
                          : 'bg-[#FFFDF9] text-[#3E2723] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                      }`}
                    >
                      <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
                        {b.id === 'Chemex' && (
                          <polygon
                            points="9,6 27,6 20,18 28,31 8,31 16,18"
                            fill="#E4F2F7"
                            stroke="currentColor"
                            strokeWidth="2.2"
                          />
                        )}
                        {b.id === 'AeroPress' && (
                          <>
                            <rect x="12" y="5" width="12" height="12" fill="#90A4AE" stroke="currentColor" strokeWidth="2" />
                            <rect x="10" y="17" width="16" height="14" fill="#607D8B" stroke="currentColor" strokeWidth="2" />
                          </>
                        )}
                        {b.id === 'Drip' && (
                          <polygon
                            points="7,8 29,8 21,26 15,26"
                            fill="#FFFDF9"
                            stroke="currentColor"
                            strokeWidth="2.2"
                          />
                        )}
                        {b.id === 'Moccamaster' && (
                          <>
                            <rect x="7" y="6" width="9" height="24" fill="#B0BEC5" stroke="currentColor" strokeWidth="2" />
                            <rect x="18" y="16" width="11" height="14" fill="#E4F2F7" stroke="currentColor" strokeWidth="2" />
                          </>
                        )}
                        {b.id === 'frenchpress' && (
                          <>
                            <rect x="10" y="9" width="16" height="22" rx="2" fill="#E4F2F7" stroke="currentColor" strokeWidth="2" />
                            <line x1="18" y1="4" x2="18" y2="20" stroke="currentColor" strokeWidth="2.2" />
                          </>
                        )}
                        {b.id === 'phin (zaparzacz)' && (
                          <>
                            <rect x="9" y="10" width="18" height="16" rx="2" fill="#CFD8DC" stroke="currentColor" strokeWidth="2" />
                            <line x1="5" y1="26" x2="31" y2="26" stroke="currentColor" strokeWidth="2.6" />
                          </>
                        )}
                      </svg>
                      <span className="text-[10.5px] font-extrabold text-center leading-tight">
                        {b.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Grinder Dial + Coffee Weight Scoops */}
              <div className="grid grid-cols-12 gap-3">
                {/* Tactile Grinder Dial (7 cols) */}
                <div className="col-span-7 bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-3 flex items-center gap-3">
                  {/* Rotating Dial SVG */}
                  <div className="flex flex-col items-center shrink-0">
                    <motion.svg
                      viewBox="0 0 72 72"
                      className="w-16 h-16"
                      animate={{ rotate: dialAngle }}
                      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                    >
                      <circle cx="36" cy="36" r="30" fill="#4A352F" stroke="#241613" strokeWidth="3" />
                      <circle cx="36" cy="36" r="22" fill="#C68B59" stroke="#241613" strokeWidth="2" />
                      <line x1="36" y1="8" x2="36" y2="20" stroke="#FFFDF9" strokeWidth="3.5" strokeLinecap="round" />
                    </motion.svg>
                    <span className="mt-1 px-2.5 py-0.5 rounded-full bg-[#3E2723] text-[#F5B041] font-display font-bold text-xs">
                      {ws.grinder === 'none'
                        ? 'Brak'
                        : `${ws.grinder}: ${String(ws.grindValue).replace('.', ',')}`}
                    </span>
                  </div>

                  <div className="flex-1 space-y-2">
                    <div className="flex gap-1.5">
                      {(['Comandante', 'EK', 'none'] as const).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => {
                            soundEngine.click();
                            setGrinder(g);
                          }}
                          className={`flex-1 py-1 rounded-xl text-xs font-extrabold border-2 transition ${
                            ws.grinder === g && g !== 'none'
                              ? 'bg-[#E06D3B] text-white border-[#3E2723]'
                              : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/35'
                          }`}
                        >
                          {g === 'none' ? 'Wyłącz' : g}
                        </button>
                      ))}
                    </div>

                    {ws.grinder !== 'none' && (
                      <>
                        <input
                          type="range"
                          min={ws.grinder === 'Comandante' ? 15 : 6}
                          max={ws.grinder === 'Comandante' ? 40 : 18}
                          step={ws.grinder === 'Comandante' ? 1 : 0.1}
                          value={ws.grindValue}
                          onChange={(e) => {
                            soundEngine.click();
                            setGrindValue(parseFloat(e.target.value));
                          }}
                          className="w-full accent-[#E06D3B]"
                        />
                        <div className="flex justify-between gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.click();
                              setGrindValue(ws.grindValue - 1);
                            }}
                            className="px-2 py-0.5 rounded-lg bg-[#FBF6EE] border border-[#3E2723] text-xs font-bold"
                          >
                            -1
                          </button>
                          {ws.grinder === 'EK' && (
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.click();
                                setGrindValue(ws.grindValue - 0.1);
                              }}
                              className="px-2 py-0.5 rounded-lg bg-[#FBF6EE] border border-[#3E2723] text-xs font-bold"
                            >
                              -0,1
                            </button>
                          )}
                          {ws.grinder === 'EK' && (
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.click();
                                setGrindValue(ws.grindValue + 0.1);
                              }}
                              className="px-2 py-0.5 rounded-lg bg-[#FBF6EE] border border-[#3E2723] text-xs font-bold"
                            >
                              +0,1
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.click();
                              setGrindValue(ws.grindValue + 1);
                            }}
                            className="px-2 py-0.5 rounded-lg bg-[#FBF6EE] border border-[#3E2723] text-xs font-bold"
                          >
                            +1
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Coffee / Cascara Dose Weight (5 cols) */}
                <div className="col-span-5 bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-3 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-xs">Doza kawy / cascary:</span>
                    <span className="px-2 py-0.5 rounded-lg bg-[#3E2723] text-[#FFFDF9] font-black text-xs">
                      {String(ws.coffeeDoseG).replace('.', ',')} g
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1 my-1.5">
                    {DOSE_PRESETS.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          soundEngine.click();
                          setCoffeeDoseG(g);
                        }}
                        className={`px-2 py-1 rounded-lg text-xs font-extrabold border transition ${
                          Math.abs(ws.coffeeDoseG - g) < 0.01
                            ? 'bg-[#C68B59] text-white border-[#3E2723]'
                            : 'bg-[#FBF6EE] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                        }`}
                      >
                        {String(g).replace('.', ',')}g
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => setCoffeeDoseG(0)}
                      className="px-2 py-0.5 rounded-lg bg-[#FBF6EE] border border-[#3E2723]/40 text-[11px] font-bold"
                    >
                      0g
                    </button>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setCoffeeDoseG(ws.coffeeDoseG - 0.5)}
                        className="p-1 rounded-lg bg-[#FBF6EE] border border-[#3E2723]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCoffeeDoseG(ws.coffeeDoseG + 0.5)}
                        className="p-1 rounded-lg bg-[#FBF6EE] border border-[#3E2723]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Digital Barista Scale & Pour Steps */}
              <div className="bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="px-3.5 py-1.5 rounded-xl bg-[#241613] text-[#7CFC9A] font-mono font-black text-base border-2 border-[#3E2723] shadow-inner min-w-[115px] text-center">
                    {typeof currentScaleWeight === 'number'
                      ? `${currentScaleWeight} g`
                      : currentScaleWeight}
                  </div>

                  <div className="flex-1 text-xs font-extrabold text-[#3E2723] truncate">
                    {ws.poursLog.length === 0
                      ? 'Waga gotowa — dodawaj zalania po kolei'
                      : ws.poursLog
                          .map(
                            (p) =>
                              `${p.targetG ? `${p.targetG}g` : p.waterLabel}${
                                p.stir ? ' 🌀' : ''
                              }`
                          )
                          .join(' → ')}
                  </div>

                  {ws.poursLog.length > 0 && (
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={popPourStep}
                        className="px-2 py-1 rounded-lg bg-[#F3E7D3] border border-[#3E2723] text-[11px] font-bold"
                      >
                        Cofnij
                      </button>
                      <button
                        type="button"
                        onClick={clearPours}
                        className="px-2 py-1 rounded-lg bg-[#C84B5B] text-white border border-[#3E2723] text-[11px] font-bold"
                      >
                        Reset
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5 items-center">
                  {POUR_TARGETS.map((targetG) => (
                    <button
                      key={targetG}
                      type="button"
                      onClick={() => {
                        soundEngine.pour();
                        addPourStep({ targetG });
                        onTriggerPour('#6F3B23');
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-[#FBF6EE] hover:bg-[#F3E7D3] active:scale-95 border-2 border-[#3E2723] text-xs font-extrabold"
                    >
                      +{targetG}g
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.pour();
                      addPourStep({ waterLabel: 'do pełna' });
                      onTriggerPour('#6F3B23');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#FBF6EE] hover:bg-[#F3E7D3] border-2 border-[#3E2723] text-xs font-extrabold"
                  >
                    do pełna
                  </button>

                  {/* Swirling Zamieszaj Button */}
                  <button
                    type="button"
                    disabled={ws.poursLog.length === 0}
                    onClick={() => {
                      soundEngine.whisk();
                      setStirSpin((s) => s + 360);
                      toggleStirOnLastPour();
                    }}
                    className={`ml-auto px-3.5 py-1.5 rounded-xl text-xs font-extrabold border-2 flex items-center gap-1.5 transition disabled:opacity-40 ${
                      ws.poursLog.length > 0 && ws.poursLog[ws.poursLog.length - 1].stir
                        ? 'bg-[#7A9E7E] text-white border-[#3E2723]'
                        : 'bg-[#F3E7D3] text-[#3E2723] border-[#3E2723]'
                    }`}
                  >
                    <motion.span animate={{ rotate: stirSpin }} transition={{ duration: 0.45 }}>
                      <RefreshCw className="w-3.5 h-3.5 block" />
                    </motion.span>
                    Zamieszaj
                  </button>
                </div>

                {/* AeroPress Timer & Moccamaster Batch */}
                <div className="grid grid-cols-2 gap-2.5 pt-1 border-t border-[#3E2723]/15">
                  <div className="flex items-center justify-between bg-[#FBF6EE] px-3 py-1.5 rounded-xl border border-[#3E2723]/30">
                    <span className="text-xs font-extrabold">AeroPress:</span>
                    <div className="flex gap-1">
                      {[10, 15, 30].map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => {
                            soundEngine.click();
                            setAeropressPressSec(ws.aeropressPressSec === sec ? null : sec);
                          }}
                          className={`px-2 py-0.5 rounded-lg text-xs font-extrabold border ${
                            ws.aeropressPressSec === sec
                              ? 'bg-[#3E2723] text-white border-[#3E2723]'
                              : 'bg-white border-[#3E2723]/35'
                          }`}
                        >
                          {sec} sek.
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between bg-[#FBF6EE] px-3 py-1.5 rounded-xl border border-[#3E2723]/30 gap-1">
                    <span className="text-xs font-extrabold">Moccamaster:</span>
                    <div className="flex gap-1 flex-wrap">
                      {(['0,5 litra', '1 litr'] as const).map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => {
                            soundEngine.pour();
                            setMoccamasterBatch(ws.moccamasterBatch === b ? 'none' : b);
                            onTriggerPour('#6F3B23');
                          }}
                          className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold border ${
                            ws.moccamasterBatch === b
                              ? 'bg-[#3E2723] text-white border-[#3E2723]'
                              : 'bg-white border-[#3E2723]/35'
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.whisk();
                          toggleMoccamasterStirred();
                        }}
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold border ${
                          ws.moccamasterStirred
                            ? 'bg-[#7A9E7E] text-white border-[#3E2723]'
                            : 'bg-white border-[#3E2723]/35'
                        }`}
                      >
                        ~100ml 🌀
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2 rounded-2xl bg-[#7A9E7E] text-white font-display font-bold text-sm border-2 border-[#3E2723] flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" /> Gotowe
                </button>
              </div>
            </div>
          </>
        )}

        {/* ============================================================ */}
        {/* 2. CZAJNIK & HERBATY                                         */}
        {/* ============================================================ */}
        {activeModal === 'kettle' && (
          <>
            <div className="bg-[#E06D3B] border-b-2 border-[#3E2723] px-5 py-3 flex items-center justify-between shrink-0">
              <span className="font-display font-bold text-lg text-[#FFFDF9]">
                Czajnik z Regulacją Temperatury & Herbaty ({location === 'lokal_a' ? 'Lokal A' : 'Lokal B'})
              </span>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl bg-[#FFFDF9] hover:bg-[#3E2723] hover:text-white border-2 border-[#3E2723]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto cafe-scroll space-y-3.5">
              {/* Gooseneck Kettle SVG with Animated Boiling Steam + Temp Buttons */}
              <div className="bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-3 flex items-center gap-4">
                <svg viewBox="0 0 110 80" className="w-24 h-18 shrink-0" fill="none">
                  {/* Gooseneck spout */}
                  <path
                    d="M 32 54 C 14 54, 18 22, 8 20"
                    stroke="#3E2723"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  {/* Steam from spout */}
                  {ws.kettleTemp !== 'none' && (
                    <motion.circle
                      cx="7"
                      cy="12"
                      r="5"
                      fill="#E06D3B"
                      opacity="0.5"
                      animate={{ y: [-2, -10], opacity: [0.65, 0] }}
                      transition={{ duration: 1.1, repeat: Infinity }}
                    />
                  )}
                  <path
                    d="M 32 24 H 74 L 80 64 H 26 Z"
                    fill="#4A352F"
                    stroke="#3E2723"
                    strokeWidth="2.8"
                  />
                  <path d="M 76 30 C 94 30, 94 56, 79 56" stroke="#C68B59" strokeWidth="4.5" />
                  <text x="53" y="49" textAnchor="middle" fontSize="12" fontWeight="900" fill="#F5B041">
                    {ws.kettleTemp === 'none' ? '--°C' : `${ws.kettleTemp}°C`}
                  </text>
                </svg>

                <div className="flex-1">
                  <div className="text-xs font-extrabold mb-1.5">Temperatura wody:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'none', label: 'Wyłącz' },
                      { id: '70', label: '70°C' },
                      { id: '70-80', label: '70-80°C' },
                      { id: '80', label: '80°C' },
                      { id: '94', label: '94°C' },
                      { id: '100', label: '100°C / wrzątek' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          soundEngine.pour();
                          setKettleTemp(t.id as WorkspaceState['kettleTemp']);
                          if (t.id !== 'none') onTriggerPour('#C87A38');
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                          ws.kettleTemp === t.id && t.id !== 'none'
                            ? 'bg-[#E06D3B] text-white border-[#3E2723]'
                            : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Tea Dose + Location Method */}
              <div className="grid grid-cols-12 gap-3">
                <div className="col-span-5 bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-3">
                  <div className="text-xs font-extrabold mb-2">Ilość / gramatura herbaty:</div>
                  <div className="flex flex-col gap-1.5">
                    {[
                      { id: 'none', label: 'Brak herbaty (sama woda)' },
                      { id: '4g', label: '4g herbaty' },
                      { id: '6g', label: '6g herbaty (gryczana)' },
                      { id: '1/3 koszyczka', label: '1/3 koszyczka (herbata grzaniec)' },
                    ].map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          soundEngine.click();
                          setTeaDose(d.id as WorkspaceState['teaDose']);
                        }}
                        className={`py-1.5 px-2.5 rounded-xl text-left text-xs font-bold border transition ${
                          ws.teaDose === d.id && d.id !== 'none'
                            ? 'bg-[#7A9E7E] text-white border-[#3E2723]'
                            : 'bg-[#FBF6EE] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="col-span-7 bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-3">
                  <div className="text-xs font-extrabold mb-2">
                    Sposób parzenia (lokalizacja:{' '}
                    <span className="text-[#E06D3B]">
                      {location === 'lokal_a' ? 'Lokal A' : 'Lokal B'}
                    </span>
                    ):
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'none', label: 'Brak / nie dotyczy' },
                      { id: 'woreczek', label: 'woreczki z herbatą (przygotowane wcześniej)' },
                      { id: 'szklany_czajniczek', label: 'szklany czajniczek' },
                      { id: 'czajnik_stalowy', label: 'bezpośrednio do czajnika stalowego' },
                      {
                        id: 'french_press_stalowy',
                        label: 'bezpośrednio do french pressa stalowego',
                      },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          soundEngine.glassClink();
                          setTeaMethod(m.id as WorkspaceState['teaMethod']);
                        }}
                        className={`p-2 rounded-xl text-left text-[11px] font-bold border transition ${
                          ws.teaMethod === m.id && m.id !== 'none'
                            ? 'bg-[#3E2723] text-white border-[#3E2723]'
                            : 'bg-[#FBF6EE] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Timings & Water Volume */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-3">
                  <div className="text-xs font-extrabold mb-1.5">Czasy parzenia:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'none', label: 'Brak' },
                      { id: '2_2_3', label: 'I: 2 min, II: 2 min, III: 3 min' },
                      { id: '3_min', label: 'ok. 3 min (ya bao)' },
                      { id: '2_zalania', label: 'łącznie 2 zalania (gryczana)' },
                    ].map((tm) => (
                      <button
                        key={tm.id}
                        type="button"
                        onClick={() => {
                          soundEngine.click();
                          setTeaTiming(tm.id as WorkspaceState['teaTiming']);
                        }}
                        className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${
                          ws.teaTiming === tm.id && tm.id !== 'none'
                            ? 'bg-[#C68B59] text-white border-[#3E2723]'
                            : 'bg-[#FBF6EE] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                        }`}
                      >
                        {tm.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-3">
                  <div className="text-xs font-extrabold mb-1.5">Ilość / poziom wody:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'none', label: 'Standardowo' },
                      { id: 'do_150ml', label: 'do 150ml całość (americano)' },
                      { id: '50g', label: '50g wody (matchawan)' },
                      { id: 'do_3_4', label: 'do 3/4 wysokości (rozgrzewająca)' },
                      { id: 'do_pelna', label: 'do pełna' },
                    ].map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          soundEngine.pour();
                          setKettleWaterVolume(v.id as WorkspaceState['kettleWaterVolume']);
                          onTriggerPour('#C87A38');
                        }}
                        className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${
                          ws.kettleWaterVolume === v.id && v.id !== 'none'
                            ? 'bg-[#E06D3B] text-white border-[#3E2723]'
                            : 'bg-[#FBF6EE] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2 rounded-2xl bg-[#7A9E7E] text-white font-display font-bold text-sm border-2 border-[#3E2723] flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" /> Gotowe
                </button>
              </div>
            </div>
          </>
        )}

        {/* ============================================================ */}
        {/* 3. STACJA SHAKERA (Animated Shaking!)                        */}
        {/* ============================================================ */}
        {activeModal === 'shaker' && (
          <>
            <div className="bg-[#C84B5B] border-b-2 border-[#3E2723] px-5 py-3 flex items-center justify-between shrink-0">
              <span className="font-display font-bold text-lg text-[#FFFDF9]">
                Stacja Shakera (Virgin Espresso Martini & Raspberry Sour 0%)
              </span>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl bg-[#FFFDF9] hover:bg-[#3E2723] hover:text-white border-2 border-[#3E2723]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 grid grid-cols-12 gap-4 items-center">
              {/* Animated Shaker Illustration (5 cols) */}
              <div className="col-span-5 flex flex-col items-center justify-center bg-[#FFFDF9] rounded-3xl border-2 border-[#3E2723] p-4">
                <motion.svg
                  key={shakeAnimKey}
                  viewBox="0 0 120 150"
                  className="w-28 h-36"
                  fill="none"
                  animate={
                    shakeAnimKey > 0
                      ? {
                          rotate: [0, -20, 22, -22, 18, -12, 8, 0],
                          y: [0, -14, 10, -12, 8, -4, 0],
                        }
                      : {}
                  }
                  transition={{ duration: 0.55 }}
                >
                  <polygon
                    points="32,48 88,48 76,138 44,138"
                    fill="#CFD8DC"
                    stroke="#3E2723"
                    strokeWidth="3.5"
                  />
                  <path
                    d="M 35 48 L 46 22 H 74 L 85 48 Z"
                    fill="#B0BEC5"
                    stroke="#3E2723"
                    strokeWidth="3.2"
                  />
                  <rect
                    x="51"
                    y="9"
                    width="18"
                    height="13"
                    rx="3"
                    fill="#90A4AE"
                    stroke="#3E2723"
                    strokeWidth="3"
                  />
                </motion.svg>

                <div className="text-xs font-extrabold text-center text-[#3E2723] mt-1">
                  Składniki w shakerze:{' '}
                  <span className="text-[#C84B5B]">
                    {ws.mixologyItems.filter((m) => m.target === 'shaker').length}
                  </span>
                </div>
              </div>

              {/* Shaker Ice & Sequence Controls (7 cols) */}
              <div className="col-span-7 space-y-3">
                <div className="bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-3">
                  <div className="text-xs font-extrabold mb-1.5">1. Lód do shakera:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'none', label: 'Brak lodu' },
                      { id: 'ok_8_kostek', label: 'ok 8 kostek lodu (Raspberry Sour 0%)' },
                      { id: 'duzo_lodu', label: 'dużo lodu w kostkach (Virgin Espresso Martini)' },
                    ].map((ic) => (
                      <button
                        key={ic.id}
                        type="button"
                        onClick={() => {
                          soundEngine.iceSplash();
                          setShakerIce(ic.id as WorkspaceState['shakerIce']);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                          ws.shakerIce === ic.id && ic.id !== 'none'
                            ? 'bg-[#3E2723] text-white border-[#3E2723]'
                            : 'bg-[#FBF6EE] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                        }`}
                      >
                        {ic.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold">2. Wykonaj akcje po kolei:</span>
                    {ws.shakerSteps.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.click();
                          clearShakerSteps();
                        }}
                        className="text-xs font-extrabold text-[#C84B5B] flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Wyczyść kroki
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'wet_shake', label: '1. Wet shake z lodem', shake: true },
                        {
                          id: 'strain_discard_ice',
                          label: '2. Przecedź przez strainer (wyrzuć lód)',
                          shake: false,
                        },
                        {
                          id: 'add_egg_white_20g',
                          label: '3. + Białko 20g (z osobnego naczynia)',
                          shake: false,
                        },
                        { id: 'dry_shake', label: '4. Dry shake bez lodu', shake: true },
                      ] as { id: ShakerStepId; label: string; shake: boolean }[]
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          if (st.shake) {
                            soundEngine.shaker();
                            setShakeAnimKey((k) => k + 1);
                          } else {
                            soundEngine.pour();
                            onTriggerPour('#D96B78');
                          }
                          appendShakerStep(st.id);
                        }}
                        className="p-2.5 rounded-xl bg-[#F3E7D3] hover:bg-[#E5D2B5] active:scale-95 border-2 border-[#3E2723] text-left text-xs font-extrabold"
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>

                  {/* Step Sequence Chips */}
                  <div className="p-2 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/25 min-h-[36px] flex flex-wrap items-center gap-1.5 text-xs font-bold">
                    {ws.shakerSteps.length === 0 ? (
                      <span className="text-[#3E2723]/50 italic">
                        Klikaj kroki powyżej w odpowiedniej kolejności...
                      </span>
                    ) : (
                      ws.shakerSteps.map((s, idx) => (
                        <span
                          key={`${s}_${idx}`}
                          className="px-2 py-0.5 rounded-lg bg-[#3E2723] text-[#FFFDF9] text-[11px]"
                        >
                          {idx + 1}.{' '}
                          {s === 'wet_shake'
                            ? 'Wet shake'
                            : s === 'strain_discard_ice'
                            ? 'Strainer'
                            : s === 'add_egg_white_20g'
                            ? '+ Białko 20g'
                            : 'Dry shake'}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-6 py-2 rounded-2xl bg-[#7A9E7E] text-white font-display font-bold text-sm border-2 border-[#3E2723] flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" /> Gotowe
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};
