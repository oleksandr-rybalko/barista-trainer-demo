import type {
  ActiveOrder,
  LocationId,
  ServingVariantSpec,
  WorkspaceState,
} from '../data/types';
import { getRecipeById } from '../data/catalog';

export type HighlightZone =
  | 'vessel_shelf'
  | 'ice_bucket'
  | 'in_glass_tray'
  | 'espresso_group'
  | 'espresso_decaf'
  | 'espresso_check'
  | 'cash_bell'
  | 'left_wand'
  | 'right_wand'
  | 'alternatywy_tool'
  | 'kettle_tool'
  | 'milk_pitchers'
  | 'matcha_zone'
  | 'bottles_rack'
  | 'shaker_tool'
  | 'serving_base'
  | 'serving_extras'
  | 'serving_garnish'
  | 'serving_dialogue'
  | 'serve_bell';

export interface GuidedStepHint {
  zone: HighlightZone;
  subTarget?: string;
  text: string;
  isReadyToServe?: boolean;
}

function normalizeGarnishKey(raw: string): string {
  const s = raw.toLowerCase();
  if (s.includes('płatki róży')) return 'płatki róży';
  if (s.includes('solony karmel') || s.includes('słony karmel')) return 'solony karmel';
  if (s.includes('mięta')) return 'mięta';
  if (s.includes('zest z pomarańczy')) return 'zest z pomarańczy';
  if (s.includes('zest z cytryny')) return 'zest z cytryny';
  if (s.includes('zest z limonki')) return 'zest z limonki';
  if (s.includes('plaster pomarańczy') && s.includes('goździk'))
    return 'plaster pomarańczy z goździkami';
  if (s.includes('bita śmietana z syfonu')) return 'bita śmietana z syfonu';
  if (s.includes('kakao')) return 'kakao (przez sitko)';
  return raw;
}

function mapExpectedBaseId(baseText: string | undefined): WorkspaceState['servingBase'] {
  if (!baseText) return 'none';
  const b = baseText.toLowerCase();
  if (b.includes('szklance z wodą')) return 'maly_talerzyk_na_wodzie';
  if (b.includes('podłużna deseczka')) return 'podluzna_deseczka_z_woda';
  if (b.includes('kolorowy talerzyk') || b.includes('talerzyk do kolorowej'))
    return 'kolorowy_talerzyk';
  if (b.includes('mały talerzyk')) return 'maly_talerzyk';
  if (b.includes('talerzyk szklany') || b.includes('szklany talerzyk'))
    return 'talerzyk_szklany';
  if (b.includes('drewniana podkładka') || b.includes('drewnianej podkładce'))
    return 'okragla_drewniana_podkladka';
  if (b.includes('mała serwetka')) return 'mala_serwetka';
  if (b.includes('deska z 6 elementami')) return 'deska_6_elementow';
  return 'none';
}

function checkSugarOk(
  actual: WorkspaceState['sugar'],
  spec: ServingVariantSpec['sugar']
): { ok: boolean; hint: string } {
  if (!spec) {
    return { ok: actual === 'brak', hint: 'Usuń cukier (podajemy bez cukru)' };
  }
  if (spec.total === 2) {
    return {
      ok: actual === '2_cukry' || actual === '1_bialy_1_brazowy',
      hint: 'Dodaj 2 cukry w sekcji Dodatki',
    };
  }
  if (spec.white === 1 && spec.brown === 1) {
    return {
      ok: actual === '1_bialy_1_brazowy',
      hint: 'Dodaj cukier: 1 biały + 1 brązowy w sekcji Dodatki',
    };
  }
  if (spec.brown === 1 && (spec.white === 0 || spec.white === undefined)) {
    if (spec.optional) {
      return {
        ok: actual === 'brak' || actual === '1_brazowy',
        hint: 'Wybierz 1 brązowy cukier lub brak cukru',
      };
    }
    return {
      ok: actual === '1_brazowy',
      hint: 'Dodaj 1 brązowy cukier w sekcji Dodatki',
    };
  }
  return { ok: actual === 'brak', hint: 'Usuń cukier' };
}

function checkSpoonOk(
  actual: WorkspaceState['spoon'],
  spoonSpec: string | null | undefined
): { ok: boolean; hint: string } {
  if (!spoonSpec) {
    return { ok: actual === 'brak', hint: 'Odłóż łyżeczkę (podajemy bez łyżeczki)' };
  }
  const s = spoonSpec.toLowerCase();
  if (s.includes('opcjonalnie') && s.includes('malutka')) {
    return {
      ok: actual === 'malutka' || actual === 'brak',
      hint: 'Wybierz malutką łyżeczkę (lub brak)',
    };
  }
  if (s.includes('malutka')) {
    return { ok: actual === 'malutka', hint: 'Dodaj malutką łyżeczkę w sekcji Dodatki' };
  }
  if (s.includes('długa')) {
    return { ok: actual === 'dluga', hint: 'Dodaj długą łyżeczkę w sekcji Dodatki' };
  }
  if (s.includes('średnia')) {
    return { ok: actual === 'srednia', hint: 'Dodaj średnią łyżeczkę w sekcji Dodatki' };
  }
  if (s === 'łyżeczka') {
    return {
      ok: actual === 'srednia' || actual === 'malutka',
      hint: 'Dodaj łyżeczkę w sekcji Dodatki',
    };
  }
  return { ok: actual === 'brak', hint: 'Odłóż łyżeczkę' };
}

