import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, RotateCcw } from 'lucide-react';
import { VESSELS_SHELF } from '../../data/catalog';
import { VesselIcon } from '../../theme/AssetRenderer';
import { useGameStore } from '../../store/useGameStore';
import { soundEngine } from '../../utils/soundEngine';
import type { CupColor } from '../../data/types';

type ShelfTab = 'filizanki_kubki' | 'szklanki' | 'kieliszki_specjalne';

const TAB_VESSEL_IDS: Record<ShelfTab, string[]> = {
  filizanki_kubki: [
    'malutka_filizanka',
    'mala_czarka_ekspres',
    'szklana_filizanka',
    'kolorowa_filizanka',
    'ciemnozielona_filizanka',
    'kubek_dobra_ta_kawa',
    'kubek_brazowy_bez_ucha',
    'bialy_kubek_zloty_brzeg',
    'kubek_z_uszkami_dzieci',
  ],
  szklanki: [
    'duza_szklanka',
    'szklanka_ryflowana_przezroczysta',
    'szklanka_niska_szeroka',
    'niska_szklanka',
    'krysztalowa_szklanka',
    'szklanka_long',
    'niska_szeroka_krysztalowa',
  ],
  kieliszki_specjalne: [
    'kieliszek_do_wina',
    'kieliszek_szeroki_nozka',
    'ryflowana_szklanka_nozka',
    'brazowa_ornamentowa_szklanka',
    'niska_pomaranczowa_ryflowana',
    'duza_szklanka_z_uchem',
  ],
};

const CUP_COLORS: { id: CupColor; label: string; hex: string }[] = [
  { id: 'niebieska', label: 'niebieska', hex: '#6FA3C7' },
  { id: 'różowa', label: 'różowa', hex: '#E598AD' },
  { id: 'zielona', label: 'zielona', hex: '#7A9E7E' },
];

interface VesselShelfPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  highlightedVesselId?: string;
}

