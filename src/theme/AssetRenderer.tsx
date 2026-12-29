import React, { useState } from 'react';
import { themeConfig } from './theme.config';
import type { CupColor, SaucerColor, WorkspaceState } from '../data/types';

const missingAssetCache = new Set<string>();

interface OptionalPngProps {
  src?: string;
  alt: string;
  className?: string;
  fallback: React.ReactNode;
}

export const AssetWithFallback: React.FC<OptionalPngProps> = ({
  src,
  alt,
  className,
  fallback,
}) => {
  const [failed, setFailed] = useState<boolean>(() => !src || missingAssetCache.has(src));

  if (!src || failed) {
    return <>{fallback}</>;
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => {
        missingAssetCache.add(src);
        setFailed(true);
      }}
    />
  );
};

// ============================================================================
// 1. Cozy Guest Character SVG Portraits
// ============================================================================

export const GuestAvatar: React.FC<{
  guestId: string;
  mood?: 'neutral' | 'happy' | 'mistake';
  className?: string;
}> = ({ guestId, mood = 'neutral', className = 'w-20 h-20' }) => {
  const pngSrc = themeConfig.assets.guests[guestId];

  const mouthPath =
    mood === 'happy'
      ? 'M 42 63 Q 50 71 58 63'
      : mood === 'mistake'
      ? 'M 44 66 Q 50 62 56 66'
      : 'M 44 63 Q 50 67 56 63';

  const fallback = (
    <svg viewBox="0 0 100 100" className={className} fill="none">
      <defs>
        <linearGradient id={`bg_${guestId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDF3E3" />
          <stop offset="100%" stopColor="#EAD3B3" />
        </linearGradient>
      </defs>
      {/* Frame background */}
      <circle
        cx="50"
        cy="50"
        r="46"
        fill={`url(#bg_${guestId})`}
        stroke="#3E2723"
        strokeWidth="3"
      />
      {/* Cozy cafe pendant lamp hint */}
      <path d="M 22 8 L 22 18" stroke="#C68B59" strokeWidth="2" />
      <path d="M 16 20 Q 22 14 28 20 Z" fill="#E06D3B" stroke="#3E2723" strokeWidth="1.8" />

      {/* Clothing / Shoulders */}
      {guestId === 'student' && (
        <>
          <path
            d="M 20 92 Q 25 72 50 72 Q 75 72 80 92"
            fill="#E06D3B"
            stroke="#3E2723"
            strokeWidth="2.8"
          />
          {/* Hoodie strings & backpack strap */}
          <path d="M 33 75 L 31 91" stroke="#3E2723" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M 45 74 L 45 85 M 55 74 L 55 85" stroke="#FBF6EE" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {guestId === 'designer' && (
        <>
          <path
            d="M 20 92 Q 26 72 50 72 Q 74 72 80 92"
            fill="#7A9E7E"
            stroke="#3E2723"
            strokeWidth="2.8"
          />
          <rect
            x="41"
            y="67"
            width="18"
            height="9"
            rx="4"
            fill="#638767"
            stroke="#3E2723"
            strokeWidth="2.2"
          />
        </>
      )}

      {guestId === 'office_worker' && (
        <>
          <path
            d="M 19 92 Q 25 72 50 72 Q 75 72 81 92"
            fill="#A47148"
            stroke="#3E2723"
            strokeWidth="2.8"
          />
          {/* Shirt collar & tie */}
          <polygon points="43,72 50,82 57,72" fill="#FFFDF9" stroke="#3E2723" strokeWidth="2" />
          <path d="M 50 77 L 50 90" stroke="#C84B5B" strokeWidth="3.2" strokeLinecap="round" />
        </>
      )}

      {guestId === 'beret_lady' && (
        <>
          <path
            d="M 20 92 Q 26 72 50 72 Q 74 72 80 92"
            fill="#D8B48E"
            stroke="#3E2723"
            strokeWidth="2.8"
          />
          {/* Scarf */}
          <path
            d="M 36 72 Q 50 81 64 72"
            fill="#C84B5B"
            stroke="#3E2723"
            strokeWidth="2.2"
          />
        </>
      )}

      {/* Neck & Head */}
      <rect x="44" y="63" width="12" height="10" rx="4" fill="#F6D0B1" stroke="#3E2723" strokeWidth="2.2" />
      <circle cx="50" cy="49" r="20" fill="#FAD9BE" stroke="#3E2723" strokeWidth="2.8" />

      {/* Warm blush */}
      <ellipse cx="38" cy="55" rx="3.8" ry="2.2" fill="#E9968A" opacity="0.65" />
      <ellipse cx="62" cy="55" rx="3.8" ry="2.2" fill="#E9968A" opacity="0.65" />

      {/* Hair & Headwear per guest */}
      {guestId === 'student' && (
        <path
          d="M 29 46 Q 28 26 50 26 Q 71 26 71 45 Q 64 35 53 37 Q 41 34 29 46 Z"
          fill="#6D4C41"
          stroke="#3E2723"
          strokeWidth="2.6"
        />
      )}

      {guestId === 'designer' && (
        <>
          <path
            d="M 28 54 Q 26 26 50 26 Q 74 26 72 54 Q 70 38 56 35 Q 40 35 28 54 Z"
            fill="#3E2723"
            stroke="#3E2723"
            strokeWidth="2.4"
          />
          {/* Round glasses */}
          <circle cx="42" cy="49" r="6.5" fill="#FFFDF9" fillOpacity="0.35" stroke="#3E2723" strokeWidth="2.4" />
          <circle cx="58" cy="49" r="6.5" fill="#FFFDF9" fillOpacity="0.35" stroke="#3E2723" strokeWidth="2.4" />
          <path d="M 48.5 49 L 51.5 49" stroke="#3E2723" strokeWidth="2.2" />
        </>
      )}

      {guestId === 'office_worker' && (
        <>
          <path
            d="M 30 44 Q 31 27 51 27 Q 69 27 70 44 Q 61 36 48 37 Q 37 37 30 44 Z"
            fill="#5D4037"
            stroke="#3E2723"
            strokeWidth="2.5"
          />
          {mood !== 'happy' && (
            <>
              <path d="M 38 46 L 45 46" stroke="#3E2723" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M 55 46 L 62 46" stroke="#3E2723" strokeWidth="2.2" strokeLinecap="round" />
            </>
          )}
        </>
      )}

      {guestId === 'beret_lady' && (
        <>
          <path
            d="M 29 50 Q 28 34 36 33 M 71 50 Q 72 34 64 33"
            stroke="#8D6E63"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Berry Beret */}
          <path
            d="M 26 37 Q 28 20 53 21 Q 75 22 73 36 Q 52 32 26 37 Z"
            fill="#C84B5B"
            stroke="#3E2723"
            strokeWidth="2.6"
          />
          <path d="M 51 21 L 54 16" stroke="#3E2723" strokeWidth="2.6" strokeLinecap="round" />
          {/* Pearl earrings */}
          <circle cx="30" cy="55" r="2.5" fill="#FFFDF9" stroke="#3E2723" strokeWidth="1.5" />
          <circle cx="70" cy="55" r="2.5" fill="#FFFDF9" stroke="#3E2723" strokeWidth="1.5" />
        </>
      )}

      {/* Eyes */}
      <circle cx="42" cy="49" r="2.3" fill="#3E2723" />
      <circle cx="58" cy="49" r="2.3" fill="#3E2723" />

      {/* Mouth */}
      <path d={mouthPath} stroke="#3E2723" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </svg>
  );

  return <AssetWithFallback src={pngSrc} alt={guestId} className={className} fallback={fallback} />;
};

// ============================================================================
// 2. Vessel Shelf SVG Icons (All 22 Vessels from recipes.json)
// ============================================================================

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

export const VesselIcon: React.FC<{
  vesselId: string;
  cupColor?: CupColor | null;
  className?: string;
}> = ({ vesselId, cupColor, className = 'w-12 h-12' }) => {
  const pngSrc = themeConfig.assets.vessels[vesselId];
  const colorFill = cupColor ? CUP_HEX[cupColor] : '#6FA3C7';

  const fallback = (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      {/* Stemmed wine glass */}
      {vesselId === 'kieliszek_do_wina' && (
        <>
          <path
            d="M 18 12 C 18 32, 46 32, 46 12 Z"
            fill="#E8F4F8"
            fillOpacity="0.65"
            stroke="#3E2723"
            strokeWidth="2.5"
          />
          <line x1="32" y1="28" x2="32" y2="52" stroke="#3E2723" strokeWidth="2.6" />
          <ellipse cx="32" cy="53" rx="12" ry="3" fill="#E8F4F8" stroke="#3E2723" strokeWidth="2.4" />
        </>
      )}

      {/* Wide coupe stemmed glass (Virgin Espresso Martini) */}
      {vesselId === 'kieliszek_szeroki_nozka' && (
        <>
          <path
            d="M 12 16 Q 32 34 52 16 Z"
            fill="#E8F4F8"
            fillOpacity="0.7"
            stroke="#3E2723"
            strokeWidth="2.5"
          />
          <line x1="32" y1="25" x2="32" y2="52" stroke="#3E2723" strokeWidth="2.6" />
          <ellipse cx="32" cy="53" rx="13" ry="3" fill="#E8F4F8" stroke="#3E2723" strokeWidth="2.4" />
        </>
      )}

      {/* Ribbed stemmed glass (Raspberry Sour 0%) */}
      {vesselId === 'ryflowana_szklanka_nozka' && (
        <>
          <rect
            x="17"
            y="11"
            width="30"
            height="25"
            rx="5"
            fill="#E8F4F8"
            fillOpacity="0.7"
            stroke="#3E2723"
            strokeWidth="2.5"
          />
          <path d="M 24 12 V 35 M 32 12 V 35 M 40 12 V 35" stroke="#3E2723" strokeWidth="1.3" opacity="0.5" />
          <line x1="32" y1="36" x2="32" y2="52" stroke="#3E2723" strokeWidth="2.8" />
          <ellipse cx="32" cy="53" rx="12" ry="3" fill="#E8F4F8" stroke="#3E2723" strokeWidth="2.4" />
        </>
      )}

      {/* Tiny espresso cup */}
      {vesselId === 'malutka_filizanka' && (
        <>
          <path d="M 44 30 C 51 30, 51 42, 43 42" stroke="#3E2723" strokeWidth="2.6" fill="none" />
          <path
            d="M 19 26 H 45 L 41 46 Q 32 50 23 46 Z"
            fill="#FFFDF9"
            stroke="#3E2723"
            strokeWidth="2.6"
          />
        </>
      )}

      {/* Handleless espresso czarka */}
      {vesselId === 'mala_czarka_ekspres' && (
        <path
          d="M 19 27 H 45 L 42 47 Q 32 51 22 47 Z"
          fill="#D7B899"
          stroke="#3E2723"
          strokeWidth="2.6"
        />
      )}

      {/* Clear glass cup */}
      {vesselId === 'szklana_filizanka' && (
        <>
          <path d="M 47 26 C 55 26, 55 41, 46 41" stroke="#3E2723" strokeWidth="2.5" fill="none" />
          <path
            d="M 15 22 H 48 L 44 47 Q 31.5 51 19 47 Z"
            fill="#E4F2F7"
            fillOpacity="0.7"
            stroke="#3E2723"
            strokeWidth="2.5"
          />
        </>
      )}

      {/* Colorful ceramic cup */}
      {vesselId === 'kolorowa_filizanka' && (
        <>
          <path d="M 48 25 C 56 25, 56 42, 47 42" stroke="#3E2723" strokeWidth="2.8" fill="none" />
          <path
            d="M 14 21 H 49 L 45 48 Q 31.5 52 18 48 Z"
            fill={colorFill}
            stroke="#3E2723"
            strokeWidth="2.6"
          />
        </>
      )}

      {/* Deep forest green cup (Gorąca czekolada) */}
      {vesselId === 'ciemnozielona_filizanka' && (
        <>
          <path d="M 48 25 C 56 25, 56 42, 47 42" stroke="#3E2723" strokeWidth="2.8" fill="none" />
          <path
            d="M 14 21 H 49 L 45 48 Q 31.5 52 18 48 Z"
            fill="#2E5A44"
            stroke="#3E2723"
            strokeWidth="2.6"
          />
        </>
      )}

      {/* Tall latte glass */}
      {vesselId === 'duza_szklanka' && (
        <polygon
          points="19,12 45,12 41,53 23,53"
          fill="#E4F2F7"
          fillOpacity="0.7"
          stroke="#3E2723"
          strokeWidth="2.5"
        />
      )}

      {/* Long highball glass */}
      {vesselId === 'szklanka_long' && (
        <rect
          x="21"
          y="9"
          width="22"
          height="45"
          rx="2"
          fill="#E4F2F7"
          fillOpacity="0.72"
          stroke="#3E2723"
          strokeWidth="2.5"
        />
      )}

      {/* White ceramic mug */}
      {vesselId === 'kubek_dobra_ta_kawa' && (
        <>
          <path d="M 45 22 C 54 22, 54 42, 45 42" stroke="#3E2723" strokeWidth="2.8" fill="none" />
          <rect
            x="16"
            y="16"
            width="29"
            height="34"
            rx="4"
            fill="#FFFDF9"
            stroke="#3E2723"
            strokeWidth="2.6"
          />
          <line x1="22" y1="33" x2="39" y2="33" stroke="#E06D3B" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
        </>
      )}

      {/* Brown handleless mug */}
      {vesselId === 'kubek_brazowy_bez_ucha' && (
        <path
          d="M 18 16 H 46 L 43 50 Q 32 53 21 50 Z"
          fill="#8D5B4C"
          stroke="#3E2723"
          strokeWidth="2.6"
        />
      )}

      {/* White mug with gold rim (Kakao) */}
      {vesselId === 'bialy_kubek_zloty_brzeg' && (
        <>
          <path d="M 45 22 C 54 22, 54 42, 45 42" stroke="#D4A359" strokeWidth="3" fill="none" />
          <rect
            x="16"
            y="17"
            width="29"
            height="33"
            rx="4"
            fill="#FFFDF9"
            stroke="#3E2723"
            strokeWidth="2.5"
          />
          <line x1="16" y1="19" x2="45" y2="19" stroke="#D4A359" strokeWidth="3.5" />
        </>
      )}

      {/* Kids two-ear mug (Babyccino) */}
      {vesselId === 'kubek_z_uszkami_dzieci' && (
        <>
          <path d="M 18 26 C 10 26, 10 40, 18 40" stroke="#3E2723" strokeWidth="2.6" fill="none" />
          <path d="M 46 26 C 54 26, 54 40, 46 40" stroke="#3E2723" strokeWidth="2.6" fill="none" />
          <rect
            x="18"
            y="21"
            width="28"
            height="26"
            rx="6"
            fill="#FDE8D0"
            stroke="#3E2723"
            strokeWidth="2.5"
          />
          <circle cx="27" cy="33" r="1.8" fill="#3E2723" />
          <circle cx="37" cy="33" r="1.8" fill="#3E2723" />
          <path d="M 29 38 Q 32 41 35 38" stroke="#3E2723" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}

      {/* Ribbed clear glass */}
      {vesselId === 'szklanka_ryflowana_przezroczysta' && (
        <>
          <rect
            x="18"
            y="15"
            width="28"
            height="36"
            rx="3"
            fill="#E4F2F7"
            fillOpacity="0.7"
            stroke="#3E2723"
            strokeWidth="2.5"
          />
          <path d="M 25 16 V 50 M 32 16 V 50 M 39 16 V 50" stroke="#3E2723" strokeWidth="1.3" opacity="0.45" />
        </>
      )}

      {/* Low wide glass / Low glass */}
      {(vesselId === 'szklanka_niska_szeroka' || vesselId === 'niska_szklanka') && (
        <rect
          x="16"
          y="24"
          width="32"
          height="27"
          rx="3"
          fill="#E4F2F7"
          fillOpacity="0.7"
          stroke="#3E2723"
          strokeWidth="2.5"
        />
      )}

      {/* Crystal tall glass (Lemoniady) */}
      {vesselId === 'krysztalowa_szklanka' && (
        <>
          <rect
            x="19"
            y="12"
            width="26"
            height="40"
            rx="2"
            fill="#E8F6FA"
            fillOpacity="0.75"
            stroke="#3E2723"
            strokeWidth="2.5"
          />
          <path
            d="M 20 26 L 32 38 L 44 26 M 20 38 L 32 26 L 44 38"
            stroke="#3E2723"
            strokeWidth="1.2"
            opacity="0.45"
          />
        </>
      )}

      {/* Low wide crystal glass (Grzańce) */}
      {vesselId === 'niska_szeroka_krysztalowa' && (
        <>
          <rect
            x="15"
            y="23"
            width="34"
            height="28"
            rx="3"
            fill="#E8F6FA"
            fillOpacity="0.75"
            stroke="#3E2723"
            strokeWidth="2.5"
          />
          <path
            d="M 16 32 L 32 46 L 48 32 M 16 44 L 32 30 L 48 44"
            stroke="#3E2723"
            strokeWidth="1.2"
            opacity="0.45"
          />
        </>
      )}

      {/* Brown ornamental glass (Orange Americano Lokal A) */}
      {vesselId === 'brazowa_ornamentowa_szklanka' && (
        <>
          <rect
            x="18"
            y="18"
            width="28"
            height="33"
            rx="3"
            fill="#B87A4B"
            fillOpacity="0.78"
            stroke="#3E2723"
            strokeWidth="2.5"
          />
          <circle cx="32" cy="34" r="6" stroke="#FBF6EE" strokeWidth="1.4" opacity="0.65" />
        </>
      )}

      {/* Low orange ribbed glass (Orange Americano Lokal B) */}
      {vesselId === 'niska_pomaranczowa_ryflowana' && (
        <>
          <rect
            x="16"
            y="24"
            width="32"
            height="26"
            rx="3"
            fill="#E88846"
            fillOpacity="0.8"
            stroke="#3E2723"
            strokeWidth="2.5"
          />
          <path d="M 24 25 V 49 M 32 25 V 49 M 40 25 V 49" stroke="#3E2723" strokeWidth="1.3" opacity="0.5" />
        </>
      )}

      {/* Large glass mug with handle on cork coaster (Herbata rozgrzewająca) */}
      {vesselId === 'duza_szklanka_z_uchem' && (
        <>
          <path d="M 45 20 C 54 20, 54 40, 45 40" stroke="#3E2723" strokeWidth="2.6" fill="none" />
          <rect
            x="17"
            y="13"
            width="28"
            height="36"
            rx="3"
            fill="#E4F2F7"
            fillOpacity="0.7"
            stroke="#3E2723"
            strokeWidth="2.5"
          />
          <rect x="14" y="49" width="34" height="5" rx="2" fill="#C68B59" stroke="#3E2723" strokeWidth="2" />
        </>
      )}
    </svg>
  );

  return <AssetWithFallback src={pngSrc} alt={vesselId} className={className} fallback={fallback} />;
};

// ============================================================================
// 3. Live Layered Drink Preview on the Cozy Cafe Counter
// ============================================================================

export const LiveDrinkPreview: React.FC<{
  ws: WorkspaceState;
  compact?: boolean;
}> = ({ ws, compact = false }) => {
  // Determine liquid layers in the cup/glass from workspace state
  const layers: { color: string; label?: string; heightWeight: number }[] = [];

  if (ws.condensedMilkG > 0) {
    layers.push({ color: '#FFF6DC', label: 'mleko skond.', heightWeight: 1.2 });
  }
  if (ws.inGlassItems.some((i) => i.id === 'czekolada_deserowa' || i.id === 'kakao_lyzeczka')) {
    layers.push({ color: '#4E2A1E', label: 'czekolada/kakao', heightWeight: 0.9 });
  }
  if (ws.steamWandLiquid === 'grzaniec_winny') {
    layers.push({ color: '#7B1E34', label: 'grzaniec winny', heightWeight: 3.5 });
  } else if (ws.steamWandLiquid === 'sok_jablkowy') {
    layers.push({ color: '#D48C2E', label: 'sok jabłkowy', heightWeight: 3.5 });
  } else if (ws.steamWandLiquid === 'orange_korzenny') {
    layers.push({ color: '#E07A2E', label: 'sok + korzenne', heightWeight: 1.4 });
  }

  for (const m of ws.mixologyItems) {
    if (m.item === 'aperol') {
      layers.push({ color: '#EE5A24', heightWeight: 1.4 });
    } else if (m.item === 'campari') {
      layers.push({ color: '#C0392B', heightWeight: 1.4 });
    } else if (m.item === 'prosecco') {
      layers.push({ color: '#F9E79F', heightWeight: 1.4 });
    } else if (m.item === 'gin' || m.item === 'gin 0%') {
      layers.push({ color: '#E3F2F8', heightWeight: 1.4 });
    } else if (m.item === 'puree z maliny' || m.item === 'LEMONIADA OWOCOWA') {
      layers.push({ color: '#D96B78', heightWeight: 2.2 });
    } else if (m.item === 'LEMONIADA KLASYCZNA') {
      layers.push({ color: '#8AB87A', heightWeight: 2.8 });
    } else if (m.item.includes('sok pomarańczowy')) {
      layers.push({ color: '#F5A623', heightWeight: 1.8 });
    } else if (m.item === 'czekoladziarka') {
      layers.push({ color: '#4B281A', heightWeight: 3.2 });
    } else if (m.item === 'half&half') {
      layers.push({ color: '#F5E6D3', heightWeight: 1.8 });
    } else if (m.item === 'baza kawowa 0%') {
      layers.push({ color: '#3B2219', heightWeight: 1.4 });
    } else if (m.item.includes('tonik') || m.item === 'woda gazowana') {
      layers.push({ color: '#DDF3F8', heightWeight: 2.2 });
    } else if (m.item === 'solony karmel') {
      layers.push({ color: '#C67D38', heightWeight: 0.7 });
    }
  }

  if (ws.espressoShots > 0) {
    layers.push({
      color: '#3C1F14',
      label: `${ws.espressoShots}x espresso`,
      heightWeight: 0.9 * ws.espressoShots,
    });
  }

  if (ws.matchaPowder === 'matcha_2g') {
    layers.push({ color: '#6E9B63', label: 'matcha', heightWeight: 1.6 });
  } else if (ws.matchaPowder === 'hoijcha_2g') {
    layers.push({ color: '#9C6F44', label: 'hoijcha', heightWeight: 1.6 });
  }

  if (ws.teaDose !== 'none' || (ws.kettleTemp !== 'none' && ws.espressoShots > 0)) {
    const isGreen = ws.kettleTemp === '70';
    const isAmericano = ws.espressoShots > 0 && ws.teaDose === 'none';
    layers.push({
      color: isAmericano ? '#6D3B24' : isGreen ? '#C5D887' : '#C87A38',
      heightWeight: 2.5,
    });
  } else if (ws.poursLog.length > 0 || ws.moccamasterBatch !== 'none') {
    layers.push({ color: '#6F3B23', heightWeight: 2.8 });
  }

  if (ws.milkType !== 'none') {
    layers.push({
      color: ws.milkType === 'owsiane' ? '#F3E5CE' : '#FFFBF2',
      heightWeight: 2.6,
    });
  }

  if (ws.shakerSteps.includes('dry_shake') && ws.shakerSteps.includes('add_egg_white_20g')) {
    layers.push({ color: '#FFFDF9', label: 'pianka z białka', heightWeight: 0.9 });
  }

  const totalWeight = layers.reduce((acc, l) => acc + l.heightWeight, 0);
  const fillRatio = Math.min(0.88, totalWeight > 0 ? Math.max(0.28, totalWeight / 5.5) : 0);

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
      ? 'rgba(184, 122, 75, 0.35)'
      : ws.vesselId === 'niska_pomaranczowa_ryflowana'
      ? 'rgba(232, 136, 70, 0.35)'
      : ws.vesselId &&
        (ws.vesselId.includes('kubek') || ws.vesselId === 'malutka_filizanka')
      ? '#FFFDF9'
      : 'rgba(232, 246, 250, 0.55)';

  const isOpaqueCeramic =
    ws.vesselId === 'kolorowa_filizanka' ||
    ws.vesselId === 'ciemnozielona_filizanka' ||
    ws.vesselId === 'kubek_dobra_ta_kawa' ||
    ws.vesselId === 'kubek_brazowy_bez_ucha' ||
    ws.vesselId === 'bialy_kubek_zloty_brzeg' ||
    ws.vesselId === 'kubek_z_uszkami_dzieci' ||
    ws.vesselId === 'malutka_filizanka' ||
    ws.vesselId === 'mala_czarka_ekspres';

  const isStemmed =
    ws.vesselId === 'kieliszek_do_wina' ||
    ws.vesselId === 'kieliszek_szeroki_nozka' ||
    ws.vesselId === 'ryflowana_szklanka_nozka';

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

  // Vessel geometry in 220x220 canvas
  const cupTop = isStemmed ? 48 : ws.servingBase === 'maly_talerzyk_na_wodzie' ? 48 : 66;
  const cupBottom = isStemmed ? 116 : ws.servingBase === 'maly_talerzyk_na_wodzie' ? 112 : 162;
  const cupHeight = cupBottom - cupTop;
  const cupLeft = 72;
  const cupRight = 148;
  const cupWidth = cupRight - cupLeft;

  // Build stacked rects inside clipPath
  let currentBottom = cupBottom - 3;
  const totalPixelFill = (cupHeight - 8) * fillRatio;
  const renderedLayers = layers.map((l, idx) => {
    const h = totalWeight > 0 ? (l.heightWeight / totalWeight) * totalPixelFill : 0;
    const y = currentBottom - h;
    currentBottom = y;
    return { ...l, y, h, key: idx };
  });

  const displayIceCount =
    ws.iceMode === 'duzo_lodu' ? 6 : ws.iceMode === 'cubes' ? Math.min(ws.iceCubes, 8) : 0;

  const hasWhippedCream = ws.garnishes.some((g) => g.includes('bita śmietana'));
  const hasCocoaDust = ws.garnishes.some((g) => g.includes('kakao'));
  const hasRosePetals = ws.garnishes.some((g) => g.includes('płatki róży'));
  const hasMint = ws.garnishes.some((g) => g.includes('mięta'));
  const hasZest = ws.garnishes.some((g) => g.includes('zest'));
  const hasBiszkopcik = ws.garnishes.some((g) => g.includes('biszkopcik'));
  const hasMalinaLine = ws.garnishes.some((g) => g.includes('malina'));
  const hasCloveOrange = ws.garnishes.some((g) => g.includes('wbitymi goździkami'));

  const activeLabel =
    ws.vesselId !== null
      ? null
      : ws.brewer !== 'none'
      ? ws.brewer
      : ws.teaMethod !== 'none'
      ? ws.teaMethod.replace(/_/g, ' ')
      : ws.useMatchawan
      ? 'Matchawan'
      : 'Wybierz naczynie lub zaparzacz';

  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-[#3E2723] bg-gradient-to-b from-[#FDF7EC] to-[#EFE0C6] shadow-inner ${
        compact ? 'p-1.5' : 'p-2.5'
      }`}
    >
      <svg
        viewBox="0 0 220 210"
        className={compact ? 'w-36 h-36' : 'w-48 h-44 xl:w-52 xl:h-48'}
        fill="none"
      >
        <defs>
          <clipPath id="live_vessel_clip">
            <rect
              x={cupLeft + 3}
              y={cupTop + 3}
              width={cupWidth - 6}
              height={cupHeight - 6}
              rx={isStemmed ? 16 : 6}
            />
          </clipPath>
        </defs>

        {/* Warm wooden bar counter surface */}
        <rect
          x="8"
          y="168"
          width="204"
          height="34"
          rx="8"
          fill="#C68B59"
          stroke="#3E2723"
          strokeWidth="2.5"
        />
        <line x1="20" y1="182" x2="198" y2="182" stroke="#A66D3F" strokeWidth="1.5" />

        {/* Serving Base / Saucer / Water Glass Stack */}
        {ws.servingBase === 'maly_talerzyk_na_wodzie' && (
          <>
            {/* Water glass underneath! */}
            <rect
              x="86"
              y="120"
              width="48"
              height="50"
              rx="4"
              fill="#D4F0F9"
              stroke="#3E2723"
              strokeWidth="2.5"
            />
            <rect x="89" y="134" width="42" height="33" fill="#9AD9EA" opacity="0.65" />
            {/* Small saucer on top of water glass */}
            <ellipse
              cx="110"
              cy="117"
              rx="42"
              ry="6"
              fill="#FFFDF9"
              stroke="#3E2723"
              strokeWidth="2.5"
            />
          </>
        )}

        {ws.servingBase === 'podluzna_deseczka_z_woda' && (
          <>
            <rect
              x="28"
              y="162"
              width="164"
              height="9"
              rx="4"
              fill="#B07240"
              stroke="#3E2723"
              strokeWidth="2.4"
            />
            {/* Side water glass */}
            <rect
              x="156"
              y="122"
              width="28"
              height="40"
              rx="3"
              fill="#D4F0F9"
              stroke="#3E2723"
              strokeWidth="2.2"
            />
            <rect x="158" y="132" width="24" height="28" fill="#9AD9EA" opacity="0.65" />
          </>
        )}

        {ws.servingBase === 'deska_6_elementow' && (
          <>
            <rect
              x="20"
              y="161"
              width="180"
              height="10"
              rx="4"
              fill="#A86B3B"
              stroke="#3E2723"
              strokeWidth="2.4"
            />
            {/* 3 mini jars on board */}
            <rect x="26" y="143" width="12" height="18" rx="2" fill="#F39C12" stroke="#3E2723" strokeWidth="1.8" />
            <rect x="40" y="143" width="12" height="18" rx="2" fill="#C84B5B" stroke="#3E2723" strokeWidth="1.8" />
            <rect x="54" y="143" width="12" height="18" rx="2" fill="#8D5B4C" stroke="#3E2723" strokeWidth="1.8" />
            {/* Rosemary & orange on right */}
            <circle cx="174" cy="155" r="7" fill="#F39C12" stroke="#3E2723" strokeWidth="1.6" />
            <path d="M 164 152 L 188 146" stroke="#4F7942" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}

        {ws.servingBase !== 'none' &&
          ws.servingBase !== 'maly_talerzyk_na_wodzie' &&
          ws.servingBase !== 'podluzna_deseczka_z_woda' &&
          ws.servingBase !== 'deska_6_elementow' && (
            <ellipse
              cx="110"
              cy="165"
              rx="52"
              ry="7"
              fill={saucerFill}
              stroke="#3E2723"
              strokeWidth="2.5"
            />
          )}

        {/* Straw behind rim */}
        {ws.straw !== 'brak' && (
          <line
            x1="126"
            y1={cupTop - 28}
            x2="112"
            y2={cupBottom - 10}
            stroke={ws.straw === 'zlota_rurka' ? '#D4A359' : '#3E2723'}
            strokeWidth="5"
            strokeLinecap="round"
          />
        )}

        {/* Main Vessel or Alternative Brewer */}
        {(ws.vesselId !== null || ws.brewer !== 'none' || ws.teaMethod !== 'none' || ws.useMatchawan) && (
          <>
            {/* Handle if mug/cup has one */}
            {(ws.vesselId === 'malutka_filizanka' ||
              ws.vesselId === 'szklana_filizanka' ||
              ws.vesselId === 'kolorowa_filizanka' ||
              ws.vesselId === 'ciemnozielona_filizanka' ||
              ws.vesselId === 'kubek_dobra_ta_kawa' ||
              ws.vesselId === 'bialy_kubek_zloty_brzeg' ||
              ws.vesselId === 'duza_szklanka_z_uchem') && (
              <path
                d={`M ${cupRight} ${cupTop + 16} C ${cupRight + 22} ${cupTop + 16}, ${cupRight + 22} ${
                  cupBottom - 18
                }, ${cupRight} ${cupBottom - 18}`}
                stroke={ws.vesselId === 'bialy_kubek_zloty_brzeg' ? '#D4A359' : '#3E2723'}
                strokeWidth="4.5"
                fill="none"
              />
            )}

            {/* Vessel exterior */}
            <rect
              x={cupLeft}
              y={cupTop}
              width={cupWidth}
              height={cupHeight}
              rx={isStemmed ? 18 : 8}
              fill={cupBodyFill}
              stroke="#3E2723"
              strokeWidth="3"
            />

            {/* Stem if stemmed glass */}
            {isStemmed && (
              <>
                <line x1="110" y1={cupBottom} x2="110" y2="162" stroke="#3E2723" strokeWidth="3.5" />
                <ellipse cx="110" cy="162" rx="24" ry="4.5" fill="#E8F4F8" stroke="#3E2723" strokeWidth="2.5" />
              </>
            )}

            {/* Liquid layers inside glass (or top surface band on opaque ceramic) */}
            <g clipPath="url(#live_vessel_clip)">
              {!isOpaqueCeramic
                ? renderedLayers.map((l) => (
                    <rect
                      key={l.key}
                      x={cupLeft}
                      y={l.y}
                      width={cupWidth}
                      height={l.h + 1}
                      fill={l.color}
                    />
                  ))
                : renderedLayers.length > 0 && (
                    <rect
                      x={cupLeft}
                      y={cupTop + 4}
                      width={cupWidth}
                      height="14"
                      fill={renderedLayers[renderedLayers.length - 1].color}
                    />
                  )}

              {/* Ice cubes */}
              {Array.from({ length: displayIceCount }).map((_, idx) => {
                const col = idx % 3;
                const row = Math.floor(idx / 3);
                return (
                  <rect
                    key={idx}
                    x={cupLeft + 11 + col * 19}
                    y={cupTop + 16 + row * 17}
                    width="14"
                    height="14"
                    rx="3"
                    fill="#FFFFFF"
                    fillOpacity="0.78"
                    stroke="#3E2723"
                    strokeWidth="1.4"
                  />
                );
              })}

              {/* Spices / fruits inside glass */}
              {ws.inGlassItems.some((i) => i.id === 'plaster_pomaranczy_pol') && (
                <path
                  d={`M ${cupLeft + 12} ${cupBottom - 16} A 14 14 0 0 1 ${cupLeft + 40} ${cupBottom - 16} Z`}
                  fill="#F39C12"
                  stroke="#3E2723"
                  strokeWidth="1.6"
                />
              )}
              {ws.inGlassItems.some((i) => i.id === 'cynamon') && (
                <line
                  x1={cupRight - 16}
                  y1={cupTop + 14}
                  x2={cupRight - 26}
                  y2={cupBottom - 8}
                  stroke="#7E4826"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              )}
              {ws.inGlassItems.some((i) => i.id === 'czastki_limonki') && (
                <circle
                  cx={cupLeft + 24}
                  cy={cupBottom - 16}
                  r="9"
                  fill="#8BC34A"
                  stroke="#3E2723"
                  strokeWidth="1.6"
                />
              )}
            </g>

            {/* Phin on top for wietnamka */}
            {ws.brewer === 'phin (zaparzacz)' && (
              <g>
                <rect
                  x="82"
                  y={cupTop - 26}
                  width="56"
                  height="24"
                  rx="3"
                  fill="#B0BEC5"
                  stroke="#3E2723"
                  strokeWidth="2.4"
                />
                <line x1="72" y1={cupTop - 2} x2="148" y2={cupTop - 2} stroke="#3E2723" strokeWidth="3" />
              </g>
            )}

            {/* Whipped cream & garnishes on top */}
            {hasWhippedCream && (
              <path
                d={`M ${cupLeft + 8} ${cupTop} Q 110 ${cupTop - 34} ${cupRight - 8} ${cupTop} Z`}
                fill="#FFFDF9"
                stroke="#3E2723"
                strokeWidth="2.4"
              />
            )}
            {hasCocoaDust && (
              <g fill="#4E2A1E">
                <circle cx="102" cy={cupTop - 10} r="1.6" />
                <circle cx="110" cy={cupTop - 14} r="1.6" />
                <circle cx="118" cy={cupTop - 9} r="1.6" />
              </g>
            )}
            {hasRosePetals && (
              <g fill="#D85C7A" stroke="#3E2723" strokeWidth="1">
                <ellipse cx="104" cy={cupTop + 3} rx="5" ry="2.5" />
                <ellipse cx="116" cy={cupTop + 4} rx="4.5" ry="2.2" />
              </g>
            )}
            {hasMint && (
              <g fill="#5E9E56" stroke="#3E2723" strokeWidth="1.4">
                <ellipse cx="106" cy={cupTop - 4} rx="7" ry="4" transform={`rotate(-25 106 ${cupTop - 4})`} />
                <ellipse cx="116" cy={cupTop - 4} rx="7" ry="4" transform={`rotate(25 116 ${cupTop - 4})`} />
              </g>
            )}
            {hasZest && (
              <path
                d={`M ${cupRight - 4} ${cupTop - 8} Q ${cupRight + 10} ${cupTop + 2} ${cupRight - 2} ${
                  cupTop + 12
                }`}
                stroke="#F39C12"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            )}
            {hasBiszkopcik && (
              <rect
                x={cupLeft - 6}
                y={cupTop - 7}
                width="44"
                height="9"
                rx="4.5"
                fill="#F0C987"
                stroke="#3E2723"
                strokeWidth="1.8"
              />
            )}
            {hasMalinaLine && (
              <line
                x1={cupLeft + 18}
                y1={cupTop + 3}
                x2={cupRight - 18}
                y2={cupTop + 3}
                stroke="#C84B5B"
                strokeWidth="3.5"
                strokeDasharray="3 2"
              />
            )}
            {hasCloveOrange && (
              <circle
                cx={cupRight - 8}
                cy={cupTop + 4}
                r="11"
                fill="#F39C12"
                stroke="#3E2723"
                strokeWidth="2"
              />
            )}
          </>
        )}

        {/* Spoon & Sugar packets beside cup */}
        {ws.spoon !== 'brak' && (
          <g>
            <line
              x1="48"
              y1={ws.spoon === 'dluga' ? 112 : ws.spoon === 'srednia' ? 128 : 140}
              x2="48"
              y2="164"
              stroke="#8D99AE"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <ellipse cx="48" cy="165" rx="4.5" ry="6" fill="#B8C4D0" stroke="#3E2723" strokeWidth="1.6" />
          </g>
        )}

        {ws.sugar !== 'brak' && (
          <g>
            {(ws.sugar === '1_brazowy' || ws.sugar === '1_bialy_1_brazowy' || ws.sugar === '2_cukry') && (
              <rect
                x="164"
                y="151"
                width="16"
                height="13"
                rx="2"
                fill="#D29B68"
                stroke="#3E2723"
                strokeWidth="1.6"
              />
            )}
            {(ws.sugar === '1_bialy_1_brazowy' || ws.sugar === '2_cukry') && (
              <rect
                x="176"
                y="149"
                width="16"
                height="13"
                rx="2"
                fill="#FFFDF9"
                stroke="#3E2723"
                strokeWidth="1.6"
              />
            )}
          </g>
        )}
      </svg>

      {activeLabel && (
        <span className="text-[11px] font-bold text-[#3E2723]/75 text-center px-2 -mt-1">
          {activeLabel}
        </span>
      )}
    </div>
  );
};
