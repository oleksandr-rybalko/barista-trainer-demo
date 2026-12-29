import type {
  ActiveOrder,
  LocationId,
  Recipe,
  ServingVariantSpec,
  ValidationCheckItem,
  ValidationResult,
  WorkspaceState,
} from '../data/types';
import {
  getApplicableGlobalRules,
  getGlobalRuleById,
  getPrepById,
  getRecipeById,
  VESSELS_SHELF,
  SERVING_BASES,
} from '../data/catalog';

function vesselLabelById(id: string | null): string {
  if (!id) return 'brak naczynia';
  return VESSELS_SHELF.find((v) => v.id === id)?.label ?? id;
}

function baseLabelById(id: WorkspaceState['servingBase']): string {
  return SERVING_BASES.find((b) => b.id === id)?.label ?? id;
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

function mapExpectedBaseIds(baseText: string | undefined): WorkspaceState['servingBase'][] {
  if (!baseText) return ['none'];
  const b = baseText.toLowerCase();
  if (b.includes('szklance z wodą')) return ['maly_talerzyk_na_wodzie'];
  if (b.includes('podłużna deseczka')) return ['podluzna_deseczka_z_woda'];
  if (b.includes('kolorowy talerzyk') || b.includes('talerzyk do kolorowej'))
    return ['kolorowy_talerzyk'];
  if (b.includes('mały talerzyk')) return ['maly_talerzyk'];
  if (b.includes('talerzyk szklany') || b.includes('szklany talerzyk')) return ['talerzyk_szklany'];
  if (b.includes('drewniana podkładka') || b.includes('drewnianej podkładce'))
    return ['okragla_drewniana_podkladka'];
  if (b.includes('mała serwetka')) return ['mala_serwetka'];
  if (b.includes('deska z 6 elementami')) return ['deska_6_elementow'];
  return ['none'];
}

function checkSugarAgainstSpec(
  actual: WorkspaceState['sugar'],
  spec: ServingVariantSpec['sugar']
): { ok: boolean; expectedText: string } {
  if (!spec) {
    return { ok: actual === 'brak', expectedText: 'brak cukru' };
  }
  if (spec.total === 2) {
    return {
      ok: actual === '2_cukry' || actual === '1_bialy_1_brazowy',
      expectedText: '2 cukry',
    };
  }
  if (spec.white === 1 && spec.brown === 1) {
    return {
      ok: actual === '1_bialy_1_brazowy',
      expectedText: '1 biały + 1 brązowy',
    };
  }
  if (spec.brown === 1 && (spec.white === 0 || spec.white === undefined)) {
    if (spec.optional) {
      return {
        ok: actual === 'brak' || actual === '1_brazowy',
        expectedText: 'ewentualnie 1 brązowy cukier (lub brak)',
      };
    }
    return {
      ok: actual === '1_brazowy',
      expectedText: '1 brązowy cukier',
    };
  }
  return { ok: actual === 'brak', expectedText: 'brak cukru' };
}

function formatActualSugar(s: WorkspaceState['sugar']): string {
  switch (s) {
    case 'brak':
      return 'brak cukru';
    case '1_brazowy':
      return '1 brązowy';
    case '1_bialy_1_brazowy':
      return '1 biały + 1 brązowy';
    case '2_cukry':
      return '2 cukry';
  }
}

function checkSpoonAgainstSpec(
  actual: WorkspaceState['spoon'],
  spoonSpec: string | null | undefined
): { ok: boolean; expectedText: string } {
  if (!spoonSpec) {
    return { ok: actual === 'brak', expectedText: 'brak łyżeczki' };
  }
  const s = spoonSpec.toLowerCase();
  if (s.includes('opcjonalnie') && s.includes('malutka')) {
    return {
      ok: actual === 'malutka' || actual === 'brak',
      expectedText: 'malutka łyżeczka (opcjonalnie)',
    };
  }
  if (s.includes('malutka')) {
    return { ok: actual === 'malutka', expectedText: spoonSpec };
  }
  if (s.includes('długa')) {
    return { ok: actual === 'dluga', expectedText: spoonSpec };
  }
  if (s.includes('średnia')) {
    return { ok: actual === 'srednia', expectedText: spoonSpec };
  }
  if (s === 'łyżeczka') {
    return {
      ok: actual === 'srednia' || actual === 'malutka',
      expectedText: 'łyżeczka',
    };
  }
  return { ok: actual === 'brak', expectedText: 'brak łyżeczki' };
}

function formatActualSpoon(s: WorkspaceState['spoon']): string {
  switch (s) {
    case 'brak':
      return 'brak łyżeczki';
    case 'malutka':
      return 'malutka łyżeczka';
    case 'srednia':
      return 'łyżeczka średnia';
    case 'dluga':
      return 'łyżeczka długa';
  }
}

function formatActualStraw(s: WorkspaceState['straw']): string {
  switch (s) {
    case 'brak':
      return 'brak rurki';
    case 'rurka':
      return 'rurka';
    case 'zlota_rurka':
      return 'złota rurka';
  }
}

function evaluateServingVariant(
  ws: WorkspaceState,
  v: ServingVariantSpec
): ValidationCheckItem[] {
  const items: ValidationCheckItem[] = [];
  items.push({
    id: 'vessel',
    label: 'Naczynie',
    passed: ws.vesselId === v.vesselId,
    expected: v.vesselLabel,
    actual: vesselLabelById(ws.vesselId),
  });

  const allowedBases = mapExpectedBaseIds(v.base);
  items.push({
    id: 'base',
    label: 'Podstawa / talerzyk',
    passed: allowedBases.includes(ws.servingBase),
    expected: v.base ?? 'brak podstawki',
    actual: baseLabelById(ws.servingBase),
  });

  const sugarRes = checkSugarAgainstSpec(ws.sugar, v.sugar);
  items.push({
    id: 'sugar',
    label: 'Cukier',
    passed: sugarRes.ok,
    expected: sugarRes.expectedText,
    actual: formatActualSugar(ws.sugar),
  });

  const spoonRes = checkSpoonAgainstSpec(ws.spoon, v.spoon);
  items.push({
    id: 'spoon',
    label: 'Łyżeczka',
    passed: spoonRes.ok,
    expected: spoonRes.expectedText,
    actual: formatActualSpoon(ws.spoon),
  });

  return items;
}

export function validateSubmission(
  order: ActiveOrder,
  ws: WorkspaceState,
  location: LocationId
): ValidationResult {
  if (order.kind === 'prep') {
    return validatePrepOrder(order.targetId, ws);
  }
  if (order.kind === 'rule') {
    return validateGlobalRuleOrder(order.targetId, ws);
  }

  const recipe = getRecipeById(order.targetId);
  if (!recipe) {
    return {
      targetId: order.targetId,
      targetName: order.targetId,
      kind: 'recipe',
      scorePercent: 0,
      passedAll: false,
      checks: [],
      manualLines: [],
      relatedRuleLines: [],
    };
  }

  return validateRecipeOrder(recipe, order, ws, location);
}

function validateRecipeOrder(
  recipe: Recipe,
  order: ActiveOrder,
  ws: WorkspaceState,
  location: LocationId
): ValidationResult {
  const checks: ValidationCheckItem[] = [];
  const prep = recipe.preparation;
  const serv = recipe.serving;
  const locOverride = recipe.locationOverrides?.[location];

  // ----------------------------------------------------
  // 1. Vessel & Serving Variant Handling
  // ----------------------------------------------------
  if (serv?.acceptedVariants && serv.acceptedVariants.length > 0) {
    // Pick the variant that passes the most checks so partial progress gives accurate feedback
    let bestVariantChecks = evaluateServingVariant(ws, serv.acceptedVariants[0]);
    let bestScore = bestVariantChecks.filter((c) => c.passed).length;

    for (let i = 1; i < serv.acceptedVariants.length; i++) {
      const candidate = evaluateServingVariant(ws, serv.acceptedVariants[i]);
      const sc = candidate.filter((c) => c.passed).length;
      if (sc > bestScore) {
        bestScore = sc;
        bestVariantChecks = candidate;
      }
    }
    checks.push(...bestVariantChecks);
  } else {
    // Standard single vessel or acceptedVesselIds or locationOverrides vesselId
    const expectedVesselId = locOverride?.vesselId ?? serv?.vesselId;
    const expectedVesselIds = serv?.acceptedVesselIds ?? (expectedVesselId ? [expectedVesselId] : []);
    const expectedVesselLabel =
      locOverride?.vesselLabel ?? serv?.vesselLabel ?? (expectedVesselId ?? '');

    if (expectedVesselIds.length > 0) {
      const vesselOk = ws.vesselId !== null && expectedVesselIds.includes(ws.vesselId);
      checks.push({
        id: 'vessel',
        label: 'Naczynie',
        passed: vesselOk,
        expected: expectedVesselLabel,
        actual: vesselLabelById(ws.vesselId),
      });
    }

    // Serving base (unless alternatywy or speciality tea without serving block)
    if (serv || ws.servingBase !== 'none') {
      const expectedBases = mapExpectedBaseIds(serv?.base);
      const shouldCheckBase = Boolean(serv?.base) || ws.servingBase !== 'none';
      if (shouldCheckBase) {
        checks.push({
          id: 'base',
          label: 'Podstawa / podkładka / talerzyk',
          passed: expectedBases.includes(ws.servingBase),
          expected: serv?.base ?? 'brak podstawki',
          actual: baseLabelById(ws.servingBase),
        });
      }
    }

    // Saucer color match (cappuccino duże)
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
      checks.push({
        id: 'saucer_color_match',
        label: 'Kolor filiżanki i talerzyka',
        passed: matched,
        expected: 'kolor filiżanki i talerzyka ten sam',
        actual:
          ws.cupColor && ws.saucerColor
            ? `filiżanka: ${ws.cupColor}, talerzyk: ${ws.saucerColor}`
            : 'nie wybrano obu kolorów',
      });
    }

    // Board 6 elements for HERBATA ROZGRZEWAJĄCA
    if (serv?.boardItems && serv.boardItems.length > 0) {
      const allSix = serv.boardItems.every((_, idx) => ws.boardItemsSelected.includes(idx));
      checks.push({
        id: 'board_6_items',
        label: 'Elementy na desce (6 elementów)',
        passed: allSix,
        expected: 'wszystkie 6 elementów na desce',
        actual: `zaznaczono ${ws.boardItemsSelected.length}/6 elementów`,
      });
    }

    // Sugar check
    if (serv && ('sugar' in serv || ws.sugar !== 'brak')) {
      const sugarRes = checkSugarAgainstSpec(ws.sugar, serv.sugar);
      checks.push({
        id: 'sugar',
        label: 'Cukier',
        passed: sugarRes.ok,
        expected: sugarRes.expectedText,
        actual: formatActualSugar(ws.sugar),
      });
    } else if (!serv && ws.sugar !== 'brak') {
      checks.push({
        id: 'sugar_extra',
        label: 'Cukier',
        passed: false,
        expected: 'brak cukru',
        actual: formatActualSugar(ws.sugar),
      });
    }

    // Spoon check (for herbata_rozgrzewajaca, board item #4 is średnia łyżeczka)
    const effectiveSpoon =
      recipe.id === 'herbata_rozgrzewajaca' && ws.boardItemsSelected.includes(3) && ws.spoon === 'brak'
        ? 'srednia'
        : ws.spoon;

    const expectedSpoonSpec =
      serv?.spoon !== undefined
        ? serv.spoon
        : recipe.id === 'herbata_rozgrzewajaca'
        ? 'łyżeczka średnia'
        : null;

    if (expectedSpoonSpec !== null || effectiveSpoon !== 'brak') {
      const spoonRes = checkSpoonAgainstSpec(effectiveSpoon, expectedSpoonSpec);
      checks.push({
        id: 'spoon',
        label: 'Łyżeczka',
        passed: spoonRes.ok,
        expected: spoonRes.expectedText,
        actual: formatActualSpoon(effectiveSpoon),
      });
    }
  }

  // ----------------------------------------------------
  // 2. Ice Check (Glass vs Shaker)
  // ----------------------------------------------------
  const isShakerDrink = recipe.stations.includes('shaker');
  if (!isShakerDrink) {
    if (prep.ice === true) {
      const iceOk = ws.iceMode === 'duzo_lodu' || (ws.iceMode === 'cubes' && ws.iceCubes >= 1);
      checks.push({
        id: 'ice_bool',
        label: 'Lód w naczyniu',
        passed: iceOk,
        expected: 'podajemy na lodzie',
        actual:
          ws.iceMode === 'none' || (ws.iceMode === 'cubes' && ws.iceCubes === 0)
            ? 'brak lodu'
            : ws.iceMode === 'duzo_lodu'
            ? 'dużo lodu'
            : `${ws.iceCubes} kostek lodu`,
      });
    } else if (prep.iceCubes) {
      const min = prep.iceCubes.min ?? prep.iceCubes.approx ?? 4;
      const max = prep.iceCubes.max ?? prep.iceCubes.approx ?? 5;
      const actualCubes = ws.iceMode === 'cubes' ? ws.iceCubes : -1;
      const iceOk = actualCubes >= min && actualCubes <= max;
      const expStr = min === max ? `${min} kostki lodu` : `${min}-${max} kostek lodu`;
      checks.push({
        id: 'ice_cubes',
        label: 'Ilość kostek lodu',
        passed: iceOk,
        expected: expStr,
        actual:
          ws.iceMode === 'none' || (ws.iceMode === 'cubes' && ws.iceCubes === 0)
            ? 'brak lodu'
            : ws.iceMode === 'duzo_lodu'
            ? 'dużo lodu (bez odliczania kostek)'
            : `${ws.iceCubes} kostek lodu`,
      });
    } else if (ws.iceMode !== 'none' && !(ws.iceMode === 'cubes' && ws.iceCubes === 0)) {
      checks.push({
        id: 'unexpected_ice',
        label: 'Lód',
        passed: false,
        expected: 'brak lodu (napój gorący / bez lodu)',
        actual: ws.iceMode === 'duzo_lodu' ? 'dużo lodu' : `${ws.iceCubes} kostek lodu`,
      });
    }
  }

  // ----------------------------------------------------
  // 3. In-Glass Before Pour & Dry Base Ingredients
  // ----------------------------------------------------
  // Wietnamka condensed milk
  if (recipe.id === 'wietnamka') {
    const condOk = ws.condensedMilkG >= 40 && ws.condensedMilkG <= 50;
    checks.push({
      id: 'condensed_milk',
      label: 'Mleko skondensowane w szklance',
      passed: condOk,
      expected: 'ok 45 g mleka skondensowanego',
      actual: ws.condensedMilkG > 0 ? `${ws.condensedMilkG} g` : 'brak (0 g)',
    });
  } else if (ws.condensedMilkG > 0) {
    checks.push({
      id: 'unexpected_condensed_milk',
      label: 'Mleko skondensowane',
      passed: false,
      expected: 'brak mleka skondensowanego',
      actual: `${ws.condensedMilkG} g`,
    });
  }

  // Specific in-glass items check
  const getInGlassCount = (id: string) => ws.inGlassItems.find((x) => x.id === id)?.count ?? 0;

  if (recipe.id === 'grzaniec_winny') {
    checks.push({
      id: 'gw_orange',
      label: 'Pomarańcza w szklance (przed nalaniem)',
      passed: getInGlassCount('plaster_pomaranczy_pol') === 1,
      expected: '1 plaster pomarańczy przekrojony na pół',
      actual:
        getInGlassCount('plaster_pomaranczy_pol') > 0
          ? `${getInGlassCount('plaster_pomaranczy_pol')} szt.`
          : 'brak',
    });
    checks.push({
      id: 'gw_anise',
      label: 'Gwiazdka anyżu w szklance',
      passed: getInGlassCount('anyz') === 1,
      expected: '1 gwiazdka anyżu',
      actual: getInGlassCount('anyz') > 0 ? 'dodano' : 'brak',
    });
    checks.push({
      id: 'gw_cinnamon',
      label: 'Laska cynamonu w szklance',
      passed: getInGlassCount('cynamon') === 1,
      expected: '1 laska cynamonu',
      actual: getInGlassCount('cynamon') > 0 ? 'dodano' : 'brak',
    });
  }

  if (recipe.id === 'grzaniec_bezalkoholowy') {
    checks.push({
      id: 'gb_pear',
      label: 'Gruszka z goździkami w szklance',
      passed: getInGlassCount('gruszka_gozdziki') === 1,
      expected: '3-4 cząstki gruszki (1/8 = cząstka; do jednej wbijamy 5-6 goździków)',
      actual: getInGlassCount('gruszka_gozdziki') > 0 ? 'dodano' : 'brak',
    });
    checks.push({
      id: 'gb_ginger',
      label: 'Imbir w szklance',
      passed: getInGlassCount('imbir') === 1,
      expected: '2 plasterki imbiru',
      actual: getInGlassCount('imbir') > 0 ? 'dodano (2 plasterki)' : 'brak',
    });
    checks.push({
      id: 'gb_anise',
      label: 'Anyż w szklance',
      passed: getInGlassCount('anyz') === 1,
      expected: '1 anyż',
      actual: getInGlassCount('anyz') > 0 ? 'dodano' : 'brak',
    });
    checks.push({
      id: 'gb_cinnamon',
      label: 'Laska cynamonu w szklance',
      passed: getInGlassCount('cynamon') === 1,
      expected: '1 laska cynamonu',
      actual: getInGlassCount('cynamon') > 0 ? 'dodano' : 'brak',
    });
  }

  if (recipe.id === 'tonic_espresso') {
    checks.push({
      id: 'te_lime',
      label: 'Cząstki limonki w szklance',
      passed: getInGlassCount('czastki_limonki') === 2,
      expected: '2 cząstki limonki',
      actual:
        getInGlassCount('czastki_limonki') > 0
          ? `${getInGlassCount('czastki_limonki')} szt.`
          : 'brak',
    });
  } else if (recipe.id === 'campari_orange' && getInGlassCount('czastki_limonki') > 0) {
    checks.push({
      id: 'campari_no_lime_chunks',
      label: 'Limonka w szklance (pułapka!)',
      passed: false,
      expected: 'nie wrzucamy cząstek do środka — wyciskamy tylko sok',
      actual: `wrzucono cząstki limonki (${getInGlassCount('czastki_limonki')} szt.)`,
    });
  }

  if (recipe.id === 'aperol_spritz') {
    checks.push({
      id: 'aperol_orange_slices',
      label: 'Pomarańcza w kieliszku',
      passed: getInGlassCount('plaster_pomaranczy_pol') === 2,
      expected: '2 x plaster pomarańczy na pół',
      actual:
        getInGlassCount('plaster_pomaranczy_pol') > 0
          ? `${getInGlassCount('plaster_pomaranczy_pol')} x plaster pomarańczy na pół`
          : 'brak',
    });
  }

  if (recipe.id === 'mocha') {
    checks.push({
      id: 'mocha_choc',
      label: 'Deserowa czekolada',
      passed: getInGlassCount('czekolada_deserowa') === 1,
      expected: '1 miarka deserowej czekolady',
      actual: getInGlassCount('czekolada_deserowa') > 0 ? '1 miarka' : 'brak',
    });
  }

  if (recipe.id === 'kakao') {
    checks.push({
      id: 'kakao_powder',
      label: 'Kakao',
      passed: getInGlassCount('kakao_lyzeczka') === 1,
      expected: '1 łyżeczka kakao',
      actual: getInGlassCount('kakao_lyzeczka') > 0 ? '1 łyżeczka kakao' : 'brak',
    });
  }

  // ----------------------------------------------------
  // 4. Espresso Machine, Decaf Rule & Extra Charge
  // ----------------------------------------------------
  const expectedShots = prep.espressoShots ?? 0;
  if (expectedShots > 0 || ws.espressoShots > 0) {
    checks.push({
      id: 'espresso_shots',
      label: 'Ilość espresso',
      passed: ws.espressoShots === expectedShots,
      expected: expectedShots === 0 ? 'brak espresso (0)' : `${expectedShots} espresso`,
      actual: ws.espressoShots === 0 ? 'brak (0)' : `${ws.espressoShots} espresso`,
    });
  }

  if (order.isDecafOrder) {
    checks.push({
      id: 'decaf_bean',
      label: 'Ziarno bezkofeinowe',
      passed: ws.isDecaf === true,
      expected: 'Bezkofeinowe (włączone)',
      actual: ws.isDecaf ? 'Bezkofeinowe (włączone)' : 'Zwykłe ziarno (kofeinowe)',
    });
    checks.push({
      id: 'decaf_extraction_check',
      label: 'Kontrola ekstrakcji bezkofeinowego',
      passed: ws.extractionChecked === true,
      expected: 'Sprawdzono przed wydaniem (czas, uzysk, smak)',
      actual: ws.extractionChecked ? 'Sprawdzono (czas, uzysk, smak)' : 'Nie sprawdzono ekstrakcji!',
    });
  } else if (ws.isDecaf) {
    checks.push({
      id: 'unexpected_decaf',
      label: 'Ziarno',
      passed: false,
      expected: 'Zwykłe espresso (gość nie zamawiał bezkofeinowego)',
      actual: 'Bezkofeinowe',
    });
  }

  const expectedExtraPln =
    (recipe.extraChargePln ?? 0) + (order.isDecafOrder ? 4 : 0);
  if (expectedExtraPln > 0 || ws.extraChargePln > 0) {
    checks.push({
      id: 'extra_charge',
      label: 'Dopłata do zamówienia',
      passed: ws.extraChargePln === expectedExtraPln,
      expected: expectedExtraPln > 0 ? `+${expectedExtraPln} zł` : '0 zł (brak dopłaty)',
      actual: ws.extraChargePln > 0 ? `+${ws.extraChargePln} zł` : '0 zł (nie doliczono)',
    });
  }

  // ----------------------------------------------------
  // 5. Steam Wands (Dysze pary — lewa / prawa)
  // ----------------------------------------------------
  if (prep.heatedLiquid) {
    const expLiquidId =
      prep.heatedLiquid.item === 'grzaniec winny' ? 'grzaniec_winny' : 'sok_jablkowy';
    const expLiquidText = `${prep.heatedLiquid.item} (${prep.heatedLiquid.amount})`;
    const actLiquidText =
      ws.steamWandLiquid === 'grzaniec_winny'
        ? 'grzaniec winny (1/2 dzbanka)'
        : ws.steamWandLiquid === 'sok_jablkowy'
        ? 'sok jabłkowy (1/2 dzbanka)'
        : ws.steamWandLiquid === 'orange_korzenny'
        ? 'sok z pomarańczy + przyprawy korzenne'
        : 'brak';

    checks.push({
      id: 'steam_liquid',
      label: 'Podgrzewany płyn w dzbanku',
      passed: ws.steamWandLiquid === expLiquidId,
      expected: expLiquidText,
      actual: actLiquidText,
    });

    if (prep.steamWandSide === 'right') {
      checks.push({
        id: 'steam_wand_side',
        label: 'Wybór dyszy ekspresu',
        passed: ws.steamWand === 'right',
        expected: 'Prawa dysza',
        actual:
          ws.steamWand === 'right'
            ? 'Prawa dysza'
            : ws.steamWand === 'left'
            ? 'Lewa dysza'
            : 'Nie wybrano dyszy',
      });
    }

    if (prep.heatUntil) {
      checks.push({
        id: 'steam_bubbling',
        label: 'Stopień podgrzania',
        passed: ws.heatUntilBubbling === true,
        expected: prep.heatUntil,
        actual: ws.heatUntilBubbling ? 'Podgrzano aż zacznie bulgotać' : 'Nie podgrzano do bulgotania',
      });
    }
  } else if (prep.heatedOnSteamWand) {
    // ORANGE AMERICANO
    checks.push({
      id: 'orange_steam_mix',
      label: 'Grzanie na dyszy (sok + przyprawy)',
      passed: ws.steamWand !== 'none' && ws.steamWandLiquid === 'orange_korzenny',
      expected: 'sok z pomarańczy (10ml) + przyprawy korzenne mix (1/2 łyżeczki od espresso) na dyszy',
      actual:
        ws.steamWand !== 'none' && ws.steamWandLiquid === 'orange_korzenny'
          ? 'Podgrzano sok (10ml) + przyprawy korzenne na dyszy'
          : 'Nie podgrzano bazy na dyszy',
    });
  } else if (ws.steamWandLiquid !== 'none') {
    checks.push({
      id: 'unexpected_steam_liquid',
      label: 'Dysza (grzanie napojów sezonowych)',
      passed: false,
      expected: 'brak grzania grzańca/soku na dyszy',
      actual: ws.steamWandLiquid,
    });
  }

  // ----------------------------------------------------
  // 6. Grinders, Brewers & Pours (Alternatywy, Cascara, Wietnamka)
  // ----------------------------------------------------
  if (prep.brewer) {
    checks.push({
      id: 'brewer',
      label: 'Urządzenie do parzenia',
      passed: ws.brewer === prep.brewer,
      expected: prep.brewer,
      actual: ws.brewer === 'none' ? 'nie wybrano' : ws.brewer,
    });
  }

  if (prep.grind) {
    const comOk = ws.grinder === 'Comandante' && ws.grindValue === prep.grind.comandante;
    const ekOk =
      ws.grinder === 'EK' && Math.abs(ws.grindValue - prep.grind.ek) < 0.01;
    checks.push({
      id: 'grind',
      label: 'Mielenie (Comandante / EK)',
      passed: comOk || ekOk,
      expected: `Comandante: ${prep.grind.comandante} lub EK: ${String(prep.grind.ek).replace('.', ',')}`,
      actual:
        ws.grinder === 'none'
          ? 'nie ustawiono młynka'
          : `${ws.grinder}: ${String(ws.grindValue).replace('.', ',')}`,
    });
  }

  if (prep.coffeeG !== undefined) {
    checks.push({
      id: 'coffee_dose',
      label: 'Doza kawy',
      passed: Math.abs(ws.coffeeDoseG - prep.coffeeG) < 0.01,
      expected: `${String(prep.coffeeG).replace('.', ',')}g`,
      actual: ws.coffeeDoseG > 0 ? `${String(ws.coffeeDoseG).replace('.', ',')}g` : '0g',
    });
  } else if (prep.doseG !== undefined && recipe.id === 'cascara') {
    checks.push({
      id: 'cascara_dose',
      label: 'Doza cascary',
      passed: Math.abs(ws.coffeeDoseG - prep.doseG) < 0.01,
      expected: '16,5g cascary',
      actual: ws.coffeeDoseG > 0 ? `${String(ws.coffeeDoseG).replace('.', ',')}g` : '0g',
    });
  } else if (recipe.id === 'wietnamka') {
    const wietnamkaCoffeeOk =
      Math.abs(ws.coffeeDoseG - 16) < 0.01 || getInGlassCount('kawa_wietnamka') === 1;
    checks.push({
      id: 'wietnamka_coffee',
      label: 'Kawa do wietnamki w phinie',
      passed: wietnamkaCoffeeOk,
      expected: 'dwie miarki kawy do wietnamki (ok 16 g)',
      actual: wietnamkaCoffeeOk ? 'ok 16 g (2 miarki)' : `${ws.coffeeDoseG}g`,
    });
  }

  if (prep.batchOptions && recipe.id === 'moccamaster') {
    const requested = order.moccamasterRequestedBatch;
    const valid1L = ws.moccamasterBatch === '1 litr' && Math.abs(ws.coffeeDoseG - 55) < 0.01;
    const validHalf = ws.moccamasterBatch === '0,5 litra' && Math.abs(ws.coffeeDoseG - 27.5) < 0.01;
    const batchOk = requested
      ? requested === '1 litr'
        ? valid1L
        : validHalf
      : valid1L || validHalf;

    checks.push({
      id: 'moccamaster_batch',
      label: 'Proporcja kawy i wody (Moccamaster)',
      passed: batchOk,
      expected: requested
        ? requested === '1 litr'
          ? 'kawa: 55g | woda: 1 litr'
          : 'kawa: 27,5g | woda: 0,5 litra'
        : '55g / 1 litr LUB 27,5g / 0,5 litra',
      actual:
        ws.moccamasterBatch === 'none'
          ? `brak wyboru objętości (kawa: ${ws.coffeeDoseG}g)`
          : `kawa: ${String(ws.coffeeDoseG).replace('.', ',')}g | woda: ${ws.moccamasterBatch}`,
    });

    checks.push({
      id: 'moccamaster_stir',
      label: 'Zamieszanie w Moccamasterze',
      passed: ws.moccamasterStirred === true,
      expected: 'zamieszać po przelaniu około 100ml wody',
      actual: ws.moccamasterStirred ? 'zamieszano po ~100ml' : 'nie zamieszano',
    });
  }

  if (prep.pours && prep.pours.length > 0) {
    const expSummary = prep.pours
      .map((p) => {
        if (p.targetG !== undefined) {
          return `${p.targetG}g${p.stir ? ' (zamieszać)' : ''}`;
        }
        if (p.waterG !== undefined) {
          return `${p.waterG}g`;
        }
        return p.waterLabel ?? '';
      })
      .join(' -> ');

    const actSummary =
      ws.poursLog.length === 0
        ? 'brak zalań'
        : ws.poursLog
            .map((p) => {
              const base = p.targetG !== undefined ? `${p.targetG}g` : p.waterLabel ?? '';
              return `${base}${p.stir ? ' (zamieszać)' : ''}`;
            })
            .join(' -> ');

    const poursMatch =
      ws.poursLog.length === prep.pours.length &&
      prep.pours.every((expP, idx) => {
        const actP = ws.poursLog[idx];
        if (!actP) return false;
        if (expP.targetG !== undefined) {
          return actP.targetG === expP.targetG && Boolean(actP.stir) === Boolean(expP.stir);
        }
        if (expP.waterG !== undefined) {
          return actP.targetG === expP.waterG;
        }
        if (expP.waterLabel) {
          return actP.waterLabel === expP.waterLabel;
        }
        return false;
      });

    checks.push({
      id: 'pours_sequence',
      label: 'Sekwencja zalań na wadze',
      passed: poursMatch,
      expected: expSummary,
      actual: actSummary,
    });
  }

  if (prep.pressTimeSec !== undefined) {
    checks.push({
      id: 'aeropress_press',
      label: 'Czas przeciskania AeroPress',
      passed: ws.aeropressPressSec === prep.pressTimeSec,
      expected: `PRZECISNĄĆ W ${prep.pressTimeSec} sek.`,
      actual: ws.aeropressPressSec ? `${ws.aeropressPressSec} sek.` : 'nie wybrano czasu',
    });
  }

  // ----------------------------------------------------
  // 7. Kettle, Speciality Teas, Americano Water & Matcha Water
  // ----------------------------------------------------
  if (prep.waterTempC !== undefined) {
    const expTempStr = String(prep.waterTempC);
    checks.push({
      id: 'water_temp',
      label: 'Temperatura wody',
      passed: ws.kettleTemp === expTempStr,
      expected: prep.waterTempC === 100 ? '100°C (wrzątek)' : `${prep.waterTempC}°C`,
      actual: ws.kettleTemp === 'none' ? 'nie wybrano temperatury' : `${ws.kettleTemp}°C`,
    });
  } else if (prep.waterTempRangeC) {
    const tempOk =
      ws.kettleTemp === '70-80' || ws.kettleTemp === '70' || ws.kettleTemp === '80';
    checks.push({
      id: 'water_temp_range',
      label: 'Temperatura wody do matchawanu',
      passed: tempOk,
      expected: `${prep.waterTempRangeC[0]}-${prep.waterTempRangeC[1]}°C`,
      actual: ws.kettleTemp === 'none' ? 'nie wybrano temperatury' : `${ws.kettleTemp}°C`,
    });
  }

  if (prep.targetTotalVolumeMl === 150) {
    checks.push({
      id: 'americano_vol',
      label: 'Objętość końcowa (dolewka wody)',
      passed: ws.kettleWaterVolume === 'do_150ml',
      expected: 'dolewamy wodę do 150ml całość',
      actual:
        ws.kettleWaterVolume === 'do_150ml'
          ? 'do 150ml całość'
          : ws.kettleWaterVolume === 'none'
          ? 'nie wybrano ilości wody'
          : ws.kettleWaterVolume,
    });
  }

  if (prep.waterFillLevel) {
    checks.push({
      id: 'water_fill_3_4',
      label: 'Poziom zalania wrzątkiem',
      passed: ws.kettleWaterVolume === 'do_3_4',
      expected: prep.waterFillLevel,
      actual:
        ws.kettleWaterVolume === 'do_3_4'
          ? 'do 3/4 wysokości'
          : ws.kettleWaterVolume === 'none'
          ? 'nie wybrano'
          : ws.kettleWaterVolume,
    });
  }

  if (recipe.category === 'herbaty_speciality') {
    const expDose = `${prep.doseG}g`;
    checks.push({
      id: 'tea_dose',
      label: 'Gramatura herbaty',
      passed: ws.teaDose === expDose,
      expected: expDose,
      actual: ws.teaDose === 'none' ? 'nie wybrano gramatury' : ws.teaDose,
    });

    // Location-specific tea method
    let expTeaMethod: WorkspaceState['teaMethod'] = 'woreczek';
    if (recipe.id === 'tea_ya_bao') {
      expTeaMethod = location === 'lokal_a' ? 'czajnik_stalowy' : 'szklany_czajniczek';
    } else if (recipe.id === 'tea_gryczana') {
      expTeaMethod = location === 'lokal_a' ? 'woreczek' : 'french_press_stalowy';
    } else {
      expTeaMethod = location === 'lokal_a' ? 'woreczek' : 'szklany_czajniczek';
    }

    const methodLabels: Record<WorkspaceState['teaMethod'], string> = {
      none: 'nie wybrano sposobu parzenia',
      woreczek: 'przygotowane wcześniej woreczki z herbatą',
      szklany_czajniczek: 'szklany czajniczek',
      czajnik_stalowy: 'bezpośrednio do czajnika stalowego',
      french_press_stalowy: 'bezpośrednio do french pressa stalowego',
      sitko_na_szklance: 'sitko na szklance',
    };

    checks.push({
      id: 'tea_location_method',
      label: `Naczynie / metoda parzenia (${location === 'lokal_a' ? 'Lokal A' : 'Lokal B'})`,
      passed: ws.teaMethod === expTeaMethod,
      expected: locOverride?.vesselLabel ?? methodLabels[expTeaMethod],
      actual: methodLabels[ws.teaMethod],
    });

    if (prep.infusionsMin) {
      checks.push({
        id: 'tea_infusions_timing',
        label: 'Czasy parzenia',
        passed: ws.teaTiming === '2_2_3',
        expected: 'I parzenie 2 minuty, II 2 min, III 3 min',
        actual:
          ws.teaTiming === '2_2_3'
            ? 'I: 2 min, II: 2 min, III: 3 min'
            : ws.teaTiming === 'none'
            ? 'nie wybrano czasu'
            : ws.teaTiming,
      });
    }
  }

  if (prep.teaAmount) {
    checks.push({
      id: 'rozgrzewajaca_tea_dose',
      label: 'Ilość herbaty grzaniec',
      passed: ws.teaDose === '1/3 koszyczka',
      expected: prep.teaAmount,
      actual: ws.teaDose === '1/3 koszyczka' ? '1/3 koszyczka do herbaty' : ws.teaDose,
    });
  }

  // ----------------------------------------------------
  // 8. Matchawan + Chasan + Milk
  // ----------------------------------------------------
  if (prep.bowl === 'matchawan') {
    const expPow = prep.powderItem === 'matcha' ? 'matcha_2g' : 'hoijcha_2g';
    const expPowText = prep.powderItem === 'matcha' ? '2g matchy' : '2g hoijchii';
    checks.push({
      id: 'matchawan_powder',
      label: 'Matchawan i odmierzenie proszku',
      passed: ws.useMatchawan && ws.matchaPowder === expPow,
      expected: `W matchawan odmierzamy ${expPowText}`,
      actual: !ws.useMatchawan
        ? 'nie użyto matchawanu'
        : ws.matchaPowder === 'matcha_2g'
        ? 'matchawan + 2g matchy'
        : ws.matchaPowder === 'hoijcha_2g'
        ? 'matchawan + 2g hoijchii'
        : 'matchawan bez proszku',
    });

    const water50Ok = ws.matchawanWater50g || ws.kettleWaterVolume === '50g';
    checks.push({
      id: 'matchawan_water',
      label: 'Ilość wody w matchawanie',
      passed: water50Ok,
      expected: '50g wody',
      actual: water50Ok ? '50g wody' : 'nie dolano 50g wody',
    });

    checks.push({
      id: 'chasan_whisk',
      label: 'Mieszanie chasanem',
      passed: ws.whiskedChasan === true,
      expected: 'Mieszamy chasanem (miotełką) do pozbycia się grudek',
      actual: ws.whiskedChasan ? 'Wymieszano chasanem (bez grudek)' : 'Nie wymieszano chasanem',
    });

    checks.push({
      id: 'matcha_oat_milk',
      label: 'Rodzaj i spienienie mleka',
      passed: ws.milkType === 'owsiane' && ws.milkStyle === 'latte_art',
      expected: 'Spieniamy OWSIANE mleko i wlewamy (latte art)',
      actual:
        ws.milkType === 'none'
          ? 'brak mleka'
          : `${ws.milkType === 'owsiane' ? 'OWSIANE mleko' : ws.milkType} (${ws.milkStyle})`,
    });
  } else if (recipe.id === 'kakao') {
    checks.push({
      id: 'kakao_milk',
      label: 'Przygotowanie mleka do kakao',
      passed: ws.milkType === 'zwykle' && ws.milkStyle === 'spieniacz_podgrzac',
      expected: 'mleko w dużym dzbanku do dziubka — mieszamy spieniaczem, później podgrzewamy',
      actual:
        ws.milkType === 'zwykle' && ws.milkStyle === 'spieniacz_podgrzac'
          ? 'Zwykłe mleko: spieniacz + podgrzanie w dużym dzbanku'
          : ws.milkType === 'none'
          ? 'brak mleka'
          : `${ws.milkType} (${ws.milkStyle})`,
    });
  } else if (prep.milk) {
    const m = prep.milk.toLowerCase();
    const isColdMilkDrink = prep.ice === true;
    if (isColdMilkDrink) {
      const coldOk =
        ws.milkType === 'zimne' || (ws.milkType === 'zwykle' && ws.milkStyle === 'zimne');
      checks.push({
        id: 'cold_milk',
        label: 'Mleko',
        passed: coldOk,
        expected: 'zimne mleko (na lód)',
        actual: coldOk ? 'zimne mleko' : ws.milkType === 'none' ? 'brak mleka' : `${ws.milkType} (${ws.milkStyle})`,
      });
    } else if (m.includes('cappuccino')) {
      checks.push({
        id: 'milk_capp',
        label: 'Mleko i tekstura pianki',
        passed: ws.milkType === 'zwykle' && ws.milkStyle === 'spienione_cappuccino',
        expected: prep.milk,
        actual:
          ws.milkType === 'none' ? 'brak mleka' : `${ws.milkType} (${ws.milkStyle})`,
      });
    } else if (m.includes('flat white')) {
      checks.push({
        id: 'milk_fw',
        label: 'Mleko i tekstura pianki',
        passed: ws.milkType === 'zwykle' && ws.milkStyle === 'flat_white',
        expected: prep.milk,
        actual:
          ws.milkType === 'none' ? 'brak mleka' : `${ws.milkType} (${ws.milkStyle})`,
      });
    } else if (m.includes('(latte)')) {
      checks.push({
        id: 'milk_latte',
        label: 'Mleko i tekstura pianki',
        passed:
          ws.milkType === 'zwykle' &&
          (ws.milkStyle === 'latte' || ws.milkStyle === 'latte_art'),
        expected: prep.milk,
        actual:
          ws.milkType === 'none' ? 'brak mleka' : `${ws.milkType} (${ws.milkStyle})`,
      });
    } else {
      // general hot steamed milk (espresso macchiato, latte z solonym karmelem, mocha)
      const hotStyles: WorkspaceState['milkStyle'][] = [
        'spienione_klasyczne',
        'spienione_cappuccino',
        'flat_white',
        'latte',
        'latte_art',
      ];
      const hotOk = ws.milkType === 'zwykle' && hotStyles.includes(ws.milkStyle);
      checks.push({
        id: 'milk_hot_generic',
        label: 'Mleko',
        passed: hotOk,
        expected: prep.milk,
        actual:
          ws.milkType === 'none' ? 'brak mleka' : `${ws.milkType} (${ws.milkStyle})`,
      });
    }
  } else if (ws.milkType !== 'none') {
    checks.push({
      id: 'unexpected_milk',
      label: 'Mleko',
      passed: false,
      expected: 'brak mleka',
      actual: `${ws.milkType} (${ws.milkStyle})`,
    });
  }

  // ----------------------------------------------------
  // 9. Mixology, Lemonades, Czekoladziarka & Shaker
  // ----------------------------------------------------
  const hasMixItem = (
    itemMatch: (item: string) => boolean,
    measureMatch: (m: string) => boolean,
    target: 'glass' | 'shaker'
  ) =>
    ws.mixologyItems.some(
      (entry) =>
        entry.target === target && itemMatch(entry.item) && measureMatch(entry.measure)
    );

  // Salted caramel in latte / iced latte
  if (recipe.id === 'latte_solony_karmel' || recipe.id === 'iced_latte_solony_karmel') {
    const karmelOk = ws.mixologyItems.some(
      (e) => e.target === 'glass' && e.item === 'solony karmel'
    );
    checks.push({
      id: 'karmel_syrup',
      label: 'Dodatek smakowy w napoju',
      passed: karmelOk,
      expected: 'solony karmel (dodany do napoju)',
      actual: karmelOk ? 'dodano solony karmel' : 'brak solonego karmelu w napoju',
    });
  }

  if (recipe.id === 'tonic_espresso') {
    const tonikOk = hasMixItem(
      (i) => i === 'tonik',
      (m) => m.includes('do pełna'),
      'glass'
    );
    checks.push({
      id: 'tonic_fill',
      label: 'Tonik',
      passed: tonikOk,
      expected: 'tonik (do pełna)',
      actual: tonikOk ? 'tonik (do pełna)' : 'brak toniku (do pełna)',
    });
  }

  if (prep.base === 'LEMONIADA OWOCOWA' || prep.base === 'LEMONIADA KLASYCZNA') {
    const baseOk = ws.mixologyItems.some(
      (e) => e.target === 'glass' && e.item === prep.base
    );
    checks.push({
      id: 'lemonade_base',
      label: 'Baza lemoniady z lodówki',
      passed: baseOk,
      expected: prep.base,
      actual: baseOk ? prep.base : 'nie nalano bazy lemoniady',
    });
  }

  if (prep.source === 'czekoladziarka' && prep.volumeMl === 150) {
    const chocOk = hasMixItem(
      (i) => i === 'czekoladziarka',
      (m) => m === '150 ml',
      'glass'
    );
    checks.push({
      id: 'czekoladziarka_150',
      label: 'Gorąca czekolada z czekoladziarki',
      passed: chocOk,
      expected: '150 ml gorącej czekolady z czekoladziarki',
      actual: chocOk
        ? '150 ml z czekoladziarki'
        : ws.mixologyItems
            .filter((e) => e.item === 'czekoladziarka')
            .map((e) => `${e.measure} z czekoladziarki`)
            .join(', ') || 'brak',
    });
  }

  // Built-in-glass cocktails: Aperol Spritz, Campari Orange, Tom Collins, Grapefruit Tonic 0%
  const glassCocktailSpecs: Record<
    string,
    { label: string; itemId: string; expectedMeasure: string; displayExp: string }[]
  > = {
    aperol_spritz: [
      { label: 'Aperol', itemId: 'aperol', expectedMeasure: '40 ml', displayExp: '40 ml aperol' },
      {
        label: 'Prosecco',
        itemId: 'prosecco',
        expectedMeasure: '2 x 40 ml',
        displayExp: '2 x 40ml prosecco',
      },
      {
        label: 'Woda gazowana',
        itemId: 'woda gazowana',
        expectedMeasure: 'do pełna / uzupełniamy',
        displayExp: 'uzupełniamy wodą gazowaną',
      },
    ],
    campari_orange: [
      { label: 'Campari', itemId: 'campari', expectedMeasure: '40 ml', displayExp: '40 ml campari' },
      {
        label: 'Sok pomarańczowy',
        itemId: 'sok pomarańczowy',
        expectedMeasure: '2 x 40 ml',
        displayExp: '2 x 40 ml soku pomarańczowego',
      },
      {
        label: 'Sok z limonki',
        itemId: 'sok z 2 cząstek limonki',
        expectedMeasure: 'wyciśnięty sok',
        displayExp: 'sok z 2 cząstek limonki (wyciśnięty do środka)',
      },
      {
        label: 'Woda gazowana',
        itemId: 'woda gazowana',
        expectedMeasure: 'do pełna / uzupełniamy',
        displayExp: 'uzupełniamy wodą gazowaną',
      },
    ],
    tom_collins: [
      { label: 'Gin', itemId: 'gin', expectedMeasure: '40 ml', displayExp: '40 ml gin' },
      { label: 'Sour', itemId: 'sour', expectedMeasure: '20 ml', displayExp: '20 ml sour' },
      { label: 'Sweet', itemId: 'sweet', expectedMeasure: '15 ml', displayExp: '15 ml sweet' },
      {
        label: 'Woda gazowana',
        itemId: 'woda gazowana',
        expectedMeasure: 'do pełna / uzupełniamy',
        displayExp: 'uzupełniamy wodą gazowaną',
      },
    ],
    grapefruit_tonic: [
      {
        label: 'Gin 0%',
        itemId: 'gin 0%',
        expectedMeasure: '20 ml',
        displayExp: '20 ml gin 0%',
      },
      { label: 'Sour', itemId: 'sour', expectedMeasure: '10 ml', displayExp: '10 ml sour' },
      { label: 'Sweet', itemId: 'sweet', expectedMeasure: '10 ml', displayExp: '10 ml sweet' },
      {
        label: 'Tonik grejpfrutowy',
        itemId: 'tonik grejpfrutowy',
        expectedMeasure: 'do pełna / uzupełniamy',
        displayExp: 'uzupełniamy tonikiem grejpfrutowym',
      },
    ],
  };

  if (glassCocktailSpecs[recipe.id]) {
    for (const spec of glassCocktailSpecs[recipe.id]) {
      const matched = hasMixItem(
        (i) => i === spec.itemId,
        (m) => m === spec.expectedMeasure,
        'glass'
      );
      const actualFound = ws.mixologyItems.find((e) => e.item === spec.itemId);
      checks.push({
        id: `mix_${spec.itemId}`,
        label: spec.label,
        passed: matched,
        expected: spec.displayExp,
        actual: actualFound
          ? `${actualFound.measure} ${actualFound.item} (${actualFound.target === 'glass' ? 'w szklance' : 'w shakerze'})`
          : 'brak',
      });
    }
  }

  // Shaken Cocktails: Virgin Espresso Martini & Raspberry Sour 0%
  if (recipe.id === 'virgin_espresso_martini') {
    const shakerIceOk = ws.shakerIce === 'duzo_lodu' || ws.iceMode === 'duzo_lodu';
    checks.push({
      id: 'vem_ice',
      label: 'Lód w shakerze',
      passed: shakerIceOk,
      expected: 'dużo lodu w kostkach (do shakera)',
      actual: shakerIceOk ? 'dużo lodu w kostkach' : ws.shakerIce === 'ok_8_kostek' ? 'ok 8 kostek' : 'brak lodu w shakerze',
    });

    const vemSpecs = [
      {
        label: 'Baza kawowa 0%',
        itemId: 'baza kawowa 0%',
        measure: '40 ml',
        exp: '40 ml bazy kawowej 0% (do shakera)',
      },
      {
        label: 'Sweet',
        itemId: 'sweet',
        measure: '10 ml',
        exp: '10 ml sweet (do shakera)',
      },
      {
        label: 'Half&half',
        itemId: 'half&half',
        measure: '40 ml',
        exp: '40 ml half&half (do shakera)',
      },
    ];

    for (const s of vemSpecs) {
      const ok = hasMixItem(
        (i) => i === s.itemId,
        (m) => m === s.measure,
        'shaker'
      );
      const found = ws.mixologyItems.find((e) => e.item === s.itemId);
      checks.push({
        id: `vem_${s.itemId}`,
        label: s.label,
        passed: ok,
        expected: s.exp,
        actual: found
          ? `${found.measure} (${found.target === 'shaker' ? 'w shakerze' : 'w kieliszku zamiast w shakerze'})`
          : 'brak',
      });
    }

    const expectedSteps = ['wet_shake', 'strain_discard_ice'];
    const stepsOk =
      ws.shakerSteps.length === expectedSteps.length &&
      expectedSteps.every((st, idx) => ws.shakerSteps[idx] === st);
    checks.push({
      id: 'vem_shaker_steps',
      label: 'Praca na shakerze',
      passed: stepsOk,
      expected: 'Wet shake z lodem -> Przecedź przez strainer (sitko barmańskie) do kieliszka',
      actual: ws.shakerSteps.length > 0 ? formatShakerSteps(ws.shakerSteps) : 'nie wykonano szejkowania',
    });
  }

  if (recipe.id === 'raspberry_sour') {
    const shakerIceOk =
      ws.shakerIce === 'ok_8_kostek' || (ws.iceMode === 'cubes' && ws.iceCubes >= 7 && ws.iceCubes <= 9);
    checks.push({
      id: 'rs_ice',
      label: 'Lód do shakera',
      passed: shakerIceOk,
      expected: 'ok 8 kostek lodu do shakera',
      actual: shakerIceOk ? 'ok 8 kostek lodu' : ws.shakerIce === 'duzo_lodu' ? 'dużo lodu' : 'brak lodu w shakerze',
    });

    const rsSpecs = [
      {
        label: 'Gin 0%',
        itemId: 'gin 0%',
        measure: '40 ml',
        exp: '40 ml gin 0% (do shakera)',
      },
      {
        label: 'Puree z maliny',
        itemId: 'puree z maliny',
        measure: '60 g',
        exp: 'puree z maliny 60 g (do shakera)',
      },
      {
        label: 'Sok z limonki',
        itemId: 'sok z 1/2 limonki',
        measure: 'wyciśnięty sok',
        exp: 'sok z 1/2 limonki (do shakera)',
      },
      {
        label: 'Sweet',
        itemId: 'sweet',
        measure: '15 ml',
        exp: 'sweet 15 ml (do shakera)',
      },
    ];

    for (const s of rsSpecs) {
      const ok = hasMixItem(
        (i) => i === s.itemId,
        (m) => m === s.measure,
        'shaker'
      );
      const found = ws.mixologyItems.find((e) => e.item === s.itemId);
      checks.push({
        id: `rs_${s.itemId}`,
        label: s.label,
        passed: ok,
        expected: s.exp,
        actual: found
          ? `${found.measure} (${found.target === 'shaker' ? 'w shakerze' : 'w szklance zamiast w shakerze'})`
          : 'brak',
      });
    }

    const expectedRsSteps = [
      'wet_shake',
      'strain_discard_ice',
      'add_egg_white_20g',
      'dry_shake',
    ];
    const rsStepsOk =
      ws.shakerSteps.length === expectedRsSteps.length &&
      expectedRsSteps.every((st, idx) => ws.shakerSteps[idx] === st);
    checks.push({
      id: 'rs_shaker_seq',
      label: 'Sekwencja shakera (Wet -> Strainer -> Białko 20g -> Dry shake)',
      passed: rsStepsOk,
      expected:
        'Wet shake z lodem -> Przecedź przez sito (wyrzuć lód) -> Dodaj 20g białka -> Dry shake bez lodu',
      actual: ws.shakerSteps.length > 0 ? formatShakerSteps(ws.shakerSteps) : 'brak kroków shakera',
    });
  }

  // ----------------------------------------------------
  // 10. Straw & Garnishes & Guest Dialogue
  // ----------------------------------------------------
  const expStraw: WorkspaceState['straw'] =
    serv?.straw === 'złota rurka'
      ? 'zlota_rurka'
      : serv?.straw === 'rurka'
      ? 'rurka'
      : 'brak';

  if (expStraw !== 'brak' || ws.straw !== 'brak') {
    checks.push({
      id: 'straw',
      label: 'Rurka',
      passed: ws.straw === expStraw,
      expected: serv?.straw ?? 'brak rurki',
      actual: formatActualStraw(ws.straw),
    });
  }

  const expectedGarnishesRaw = serv?.garnish ?? [];
  const expectedGarnishKeys = expectedGarnishesRaw.map(normalizeGarnishKey);
  const actualGarnishKeys = ws.garnishes.map(normalizeGarnishKey);

  if (expectedGarnishKeys.length > 0 || actualGarnishKeys.length > 0) {
    const garnishMatch =
      expectedGarnishKeys.length === actualGarnishKeys.length &&
      expectedGarnishKeys.every((k) => actualGarnishKeys.includes(k));
    checks.push({
      id: 'garnish',
      label: 'Dekoracja (Garnish)',
      passed: garnishMatch,
      expected:
        expectedGarnishesRaw.length > 0 ? expectedGarnishesRaw.join(' + ') : 'brak dekoracji',
      actual: ws.garnishes.length > 0 ? ws.garnishes.join(' + ') : 'brak dekoracji',
    });
  }

  // Guest Dialogue Check
  let expectedDialogue: WorkspaceState['guestDialogue'] = 'smile_default';
  let expectedDialogueLabel = 'Podane z uśmiechem (bez specjalnej instrukcji)';
  if (recipe.id === 'wietnamka') {
    expectedDialogue = 'wietnamka_first_time';
    expectedDialogueLabel =
      'Pytamy czy pije pierwszy raz; jeśli tak — tłumaczymy zdjęcie zaparzacza po skapaniu i wymieszanie z mlekiem skondensowanym';
  } else if (recipe.id === 'tea_ya_bao') {
    expectedDialogue = 'ya_bao_3_min';
    expectedDialogueLabel =
      'Informujemy przy podaniu, że herbata potrzebuje około 3 min na zaparzenie się';
  } else if (recipe.id === 'tea_gryczana') {
    expectedDialogue = 'gryczana_2_zalania';
    expectedDialogueLabel = 'Mówimy przy podaniu, że są łącznie 2 zalania';
  }

  if (recipe.guestDialogue?.required || ws.guestDialogue !== 'smile_default') {
    const dialogueLabels: Record<WorkspaceState['guestDialogue'], string> = {
      smile_default: 'Podane z uśmiechem (bez dodatkowej informacji)',
      wietnamka_first_time: 'Pytanie o pierwszy raz + instrukcja zdjęcia phina i wymieszania',
      ya_bao_3_min: 'Informacja: około 3 minuty na zaparzenie się',
      gryczana_2_zalania: 'Informacja: łącznie 2 zalania',
    };
    checks.push({
      id: 'guest_dialogue',
      label: 'Komunikat dla gościa przy wydaniu',
      passed: ws.guestDialogue === expectedDialogue,
      expected: expectedDialogueLabel,
      actual: dialogueLabels[ws.guestDialogue],
    });
  }

  const passedCount = checks.filter((c) => c.passed).length;
  const totalCount = checks.length || 1;
  const scorePercent = Math.round((passedCount / totalCount) * 100);
  const relatedRules = getApplicableGlobalRules(recipe, order.isDecafOrder).map((r) => ({
    title: r.title,
    lines: r.manualLines,
  }));

  return {
    targetId: recipe.id,
    targetName: recipe.name,
    kind: 'recipe',
    scorePercent,
    passedAll: passedCount === totalCount,
    checks,
    manualLines: recipe.manualLines,
    relatedRuleLines: relatedRules,
  };
}