/**
 * Computes exactly ONE next interactive step for Guided Learn mode,
 * reading 100% dynamically from src/data/recipes.json.
 */
export function getNextGuidedHint(
  order: ActiveOrder | null,
  ws: WorkspaceState,
  location: LocationId
): GuidedStepHint | null {
  if (!order || order.kind !== 'recipe') return null;
  const recipe = getRecipeById(order.targetId);
  if (!recipe) return null;

  const prep = recipe.preparation;
  const serv = recipe.serving;
  const locOverride = recipe.locationOverrides?.[location];

  // Resolve active variant if recipe has acceptedVariants (espresso / KAKAO)
  let activeVariant: ServingVariantSpec | null = null;
  if (serv?.acceptedVariants && serv.acceptedVariants.length > 0) {
    const matchedByVesselAndBase = serv.acceptedVariants.find(
      (v) => v.vesselId === ws.vesselId && mapExpectedBaseId(v.base) === ws.servingBase
    );
    const matchedByVessel = serv.acceptedVariants.find((v) => v.vesselId === ws.vesselId);
    activeVariant = matchedByVesselAndBase ?? matchedByVessel ?? serv.acceptedVariants[0];
  }

  // 1. Vessel selection
  if (activeVariant) {
    const validVesselIds = serv!.acceptedVariants!.map((v) => v.vesselId);
    if (!ws.vesselId || !validVesselIds.includes(ws.vesselId)) {
      return {
        zone: 'vessel_shelf',
        subTarget: activeVariant.vesselId,
        text: `Wybierz naczynie z półki: ${serv!.acceptedVariants!.map((v) => v.vesselLabel).join(' / ')}`,
      };
    }
  } else {
    const expVesselId = locOverride?.vesselId ?? serv?.vesselId;
    const expVesselIds = serv?.acceptedVesselIds ?? (expVesselId ? [expVesselId] : []);
    const expLabel = locOverride?.vesselLabel ?? serv?.vesselLabel ?? expVesselId ?? '';
    if (expVesselIds.length > 0 && (!ws.vesselId || !expVesselIds.includes(ws.vesselId))) {
      return {
        zone: 'vessel_shelf',
        subTarget: expVesselIds[0],
        text: `Postaw na macie naczynie: ${expLabel}`,
      };
    }
  }

  // 2. Ice in glass (for non-shaker drinks)
  const isShakerDrink = recipe.stations.includes('shaker');
  if (!isShakerDrink) {
    if (prep.ice === true) {
      const iceOk = ws.iceMode === 'duzo_lodu' || (ws.iceMode === 'cubes' && ws.iceCubes >= 1);
      if (!iceOk) {
        return {
          zone: 'ice_bucket',
          text: 'Wrzuć lód z wiaderka do kubka / szklanki',
        };
      }
    } else if (prep.iceCubes) {
      const min = prep.iceCubes.min ?? prep.iceCubes.approx ?? 4;
      const max = prep.iceCubes.max ?? prep.iceCubes.approx ?? 5;
      const cubes = ws.iceMode === 'cubes' ? ws.iceCubes : -1;
      if (cubes < min || cubes > max) {
        return {
          zone: 'ice_bucket',
          text:
            min === max
              ? `Wrzuć dokładnie ${min} kostki lodu do szklanki`
              : `Wrzuć ${min}–${max} kostek lodu do szklanki`,
        };
      }
    } else if (ws.iceMode !== 'none' && !(ws.iceMode === 'cubes' && ws.iceCubes === 0)) {
      return {
        zone: 'ice_bucket',
        text: 'Usuń lód ze szklanki (to napój bez lodu)',
      };
    }
  }

  // 3. In-glass before pour (spices, fruits, condensed milk, cocoa/chocolate)
  const getInGlassCount = (id: string) => ws.inGlassItems.find((x) => x.id === id)?.count ?? 0;

  if (recipe.id === 'wietnamka' && (ws.condensedMilkG < 40 || ws.condensedMilkG > 50)) {
    return {
      zone: 'in_glass_tray',
      subTarget: 'condensed_45',
      text: 'Wlej 45g mleka skondensowanego do niskiej szklanki',
    };
  }
  if (recipe.id !== 'wietnamka' && ws.condensedMilkG > 0) {
    return {
      zone: 'in_glass_tray',
      subTarget: 'condensed_0',
      text: 'Wyzeruj mleko skondensowane (0g)',
    };
  }

  if (recipe.id === 'tonic_espresso' && getInGlassCount('czastki_limonki') !== 2) {
    return {
      zone: 'in_glass_tray',
      subTarget: 'czastki_limonki',
      text: 'Dodaj do szklanki 2 cząstki limonki (kliknij 2 razy)',
    };
  }
  if (recipe.id === 'campari_orange' && getInGlassCount('czastki_limonki') > 0) {
    return {
      zone: 'in_glass_tray',
      subTarget: 'czastki_limonki',
      text: 'Uwaga! Wyjmij cząstki limonki ze środka — wyciskamy tylko sok z półki butelek!',
    };
  }
  if (recipe.id === 'aperol_spritz' && getInGlassCount('plaster_pomaranczy_pol') !== 2) {
    return {
      zone: 'in_glass_tray',
      subTarget: 'plaster_pomaranczy_pol',
      text: 'Włóż do kieliszka 2 x plaster pomarańczy przekrojony na pół',
    };
  }
  if (recipe.id === 'grzaniec_winny') {
    if (getInGlassCount('plaster_pomaranczy_pol') !== 1) {
      return {
        zone: 'in_glass_tray',
        subTarget: 'plaster_pomaranczy_pol',
        text: 'Włóż do szklanki 1 plaster pomarańczy przekrojony na pół',
      };
    }
    if (getInGlassCount('anyz') !== 1) {
      return {
        zone: 'in_glass_tray',
        subTarget: 'anyz',
        text: 'Włóż do szklanki 1 gwiazdkę anyżu',
      };
    }
    if (getInGlassCount('cynamon') !== 1) {
      return {
        zone: 'in_glass_tray',
        subTarget: 'cynamon',
        text: 'Włóż do szklanki 1 laskę cynamonu',
      };
    }
  }
  if (recipe.id === 'grzaniec_bezalkoholowy') {
    if (getInGlassCount('gruszka_gozdziki') !== 1) {
      return {
        zone: 'in_glass_tray',
        subTarget: 'gruszka_gozdziki',
        text: 'Włóż 3–4 cząstki gruszki z wbitymi goździkami',
      };
    }
    if (getInGlassCount('imbir') !== 1) {
      return {
        zone: 'in_glass_tray',
        subTarget: 'imbir',
        text: 'Włóż 2 plasterki imbiru do szklanki',
      };
    }
    if (getInGlassCount('anyz') !== 1) {
      return {
        zone: 'in_glass_tray',
        subTarget: 'anyz',
        text: 'Włóż 1 gwiazdkę anyżu do szklanki',
      };
    }
    if (getInGlassCount('cynamon') !== 1) {
      return {
        zone: 'in_glass_tray',
        subTarget: 'cynamon',
        text: 'Włóż 1 laskę cynamonu do szklanki',
      };
    }
  }
  if (recipe.id === 'mocha' && getInGlassCount('czekolada_deserowa') !== 1) {
    return {
      zone: 'in_glass_tray',
      subTarget: 'czekolada_deserowa',
      text: 'Wsyp do kubka 1 miarkę deserowej czekolady',
    };
  }
  if (recipe.id === 'kakao' && getInGlassCount('kakao_lyzeczka') !== 1) {
    return {
      zone: 'in_glass_tray',
      subTarget: 'kakao_lyzeczka',
      text: 'Wsyp 1 łyżeczkę kakao',
    };
  }

  // 4. Espresso Machine, Decaf, Extraction Check & +4 zł Bell
  if (order.isDecafOrder && !ws.isDecaf) {
    return {
      zone: 'espresso_decaf',
      text: 'Włącz przełącznik BEZKOFEINOWE (DECAF) na ekspresie',
    };
  }
  if (!order.isDecafOrder && ws.isDecaf) {
    return {
      zone: 'espresso_decaf',
      text: 'Wyłącz DECAF — gość zamawiał zwykłe ziarno',
    };
  }

  const expectedShots = prep.espressoShots ?? 0;
  if (ws.espressoShots !== expectedShots) {
    return {
      zone: 'espresso_group',
      text:
        expectedShots === 0
          ? 'Wyzeruj shoty espresso (ten napój nie zawiera espresso)'
          : `Zaparz ${expectedShots} shot${expectedShots > 1 ? 'y' : ''} espresso (kliknij kolbę ekspresu)`,
    };
  }

  if (order.isDecafOrder && !ws.extractionChecked) {
    return {
      zone: 'espresso_check',
      text: 'Sprawdź ekstrakcję bezkofeinowego przed wydaniem (czas, uzysk, smak)',
    };
  }

  const expectedExtraPln = (recipe.extraChargePln ?? 0) + (order.isDecafOrder ? 4 : 0);
  if (ws.extraChargePln !== expectedExtraPln) {
    return {
      zone: 'cash_bell',
      text:
        expectedExtraPln > 0
          ? `Uderz w dzwonek kasy +4 zł (wymagana dopłata: +${expectedExtraPln} zł)`
          : 'Wyzeruj dopłatę +4 zł na kasie',
    };
  }

  // 5. Steam Wands (Grzańce / Orange Americano)
  if (prep.heatedLiquid) {
    const expLiq =
      prep.heatedLiquid.item === 'grzaniec winny' ? 'grzaniec_winny' : 'sok_jablkowy';
    if (
      ws.steamWand !== 'right' ||
      ws.steamWandLiquid !== expLiq ||
      !ws.heatUntilBubbling
    ) {
      return {
        zone: 'right_wand',
        text: `Kliknij PRAWĄ dyszę ekspresu: podgrzej ${prep.heatedLiquid.item} (${prep.heatedLiquid.amount}) aż zacznie bulgotać!`,
      };
    }
  } else if (prep.heatedOnSteamWand) {
    if (ws.steamWand === 'none' || ws.steamWandLiquid !== 'orange_korzenny') {
      return {
        zone: 'right_wand',
        text: 'Kliknij dyszę ekspresu: podgrzej sok z pomarańczy (10ml) + przyprawy korzenne mix',
      };
    }
  }

  // 6. Alternatywy / Brewers / Grinders / Scale Pours
  if (prep.brewer && ws.brewer !== prep.brewer) {
    return {
      zone: 'alternatywy_tool',
      text: `Otwórz Stację Alternatyw i wybierz zaparzacz: ${prep.brewer}`,
    };
  }
  if (prep.grind) {
    const comOk = ws.grinder === 'Comandante' && ws.grindValue === prep.grind.comandante;
    const ekOk = ws.grinder === 'EK' && Math.abs(ws.grindValue - prep.grind.ek) < 0.01;
    if (!comOk && !ekOk) {
      return {
        zone: 'alternatywy_tool',
        text: `W Stacji Alternatyw ustaw mielenie: Comandante ${prep.grind.comandante} lub EK ${String(
          prep.grind.ek
        ).replace('.', ',')}`,
      };
    }
  }
  if (prep.coffeeG !== undefined && Math.abs(ws.coffeeDoseG - prep.coffeeG) >= 0.01) {
    return {
      zone: 'alternatywy_tool',
      text: `W Stacji Alternatyw odmierz dozę kawy: ${String(prep.coffeeG).replace('.', ',')}g`,
    };
  }
  if (recipe.id === 'cascara' && Math.abs(ws.coffeeDoseG - 16.5) >= 0.01) {
    return {
      zone: 'alternatywy_tool',
      text: 'W Stacji Alternatyw odmierz 16,5g cascary do frenchpressa',
    };
  }
  if (
    recipe.id === 'wietnamka' &&
    Math.abs(ws.coffeeDoseG - 16) >= 0.01 &&
    getInGlassCount('kawa_wietnamka') !== 1
  ) {
    return {
      zone: 'in_glass_tray',
      subTarget: 'kawa_wietnamka',
      text: 'Wsyp dwie miarki kawy do wietnamki (ok 16 g)',
    };
  }
  if (recipe.id === 'moccamaster') {
    const req = order.moccamasterRequestedBatch;
    const valid1L = ws.moccamasterBatch === '1 litr' && Math.abs(ws.coffeeDoseG - 55) < 0.01;
    const validHalf =
      ws.moccamasterBatch === '0,5 litra' && Math.abs(ws.coffeeDoseG - 27.5) < 0.01;
    const ok = req ? (req === '1 litr' ? valid1L : validHalf) : valid1L || validHalf;
    if (!ok) {
      return {
        zone: 'alternatywy_tool',
        text:
          req === '0,5 litra'
            ? 'W Stacji Alternatyw ustaw Moccamaster: 0,5 litra i 27,5g kawy'
            : 'W Stacji Alternatyw ustaw Moccamaster: 1 litr i 55g kawy (lub 0,5L / 27,5g)',
      };
    }
    if (!ws.moccamasterStirred) {
      return {
        zone: 'alternatywy_tool',
        text: 'Zaznacz zamieszanie po przelaniu ok. 100ml wody w Moccamasterze',
      };
    }
  }
  if (prep.pours && prep.pours.length > 0) {
    const poursMatch =
      ws.poursLog.length === prep.pours.length &&
      prep.pours.every((expP, idx) => {
        const actP = ws.poursLog[idx];
        if (!actP) return false;
        if (expP.targetG !== undefined)
          return actP.targetG === expP.targetG && Boolean(expP.stir) === Boolean(expP.stir);
        if (expP.waterG !== undefined) return actP.targetG === expP.waterG;
        if (expP.waterLabel) return actP.waterLabel === expP.waterLabel;
        return false;
      });
    if (!poursMatch) {
      const summary = prep.pours
        .map((p) =>
          p.targetG !== undefined
            ? `${p.targetG}g${p.stir ? ' (zamieszaj)' : ''}`
            : p.waterG !== undefined
            ? `${p.waterG}g`
            : p.waterLabel ?? ''
        )
        .join(' → ');
      return {
        zone: 'alternatywy_tool',
        text: `Na wadze w Stacji Alternatyw wykonaj zalania: ${summary}`,
      };
    }
  }
  if (prep.pressTimeSec !== undefined && ws.aeropressPressSec !== prep.pressTimeSec) {
    return {
      zone: 'alternatywy_tool',
      text: `Ustaw czas przeciskania AeroPress: ${prep.pressTimeSec} sek.`,
    };
  }

  // 7. Matchawan + Chasan (before milk pour for Matcha/Hoijcha)
  if (prep.bowl === 'matchawan') {
    const expPow = prep.powderItem === 'matcha' ? 'matcha_2g' : 'hoijcha_2g';
    const expLabel = prep.powderItem === 'matcha' ? '2g matchy' : '2g hoijchii';
    if (!ws.useMatchawan || ws.matchaPowder !== expPow) {
      return {
        zone: 'matcha_zone',
        text: `W matchawanie odmierz ${expLabel}`,
      };
    }
    if (!ws.matchawanWater50g && ws.kettleWaterVolume !== '50g') {
      return {
        zone: 'matcha_zone',
        text: 'Zalej matchawan 50g wody (70–80°C)',
      };
    }
    if (!ws.whiskedChasan) {
      return {
        zone: 'matcha_zone',
        text: 'Wymieszaj chasanem (miotełką) do pozbycia się grudek',
      };
    }
  }

  // 8. Kettle & Speciality Teas & Hot Water
  if (prep.waterTempC !== undefined && ws.kettleTemp !== String(prep.waterTempC)) {
    return {
      zone: 'kettle_tool',
      text: `Otwórz Czajnik i ustaw temperaturę wody: ${
        prep.waterTempC === 100 ? '100°C (wrzątek)' : `${prep.waterTempC}°C`
      }`,
    };
  }
  if (
    prep.waterTempRangeC &&
    ws.kettleTemp !== '70-80' &&
    ws.kettleTemp !== '70' &&
    ws.kettleTemp !== '80'
  ) {
    return {
      zone: 'kettle_tool',
      text: 'Ustaw temperaturę wody 70–80°C w Czajniku lub strefie Matchawan',
    };
  }
  if (prep.targetTotalVolumeMl === 150 && ws.kettleWaterVolume !== 'do_150ml') {
    return {
      zone: 'kettle_tool',
      text: 'W Czajniku wybierz dolewkę wody: do 150ml całość',
    };
  }
  if (prep.waterFillLevel && ws.kettleWaterVolume !== 'do_3_4') {
    return {
      zone: 'kettle_tool',
      text: 'W Czajniku wybierz zalanie wrzątkiem do 3/4 wysokości',
    };
  }
  if (prep.teaAmount && ws.teaDose !== '1/3 koszyczka') {
    return {
      zone: 'kettle_tool',
      text: 'W Czajniku wybierz gramaturę: 1/3 koszyczka herbaty grzaniec',
    };
  }
  if (recipe.category === 'herbaty_speciality') {
    const expDose = `${prep.doseG}g`;
    if (ws.teaDose !== expDose) {
      return {
        zone: 'kettle_tool',
        text: `W Czajniku wybierz gramaturę herbaty: ${expDose}`,
      };
    }
    let expMethod: WorkspaceState['teaMethod'] = 'woreczek';
    if (recipe.id === 'tea_ya_bao') {
      expMethod = location === 'lokal_a' ? 'czajnik_stalowy' : 'szklany_czajniczek';
    } else if (recipe.id === 'tea_gryczana') {
      expMethod = location === 'lokal_a' ? 'woreczek' : 'french_press_stalowy';
    } else {
      expMethod = location === 'lokal_a' ? 'woreczek' : 'szklany_czajniczek';
    }
    if (ws.teaMethod !== expMethod) {
      return {
        zone: 'kettle_tool',
        text: `W Czajniku wybierz sposób parzenia dla lokalizacji: ${
          locOverride?.vesselLabel ?? expMethod
        }`,
      };
    }
    if (prep.infusionsMin && ws.teaTiming !== '2_2_3') {
      return {
        zone: 'kettle_tool',
        text: 'W Czajniku ustaw czasy parzenia: I: 2 min, II: 2 min, III: 3 min',
      };
    }
  }

  // 9. Milk Pitchers & Steaming
  if (prep.bowl === 'matchawan') {
    if (ws.milkType !== 'owsiane' || ws.milkStyle !== 'latte_art') {
      return {
        zone: 'milk_pitchers',
        text: 'Wybierz OWSIANE mleko i spień na latte art',
      };
    }
  } else if (recipe.id === 'kakao') {
    if (ws.milkType !== 'zwykle' || ws.milkStyle !== 'spieniacz_podgrzac') {
      return {
        zone: 'milk_pitchers',
        text: 'Wybierz Zwykłe mleko i tryb: spieniacz + podgrzać (w dużym dzbanku)',
      };
    }
  } else if (prep.milk) {
    const m = prep.milk.toLowerCase();
    if (prep.ice === true) {
      const coldOk =
        ws.milkType === 'zimne' || (ws.milkType === 'zwykle' && ws.milkStyle === 'zimne');
      if (!coldOk) {
        return {
          zone: 'milk_pitchers',
          text: 'Wlej zimne mleko z dzbanka',
        };
      }
    } else if (m.includes('cappuccino')) {
      if (ws.milkType !== 'zwykle' || ws.milkStyle !== 'spienione_cappuccino') {
        return {
          zone: 'milk_pitchers',
          text: 'Wybierz Zwykłe mleko i spień jak do cappuccino',
        };
      }
    } else if (m.includes('flat white')) {
      if (ws.milkType !== 'zwykle' || ws.milkStyle !== 'flat_white') {
        return {
          zone: 'milk_pitchers',
          text: 'Wybierz Zwykłe mleko i spień na flat white',
        };
      }
    } else if (m.includes('(latte)')) {
      if (
        ws.milkType !== 'zwykle' ||
        (ws.milkStyle !== 'latte' && ws.milkStyle !== 'latte_art')
      ) {
        return {
          zone: 'milk_pitchers',
          text: 'Wybierz Zwykłe mleko i spień na latte',
        };
      }
    } else {
      const hotStyles: WorkspaceState['milkStyle'][] = [
        'spienione_klasyczne',
        'spienione_cappuccino',
        'flat_white',
        'latte',
        'latte_art',
      ];
      if (ws.milkType !== 'zwykle' || !hotStyles.includes(ws.milkStyle)) {
        return {
          zone: 'milk_pitchers',
          text: 'Dodaj spienione Zwykłe mleko',
        };
      }
    }
  }

  // 10. Mixology Bottles, Jigger & Shaker Ingredients
  const hasMix = (item: string, measureCheck: (m: string) => boolean, target: 'glass' | 'shaker') =>
    ws.mixologyItems.some(
      (e) => e.target === target && e.item === item && measureCheck(e.measure)
    );

  if (
    (recipe.id === 'latte_solony_karmel' || recipe.id === 'iced_latte_solony_karmel') &&
    !ws.mixologyItems.some((e) => e.target === 'glass' && e.item === 'solony karmel')
  ) {
    return {
      zone: 'bottles_rack',
      subTarget: 'solony karmel',
      text: 'Z półki butelek wlej solony karmel (porcja) do szklanki/kubka',
    };
  }
  if (
    recipe.id === 'tonic_espresso' &&
    !hasMix('tonik', (m) => m.includes('do pełna'), 'glass')
  ) {
    return {
      zone: 'bottles_rack',
      subTarget: 'tonik',
      text: 'Z półki butelek uzupełnij tonikiem (do pełna) do szklanki',
    };
  }
  if (
    (prep.base === 'LEMONIADA OWOCOWA' || prep.base === 'LEMONIADA KLASYCZNA') &&
    !ws.mixologyItems.some((e) => e.target === 'glass' && e.item === prep.base)
  ) {
    return {
      zone: 'bottles_rack',
      subTarget: prep.base,
      text: `Nalej z karafki bazę: ${prep.base} do szklanki`,
    };
  }
  if (
    prep.source === 'czekoladziarka' &&
    !hasMix('czekoladziarka', (m) => m === '150 ml', 'glass')
  ) {
    return {
      zone: 'bottles_rack',
      subTarget: 'czekoladziarka',
      text: 'Nalej 150 ml gorącej czekolady z czekoladziarki do filiżanki',
    };
  }

  const cocktailBottleReqs: Record<
    string,
    { item: string; measure: string; target: 'glass' | 'shaker'; desc: string }[]
  > = {
    aperol_spritz: [
      { item: 'aperol', measure: '40 ml', target: 'glass', desc: '40 ml aperolu do kieliszka' },
      { item: 'prosecco', measure: '2 x 40 ml', target: 'glass', desc: '2 x 40 ml prosecco do kieliszka' },
      {
        item: 'woda gazowana',
        measure: 'do pełna / uzupełniamy',
        target: 'glass',
        desc: 'wodę gazowaną (uzupełniamy) do kieliszka',
      },
    ],
    campari_orange: [
      { item: 'campari', measure: '40 ml', target: 'glass', desc: '40 ml campari do szklanki' },
      {
        item: 'sok pomarańczowy',
        measure: '2 x 40 ml',
        target: 'glass',
        desc: '2 x 40 ml soku pomarańczowego do szklanki',
      },
      {
        item: 'sok z 2 cząstek limonki',
        measure: 'wyciśnięty sok',
        target: 'glass',
        desc: 'wyciśnięty sok z 2 cząstek limonki do szklanki',
      },
      {
        item: 'woda gazowana',
        measure: 'do pełna / uzupełniamy',
        target: 'glass',
        desc: 'wodę gazowaną (uzupełniamy) do szklanki',
      },
    ],
    tom_collins: [
      { item: 'gin', measure: '40 ml', target: 'glass', desc: '40 ml gin do szklanki' },
      { item: 'sour', measure: '20 ml', target: 'glass', desc: '20 ml sour do szklanki' },
      { item: 'sweet', measure: '15 ml', target: 'glass', desc: '15 ml sweet do szklanki' },
      {
        item: 'woda gazowana',
        measure: 'do pełna / uzupełniamy',
        target: 'glass',
        desc: 'wodę gazowaną (uzupełniamy) do szklanki',
      },
    ],
    grapefruit_tonic: [
      {
        item: 'gin 0%',
        measure: '20 ml',
        target: 'glass',
        desc: '20 ml gin 0% do szklanki',
      },
      { item: 'sour', measure: '10 ml', target: 'glass', desc: '10 ml sour do szklanki' },
      { item: 'sweet', measure: '10 ml', target: 'glass', desc: '10 ml sweet do szklanki' },
      {
        item: 'tonik grejpfrutowy',
        measure: 'do pełna / uzupełniamy',
        target: 'glass',
        desc: 'tonik grejpfrutowy (uzupełniamy) do szklanki',
      },
    ],
    virgin_espresso_martini: [
      {
        item: 'baza kawowa 0%',
        measure: '40 ml',
        target: 'shaker',
        desc: '40 ml bazy kawowej 0% DO SHAKERA',
      },
      {
        item: 'sweet',
        measure: '10 ml',
        target: 'shaker',
        desc: '10 ml sweet DO SHAKERA',
      },
      {
        item: 'half&half',
        measure: '40 ml',
        target: 'shaker',
        desc: '40 ml half&half DO SHAKERA',
      },
    ],
    raspberry_sour: [
      {
        item: 'gin 0%',
        measure: '40 ml',
        target: 'shaker',
        desc: '40 ml gin 0% DO SHAKERA',
      },
      {
        item: 'puree z maliny',
        measure: '60 g',
        target: 'shaker',
        desc: '60 g puree z maliny DO SHAKERA',
      },
      {
        item: 'sok z 1/2 limonki',
        measure: 'wyciśnięty sok',
        target: 'shaker',
        desc: 'wyciśnięty sok z 1/2 limonki DO SHAKERA',
      },
      {
        item: 'sweet',
        measure: '15 ml',
        target: 'shaker',
        desc: '15 ml sweet DO SHAKERA',
      },
    ],
  };

  if (cocktailBottleReqs[recipe.id]) {
    for (const req of cocktailBottleReqs[recipe.id]) {
      if (!hasMix(req.item, (m) => m === req.measure, req.target)) {
        return {
          zone: 'bottles_rack',
          subTarget: req.item,
          text: `Odmierz na jiggerze i wlej: ${req.desc}`,
        };
      }
    }
  }

  // 11. Shaker Sequence
  if (recipe.id === 'virgin_espresso_martini') {
    if (ws.shakerIce !== 'duzo_lodu' && ws.iceMode !== 'duzo_lodu') {
      return {
        zone: 'shaker_tool',
        text: 'Otwórz Shaker i dodaj dużo lodu w kostkach',
      };
    }
    const exp = ['wet_shake', 'strain_discard_ice'];
    const ok =
      ws.shakerSteps.length === exp.length && exp.every((s, i) => ws.shakerSteps[i] === s);
    if (!ok) {
      return {
        zone: 'shaker_tool',
        text: 'W Shakerze wykonaj po kolei: 1. Wet shake z lodem → 2. Przecedź przez strainer',
      };
    }
  }

  if (recipe.id === 'raspberry_sour') {
    const iceOk =
      ws.shakerIce === 'ok_8_kostek' ||
      (ws.iceMode === 'cubes' && ws.iceCubes >= 7 && ws.iceCubes <= 9);
    if (!iceOk) {
      return {
        zone: 'shaker_tool',
        text: 'Otwórz Shaker i dodaj ok 8 kostek lodu',
      };
    }
    const exp = ['wet_shake', 'strain_discard_ice', 'add_egg_white_20g', 'dry_shake'];
    const ok =
      ws.shakerSteps.length === exp.length && exp.every((s, i) => ws.shakerSteps[i] === s);
    if (!ok) {
      return {
        zone: 'shaker_tool',
        text: 'W Shakerze wykonaj: Wet shake → Przecedź (wyrzuć lód) → Dodaj białko 20g → Dry shake',
      };
    }
  }

  // 12. Serving Tray: Base, Saucer Color, 6 Board Items
  const expBaseText = activeVariant ? activeVariant.base : serv?.base;
  const expBaseId = mapExpectedBaseId(expBaseText);
  if (ws.servingBase !== expBaseId) {
    return {
      zone: 'serving_base',
      subTarget: expBaseId,
      text:
        expBaseId === 'none'
          ? 'Usuń podstawkę (podajemy bez talerzyka/podkładki)'
          : `Na tacy serwisu wybierz podstawkę: ${expBaseText}`,
    };
  }

  if (serv?.matchSaucerColor) {
    const colorMap: Record<string, string> = {
      niebieska: 'niebieski',
      różowa: 'różowy',
      zielona: 'zielony',
    };
    const matched =
      ws.cupColor !== null &&
      ws.saucerColor !== null &&
      colorMap[ws.cupColor] === ws.saucerColor;
    if (!matched) {
      return {
        zone: 'serving_base',
        text: `Dopasuj kolor talerzyka do filiżanki (${ws.cupColor ?? 'wybierz kolor'})!`,
      };
    }
  }

  if (serv?.boardItems && serv.boardItems.length > 0) {
    const allSix = serv.boardItems.every((_, idx) => ws.boardItemsSelected.includes(idx));
    if (!allSix) {
      return {
        zone: 'serving_base',
        text: `W sekcji Podstawka zaznacz wszystkie 6 elementów na desce (${ws.boardItemsSelected.length}/6)`,
      };
    }
  }

  // 13. Serving Extras: Sugar, Spoon, Straw
  const sugarSpec = activeVariant ? activeVariant.sugar : serv?.sugar;
  if (activeVariant || (serv && 'sugar' in serv) || ws.sugar !== 'brak') {
    const sRes = checkSugarOk(ws.sugar, sugarSpec);
    if (!sRes.ok) {
      return { zone: 'serving_extras', text: sRes.hint };
    }
  }

  const effectiveSpoon =
    recipe.id === 'herbata_rozgrzewajaca' &&
    ws.boardItemsSelected.includes(3) &&
    ws.spoon === 'brak'
      ? 'srednia'
      : ws.spoon;
  const spoonSpec = activeVariant
    ? activeVariant.spoon
    : serv?.spoon !== undefined
    ? serv.spoon
    : recipe.id === 'herbata_rozgrzewajaca'
    ? 'łyżeczka średnia'
    : null;
  if (spoonSpec !== null || effectiveSpoon !== 'brak') {
    const spRes = checkSpoonOk(effectiveSpoon, spoonSpec);
    if (!spRes.ok) {
      return { zone: 'serving_extras', text: spRes.hint };
    }
  }

  const expStraw: WorkspaceState['straw'] =
    serv?.straw === 'złota rurka'
      ? 'zlota_rurka'
      : serv?.straw === 'rurka'
      ? 'rurka'
      : 'brak';
  if (ws.straw !== expStraw) {
    return {
      zone: 'serving_extras',
      text:
        expStraw === 'brak'
          ? 'Usuń rurkę w sekcji Dodatki'
          : `Dodaj ${serv?.straw} w sekcji Dodatki`,
    };
  }

  // 14. Garnish
  const expGarnishRaw = serv?.garnish ?? [];
  const expGarnishKeys = expGarnishRaw.map(normalizeGarnishKey);
  const actGarnishKeys = ws.garnishes.map(normalizeGarnishKey);
  const garnishMatch =
    expGarnishKeys.length === actGarnishKeys.length &&
    expGarnishKeys.every((k) => actGarnishKeys.includes(k));
  if (!garnishMatch) {
    return {
      zone: 'serving_garnish',
      text:
        expGarnishRaw.length > 0
          ? `W sekcji Garnish udekoruj napój: ${expGarnishRaw.join(' + ')}`
          : 'Usuń zbędny garnish (ten napój nie ma dekoracji)',
    };
  }

  // 15. Guest Dialogue
  let expDlg: WorkspaceState['guestDialogue'] = 'smile_default';
  if (recipe.id === 'wietnamka') expDlg = 'wietnamka_first_time';
  else if (recipe.id === 'tea_ya_bao') expDlg = 'ya_bao_3_min';
  else if (recipe.id === 'tea_gryczana') expDlg = 'gryczana_2_zalania';

  if (ws.guestDialogue !== expDlg) {
    return {
      zone: 'serving_dialogue',
      text:
        expDlg === 'wietnamka_first_time'
          ? 'Kliknij Komunikat: zapytaj gościa czy pije wietnamkę pierwszy raz i wytłumacz zdjęcie phina'
          : expDlg === 'ya_bao_3_min'
          ? 'Kliknij Komunikat: poinformuj o ~3 min parzenia herbaty ya bao'
          : expDlg === 'gryczana_2_zalania'
          ? 'Kliknij Komunikat: powiedz przy podaniu, że są łącznie 2 zalania'
          : 'Ustaw standardowy komunikat „Podane z uśmiechem”',
    };
  }

  // 16. Ready to Serve!
  return {
    zone: 'serve_bell',
    text: 'Wszystko gotowe w 100%! Uderz w dzwonek „Wydaj zamówienie”!',
    isReadyToServe: true,
  };
}
