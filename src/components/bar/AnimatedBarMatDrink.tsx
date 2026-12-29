import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { CupColor, SaucerColor, WorkspaceState } from '../../data/types';
import { VESSELS_SHELF } from '../../data/catalog';

const CUP_HEX: Record<CupColor, string> = {
  niebieska: '#6FA3C7',
  różowa: '#E598AD',
  zielona: '#7A9E7E',
};

const SAUCER_HEX: Record<SaucerColor, string> = {
  niebieski: '#6FA3C7',
  różowy: '#E598AD',
  zielony: '#7A9E7E',
};

export interface PourAnimationEvent {
  id: number;
  color: string;
}

interface AnimatedBarMatDrinkProps {
  ws: WorkspaceState;
  pourEvent: PourAnimationEvent | null;
  highlightVesselMat: boolean;
  onOpenVesselShelf: () => void;
}

export const AnimatedBarMatDrink: React.FC<AnimatedBarMatDrinkProps> = ({
  ws,
  pourEvent,
  highlightVesselMat,
  onOpenVesselShelf,
}) => {
  // Compute liquid layers dynamically from workspace state
  const layers: { id: string; color: string; weight: number }[] = [];

  if (ws.condensedMilkG > 0) {
    layers.push({ id: 'cond_milk', color: '#FFF4D2', weight: 1.2 });
  }
  if (ws.inGlassItems.some((i) => i.id === 'czekolada_deserowa' || i.id === 'kakao_lyzeczka')) {
    layers.push({ id: 'choc_powder', color: '#4B281A', weight: 0.9 });
  }
  if (ws.steamWandLiquid === 'grzaniec_winny') {
    layers.push({ id: 'grzaniec_w', color: '#7B1E34', weight: 3.6 });
  } else if (ws.steamWandLiquid === 'sok_jablkowy') {
    layers.push({ id: 'grzaniec_b', color: '#D48C2E', weight: 3.6 });
  } else if (ws.steamWandLiquid === 'orange_korzenny') {
    layers.push({ id: 'orange_spice', color: '#E67E22', weight: 1.5 });
  }

  ws.mixologyItems.forEach((m) => {
    if (m.item === 'aperol') {
      layers.push({ id: m.uid, color: '#EE5A24', weight: 1.4 });
    } else if (m.item === 'campari') {
      layers.push({ id: m.uid, color: '#C0392B', weight: 1.4 });
    } else if (m.item === 'prosecco') {
      layers.push({ id: m.uid, color: '#F8E38E', weight: 1.4 });
    } else if (m.item === 'gin' || m.item === 'gin 0%') {
      layers.push({ id: m.uid, color: '#E3F2F8', weight: 1.4 });
    } else if (
      m.item === 'puree z maliny' ||
      m.item === 'LEMONIADA OWOCOWA'
    ) {
      layers.push({ id: m.uid, color: '#DB6B79', weight: 2.3 });
    } else if (m.item === 'LEMONIADA KLASYCZNA') {
      layers.push({ id: m.uid, color: '#88B978', weight: 2.8 });
    } else if (m.item.includes('sok pomarańczowy')) {
      layers.push({ id: m.uid, color: '#F5A623', weight: 1.9 });
    } else if (m.item === 'czekoladziarka') {
      layers.push({ id: m.uid, color: '#482416', weight: 3.4 });
    } else if (m.item === 'half&half') {
      layers.push({ id: m.uid, color: '#F5E6D3', weight: 1.8 });
    } else if (m.item === 'baza kawowa 0%') {
      layers.push({ id: m.uid, color: '#3B2219', weight: 1.4 });
    } else if (m.item.includes('tonik') || m.item === 'woda gazowana') {
      layers.push({ id: m.uid, color: '#D6F2FA', weight: 2.3 });
    } else if (m.item === 'solony karmel') {
      layers.push({ id: m.uid, color: '#C67D38', weight: 0.75 });
    } else {
      layers.push({ id: m.uid, color: '#F2D398', weight: 0.8 });
    }
  });

  if (ws.espressoShots > 0) {
    layers.push({
      id: 'espresso',
      color: '#3A1D12',
      weight: 0.95 * ws.espressoShots,
    });
    // Golden crema line
    layers.push({
      id: 'crema',
      color: '#B87333',
      weight: 0.25,
    });
  }

  if (ws.matchaPowder === 'matcha_2g') {
    layers.push({ id: 'matcha', color: '#6E9E63', weight: 1.7 });
  } else if (ws.matchaPowder === 'hoijcha_2g') {
    layers.push({ id: 'hoijcha', color: '#9C6F44', weight: 1.7 });
  }

  if (ws.teaDose !== 'none' || (ws.kettleTemp !== 'none' && ws.espressoShots > 0)) {
    const isGreen = ws.kettleTemp === '70';
    const isAmericano = ws.espressoShots > 0 && ws.teaDose === 'none';
    layers.push({
      id: 'tea_or_water',
      color: isAmericano ? '#5C301C' : isGreen ? '#C5D887' : '#C87A38',
      weight: 2.6,
    });
  } else if (ws.poursLog.length > 0 || ws.moccamasterBatch !== 'none') {
    layers.push({
      id: 'filter_coffee',
      color: '#6F3B23',
      weight: Math.min(3.5, 0.8 + ws.poursLog.length * 0.55 + (ws.moccamasterBatch !== 'none' ? 2.5 : 0)),
    });
  }

  if (ws.milkType !== 'none') {
    layers.push({
      id: 'milk',
      color: ws.milkType === 'owsiane' ? '#F3E5CE' : '#FFFBF2',
      weight: 2.6,
    });
    if (ws.milkStyle !== 'zimne' && ws.milkStyle !== 'none') {
      layers.push({
        id: 'milk_foam',
        color: '#FFFFFF',
        weight: ws.milkStyle === 'spienione_cappuccino' ? 0.85 : 0.45,
      });
    }
  }

  if (ws.shakerSteps.includes('dry_shake') && ws.shakerSteps.includes('add_egg_white_20g')) {
    layers.push({ id: 'egg_foam', color: '#FFFDF9', weight: 0.95 });
  }

  const totalWeight = layers.reduce((s, l) => s + l.weight, 0);
  const fillRatio = Math.min(0.88, totalWeight > 0 ? Math.max(0.24, totalWeight / 5.5) : 0);

  const hasStandaloneVessel =
    ws.vesselId !== null ||
    ws.brewer !== 'none' ||
    ws.teaMethod !== 'none' ||
    ws.useMatchawan;

  const isCold =
    ws.iceMode !== 'none' ||
    ws.milkType === 'zimne' ||
    ws.mixologyItems.some(
      (m) =>
        m.item.includes('tonik') ||
        m.item === 'woda gazowana' ||
        m.item.includes('LEMONIADA') ||
        m.item === 'prosecco'
    );

  const isFizzy = ws.mixologyItems.some(
    (m) =>
      m.item.includes('tonik') ||
      m.item === 'woda gazowana' ||
      m.item === 'prosecco' ||
      m.item.includes('lemoniada') ||
      m.item.includes('LEMONIADA')
  );

  const isHot =
    !isCold &&
    (ws.espressoShots > 0 ||
      ws.steamWandLiquid !== 'none' ||
      ws.kettleTemp !== 'none' ||
      ws.brewer !== 'none' ||
      (ws.milkType !== 'none' && ws.milkStyle !== 'zimne') ||
      ws.mixologyItems.some((m) => m.item === 'czekoladziarka'));

  // Vessel geometry & styling
  const isStemmed =
    ws.vesselId === 'kieliszek_do_wina' ||
    ws.vesselId === 'kieliszek_szeroki_nozka' ||
    ws.vesselId === 'ryflowana_szklanka_nozka';

  const isWideCoupe = ws.vesselId === 'kieliszek_szeroki_nozka';
  const isLowWide =
    ws.vesselId === 'szklanka_niska_szeroka' ||
    ws.vesselId === 'niska_szklanka' ||
    ws.vesselId === 'niska_szeroka_krysztalowa' ||
    ws.vesselId === 'niska_pomaranczowa_ryflowana' ||
    ws.vesselId === 'malutka_filizanka' ||
    ws.vesselId === 'mala_czarka_ekspres';

  const isTallSlim =
    ws.vesselId === 'szklanka_long' || ws.vesselId === 'duza_szklanka';

  const elevatedOnWater = ws.servingBase === 'maly_talerzyk_na_wodzie';

  const cupLeft = isWideCoupe ? 82 : isTallSlim ? 104 : isLowWide ? 90 : 94;
  const cupRight = isWideCoupe ? 198 : isTallSlim ? 176 : isLowWide ? 190 : 186;
  const cupWidth = cupRight - cupLeft;
  const cupTop = isStemmed
    ? isWideCoupe
      ? 72
      : 62
    : elevatedOnWater
    ? 60
    : isLowWide
    ? 106
    : 76;
  const cupBottom = isStemmed ? 142 : elevatedOnWater ? 128 : 204;
  const cupHeight = cupBottom - cupTop;

  const isOpaqueCeramic =
    ws.vesselId === 'kolorowa_filizanka' ||
    ws.vesselId === 'ciemnozielona_filizanka' ||
    ws.vesselId === 'kubek_dobra_ta_kawa' ||
    ws.vesselId === 'kubek_brazowy_bez_ucha' ||
    ws.vesselId === 'bialy_kubek_zloty_brzeg' ||
    ws.vesselId === 'kubek_z_uszkami_dzieci' ||
    ws.vesselId === 'malutka_filizanka' ||
    ws.vesselId === 'mala_czarka_ekspres';

  const cupBodyFill =
    ws.vesselId === 'kolorowa_filizanka'
      ? CUP_HEX[ws.cupColor ?? 'niebieska']
      : ws.vesselId === 'ciemnozielona_filizanka'
      ? '#2E5A44'
      : ws.vesselId === 'kubek_brazowy_bez_ucha'
      ? '#8D5B4C'
      : ws.vesselId === 'mala_czarka_ekspres'
      ? '#D7B899'
      : ws.vesselId === 'kubek_z_uszkami_dzieci'
      ? '#FDE8D0'
      : ws.vesselId === 'brazowa_ornamentowa_szklanka'
      ? 'rgba(184, 122, 75, 0.36)'
      : ws.vesselId === 'niska_pomaranczowa_ryflowana'
      ? 'rgba(232, 136, 70, 0.42)'
      : isOpaqueCeramic
      ? '#FFFDF9'
      : 'rgba(230, 246, 252, 0.52)';

  const saucerFill =
    ws.servingBase === 'kolorowy_talerzyk'
      ? SAUCER_HEX[ws.saucerColor ?? 'niebieski']
      : ws.servingBase === 'okragla_drewniana_podkladka' ||
        ws.servingBase === 'podluzna_deseczka_z_woda' ||
        ws.servingBase === 'deska_6_elementow'
      ? '#C68B59'
      : ws.servingBase === 'mala_serwetka'
      ? '#FFF8EC'
      : '#E2F1F6';

  // Calculate stacked layer rects from bottom up
  let runningBottom = cupBottom - 4;
  const maxLiquidPx = (cupHeight - 10) * fillRatio;
  const stackedRects = layers.map((l) => {
    const h = totalWeight > 0 ? (l.weight / totalWeight) * maxLiquidPx : 0;
    const y = runningBottom - h;
    runningBottom = y;
    return { ...l, y, h };
  });

  const displayIceCount =
    ws.iceMode === 'duzo_lodu' ? 7 : ws.iceMode === 'cubes' ? Math.min(ws.iceCubes, 9) : 0;

  const hasHandle =
    ws.vesselId === 'malutka_filizanka' ||
    ws.vesselId === 'szklana_filizanka' ||
    ws.vesselId === 'kolorowa_filizanka' ||
    ws.vesselId === 'ciemnozielona_filizanka' ||
    ws.vesselId === 'kubek_dobra_ta_kawa' ||
    ws.vesselId === 'bialy_kubek_zloty_brzeg' ||
    ws.vesselId === 'duza_szklanka_z_uchem';

  const hasWhippedCream = ws.garnishes.some((g) => g.includes('bita śmietana'));
  const hasCocoaDust = ws.garnishes.some((g) => g.includes('kakao'));
  const hasRosePetals = ws.garnishes.some((g) => g.includes('płatki róży'));
  const hasMint = ws.garnishes.some((g) => g.includes('mięta'));
  const hasZestOrange = ws.garnishes.some((g) => g.includes('zest z pomarańczy'));
  const hasZestLemon = ws.garnishes.some((g) => g.includes('zest z cytryny'));
  const hasZestLime = ws.garnishes.some((g) => g.includes('zest z limonki'));
  const hasBiszkopcik = ws.garnishes.some((g) => g.includes('biszkopcik'));
  const hasMalinaLine = ws.garnishes.some((g) => g.includes('malina'));
  const hasCloveOrange = ws.garnishes.some((g) => g.includes('wbitymi goździkami'));
  const hasSaltedCaramelTop = ws.garnishes.some((g) => g.includes('solony karmel'));

  const vesselDisplayTitle = ws.vesselId
    ? VESSELS_SHELF.find((v) => v.id === ws.vesselId)?.label
    : ws.brewer !== 'none'
    ? ws.brewer
    : ws.teaMethod !== 'none'
    ? ws.teaMethod.replace(/_/g, ' ')
    : ws.useMatchawan
    ? 'Matchawan'
    : null;

  return (
    <div className="relative flex flex-col items-center justify-end w-full h-full select-none">
      <svg
        viewBox="0 0 280 250"
        className="w-full max-w-[330px] max-h-[300px] xl:max-w-[370px] xl:max-h-[330px] overflow-visible drop-shadow-md"
        fill="none"
      >
        <defs>
          <clipPath id="bar_mat_vessel_clip">
            <rect
              x={cupLeft + 3}
              y={cupTop + 3}
              width={cupWidth - 6}
              height={cupHeight - 6}
              rx={isStemmed ? (isWideCoupe ? 26 : 16) : 8}
            />
          </clipPath>
        </defs>

        {/* Rubber Bar Mat (Mata barmańska) ALWAYS anchored at bottom */}
        <g>
          <rect
            x="22"
            y="206"
            width="236"
            height="32"
            rx="10"
            fill="#3B2A26"
            stroke="#241613"
            strokeWidth="3"
          />
          <rect
            x="30"
            y="211"
            width="220"
            height="22"
            rx="6"
            fill="#4E3832"
            stroke="#2A1B18"
            strokeWidth="1.5"
          />
          {/* Rubber nubs texture */}
          {Array.from({ length: 18 }).map((_, idx) => (
            <circle
              key={idx}
              cx={40 + idx * 11.8}
              cy={222}
              r="2"
              fill="#2B1C18"
              opacity="0.75"
            />
          ))}
        </g>

        {/* Animated Pouring Stream from top when liquid is added */}
        <AnimatePresence>
          {pourEvent && (
            <motion.rect
              key={pourEvent.id}
              x="136"
              y="-15"
              width="8"
              rx="4"
              fill={pourEvent.color}
              initial={{ height: 0, opacity: 0.95 }}
              animate={{ height: cupTop + 38, opacity: [0.95, 1, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
            />
          )}
        </AnimatePresence>

        {/* Rising Steam Wisps for Hot Drinks */}
        {hasStandaloneVessel && isHot && (
          <g opacity="0.68">
            {[122, 140, 158].map((xPos, i) => (
              <motion.path
                key={xPos}
                d={`M ${xPos} ${cupTop - 8} Q ${xPos - 7} ${cupTop - 24} ${xPos + 3} ${
                  cupTop - 38
                } T ${xPos - 2} ${cupTop - 56}`}
                stroke="#FFFDF9"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
                animate={{
                  y: [0, -10, -18],
                  opacity: [0.15, 0.75, 0],
                }}
                transition={{
                  duration: 2.3,
                  repeat: Infinity,
                  delay: i * 0.65,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </g>
        )}

        {/* EMPTY INVITING SILHOUETTE when no vessel placed */}
        {!hasStandaloneVessel && (
          <g
            onClick={onOpenVesselShelf}
            className="cursor-pointer group"
          >
            <motion.rect
              x="92"
              y="78"
              width="96"
              height="124"
              rx="14"
              fill={highlightVesselMat ? 'rgba(245, 176, 65, 0.22)' : 'rgba(255, 253, 249, 0.22)'}
              stroke={highlightVesselMat ? '#F5B041' : '#FFFDF9'}
              strokeWidth="3"
              strokeDasharray="7 5"
              animate={{
                scale: [1, 1.035, 1],
                opacity: [0.72, 1, 0.72],
              }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <text
              x="140"
              y="135"
              textAnchor="middle"
              fontSize="12"
              fontWeight="800"
              fill="#FFFDF9"
              className="pointer-events-none"
            >
              + Postaw
            </text>
            <text
              x="140"
              y="151"
              textAnchor="middle"
              fontSize="12"
              fontWeight="800"
              fill="#F5B041"
              className="pointer-events-none"
            >
              naczynie
            </text>
          </g>
        )}

        {/* SERVING BASES / SAUCERS / BOARDS */}
        <AnimatePresence>
          {ws.servingBase !== 'none' && (
            <motion.g
              key={ws.servingBase}
              initial={{ scale: 0.8, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 22 }}
            >
              {ws.servingBase === 'maly_talerzyk_na_wodzie' && (
                <>
                  <rect
                    x="112"
                    y="138"
                    width="56"
                    height="68"
                    rx="5"
                    fill="#D4F0F9"
                    fillOpacity="0.82"
                    stroke="#3E2723"
                    strokeWidth="2.8"
                  />
                  <rect x="115" y="154" width="50" height="48" fill="#8CD3E8" opacity="0.65" />
                  <ellipse
                    cx="140"
                    cy="134"
                    rx="48"
                    ry="7"
                    fill="#FFFDF9"
                    stroke="#3E2723"
                    strokeWidth="2.8"
                  />
                </>
              )}

              {ws.servingBase === 'podluzna_deseczka_z_woda' && (
                <>
                  <rect
                    x="38"
                    y="202"
                    width="204"
                    height="11"
                    rx="4"
                    fill="#B07240"
                    stroke="#3E2723"
                    strokeWidth="2.6"
                  />
                  <rect
                    x="196"
                    y="150"
                    width="34"
                    height="52"
                    rx="4"
                    fill="#D4F0F9"
                    stroke="#3E2723"
                    strokeWidth="2.4"
                  />
                  <rect x="199" y="164" width="28" height="35" fill="#8CD3E8" opacity="0.68" />
                </>
              )}

              {ws.servingBase === 'deska_6_elementow' && (
                <>
                  <rect
                    x="28"
                    y="201"
                    width="224"
                    height="12"
                    rx="5"
                    fill="#A86B3B"
                    stroke="#3E2723"
                    strokeWidth="2.6"
                  />
                  {/* Cork pad under mug */}
                  <rect
                    x="96"
                    y="196"
                    width="88"
                    height="6"
                    rx="2"
                    fill="#D29B68"
                    stroke="#3E2723"
                    strokeWidth="1.8"
                  />
                  {/* 3 little jars on left of board */}
                  <rect x="36" y="179" width="15" height="22" rx="3" fill="#F39C12" stroke="#3E2723" strokeWidth="2" />
                  <rect x="54" y="179" width="15" height="22" rx="3" fill="#C84B5B" stroke="#3E2723" strokeWidth="2" />
                  <rect x="72" y="179" width="15" height="22" rx="3" fill="#8D5B4C" stroke="#3E2723" strokeWidth="2" />
                  {/* Orange slices + rosemary sprig on right */}
                  <circle cx="216" cy="193" r="9" fill="#F39C12" stroke="#3E2723" strokeWidth="1.8" />
                  <path d="M 202 190 L 234 182" stroke="#4F7942" strokeWidth="3" strokeLinecap="round" />
                </>
              )}

              {ws.servingBase !== 'maly_talerzyk_na_wodzie' &&
                ws.servingBase !== 'podluzna_deseczka_z_woda' &&
                ws.servingBase !== 'deska_6_elementow' && (
                  <ellipse
                    cx="140"
                    cy="206"
                    rx="64"
                    ry="8.5"
                    fill={saucerFill}
                    stroke="#3E2723"
                    strokeWidth="2.8"
                  />
                )}
            </motion.g>
          )}
        </AnimatePresence>

        {/* STRAW */}
        {ws.straw !== 'brak' && hasStandaloneVessel && (
          <motion.line
            initial={{ y: -35, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            x1="158"
            y1={cupTop - 34}
            x2="138"
            y2={cupBottom - 12}
            stroke={ws.straw === 'zlota_rurka' ? '#E5B44B' : '#3E2723'}
            strokeWidth="6"
            strokeLinecap="round"
          />
        )}

        {/* ACTIVE VESSEL WITH SPRING DROP */}
        <AnimatePresence mode="popLayout">
          {hasStandaloneVessel && (
            <motion.g
              key={ws.vesselId ?? ws.brewer ?? ws.teaMethod ?? 'matchawan'}
              initial={{ y: -48, scale: 0.86, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 350, damping: 21 }}
            >
              {/* Kids cup double handles */}
              {ws.vesselId === 'kubek_z_uszkami_dzieci' && (
                <>
                  <path
                    d={`M ${cupLeft} ${cupTop + 20} C ${cupLeft - 24} ${cupTop + 20}, ${cupLeft - 24} ${
                      cupBottom - 22
                    }, ${cupLeft} ${cupBottom - 22}`}
                    stroke="#3E2723"
                    strokeWidth="5"
                    fill="none"
                  />
                  <path
                    d={`M ${cupRight} ${cupTop + 20} C ${cupRight + 24} ${cupTop + 20}, ${cupRight + 24} ${
                      cupBottom - 22
                    }, ${cupRight} ${cupBottom - 22}`}
                    stroke="#3E2723"
                    strokeWidth="5"
                    fill="none"
                  />
                </>
              )}

              {/* Standard right handle */}
              {hasHandle && (
                <path
                  d={`M ${cupRight} ${cupTop + 18} C ${cupRight + 26} ${cupTop + 18}, ${cupRight + 26} ${
                    cupBottom - 20
                  }, ${cupRight} ${cupBottom - 20}`}
                  stroke={ws.vesselId === 'bialy_kubek_zloty_brzeg' ? '#D4A359' : '#3E2723'}
                  strokeWidth="5.5"
                  fill="none"
                />
              )}

              {/* Exterior Vessel Body */}
              <rect
                x={cupLeft}
                y={cupTop}
                width={cupWidth}
                height={cupHeight}
                rx={isStemmed ? (isWideCoupe ? 28 : 18) : 10}
                fill={cupBodyFill}
                stroke="#3E2723"
                strokeWidth="3.4"
              />

              {/* Gold rim on bialy_kubek_zloty_brzeg */}
              {ws.vesselId === 'bialy_kubek_zloty_brzeg' && (
                <line
                  x1={cupLeft + 1}
                  y1={cupTop + 3}
                  x2={cupRight - 1}
                  y2={cupTop + 3}
                  stroke="#D4A359"
                  strokeWidth="5"
                />
              )}

              {/* Stemmed glass foot */}
              {isStemmed && (
                <>
                  <line x1="140" y1={cupBottom} x2="140" y2="202" stroke="#3E2723" strokeWidth="4" />
                  <ellipse
                    cx="140"
                    cy="202"
                    rx="30"
                    ry="5.5"
                    fill="#E8F4F8"
                    stroke="#3E2723"
                    strokeWidth="2.8"
                  />
                </>
              )}

              {/* INSIDE CLIPPED FLUID LAYERS, BUBBLES, ICE & FRUITS */}
              <g clipPath="url(#bar_mat_vessel_clip)">
                {!isOpaqueCeramic
                  ? stackedRects.map((l) => (
                      <motion.rect
                        key={l.id}
                        x={cupLeft}
                        width={cupWidth}
                        fill={l.color}
                        initial={{ y: cupBottom, height: 0 }}
                        animate={{ y: l.y, height: l.h + 1.5 }}
                        transition={{ duration: 0.42, ease: 'easeOut' }}
                      />
                    ))
                  : stackedRects.length > 0 && (
                      <motion.rect
                        x={cupLeft}
                        y={cupTop + 4}
                        width={cupWidth}
                        height="16"
                        fill={stackedRects[stackedRects.length - 1].color}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      />
                    )}

                {/* Latte art heart on steamed milk / oat milk */}
                {ws.milkType !== 'none' &&
                  (ws.milkStyle === 'latte_art' ||
                    ws.milkStyle === 'flat_white' ||
                    ws.milkStyle === 'latte') && (
                    <path
                      d={`M 140 ${cupTop + 16} C 133 ${cupTop + 8}, 125 ${cupTop + 12}, 140 ${
                        cupTop + 22
                      } C 155 ${cupTop + 12}, 147 ${cupTop + 8}, 140 ${cupTop + 16} Z`}
                      fill="#FFFDF9"
                      opacity="0.88"
                    />
                  )}

                {/* Fizzy carbonation bubbles */}
                {isFizzy &&
                  !isOpaqueCeramic &&
                  [114, 130, 148, 164].map((bx, i) => (
                    <motion.circle
                      key={bx}
                      cx={bx}
                      cy={cupBottom - 12}
                      r="2.2"
                      fill="#FFFFFF"
                      opacity="0.75"
                      animate={{
                        y: [0, -(cupHeight * 0.65)],
                        opacity: [0.85, 0.1],
                      }}
                      transition={{
                        duration: 1.6 + i * 0.3,
                        repeat: Infinity,
                        delay: i * 0.35,
                      }}
                    />
                  ))}

                {/* Dropping & Bobbing Ice Cubes */}
                {Array.from({ length: displayIceCount }).map((_, idx) => {
                  const col = idx % 3;
                  const row = Math.floor(idx / 3);
                  const ix = cupLeft + 13 + col * 23;
                  const iy = cupTop + 18 + row * 21;
                  return (
                    <motion.rect
                      key={`ice_${idx}`}
                      x={ix}
                      width="18"
                      height="18"
                      rx="4"
                      fill="#FFFFFF"
                      fillOpacity="0.82"
                      stroke="#3E2723"
                      strokeWidth="1.5"
                      initial={{ y: cupTop - 65, rotate: -18, opacity: 0 }}
                      animate={{
                        y: [iy, iy - 2.5, iy],
                        rotate: idx % 2 === 0 ? 6 : -6,
                        opacity: 1,
                      }}
                      transition={{
                        y: { duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.15 },
                        opacity: { duration: 0.2 },
                      }}
                    />
                  );
                })}

                {/* Fruits & Spices inside glass */}
                {ws.inGlassItems.some((i) => i.id === 'plaster_pomaranczy_pol') && (
                  <path
                    d={`M ${cupLeft + 12} ${cupBottom - 16} A 18 18 0 0 1 ${cupLeft + 48} ${
                      cupBottom - 16
                    } Z`}
                    fill="#F39C12"
                    stroke="#3E2723"
                    strokeWidth="2"
                  />
                )}
                {ws.inGlassItems.some((i) => i.id === 'gruszka_gozdziki') && (
                  <g>
                    <ellipse
                      cx={cupLeft + 30}
                      cy={cupBottom - 22}
                      rx="14"
                      ry="9"
                      fill="#E8D58E"
                      stroke="#3E2723"
                      strokeWidth="1.8"
                    />
                    <circle cx={cupLeft + 26} cy={cupBottom - 22} r="1.8" fill="#3E2723" />
                    <circle cx={cupLeft + 33} cy={cupBottom - 23} r="1.8" fill="#3E2723" />
                  </g>
                )}
                {ws.inGlassItems.some((i) => i.id === 'imbir') && (
                  <ellipse
                    cx={cupRight - 24}
                    cy={cupBottom - 18}
                    rx="9"
                    ry="6"
                    fill="#F2C96B"
                    stroke="#3E2723"
                    strokeWidth="1.6"
                  />
                )}
                {ws.inGlassItems.some((i) => i.id === 'anyz') && (
                  <path
                    d={`M 140 ${cupBottom - 34} L 143 ${cupBottom - 25} L 152 ${cupBottom - 25} L 145 ${
                      cupBottom - 19
                    } L 147 ${cupBottom - 10} L 140 ${cupBottom - 16} L 133 ${cupBottom - 10} L 135 ${
                      cupBottom - 19
                    } L 128 ${cupBottom - 25} L 137 ${cupBottom - 25} Z`}
                    fill="#6E3B23"
                    stroke="#3E2723"
                    strokeWidth="1.3"
                  />
                )}
                {ws.inGlassItems.some((i) => i.id === 'cynamon') && (
                  <line
                    x1={cupRight - 18}
                    y1={cupTop + 16}
                    x2={cupRight - 30}
                    y2={cupBottom - 8}
                    stroke="#7E4826"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                )}
                {ws.inGlassItems.some((i) => i.id === 'czastki_limonki') && (
                  <g>
                    <path
                      d={`M ${cupLeft + 12} ${cupBottom - 15} A 13 13 0 0 1 ${cupLeft + 38} ${
                        cupBottom - 15
                      } Z`}
                      fill="#8BC34A"
                      stroke="#3E2723"
                      strokeWidth="1.8"
                    />
                    {(ws.inGlassItems.find((i) => i.id === 'czastki_limonki')?.count ?? 0) >= 2 && (
                      <path
                        d={`M ${cupLeft + 36} ${cupBottom - 15} A 13 13 0 0 1 ${cupLeft + 62} ${
                          cupBottom - 15
                        } Z`}
                        fill="#7CB342"
                        stroke="#3E2723"
                        strokeWidth="1.8"
                      />
                    )}
                  </g>
                )}
              </g>

              {/* Ribbed / Crystal / Printed exterior details */}
              {(ws.vesselId === 'szklanka_ryflowana_przezroczysta' ||
                ws.vesselId === 'ryflowana_szklanka_nozka' ||
                ws.vesselId === 'niska_pomaranczowa_ryflowana') && (
                <path
                  d={`M ${cupLeft + 18} ${cupTop + 6} V ${cupBottom - 6} M 140 ${cupTop + 6} V ${
                    cupBottom - 6
                  } M ${cupRight - 18} ${cupTop + 6} V ${cupBottom - 6}`}
                  stroke="#3E2723"
                  strokeWidth="1.4"
                  opacity="0.32"
                />
              )}

              {(ws.vesselId === 'krysztalowa_szklanka' ||
                ws.vesselId === 'niska_szeroka_krysztalowa') && (
                <path
                  d={`M ${cupLeft + 8} ${cupBottom - 44} L 140 ${cupBottom - 12} L ${cupRight - 8} ${
                    cupBottom - 44
                  }`}
                  stroke="#FFFDF9"
                  strokeWidth="1.8"
                  opacity="0.55"
                />
              )}

              {/* Cold condensation droplets on exterior */}
              {isCold && !isOpaqueCeramic && (
                <g fill="#FFFFFF" opacity="0.7">
                  <circle cx={cupLeft + 8} cy={cupTop + 34} r="2" />
                  <circle cx={cupRight - 9} cy={cupTop + 52} r="2.3" />
                  <circle cx={cupLeft + 14} cy={cupBottom - 36} r="1.8" />
                </g>
              )}

              {/* Phin brewer perched on top for wietnamka */}
              {ws.brewer === 'phin (zaparzacz)' && (
                <g>
                  <rect
                    x="108"
                    y={cupTop - 32}
                    width="64"
                    height="29"
                    rx="4"
                    fill="#B0BEC5"
                    stroke="#3E2723"
                    strokeWidth="2.6"
                  />
                  <line
                    x1={cupLeft - 4}
                    y1={cupTop - 2}
                    x2={cupRight + 4}
                    y2={cupTop - 2}
                    stroke="#3E2723"
                    strokeWidth="3.5"
                  />
                </g>
              )}

              {/* GARNISHES ON TOP */}
              {hasWhippedCream && (
                <path
                  d={`M ${cupLeft + 8} ${cupTop} Q 140 ${cupTop - 42} ${cupRight - 8} ${cupTop} Z`}
                  fill="#FFFDF9"
                  stroke="#3E2723"
                  strokeWidth="2.8"
                />
              )}
              {hasCocoaDust && (
                <g fill="#4E2A1E">
                  <circle cx="128" cy={cupTop - 12} r="2" />
                  <circle cx="140" cy={cupTop - 18} r="2" />
                  <circle cx="152" cy={cupTop - 11} r="2" />
                  <circle cx="135" cy={cupTop - 7} r="1.6" />
                </g>
              )}
              {hasSaltedCaramelTop && (
                <path
                  d={`M ${cupLeft + 16} ${cupTop + 2} Q 132 ${cupTop - 4} 140 ${cupTop + 3} T ${
                    cupRight - 16
                  } ${cupTop + 2}`}
                  stroke="#C67D38"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              )}
              {hasRosePetals && (
                <g fill="#D85C7A" stroke="#3E2723" strokeWidth="1.2">
                  <ellipse cx="130" cy={cupTop + 3} rx="6" ry="3" />
                  <ellipse cx="146" cy={cupTop + 4} rx="5.5" ry="2.8" />
                </g>
              )}
              {hasMint && (
                <g fill="#5E9E56" stroke="#3E2723" strokeWidth="1.6">
                  <ellipse
                    cx="134"
                    cy={cupTop - 5}
                    rx="9"
                    ry="4.8"
                    transform={`rotate(-25 134 ${cupTop - 5})`}
                  />
                  <ellipse
                    cx="148"
                    cy={cupTop - 5}
                    rx="9"
                    ry="4.8"
                    transform={`rotate(25 148 ${cupTop - 5})`}
                  />
                </g>
              )}
              {(hasZestOrange || hasZestLemon || hasZestLime) && (
                <path
                  d={`M ${cupRight - 4} ${cupTop - 10} Q ${cupRight + 13} ${cupTop + 2} ${
                    cupRight - 2
                  } ${cupTop + 15}`}
                  stroke={
                    hasZestOrange ? '#F39C12' : hasZestLemon ? '#F1C40F' : '#7CB342'
                  }
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
              )}
              {hasBiszkopcik && (
                <rect
                  x={cupLeft - 8}
                  y={cupTop - 8}
                  width="54"
                  height="11"
                  rx="5.5"
                  fill="#F0C987"
                  stroke="#3E2723"
                  strokeWidth="2"
                />
              )}
              {hasMalinaLine && (
                <line
                  x1={cupLeft + 20}
                  y1={cupTop + 3}
                  x2={cupRight - 20}
                  y2={cupTop + 3}
                  stroke="#C84B5B"
                  strokeWidth="4"
                  strokeDasharray="4 2.5"
                />
              )}
              {hasCloveOrange && (
                <g>
                  <circle
                    cx={cupRight - 10}
                    cy={cupTop + 4}
                    r="14"
                    fill="#F39C12"
                    stroke="#3E2723"
                    strokeWidth="2.2"
                  />
                  <circle cx={cupRight - 14} cy={cupTop + 2} r="1.6" fill="#3E2723" />
                  <circle cx={cupRight - 7} cy={cupTop + 6} r="1.6" fill="#3E2723" />
                </g>
              )}
            </motion.g>
          )}
        </AnimatePresence>

        {/* SPOON & SUGAR PACKETS ON SAUCER / MAT */}
        {ws.spoon !== 'brak' && (
          <motion.g initial={{ x: -16, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
            <line
              x1="62"
              y1={ws.spoon === 'dluga' ? 132 : ws.spoon === 'srednia' ? 152 : 168}
              x2="62"
              y2="202"
              stroke="#90A4AE"
              strokeWidth="3.6"
              strokeLinecap="round"
            />
            <ellipse
              cx="62"
              cy="203"
              rx="5.5"
              ry="7.5"
              fill="#CFD8DC"
              stroke="#3E2723"
              strokeWidth="1.8"
            />
          </motion.g>
        )}

        {ws.sugar !== 'brak' && (
          <motion.g initial={{ x: 16, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
            <rect
              x="204"
              y="186"
              width="20"
              height="16"
              rx="2.5"
              fill="#D29B68"
              stroke="#3E2723"
              strokeWidth="1.8"
            />
            {(ws.sugar === '1_bialy_1_brazowy' || ws.sugar === '2_cukry') && (
              <rect
                x="218"
                y="183"
                width="20"
                height="16"
                rx="2.5"
                fill="#FFFDF9"
                stroke="#3E2723"
                strokeWidth="1.8"
              />
            )}
          </motion.g>
        )}
      </svg>

      {/* Subtle floating badge showing current vessel on mat (click to swap) */}
      {vesselDisplayTitle && (
        <button
          type="button"
          onClick={onOpenVesselShelf}
          className={`-mt-1 px-3 py-0.5 rounded-full text-[11px] font-extrabold border transition truncate max-w-[260px] ${
            highlightVesselMat
              ? 'bg-[#F5B041] text-[#3E2723] border-[#3E2723] ring-2 ring-[#F5B041] animate-pulse'
              : 'bg-[#2C1B17]/80 text-[#FFFDF9] border-[#C68B59]/60 hover:bg-[#3E2723]'
          }`}
          title="Kliknij, aby zmienić naczynie"
        >
          {vesselDisplayTitle}
          {ws.vesselId === 'kolorowa_filizanka' && ws.cupColor ? ` (${ws.cupColor})` : ''}
        </button>
      )}
    </div>
  );
};
