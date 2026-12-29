import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Disc,
  Utensils,
  Sparkles,
  MessageCircleHeart,
  BellRing,
  X,
  Check,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import {
  GARNISH_CATALOG,
  HERBATA_ROZGRZEWAJACA_BOARD_ITEMS,
  SERVING_BASES,
} from '../../data/catalog';
import { soundEngine } from '../../utils/soundEngine';
import type { HighlightZone } from '../../engine/hintEngine';
import type { SaucerColor, WorkspaceState } from '../../data/types';

type TrayPopover = 'base' | 'extras' | 'garnish' | 'dialogue' | null;

const SAUCER_COLORS: { id: SaucerColor; label: string; hex: string }[] = [
  { id: 'niebieski', label: 'niebieski', hex: '#6FA3C7' },
  { id: 'różowy', label: 'różowy', hex: '#E598AD' },
  { id: 'zielony', label: 'zielony', hex: '#7A9E7E' },
];

interface BottomServiceTrayProps {
  guidedZone?: HighlightZone;
  onServeOrder: () => void;
}

export const BottomServiceTray: React.FC<BottomServiceTrayProps> = ({
  guidedZone,
  onServeOrder,
}) => {
  const ws = useGameStore((s) => s.workspace);
  const setServingBase = useGameStore((s) => s.setServingBase);
  const setSaucerColor = useGameStore((s) => s.setSaucerColor);
  const toggleBoardItem = useGameStore((s) => s.toggleBoardItem);
  const setSugar = useGameStore((s) => s.setSugar);
  const setSpoon = useGameStore((s) => s.setSpoon);
  const setStraw = useGameStore((s) => s.setStraw);
  const toggleGarnish = useGameStore((s) => s.toggleGarnish);
  const setGuestDialogue = useGameStore((s) => s.setGuestDialogue);

  const [openPopover, setOpenPopover] = useState<TrayPopover>(null);

  const togglePopover = (p: TrayPopover) => {
    soundEngine.click();
    setOpenPopover((curr) => (curr === p ? null : p));
  };

  const goldGlow =
    'ring-4 ring-[#F5B041] shadow-[0_0_20px_rgba(245,176,65,0.95)] animate-pulse';

  const extrasCount =
    (ws.sugar !== 'brak' ? 1 : 0) +
    (ws.spoon !== 'brak' ? 1 : 0) +
    (ws.straw !== 'brak' ? 1 : 0);

  return (
    <footer className="relative z-30 bg-gradient-to-b from-[#8C5832] to-[#6B4021] border-t-4 border-[#3E2723] px-3 py-2 flex items-center justify-between gap-2 shrink-0 shadow-[0_-4px_14px_rgba(0,0,0,0.25)] select-none">
      {/* UPWARD POPOVERS */}
      <AnimatePresence>
        {openPopover && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="absolute bottom-full left-3 mb-2.5 w-[580px] max-w-[94vw] max-h-[68vh] overflow-y-auto cafe-scroll bg-[#FFFDF9] rounded-3xl border-3 border-2 border-[#3E2723] shadow-2xl p-4"
          >
            {/* 1. PODSTAWKA POPOVER */}
            {openPopover === 'base' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#3E2723]/15 pb-1.5">
                  <span className="font-display font-bold text-base text-[#3E2723]">
                    Wybierz podstawkę / talerzyk / deskę
                  </span>
                  <button type="button" onClick={() => setOpenPopover(null)}>
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {SERVING_BASES.map((b) => {
                    const active = ws.servingBase === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          soundEngine.glassClink();
                          setServingBase(b.id as WorkspaceState['servingBase']);
                          if (
                            b.id !== 'kolorowy_talerzyk' &&
                            b.id !== 'deska_6_elementow'
                          ) {
                            setOpenPopover(null);
                          }
                        }}
                        className={`p-2.5 rounded-2xl border-2 text-left text-xs font-extrabold transition ${
                          active
                            ? 'bg-[#3E2723] text-[#FFFDF9] border-[#3E2723]'
                            : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                        }`}
                      >
                        {b.label}
                      </button>
                    );
                  })}
                </div>

                {ws.servingBase === 'kolorowy_talerzyk' && (
                  <div className="p-2.5 rounded-2xl bg-[#F3E7D3] border-2 border-[#C68B59] flex items-center justify-between">
                    <span className="text-xs font-extrabold">Kolor talerzyka:</span>
                    <div className="flex gap-2">
                      {SAUCER_COLORS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            soundEngine.glassClink();
                            setSaucerColor(c.id);
                            setOpenPopover(null);
                          }}
                          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border-2 ${
                            ws.saucerColor === c.id
                              ? 'bg-[#3E2723] text-white border-[#3E2723]'
                              : 'bg-white text-[#3E2723] border-[#3E2723]'
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-[#3E2723]"
                            style={{ backgroundColor: c.hex }}
                          />
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {ws.servingBase === 'deska_6_elementow' && (
                  <div className="p-3 rounded-2xl bg-[#FBF6EE] border-2 border-[#E06D3B] space-y-1.5">
                    <div className="text-xs font-extrabold text-[#3E2723]">
                      Ustaw na desce wszystkie 6 elementów (HERBATA ROZGRZEWAJĄCA):
                    </div>
                    {HERBATA_ROZGRZEWAJACA_BOARD_ITEMS.map((line, idx) => {
                      const checked = ws.boardItemsSelected.includes(idx);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            soundEngine.click();
                            toggleBoardItem(idx);
                          }}
                          className={`w-full p-1.5 rounded-xl text-left text-xs font-bold border transition ${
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
            )}

            {/* 2. DODATKI (CUKIER, ŁYŻECZKA, RURKA) */}
            {openPopover === 'extras' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#3E2723]/15 pb-1.5">
                  <span className="font-display font-bold text-base text-[#3E2723]">
                    Cukier, Łyżeczka & Rurka
                  </span>
                  <button type="button" onClick={() => setOpenPopover(null)}>
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <div className="text-xs font-extrabold text-[#3E2723]/75">Cukier:</div>
                    {[
                      { id: 'brak', label: 'brak cukru' },
                      { id: '1_brazowy', label: '1 brązowy' },
                      { id: '1_bialy_1_brazowy', label: '1 biały + 1 brązowy' },
                      { id: '2_cukry', label: '2 cukry' },
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          soundEngine.click();
                          setSugar(s.id as WorkspaceState['sugar']);
                        }}
                        className={`w-full py-1.5 px-2.5 rounded-xl text-left text-xs font-extrabold border ${
                          ws.sugar === s.id
                            ? 'bg-[#C68B59] text-white border-[#3E2723]'
                            : 'bg-[#FBF6EE] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-extrabold text-[#3E2723]/75">Łyżeczka:</div>
                    {[
                      { id: 'brak', label: 'brak łyżeczki' },
                      { id: 'malutka', label: 'malutka' },
                      { id: 'srednia', label: 'średnia' },
                      { id: 'dluga', label: 'długa' },
                    ].map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => {
                          soundEngine.glassClink();
                          setSpoon(sp.id as WorkspaceState['spoon']);
                        }}
                        className={`w-full py-1.5 px-2.5 rounded-xl text-left text-xs font-extrabold border ${
                          ws.spoon === sp.id
                            ? 'bg-[#3E2723] text-white border-[#3E2723]'
                            : 'bg-[#FBF6EE] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                        }`}
                      >
                        {sp.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-extrabold text-[#3E2723]/75">Rurka:</div>
                    {[
                      { id: 'brak', label: 'brak rurki' },
                      { id: 'rurka', label: 'rurka klasyczna' },
                      { id: 'zlota_rurka', label: 'złota rurka' },
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          soundEngine.click();
                          setStraw(st.id as WorkspaceState['straw']);
                        }}
                        className={`w-full py-1.5 px-2.5 rounded-xl text-left text-xs font-extrabold border ${
                          ws.straw === st.id
                            ? 'bg-[#E06D3B] text-white border-[#3E2723]'
                            : 'bg-[#FBF6EE] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setOpenPopover(null)}
                    className="px-4 py-1.5 rounded-xl bg-[#7A9E7E] text-white font-display font-bold text-xs border-2 border-[#3E2723] flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" /> Gotowe
                  </button>
                </div>
              </div>
            )}

            {/* 3. GARNISH POPOVER */}
            {openPopover === 'garnish' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between border-b border-[#3E2723]/15 pb-1.5">
                  <span className="font-display font-bold text-base text-[#3E2723]">
                    Garnish / Dekoracja napoju
                  </span>
                  <button type="button" onClick={() => setOpenPopover(null)}>
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {GARNISH_CATALOG.map((g) => {
                    const active = ws.garnishes.includes(g.label);
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          soundEngine.click();
                          toggleGarnish(g.label);
                        }}
                        className={`p-2 rounded-xl text-left text-xs font-extrabold border-2 transition ${
                          active
                            ? 'bg-[#7A9E7E] text-white border-[#3E2723]'
                            : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                        }`}
                      >
                        {active ? '✓ ' : '+ '} {g.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4. KOMUNIKAT DLA GOŚCIA POPOVER */}
            {openPopover === 'dialogue' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between border-b border-[#3E2723]/15 pb-1.5">
                  <span className="font-display font-bold text-base text-[#3E2723]">
                    Co mówisz gościowi przy wydaniu?
                  </span>
                  <button type="button" onClick={() => setOpenPopover(null)}>
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {[
                  {
                    id: 'smile_default',
                    label: 'Podane z uśmiechem (domyślnie bez specjalnej instrukcji)',
                  },
                  {
                    id: 'wietnamka_first_time',
                    label:
                      'Wietnamka: Pytamy czy pije pierwszy raz — jeśli tak, tłumaczymy zdjęcie phina po skapaniu i wymieszanie z mlekiem skondensowanym',
                  },
                  {
                    id: 'ya_bao_3_min',
                    label:
                      'Ya bao wild buds: Informujemy, że herbata potrzebuje ok. 3 min na zaparzenie się',
                  },
                  {
                    id: 'gryczana_2_zalania',
                    label: 'Herbata gryczana: Mówimy przy podaniu, że są łącznie 2 zalania',
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      soundEngine.click();
                      setGuestDialogue(opt.id as WorkspaceState['guestDialogue']);
                      setOpenPopover(null);
                    }}
                    className={`w-full p-2.5 rounded-xl text-left text-xs font-bold border-2 transition ${
                      ws.guestDialogue === opt.id
                        ? 'bg-[#3E2723] text-white border-[#3E2723]'
                        : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* TRAY CATEGORY ICON BUTTONS */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => togglePopover('base')}
          className={`px-3.5 py-2 rounded-2xl font-display font-bold text-xs sm:text-sm border-2 flex items-center gap-2 transition ${
            openPopover === 'base'
              ? 'bg-[#3E2723] text-[#FFFDF9] border-[#FFFDF9]'
              : ws.servingBase !== 'none'
              ? 'bg-[#F3E7D3] text-[#3E2723] border-[#3E2723]'
              : 'bg-[#FFFDF9] text-[#3E2723] border-[#3E2723] hover:bg-[#F3E7D3]'
          } ${guidedZone === 'serving_base' ? goldGlow : ''}`}
        >
          <Disc className="w-4 h-4 text-[#C68B59]" />
          Podstawka
          {ws.servingBase !== 'none' && (
            <span className="w-2.5 h-2.5 rounded-full bg-[#7A9E7E]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => togglePopover('extras')}
          className={`px-3.5 py-2 rounded-2xl font-display font-bold text-xs sm:text-sm border-2 flex items-center gap-2 transition ${
            openPopover === 'extras'
              ? 'bg-[#3E2723] text-[#FFFDF9] border-[#FFFDF9]'
              : extrasCount > 0
              ? 'bg-[#F3E7D3] text-[#3E2723] border-[#3E2723]'
              : 'bg-[#FFFDF9] text-[#3E2723] border-[#3E2723] hover:bg-[#F3E7D3]'
          } ${guidedZone === 'serving_extras' ? goldGlow : ''}`}
        >
          <Utensils className="w-4 h-4 text-[#E06D3B]" />
          Dodatki
          {extrasCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-[#3E2723] text-white text-[10px]">
              {extrasCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => togglePopover('garnish')}
          className={`px-3.5 py-2 rounded-2xl font-display font-bold text-xs sm:text-sm border-2 flex items-center gap-2 transition ${
            openPopover === 'garnish'
              ? 'bg-[#3E2723] text-[#FFFDF9] border-[#FFFDF9]'
              : ws.garnishes.length > 0
              ? 'bg-[#F3E7D3] text-[#3E2723] border-[#3E2723]'
              : 'bg-[#FFFDF9] text-[#3E2723] border-[#3E2723] hover:bg-[#F3E7D3]'
          } ${guidedZone === 'serving_garnish' ? goldGlow : ''}`}
        >
          <Sparkles className="w-4 h-4 text-[#C84B5B]" />
          Garnish
          {ws.garnishes.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-[#7A9E7E] text-white text-[10px]">
              {ws.garnishes.length}
            </span>
          )}
        </button>

        {/* Compact Speech Bubble Icon Button for Guest Dialogue */}
        <button
          type="button"
          onClick={() => togglePopover('dialogue')}
          title="Komunikat dla gościa przy wydaniu"
          className={`px-3 py-2 rounded-2xl font-display font-bold text-xs sm:text-sm border-2 flex items-center gap-1.5 transition ${
            openPopover === 'dialogue'
              ? 'bg-[#3E2723] text-[#FFFDF9] border-[#FFFDF9]'
              : ws.guestDialogue !== 'smile_default'
              ? 'bg-[#E06D3B] text-white border-[#3E2723]'
              : 'bg-[#FFFDF9] text-[#3E2723] border-[#3E2723] hover:bg-[#F3E7D3]'
          } ${guidedZone === 'serving_dialogue' ? goldGlow : ''}`}
        >
          <MessageCircleHeart className="w-4 h-4" />
          <span className="hidden sm:inline">Komunikat</span>
          {ws.guestDialogue !== 'smile_default' && (
            <span className="text-[10px] font-black">!</span>
          )}
        </button>
      </div>

      {/* RIGHT: JUICY BRASS SERVICE BELL "WYDAJ ZAMÓWIENIE" */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.92, y: 2 }}
        onClick={onServeOrder}
        className={`px-5 sm:px-7 py-2.5 rounded-2xl bg-gradient-to-b from-[#88B38C] to-[#658E69] hover:from-[#93BE97] hover:to-[#6F9973] text-white font-display font-bold text-sm sm:text-base border-3 border-2 border-[#241613] shadow-lg flex items-center gap-2.5 cursor-pointer ${
          guidedZone === 'serve_bell' ? goldGlow : ''
        }`}
      >
        <BellRing className="w-5 h-5 text-[#FFE066]" />
        Wydaj zamówienie
      </motion.button>
    </footer>
  );
};
