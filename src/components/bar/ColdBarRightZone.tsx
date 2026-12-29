import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, Check } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import {
  IN_GLASS_CATALOG,
  MIXOLOGY_INGREDIENTS,
  MIXOLOGY_MEASURES,
  type MixologyIngredientOption,
} from '../../data/catalog';
import { soundEngine } from '../../utils/soundEngine';
import type { HighlightZone } from '../../engine/hintEngine';
import type { WorkspaceState } from '../../data/types';

interface ColdBarRightZoneProps {
  guidedZone?: HighlightZone;
  guidedSubTarget?: string;
  onTriggerPour: (color: string) => void;
}

const BOTTLE_VISUALS: Record<string, { short: string; color: string }> = {
  'solony karmel': { short: 'Karmel', color: '#C67D38' },
  sweet: { short: 'Sweet', color: '#F5E1A4' },
  sour: { short: 'Sour', color: '#E8E36A' },
  'half&half': { short: 'Half&Half', color: '#F5E6D3' },
  'LEMONIADA OWOCOWA': { short: 'Lem. Owocowa', color: '#D96B78' },
  'LEMONIADA KLASYCZNA': { short: 'Lem. Klasycz.', color: '#88B978' },
  aperol: { short: 'Aperol', color: '#EE5A24' },
  prosecco: { short: 'Prosecco', color: '#F8E38E' },
  campari: { short: 'Campari', color: '#C0392B' },
  gin: { short: 'Gin', color: '#E3F2F8' },
  'baza kawowa 0%': { short: 'Baza kaw. 0%', color: '#3E2217' },
  'gin 0%': { short: 'Gin 0%', color: '#D8EDF6' },
  'sok pomarańczowy': { short: 'Sok pomarańcz.', color: '#F5A623' },
  'sok z 2 cząstek limonki': { short: 'Sok 2 cz. lim.', color: '#9CCC65' },
  'sok z 1/2 limonki': { short: 'Sok 1/2 lim.', color: '#8BC34A' },
  'puree z maliny': { short: 'Puree malina', color: '#C84B5B' },
  tonik: { short: 'Tonik', color: '#BCE8F5' },
  'tonik grejpfrutowy': { short: 'Tonik grejp.', color: '#F4A9A8' },
  'woda gazowana': { short: 'Woda gaz.', color: '#D6F2FA' },
  czekoladziarka: { short: 'Czekoladziarka', color: '#4B281A' },
};

const COMPACT_MEASURE_LABELS: Record<string, string> = {
  '5 ml': '5ml',
  '10 ml': '10ml',
  '15 ml': '15ml',
  '20 ml': '20ml',
  '40 ml': '40ml',
  '2 x 40 ml': '2×40ml',
  '60 g': '60g',
  '150 ml': '150ml',
  porcja: 'porcja',
  'wyciśnięty sok': 'sok wyciś.',
  'do pełna / uzupełniamy': 'do pełna',
};