export const VesselShelfPopover: React.FC<VesselShelfPopoverProps> = ({
  isOpen,
  onClose,
  highlightedVesselId,
}) => {
  const ws = useGameStore((s) => s.workspace);
  const selectVessel = useGameStore((s) => s.selectVessel);
  const setCupColor = useGameStore((s) => s.setCupColor);

  // Auto-open the tab containing highlightedVesselId if present
  const initialTab = (): ShelfTab => {
    if (highlightedVesselId) {
      if (TAB_VESSEL_IDS.szklanki.includes(highlightedVesselId)) return 'szklanki';
      if (TAB_VESSEL_IDS.kieliszki_specjalne.includes(highlightedVesselId))
        return 'kieliszki_specjalne';
    }
    return 'filizanki_kubki';
  };

  const [tab, setTab] = useState<ShelfTab>(initialTab);
  const [pickingColorForCup, setPickingColorForCup] = useState<boolean>(false);

  if (!isOpen) return null;

  const itemsInTab = VESSELS_SHELF.filter((v) => TAB_VESSEL_IDS[tab].includes(v.id));

  const handleVesselClick = (id: string) => {
    soundEngine.glassClink();
    selectVessel(id);
    if (id === 'kolorowa_filizanka') {
      setPickingColorForCup(true);
    } else {
      setPickingColorForCup(false);
      onClose();
    }
  };

  const handleColorPick = (c: CupColor) => {
    soundEngine.glassClink();
    selectVessel('kolorowa_filizanka');
    setCupColor(c);
    setPickingColorForCup(false);
    onClose();
  };

  return (
    <div
      className="absolute inset-0 z-40 bg-[#2C1B17]/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: -16 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-[#FBF6EE] rounded-3xl border-4 border-[#3E2723] shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Wooden Shelf Header */}
        <div className="bg-[#C68B59] border-b-3 border-b-2 border-[#3E2723] px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="font-display font-bold text-lg text-[#FFFDF9] drop-shadow-sm">
              Półka z Naczyniami ({VESSELS_SHELF.length})
            </span>
          </div>

          <div className="flex items-center gap-2">
            {ws.vesselId && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.click();
                  selectVessel(null);
                  onClose();
                }}
                className="px-3 py-1 rounded-xl bg-[#FFFDF9] hover:bg-[#F3E7D3] text-[#3E2723] text-xs font-extrabold border-2 border-[#3E2723] flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Odstaw z maty
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-[#FFFDF9] hover:bg-[#C84B5B] hover:text-white border-2 border-[#3E2723] transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3 Visual Category Tabs */}
        <div className="px-5 pt-3 pb-2 bg-[#F3E7D3] border-b-2 border-[#3E2723]/20 flex gap-2">
          {(
            [
              { id: 'filizanki_kubki', label: 'Filiżanki & Kubki (9)' },
              { id: 'szklanki', label: 'Szklanki (7)' },
              { id: 'kieliszki_specjalne', label: 'Kieliszki & Specjalne (6)' },
            ] as { id: ShelfTab; label: string }[]
          ).map((t) => {
            const hasHintInside =
              highlightedVesselId && TAB_VESSEL_IDS[t.id].includes(highlightedVesselId);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  soundEngine.click();
                  setTab(t.id);
                }}
                className={`flex-1 py-2 px-3 rounded-xl font-display font-bold text-xs sm:text-sm border-2 transition ${
                  tab === t.id
                    ? 'bg-[#3E2723] text-[#FFFDF9] border-[#3E2723] shadow'
                    : hasHintInside
                    ? 'bg-[#FFFDF9] text-[#3E2723] border-[#F5B041] ring-2 ring-[#F5B041] animate-pulse'
                    : 'bg-[#FFFDF9] text-[#3E2723] border-[#3E2723]/35 hover:bg-[#FBF6EE]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Color Selector Slide-down when kolorowa_filizanka is clicked */}
        {(pickingColorForCup || ws.vesselId === 'kolorowa_filizanka') &&
          tab === 'filizanki_kubki' && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="px-5 py-2.5 bg-[#FFF6E5] border-b-2 border-[#C68B59] flex items-center justify-between gap-3"
            >
              <span className="font-display font-bold text-sm text-[#3E2723]">
                Wybierz kolor dla kolorowej filiżanki:
              </span>
              <div className="flex items-center gap-3">
                {CUP_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleColorPick(c.id)}
                    className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFFDF9] hover:scale-105 border-2 border-[#3E2723] shadow-sm text-xs font-extrabold transition"
                  >
                    <span
                      className="w-5 h-5 rounded-full border-2 border-[#3E2723]"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

        {/* Large Unclipped Vessel Grid */}
        <div className="p-5 grid grid-cols-3 gap-3 bg-gradient-to-b from-[#FBF6EE] to-[#F3E7D3]">
          {itemsInTab.map((v) => {
            const isSelected = ws.vesselId === v.id;
            const isHinted = highlightedVesselId === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => handleVesselClick(v.id)}
                className={`group flex items-center gap-3 p-3 rounded-2xl border-2 text-left transition hover:-translate-y-0.5 ${
                  isSelected
                    ? 'bg-[#FFFDF9] border-[#E06D3B] ring-2 ring-[#E06D3B]/50 shadow-md'
                    : isHinted
                    ? 'bg-[#FFFDF9] border-[#F5B041] ring-4 ring-[#F5B041]/70 animate-pulse shadow-md'
                    : 'bg-[#FFFDF9]/90 border-[#3E2723]/30 hover:border-[#3E2723] hover:bg-[#FFFDF9] shadow-sm'
                }`}
              >
                <div className="w-14 h-14 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                  <VesselIcon
                    vesselId={v.id}
                    cupColor={v.id === 'kolorowa_filizanka' ? ws.cupColor : null}
                    className="w-12 h-12"
                  />
                </div>
                <span className="text-xs font-extrabold text-[#3E2723] leading-snug">
                  {v.label}
                </span>
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};