function formatShakerSteps(steps: WorkspaceState['shakerSteps']): string {
  const map: Record<string, string> = {
    wet_shake: 'Wet shake z lodem',
    strain_discard_ice: 'Przecedź przez strainer (wyrzuć lód)',
    add_egg_white_20g: 'Dodaj białko 20g',
    dry_shake: 'Dry shake bez lodu',
  };
  return steps.map((s) => map[s] ?? s).join(' -> ');
}

// ============================================================================
// Validation for all 5 Preps & Procedures in prepsAndProcedures[]
// ============================================================================
function validatePrepOrder(prepId: string, ws: WorkspaceState): ValidationResult {
  const prep = getPrepById(prepId);
  if (!prep) {
    return {
      targetId: prepId,
      targetName: prepId,
      kind: 'prep',
      scorePercent: 0,
      passedAll: false,
      checks: [],
      manualLines: [],
      relatedRuleLines: [],
    };
  }

  const checks: ValidationCheckItem[] = [];

  if (prep.id === 'prep_sweet') {
    checks.push({
      id: 'sweet_ratio',
      label: 'Proporcje SWEET',
      passed: ws.prepRatio === '2:1',
      expected: '2:1',
      actual: ws.prepRatio ?? 'nie wybrano',
    });
    const expIng = ['cukier 500g', 'gorąca woda 250ml'];
    const ingOk =
      ws.prepIngredients.length === expIng.length &&
      expIng.every((i) => ws.prepIngredients.includes(i));
    checks.push({
      id: 'sweet_ing',
      label: 'Składniki i ilości bazowe',
      passed: ingOk,
      expected: 'cukier 500g + gorąca woda 250ml',
      actual: ws.prepIngredients.join(' + ') || 'brak',
    });
    const expSteps = [
      'Wsyp cukier do blendera lub garnka',
      'Odmierz gorącą wodę w osobnej zlewce',
      'Dodaj gorącą wodę do cukru i mieszaj do całkowitego rozpuszczenia (bez osadu na dnie!)',
    ];
    const stepsOk =
      ws.prepSteps.length === expSteps.length &&
      expSteps.every((s, idx) => ws.prepSteps[idx] === s);
    checks.push({
      id: 'sweet_steps',
      label: 'Kolejność przygotowania SWEET',
      passed: stepsOk,
      expected: expSteps.join(' -> '),
      actual: ws.prepSteps.join(' -> ') || 'brak kroków',
    });
  } else if (prep.id === 'prep_sour') {
    const expEq = ['wyciskarka do cytrusów', 'dzbanek / zlewka', 'sito i lejek', 'butelka'];
    const eqOk =
      ws.prepEquipment.length === expEq.length &&
      expEq.every((e) => ws.prepEquipment.includes(e));
    checks.push({
      id: 'sour_eq',
      label: 'Sprzęt do SOUR',
      passed: eqOk,
      expected: expEq.join(', '),
      actual: ws.prepEquipment.join(', ') || 'brak',
    });
    const expSteps = [
      'Wyciskamy świeże cytryny w wyciskarce do cytrusów',
      'Przelewamy sok przez sito i lejek do czystej butelki',
    ];
    const stepsOk =
      ws.prepSteps.length === expSteps.length &&
      expSteps.every((s, idx) => ws.prepSteps[idx] === s);
    checks.push({
      id: 'sour_steps',
      label: 'Kolejność przygotowania SOUR',
      passed: stepsOk,
      expected: expSteps.join(' -> '),
      actual: ws.prepSteps.join(' -> ') || 'brak kroków',
    });
  } else if (prep.id === 'prep_half_and_half') {
    checks.push({
      id: 'hh_ratio',
      label: 'Stosunek składników half&half',
      passed: ws.prepRatio === '1:1',
      expected: '1:1',
      actual: ws.prepRatio ?? 'nie wybrano',
    });
    const expIng = ['śmietanka 30%', 'mleko'];
    const ingOk =
      ws.prepIngredients.length === expIng.length &&
      expIng.every((i) => ws.prepIngredients.includes(i));
    checks.push({
      id: 'hh_ing',
      label: 'Składniki half&half',
      passed: ingOk,
      expected: 'śmietanka 30% + mleko',
      actual: ws.prepIngredients.join(' + ') || 'brak',
    });
  } else if (prep.id === 'prep_mix_korzenny') {
    const expIng = ['mielone goździki', 'cynamon', 'anyż'];
    const ingOk =
      ws.prepIngredients.length === expIng.length &&
      expIng.every((i) => ws.prepIngredients.includes(i));
    checks.push({
      id: 'mk_ing',
      label: 'Skład MIXU KORZENNEGO',
      passed: ingOk,
      expected: 'mielone goździki + cynamon + anyż',
      actual: ws.prepIngredients.join(' + ') || 'brak',
    });
  } else if (prep.id === 'proc_syfon_smietana') {
    const expIng = ['śmietana 30%', 'łyżka cukru pudru', '2 naboje (jeden, później kolejny)'];
    const ingOk =
      ws.prepIngredients.length === expIng.length &&
      expIng.every((i) => ws.prepIngredients.includes(i));
    checks.push({
      id: 'syfon_ing',
      label: 'Wsad i naboje do syfonu',
      passed: ingOk,
      expected: expIng.join(' + '),
      actual: ws.prepIngredients.join(' + ') || 'brak',
    });

    const expSteps = [
      '1. Spuszczamy cały gaz (naciskając tak, jakbyśmy chcieli nałożyć śmietanę).',
      '2. Odkręcamy całą butlę.',
      '3. Myjemy wszystko.',
      '4. Wlewamy do środka śmietanę 30% i dodajemy łyżkę cukru pudru.',
      '5. Zakręcamy, aplikujemy jeden nabój, później kolejny.',
      '6. Wstrząsamy (testujemy, czy leci w zlewie).',
    ];
    const stepsOk =
      ws.prepSteps.length === expSteps.length &&
      expSteps.every((s, idx) => ws.prepSteps[idx] === s);
    checks.push({
      id: 'syfon_steps',
      label: 'Kolejność 6 kroków procedury syfonu',
      passed: stepsOk,
      expected: 'Dokładna kolejność kroków 1 -> 2 -> 3 -> 4 -> 5 -> 6',
      actual:
        ws.prepSteps.length > 0
          ? ws.prepSteps.map((s) => s.slice(0, 22) + '...').join(' -> ')
          : 'nie ułożono kroków',
    });
  }

  const passedCount = checks.filter((c) => c.passed).length;
  const totalCount = checks.length || 1;
  return {
    targetId: prep.id,
    targetName: prep.name,
    kind: 'prep',
    scorePercent: Math.round((passedCount / totalCount) * 100),
    passedAll: passedCount === totalCount,
    checks,
    manualLines: prep.manualLines,
    relatedRuleLines: [],
  };
}