function RenderTraySvgIcon({ id }: { id: string }) {
  switch (id) {
    case 'czastki_limonki':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <path d="M 5 22 A 11 11 0 0 1 27 22 Z" fill="#8BC34A" stroke="#3E2723" strokeWidth="2" />
          <path d="M 8 20 A 8 8 0 0 1 24 20 Z" fill="#C5E1A5" />
        </svg>
      );
    case 'plaster_pomaranczy_pol':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <path d="M 4 22 A 12 12 0 0 1 28 22 Z" fill="#F39C12" stroke="#3E2723" strokeWidth="2" />
          <path d="M 7 20 A 9 9 0 0 1 25 20 Z" fill="#F8C471" />
        </svg>
      );
    case 'gruszka_gozdziki':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <path
            d="M 16 5 C 12 5, 11 12, 8 18 C 6 23, 10 27, 16 27 C 22 27, 26 23, 24 18 C 21 12, 20 5, 16 5 Z"
            fill="#E8D58E"
            stroke="#3E2723"
            strokeWidth="2"
          />
          <circle cx="14" cy="19" r="1.6" fill="#3E2723" />
          <circle cx="18" cy="21" r="1.6" fill="#3E2723" />
        </svg>
      );
    case 'imbir':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <ellipse cx="13" cy="17" rx="7" ry="5" fill="#F2C96B" stroke="#3E2723" strokeWidth="2" />
          <ellipse cx="20" cy="15" rx="6" ry="4.5" fill="#F5D78E" stroke="#3E2723" strokeWidth="2" />
        </svg>
      );
    case 'anyz':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <polygon
            points="16,4 19,12 27,12 21,17 23,26 16,21 9,26 11,17 5,12 13,12"
            fill="#7E4826"
            stroke="#3E2723"
            strokeWidth="1.8"
          />
        </svg>
      );
    case 'cynamon':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <line x1="8" y1="25" x2="22" y2="7" stroke="#8D5524" strokeWidth="5" strokeLinecap="round" />
          <line x1="12" y1="26" x2="25" y2="9" stroke="#6E3B1E" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'czekolada_deserowa':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <rect x="7" y="7" width="18" height="18" rx="3" fill="#4B281A" stroke="#3E2723" strokeWidth="2" />
          <line x1="16" y1="7" x2="16" y2="25" stroke="#2C160E" strokeWidth="1.5" />
          <line x1="7" y1="16" x2="25" y2="16" stroke="#2C160E" strokeWidth="1.5" />
        </svg>
      );
    case 'kakao_lyzeczka':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <path d="M 6 22 Q 16 8 26 22 Z" fill="#6E3B23" stroke="#3E2723" strokeWidth="2" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <ellipse cx="16" cy="16" rx="8" ry="10" fill="#4E2A1E" stroke="#3E2723" strokeWidth="2" />
          <path d="M 16 7 Q 13 16 16 25" stroke="#FFFDF9" strokeWidth="1.6" fill="none" />
        </svg>
      );
  }
}

const SHORT_TRAY_NAME: Record<string, string> = {
  czastki_limonki: 'Limonka',
  plaster_pomaranczy_pol: 'Pomarańcza',
  gruszka_gozdziki: 'Gruszka',
  imbir: 'Imbir',
  anyz: 'Anyż',
  cynamon: 'Cynamon',
  czekolada_deserowa: 'Czekolada',
  kakao_lyzeczka: 'Kakao',
  kawa_wietnamka: 'Kawa wiet.',
};

export const ColdBarRightZone: React.FC<ColdBarRightZoneProps> = ({
  guidedZone,
  guidedSubTarget,
  onTriggerPour,
}) => {
  const ws = useGameStore((s) => s.workspace);
  const setIceCubesDelta = useGameStore((s) => s.setIceCubesDelta);
  const setIceDuzaIlosc = useGameStore((s) => s.setIceDuzaIlosc);
  const clearIce = useGameStore((s) => s.clearIce);
  const setCondensedMilkG = useGameStore((s) => s.setCondensedMilkG);
  const toggleInGlassItem = useGameStore((s) => s.toggleInGlassItem);

  const setMilkType = useGameStore((s) => s.setMilkType);
  const setMilkStyle = useGameStore((s) => s.setMilkStyle);
  const setMatchaPowder = useGameStore((s) => s.setMatchaPowder);
  const toggleMatchawanWater50g = useGameStore((s) => s.toggleMatchawanWater50g);
  const setKettleTemp = useGameStore((s) => s.setKettleTemp);
  const whiskWithChasan = useGameStore((s) => s.whiskWithChasan);

  const addMixologyItem = useGameStore((s) => s.addMixologyItem);
  const removeMixologyItem = useGameStore((s) => s.removeMixologyItem);

  const [milkPopoverOpen, setMilkPopoverOpen] = useState(false);
  const [matchaPopoverOpen, setMatchaPopoverOpen] = useState(false);
  const [condMilkOpen, setCondMilkOpen] = useState(false);
  const [whiskAnim, setWhiskAnim] = useState(false);

  const [bottleTab, setBottleTab] =
    useState<MixologyIngredientOption['group']>('syropy_bazy');
  const [selectedBottle, setSelectedBottle] = useState<string>(MIXOLOGY_INGREDIENTS[0].id);
  const [selectedMeasure, setSelectedMeasure] = useState<string>('40 ml');

  const goldGlow = 'ring-4 ring-[#F5B041] shadow-[0_0_18px_rgba(245,176,65,0.9)] animate-pulse';

  const visibleBottles = MIXOLOGY_INGREDIENTS.filter((i) => i.group === bottleTab);

  const handleBottleTab = (grp: MixologyIngredientOption['group']) => {
    soundEngine.click();
    setBottleTab(grp);
    const first = MIXOLOGY_INGREDIENTS.find((i) => i.group === grp);
    if (first) setSelectedBottle(first.id);
  };

  const handlePourBottle = (target: 'glass' | 'shaker') => {
    soundEngine.pour();
    addMixologyItem(selectedBottle, selectedMeasure, target);
    if (target === 'glass') {
      const vis = BOTTLE_VISUALS[selectedBottle];
      onTriggerPour(vis?.color ?? '#E06D3B');
    }
  };

  return (
    <div className="relative h-full flex flex-col justify-end gap-2 select-none">
      {/* ROW 1: ICE BUCKET + MILK PITCHERS + MATCHAWAN */}
      <div className="grid grid-cols-12 gap-2 shrink-0">
        {/* Metal Ice Bucket (5 cols) */}
        <div
          className={`col-span-5 bg-gradient-to-b from-[#E8F1F5] to-[#CFDDE4] rounded-2xl border-2 border-[#3E2723] p-2 flex flex-col justify-between shadow-md ${
            guidedZone === 'ice_bucket' ? goldGlow : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-[11px] text-[#3E2723]">
              Wiaderko lodu
            </span>
            {(ws.iceMode !== 'none' || ws.iceCubes > 0) && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.click();
                  clearIce();
                }}
                className="text-[9px] font-black text-[#C84B5B] hover:underline"
              >
                0
              </button>
            )}
          </div>

          {/* Clickable Ice Bucket SVG -> +1 Cube */}
          <button
            type="button"
            onClick={() => {
              soundEngine.iceSplash();
              setIceCubesDelta(1);
            }}
            className="group relative flex items-center justify-center py-0.5 active:scale-95 transition"
            title="Kliknij wiaderko, aby wrzucić +1 kostkę lodu"
          >
            <svg viewBox="0 0 88 52" className="w-20 h-11" fill="none">
              {/* Ice cubes peeking out */}
              <rect x="24" y="5" width="13" height="13" rx="3" fill="#FFF" stroke="#3E2723" strokeWidth="1.8" transform="rotate(-12 24 5)" />
              <rect x="38" y="3" width="14" height="14" rx="3" fill="#E1F5FE" stroke="#3E2723" strokeWidth="1.8" transform="rotate(8 38 3)" />
              <rect x="52" y="6" width="12" height="12" rx="3" fill="#FFF" stroke="#3E2723" strokeWidth="1.8" transform="rotate(15 52 6)" />
              {/* Bucket */}
              <polygon
                points="18,16 70,16 63,48 25,48"
                fill="#B0BEC5"
                stroke="#3E2723"
                strokeWidth="2.4"
              />
              <text x="44" y="36" textAnchor="middle" fontSize="10" fontWeight="900" fill="#3E2723">
                {ws.iceMode === 'duzo_lodu'
                  ? 'DUŻO'
                  : ws.iceMode === 'cubes'
                  ? `${ws.iceCubes} szt.`
                  : '+1 lód'}
              </text>
            </svg>
          </button>

          {/* Mini - / + / Dużo controls on bucket base */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.click();
                setIceCubesDelta(-1);
              }}
              className="px-1.5 py-0.5 rounded-md bg-[#FFFDF9] border border-[#3E2723] hover:bg-[#F3E7D3]"
              title="Odejmij 1 kostkę"
            >
              <Minus className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.iceSplash();
                setIceCubesDelta(1);
              }}
              className="px-1.5 py-0.5 rounded-md bg-[#FFFDF9] border border-[#3E2723] hover:bg-[#F3E7D3]"
              title="Dodaj 1 kostkę"
            >
              <Plus className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.iceSplash();
                setIceDuzaIlosc();
              }}
              className={`flex-1 py-0.5 rounded-md text-[10px] font-extrabold border transition ${
                ws.iceMode === 'duzo_lodu'
                  ? 'bg-[#3E2723] text-white border-[#3E2723]'
                  : 'bg-[#FFFDF9] text-[#3E2723] border-[#3E2723]'
              }`}
            >
              Dużo
            </button>
          </div>
        </div>

        {/* Milk Pitchers + Matchawan & Chasen (7 cols) */}
        <div className="col-span-7 grid grid-cols-2 gap-2">
          {/* Milk Pitchers Trigger */}
          <button
            type="button"
            onClick={() => {
              soundEngine.click();
              setMilkPopoverOpen((v) => !v);
              setMatchaPopoverOpen(false);
            }}
            className={`bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-2 flex flex-col items-center justify-between shadow-md hover:bg-[#F3E7D3]/60 transition ${
              guidedZone === 'milk_pitchers' ? goldGlow : ''
            }`}
          >
            <span className="font-display font-bold text-[11px] text-[#3E2723]">
              Dzbanki Mleka
            </span>
            <svg viewBox="0 0 80 48" className="w-16 h-10" fill="none">
              {/* Regular pitcher */}
              <path d="M 14 14 H 36 L 34 42 H 16 Z" fill="#FFFDF9" stroke="#3E2723" strokeWidth="2.2" />
              <path d="M 36 18 C 43 18, 43 32, 35 32" stroke="#3E2723" strokeWidth="2.2" />
              {/* Oat milk carton/pitcher */}
              <path d="M 46 10 H 68 L 66 42 H 48 Z" fill="#E8D2AE" stroke="#3E2723" strokeWidth="2.2" />
              <text x="57" y="29" textAnchor="middle" fontSize="7" fontWeight="900" fill="#3E2723">
                OAT
              </text>
            </svg>
            <span className="text-[10px] font-extrabold text-[#E06D3B] truncate max-w-full">
              {ws.milkType === 'none'
                ? 'Wybierz mleko'
                : `${ws.milkType === 'owsiane' ? 'OWSIANE' : ws.milkType}`}
            </span>
          </button>

          {/* Matchawan + Chasen Trigger */}
          <button
            type="button"
            onClick={() => {
              soundEngine.click();
              setMatchaPopoverOpen((v) => !v);
              setMilkPopoverOpen(false);
            }}
            className={`bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-2 flex flex-col items-center justify-between shadow-md hover:bg-[#F3E7D3]/60 transition ${
              guidedZone === 'matcha_zone' ? goldGlow : ''
            }`}
          >
            <span className="font-display font-bold text-[11px] text-[#3E2723]">
              Matchawan
            </span>
            <motion.svg
              viewBox="0 0 80 48"
              className="w-16 h-10"
              fill="none"
              animate={whiskAnim ? { x: [-4, 4, -4, 4, 0] } : {}}
              transition={{ duration: 0.35 }}
            >
              <path
                d="M 14 22 Q 16 43 40 43 Q 64 43 66 22 Z"
                fill={
                  ws.matchaPowder === 'hoijcha_2g'
                    ? '#9C6F44'
                    : ws.matchaPowder === 'matcha_2g'
                    ? '#7A9E7E'
                    : '#DCE8D6'
                }
                stroke="#3E2723"
                strokeWidth="2.3"
              />
              {/* Chasen bamboo whisk */}
              <rect x="36" y="4" width="8" height="10" rx="2" fill="#D29B68" stroke="#3E2723" strokeWidth="1.8" />
              <path d="M 34 14 L 31 24 M 40 14 V 24 M 46 14 L 49 24" stroke="#A66D3F" strokeWidth="1.8" />
            </motion.svg>
            <span className="text-[10px] font-extrabold text-[#7A9E7E] truncate max-w-full">
              {ws.matchaPowder === 'matcha_2g'
                ? `Matcha${ws.whiskedChasan ? ' ✓' : ''}`
                : ws.matchaPowder === 'hoijcha_2g'
                ? `Hoijcha${ws.whiskedChasan ? ' ✓' : ''}`
                : 'Matcha / Hoijcha'}
            </span>
          </button>
        </div>
      </div>

      {/* FLOATING POPOVER FOR MILK PITCHERS */}
      <AnimatePresence>
        {milkPopoverOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute right-2 top-24 z-30 w-80 bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] shadow-2xl p-3 space-y-2"
          >
            <div className="flex items-center justify-between border-b border-[#3E2723]/15 pb-1">
              <span className="font-display font-bold text-sm">Dzbanki mleka i spienianie</span>
              <button type="button" onClick={() => setMilkPopoverOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'none', label: 'Brak mleka' },
                { id: 'zwykle', label: 'Zwykłe mleko' },
                { id: 'owsiane', label: 'OWSIANE mleko' },
                { id: 'zimne', label: 'zimne mleko' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    soundEngine.pour();
                    setMilkType(m.id as WorkspaceState['milkType']);
                    if (m.id !== 'none') {
                      onTriggerPour(m.id === 'owsiane' ? '#F3E5CE' : '#FFFBF2');
                    }
                  }}
                  className={`py-1.5 px-2 rounded-xl text-xs font-extrabold border-2 transition ${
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
              <div className="space-y-1 pt-1 border-t border-[#3E2723]/15">
                <div className="text-[10px] font-extrabold uppercase text-[#3E2723]/70">
                  Tekstura / sposób przygotowania:
                </div>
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
                      onClick={() => {
                        soundEngine.steam(false);
                        setMilkStyle(st.id as WorkspaceState['milkStyle']);
                        onTriggerPour(ws.milkType === 'owsiane' ? '#F3E5CE' : '#FFFBF2');
                      }}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold border ${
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
            <button
              type="button"
              onClick={() => setMilkPopoverOpen(false)}
              className="w-full py-1.5 rounded-xl bg-[#7A9E7E] text-white font-display font-bold text-xs border-2 border-[#3E2723] flex items-center justify-center gap-1"
            >
              <Check className="w-3.5 h-3.5" /> Gotowe
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FLOATING POPOVER FOR MATCHAWAN + CHASEN */}
      <AnimatePresence>
        {matchaPopoverOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute right-2 top-24 z-30 w-72 bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] shadow-2xl p-3 space-y-2"
          >
            <div className="flex items-center justify-between border-b border-[#3E2723]/15 pb-1">
              <span className="font-display font-bold text-sm">Matchawan + Chasan</span>
              <button type="button" onClick={() => setMatchaPopoverOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex gap-1.5">
              {[
                { id: 'none', label: 'Brak', color: '#FFF' },
                { id: 'matcha_2g', label: '2g matchy', color: '#6E9E63' },
                { id: 'hoijcha_2g', label: '2g hoijchii', color: '#9C6F44' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    soundEngine.click();
                    setMatchaPowder(p.id as WorkspaceState['matchaPowder']);
                  }}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                    ws.matchaPowder === p.id && p.id !== 'none'
                      ? 'bg-[#7A9E7E] text-white border-[#3E2723]'
                      : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/35'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.pour();
                toggleMatchawanWater50g();
                if (ws.kettleTemp === 'none') setKettleTemp('70-80');
              }}
              className={`w-full py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                ws.matchawanWater50g
                  ? 'bg-[#E06D3B] text-white border-[#3E2723]'
                  : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]'
              }`}
            >
              Zalej 50g wody (70–80°C) {ws.matchawanWater50g ? '✓' : ''}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.whisk();
                setWhiskAnim(true);
                whiskWithChasan();
                onTriggerPour(ws.matchaPowder === 'hoijcha_2g' ? '#9C6F44' : '#6E9E63');
                setTimeout(() => setWhiskAnim(false), 450);
              }}
              className={`w-full py-2 rounded-xl text-xs font-extrabold border-2 transition ${
                ws.whiskedChasan
                  ? 'bg-[#3E2723] text-white border-[#3E2723]'
                  : 'bg-[#F3E7D3] text-[#3E2723] border-[#3E2723] hover:bg-[#E5D2B5]'
              }`}
            >
              Wymieszaj chasanem (bez grudek) {ws.whiskedChasan ? '✓' : ''}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ROW 2: VISUAL FRUIT, SPICE & DRY BASE CONDIMENT TRAY (10 illustrated compartments) */}
      <div
        className={`relative bg-[#D8DEE3] rounded-2xl border-2 border-[#3E2723] p-2 shadow-md shrink-0 ${
          guidedZone === 'in_glass_tray' ? goldGlow : ''
        }`}
      >
        <div className="grid grid-cols-5 gap-1.5">
          {IN_GLASS_CATALOG.map((item) => {
            const found = ws.inGlassItems.find((x) => x.id === item.id);
            const count = found?.count ?? 0;
            const subHint = guidedSubTarget === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.click();
                  toggleInGlassItem(item.id, item.label, item.maxCount);
                }}
                title={item.label}
                className={`relative flex flex-col items-center justify-center py-1 px-1 rounded-xl border transition active:scale-95 ${
                  count > 0
                    ? 'bg-[#FFF8E7] border-[#E06D3B] ring-2 ring-[#E06D3B]/50'
                    : subHint
                    ? 'bg-[#FFFDF9] border-[#F5B041] ring-2 ring-[#F5B041] animate-pulse'
                    : 'bg-[#FFFDF9] border-[#3E2723]/30 hover:bg-[#FBF6EE]'
                }`}
              >
                <RenderTraySvgIcon id={item.id} />
                <span className="text-[9.5px] font-extrabold text-[#3E2723] leading-none mt-0.5 truncate max-w-full">
                  {SHORT_TRAY_NAME[item.id] ?? item.id}
                </span>
                {count > 0 && (
                  <span className="absolute -top-1 -right-1 px-1 min-w-[16px] h-4 rounded-full bg-[#E06D3B] text-white text-[9px] font-black flex items-center justify-center border border-[#3E2723]">
                    {item.maxCount > 1 ? `${count}×` : '✓'}
                  </span>
                )}
              </button>
            );
          })}

          {/* 10th Tile: Condensed Milk Dispenser */}
          <button
            type="button"
            onClick={() => {
              soundEngine.click();
              setCondMilkOpen((v) => !v);
            }}
            title="Mleko skondensowane w gramach (np. 45g do wietnamki)"
            className={`relative flex flex-col items-center justify-center py-1 px-1 rounded-xl border transition active:scale-95 ${
              ws.condensedMilkG > 0
                ? 'bg-[#FFF8E7] border-[#E06D3B] ring-2 ring-[#E06D3B]/50'
                : guidedSubTarget?.startsWith('condensed')
                ? 'bg-[#FFFDF9] border-[#F5B041] ring-2 ring-[#F5B041] animate-pulse'
                : 'bg-[#FFFDF9] border-[#3E2723]/30 hover:bg-[#FBF6EE]'
            }`}
          >
            <svg viewBox="0 0 32 32" className="w-6 h-6">
              <rect x="8" y="6" width="16" height="20" rx="3" fill="#FFF4D2" stroke="#3E2723" strokeWidth="2" />
              <rect x="8" y="12" width="16" height="7" fill="#6FA3C7" />
            </svg>
            <span className="text-[9.5px] font-extrabold text-[#3E2723] leading-none mt-0.5">
              Skondens.
            </span>
            {ws.condensedMilkG > 0 && (
              <span className="absolute -top-1 -right-1 px-1 h-4 rounded-full bg-[#E06D3B] text-white text-[9px] font-black flex items-center justify-center border border-[#3E2723]">
                {ws.condensedMilkG}g
              </span>
            )}
          </button>
        </div>

        {/* Inline Mini Dispenser for Condensed Milk */}
        <AnimatePresence>
          {condMilkOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-1.5 p-1.5 rounded-xl bg-[#FFFDF9] border-2 border-[#3E2723] flex items-center justify-between gap-1"
            >
              <span className="text-[10px] font-extrabold pl-1">Mleko skond.:</span>
              <div className="flex gap-1">
                {[0, 30, 45, 60].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      soundEngine.pour();
                      setCondensedMilkG(g);
                      if (g > 0) onTriggerPour('#FFF4D2');
                      setCondMilkOpen(false);
                    }}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold border ${
                      ws.condensedMilkG === g && g > 0
                        ? 'bg-[#E06D3B] text-white border-[#3E2723]'
                        : 'bg-[#FBF6EE] border-[#3E2723]/40 hover:bg-[#F3E7D3]'
                    }`}
                  >
                    {g}g
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.pour();
                    setCondensedMilkG(ws.condensedMilkG + 5);
                  }}
                  className="px-1.5 py-0.5 rounded-lg text-[10px] font-extrabold bg-[#F3E7D3] border border-[#3E2723]"
                >
                  +5g
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ROW 3: VISUAL BOTTLE RACK, CARAFES, CZEKOLADZIARKA & STEEL JIGGER */}
      <div
        className={`flex-1 min-h-0 bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-2.5 flex flex-col justify-between shadow-md overflow-hidden ${
          guidedZone === 'bottles_rack' ? goldGlow : ''
        }`}
      >
        {/* 4 Bottle Shelf Category Tabs */}
        <div className="grid grid-cols-4 gap-1 shrink-0">
          {(
            [
              { id: 'syropy_bazy', label: 'Syropy/Lem.' },
              { id: 'alko_0proc', label: 'Alko & 0%' },
              { id: 'soki_puree', label: 'Soki/Puree' },
              { id: 'topup_czekolada', label: 'Tonik/Czek.' },
            ] as { id: MixologyIngredientOption['group']; label: string }[]
          ).map((g) => {
            const hasHintHere =
              guidedSubTarget &&
              MIXOLOGY_INGREDIENTS.some(
                (i) => i.group === g.id && i.id === guidedSubTarget
              );
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => handleBottleTab(g.id)}
                className={`py-1 px-1 rounded-lg text-[10px] font-extrabold border transition truncate ${
                  bottleTab === g.id
                    ? 'bg-[#3E2723] text-white border-[#3E2723]'
                    : hasHintHere
                    ? 'bg-[#FFF8E5] text-[#3E2723] border-[#F5B041] ring-2 ring-[#F5B041] animate-pulse'
                    : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                }`}
              >
                {g.label}
              </button>
            );
          })}
        </div>

        {/* Visual Bottles Shelf */}
        <div className="grid grid-cols-4 gap-1.5 my-1.5 overflow-y-auto cafe-scroll pr-0.5 max-h-[108px]">
          {visibleBottles.map((ing) => {
            const vis = BOTTLE_VISUALS[ing.id] ?? { short: ing.id, color: '#C68B59' };
            const isSelected = selectedBottle === ing.id;
            const isHinted = guidedSubTarget === ing.id;
            return (
              <button
                key={ing.id}
                type="button"
                onClick={() => {
                  soundEngine.click();
                  setSelectedBottle(ing.id);
                }}
                title={ing.label}
                className={`flex flex-col items-center p-1 rounded-xl border transition active:scale-95 ${
                  isSelected
                    ? 'bg-[#F3E7D3] border-[#E06D3B] ring-2 ring-[#E06D3B]/50'
                    : isHinted
                    ? 'bg-[#FFF8E5] border-[#F5B041] ring-2 ring-[#F5B041] animate-pulse'
                    : 'bg-[#FBF6EE] border-[#3E2723]/25 hover:border-[#3E2723]'
                }`}
              >
                {/* Illustrated SVG Bottle / Carafe / Czekoladziarka */}
                <svg viewBox="0 0 28 34" className="w-6 h-7 shrink-0">
                  {ing.id === 'czekoladziarka' ? (
                    <>
                      <rect x="5" y="6" width="18" height="24" rx="3" fill="#4B281A" stroke="#3E2723" strokeWidth="1.8" />
                      <rect x="4" y="3" width="20" height="4" rx="1" fill="#C68B59" stroke="#3E2723" strokeWidth="1.4" />
                    </>
                  ) : (
                    <>
                      <rect x="11" y="2" width="6" height="7" rx="1" fill="#3E2723" />
                      <path
                        d="M 10 9 L 6 15 V 31 H 22 V 15 L 18 9 Z"
                        fill={vis.color}
                        stroke="#3E2723"
                        strokeWidth="1.8"
                      />
                      <rect x="8" y="19" width="12" height="6" rx="1" fill="#FFFDF9" opacity="0.88" />
                    </>
                  )}
                </svg>
                <span className="text-[9.5px] font-extrabold text-[#3E2723] leading-tight text-center line-clamp-1">
                  {vis.short}
                </span>
              </button>
            );
          })}
        </div>

        {/* Steel Jigger Measure Strip */}
        <div className="shrink-0 space-y-1">
          <div className="flex flex-wrap gap-1">
            {MIXOLOGY_MEASURES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  soundEngine.click();
                  setSelectedMeasure(m);
                }}
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold border transition ${
                  selectedMeasure === m
                    ? 'bg-[#C68B59] text-white border-[#3E2723]'
                    : 'bg-[#FBF6EE] text-[#3E2723] border-[#3E2723]/30 hover:bg-[#F3E7D3]'
                }`}
              >
                {COMPACT_MEASURE_LABELS[m] ?? m}
              </button>
            ))}
          </div>

          {/* Pour Action Buttons */}
          <div className="grid grid-cols-2 gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={() => handlePourBottle('glass')}
              className="py-1 px-2 rounded-xl bg-[#7A9E7E] hover:bg-[#66896A] active:scale-95 text-white font-display font-bold text-xs border-2 border-[#3E2723] shadow-sm truncate"
            >
              + Do szklanki
            </button>
            <button
              type="button"
              onClick={() => handlePourBottle('shaker')}
              className="py-1 px-2 rounded-xl bg-[#C84B5B] hover:bg-[#B23D4C] active:scale-95 text-white font-display font-bold text-xs border-2 border-[#3E2723] shadow-sm truncate"
            >
              + Do shakera
            </button>
          </div>

          {/* Compact Removable Chips of Poured Items */}
          {ws.mixologyItems.length > 0 && (
            <div className="flex items-center gap-1 overflow-x-auto cafe-scroll pt-0.5 pb-0.5">
              {ws.mixologyItems.map((entry) => (
                <span
                  key={entry.uid}
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9.5px] font-extrabold whitespace-nowrap border border-[#3E2723]/40 ${
                    entry.target === 'shaker'
                      ? 'bg-[#C84B5B]/15 text-[#3E2723]'
                      : 'bg-[#7A9E7E]/20 text-[#3E2723]'
                  }`}
                >
                  {entry.target === 'shaker' ? '[S]' : '[G]'}{' '}
                  {COMPACT_MEASURE_LABELS[entry.measure] ?? entry.measure}{' '}
                  {BOTTLE_VISUALS[entry.item]?.short ?? entry.item}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.click();
                      removeMixologyItem(entry.uid);
                    }}
                    className="text-[#C84B5B] font-black hover:scale-110"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