// ============================================================================
// Validation for all 3 Global Rules in globalRules[]
// ============================================================================
function validateGlobalRuleOrder(ruleId: string, ws: WorkspaceState): ValidationResult {
  const rule = getGlobalRuleById(ruleId);
  if (!rule) {
    return {
      targetId: ruleId,
      targetName: ruleId,
      kind: 'rule',
      scorePercent: 0,
      passedAll: false,
      checks: [],
      manualLines: [],
      relatedRuleLines: [],
    };
  }

  const checks: ValidationCheckItem[] = [];

  if (rule.id === 'decaf_espresso') {
    const expCats = ['kawa_czarne', 'kawa_mleczne'];
    const catsOk =
      ws.ruleCategories.length === expCats.length &&
      expCats.every((c) => ws.ruleCategories.includes(c));
    checks.push({
      id: 'rule_decaf_cats',
      label: 'Kategorie objęte zasadą',
      passed: catsOk,
      expected: 'KAWA — CZARNE KLASYCZNE + KAWA — MLECZNE',
      actual: ws.ruleCategories.join(', ') || 'brak',
    });

    const expChecks = ['czas', 'uzysk', 'smak'];
    const chkOk =
      ws.ruleChecks.length === expChecks.length &&
      expChecks.every((c) => ws.ruleChecks.includes(c));
    checks.push({
      id: 'rule_decaf_params',
      label: 'Sprawdzane parametry ekstrakcji przed wydaniem',
      passed: chkOk,
      expected: 'czas, uzysk, smak',
      actual: ws.ruleChecks.join(', ') || 'brak',
    });

    checks.push({
      id: 'rule_decaf_pln',
      label: 'Dopłata przy zamawianiu',
      passed: ws.ruleExtraChargePln === 4,
      expected: '+4 zł',
      actual: ws.ruleExtraChargePln !== null ? `+${ws.ruleExtraChargePln} zł` : 'nie wybrano',
    });
  } else if (rule.id === 'alternatywy_calibration') {
    checks.push({
      id: 'rule_alt_cat',
      label: 'Kategoria objęta zasadą',
      passed: ws.ruleCategories.length === 1 && ws.ruleCategories[0] === 'alternatywy',
      expected: 'ALTERNATYWY (kawy)',
      actual: ws.ruleCategories.join(', ') || 'brak',
    });

    const expParams = [
      'próbujemy każdej kawy (metody wyjściowe)',
      'zapisujemy zmiany mielenia, temperatury i gramatury',
      'notujemy korekty w dzienniku kalibracji',
    ];
    const chkOk =
      ws.ruleChecks.length === expParams.length &&
      expParams.every((p) => ws.ruleChecks.includes(p));
    checks.push({
      id: 'rule_alt_actions',
      label: 'Obowiązkowa procedura kalibracji ziarna',
      passed: chkOk,
      expected: expParams.join(' + '),
      actual: ws.ruleChecks.join(' + ') || 'brak',
    });
  } else if (rule.id === 'herbaty_speciality_rules') {
    checks.push({
      id: 'rule_tea_cat',
      label: 'Kategoria objęta zasadą',
      passed: ws.ruleCategories.length === 1 && ws.ruleCategories[0] === 'herbaty_speciality',
      expected: 'HERBATY SPECIALITY',
      actual: ws.ruleCategories.join(', ') || 'brak',
    });

    const expChecks = [
      '4 g herbaty, pilnujemy czasu i temperatury',
      'zielona herbata parzona za długo lub w zbyt wysokiej temperaturze będzie gorzka',
      'inne przygotowanie w Lokalu A i w Lokalu B (inne naczynia)',
    ];
    const chkOk =
      ws.ruleChecks.length === expChecks.length &&
      expChecks.every((p) => ws.ruleChecks.includes(p));
    checks.push({
      id: 'rule_tea_details',
      label: 'Kluczowe zasady parzenia herbat speciality',
      passed: chkOk,
      expected: expChecks.join(' + '),
      actual: ws.ruleChecks.join(' + ') || 'brak',
    });
  }

  const passedCount = checks.filter((c) => c.passed).length;
  const totalCount = checks.length || 1;
  return {
    targetId: rule.id,
    targetName: rule.title,
    kind: 'rule',
    scorePercent: Math.round((passedCount / totalCount) * 100),
    passedAll: passedCount === totalCount,
    checks,
    manualLines: rule.manualLines,
    relatedRuleLines: [],
  };
}
