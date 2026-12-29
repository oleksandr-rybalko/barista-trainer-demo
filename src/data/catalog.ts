import rawRecipesData from './recipes.json';
import rawGuestsData from '../theme/guests.json';
import type {
  RecipesData,
  Recipe,
  GlobalRule,
  PrepProcedure,
  CategoryDef,
  LocationId,
} from './types';

export const recipesData: RecipesData = rawRecipesData as unknown as RecipesData;

export interface GuestCharacter {
  id: string;
  name: string;
  role: string;
  orderTemplates: string[];
  reactions: {
    perfect: string;
    good: string;
    mistake: string;
  };
}

export const guestsCatalog: GuestCharacter[] = rawGuestsData as GuestCharacter[];

export const ALL_RECIPES: Recipe[] = recipesData.recipes;
export const ALL_CATEGORIES: CategoryDef[] = recipesData.categories;
export const ALL_GLOBAL_RULES: GlobalRule[] = recipesData.globalRules;
export const ALL_PREPS: PrepProcedure[] = recipesData.prepsAndProcedures;
export const ALL_LOCATIONS = recipesData.meta.locations;
export const DEFAULT_LOCATION: LocationId = recipesData.meta.defaultLocation;

export function getRecipeById(id: string): Recipe | undefined {
  return ALL_RECIPES.find((r) => r.id === id);
}

export function getPrepById(id: string): PrepProcedure | undefined {
  return ALL_PREPS.find((p) => p.id === id);
}

export function getGlobalRuleById(id: string): GlobalRule | undefined {
  return ALL_GLOBAL_RULES.find((g) => g.id === id);
}

export function getApplicableGlobalRules(recipe: Recipe, isDecafOrder: boolean): GlobalRule[] {
  return ALL_GLOBAL_RULES.filter((rule) => {
    if (!rule.appliesToCategories.includes(recipe.category)) return false;
    if (rule.id === 'decaf_espresso' && !isDecafOrder) return false;
    return true;
  });
}

// ============================================================================
// Dynamically derived & verified equipment/ingredient shelves from recipes.json
// ============================================================================

export interface VesselCatalogItem {
  id: string;
  label: string;
  shortLabel: string;
  hasColorPicker?: boolean;
}

function buildVesselsShelf(): VesselCatalogItem[] {
  const map = new Map<string, string>();

  for (const r of ALL_RECIPES) {
    if (r.serving?.vesselId && r.serving.vesselLabel) {
      if (!map.has(r.serving.vesselId)) {
        map.set(r.serving.vesselId, r.serving.vesselLabel);
      }
    }
    if (r.serving?.acceptedVariants) {
      for (const v of r.serving.acceptedVariants) {
        if (!map.has(v.vesselId)) {
          map.set(v.vesselId, v.vesselLabel);
        }
      }
    }
    if (r.serving?.acceptedVesselIds) {
      for (const vid of r.serving.acceptedVesselIds) {
        if (!map.has(vid)) {
          if (vid === 'kubek_brazowy_bez_ucha') {
            map.set(vid, 'brązowy bez ucha');
          } else if (vid === 'szklanka_ryflowana_przezroczysta') {
            map.set(vid, 'ryflowana przezroczysta szklanka');
          } else if (vid === 'szklanka_niska_szeroka') {
            map.set(vid, 'niska, szeroka szklanka');
          } else {
            map.set(vid, r.serving.vesselLabel ?? vid);
          }
        }
      }
    }
    if (r.locationOverrides) {
      for (const loc of Object.values(r.locationOverrides)) {
        if (loc?.vesselId && loc.vesselLabel && !map.has(loc.vesselId)) {
          map.set(loc.vesselId, loc.vesselLabel);
        }
      }
    }
  }

  // Clean canonical labels preserving 100% original Polish terms from recipes.json
  const cleanOverrides: Record<string, string> = {
    szklana_filizanka: 'szklana filiżanka',
    niska_szklanka: 'niska szklanka (do wietnamki)',
    szklanka_long: 'szklanka long (wysoka)',
    niska_szeroka_krysztalowa: 'niska, szeroka szklanka kryształowa',
  };

  return Array.from(map.entries()).map(([id, rawLabel]) => {
    const label = cleanOverrides[id] ?? rawLabel;
    return {
      id,
      label,
      shortLabel: label,
      hasColorPicker: id === 'kolorowa_filizanka',
    };
  });
}

export const VESSELS_SHELF: VesselCatalogItem[] = buildVesselsShelf();

export interface InGlassCatalogItem {
  id: string;
  label: string;
  maxCount: number;
  category: 'owoce_przyprawy' | 'baza_proszek';
}

export const IN_GLASS_CATALOG: InGlassCatalogItem[] = [
  {
    id: 'plaster_pomaranczy_pol',
    label: 'plaster pomarańczy przekrojony na pół',
    maxCount: 2,
    category: 'owoce_przyprawy',
  },
  {
    id: 'gruszka_gozdziki',
    label: '3-4 cząstki gruszki (1/8 = cząstka; do jednej wbijamy 5-6 goździków)',
    maxCount: 1,
    category: 'owoce_przyprawy',
  },
  {
    id: 'imbir',
    label: '2 plasterki imbiru',
    maxCount: 1,
    category: 'owoce_przyprawy',
  },
  {
    id: 'anyz',
    label: '1 gwiazdka anyżu',
    maxCount: 1,
    category: 'owoce_przyprawy',
  },
  {
    id: 'cynamon',
    label: '1 laska cynamonu',
    maxCount: 1,
    category: 'owoce_przyprawy',
  },
  {
    id: 'czastki_limonki',
    label: 'cząstki limonki (szt.)',
    maxCount: 2,
    category: 'owoce_przyprawy',
  },
  {
    id: 'czekolada_deserowa',
    label: 'deserowa czekolada (1 miarka)',
    maxCount: 1,
    category: 'baza_proszek',
  },
  {
    id: 'kakao_lyzeczka',
    label: 'kakao (1 łyżeczka)',
    maxCount: 1,
    category: 'baza_proszek',
  },
  {
    id: 'kawa_wietnamka',
    label: 'dwie miarki kawy do wietnamki (ok 16 g)',
    maxCount: 1,
    category: 'baza_proszek',
  },
];

export interface MixologyIngredientOption {
  id: string;
  label: string;
  group: 'syropy_bazy' | 'alko_0proc' | 'soki_puree' | 'topup_czekolada';
}

export const MIXOLOGY_INGREDIENTS: MixologyIngredientOption[] = [
  // Syropy & bazy
  { id: 'solony karmel', label: 'solony karmel / słony karmel', group: 'syropy_bazy' },
  { id: 'sweet', label: 'sweet', group: 'syropy_bazy' },
  { id: 'sour', label: 'sour', group: 'syropy_bazy' },
  {
    id: 'half&half',
    label: 'half&half (śmietanka 30% i mleko w stosunku 1:1)',
    group: 'syropy_bazy',
  },
  { id: 'LEMONIADA OWOCOWA', label: 'LEMONIADA OWOCOWA (baza z karafki)', group: 'syropy_bazy' },
  {
    id: 'LEMONIADA KLASYCZNA',
    label: 'LEMONIADA KLASYCZNA (baza z karafki)',
    group: 'syropy_bazy',
  },

  // Alkohole & 0% spirits
  { id: 'aperol', label: 'aperol', group: 'alko_0proc' },
  { id: 'prosecco', label: 'prosecco', group: 'alko_0proc' },
  { id: 'campari', label: 'campari', group: 'alko_0proc' },
  { id: 'gin', label: 'gin', group: 'alko_0proc' },
  { id: 'baza kawowa 0%', label: 'baza kawowa 0%', group: 'alko_0proc' },
  { id: 'gin 0%', label: 'gin 0%', group: 'alko_0proc' },

  // Soki & puree
  {
    id: 'sok pomarańczowy',
    label: 'sok pomarańczowy',
    group: 'soki_puree',
  },
  {
    id: 'sok z 2 cząstek limonki',
    label: 'sok z 2 cząstek limonki (wyciskamy tylko sok)',
    group: 'soki_puree',
  },
  { id: 'sok z 1/2 limonki', label: 'sok z 1/2 limonki', group: 'soki_puree' },
  { id: 'puree z maliny', label: 'puree z maliny', group: 'soki_puree' },

  // Top-up & czekoladziarka
  { id: 'tonik', label: 'tonik', group: 'topup_czekolada' },
  { id: 'tonik grejpfrutowy', label: 'tonik grejpfrutowy', group: 'topup_czekolada' },
  { id: 'woda gazowana', label: 'woda gazowana', group: 'topup_czekolada' },
  {
    id: 'czekoladziarka',
    label: 'gorąca czekolada z czekoladziarki',
    group: 'topup_czekolada',
  },
];

export const MIXOLOGY_MEASURES: string[] = [
  '5 ml',
  '10 ml',
  '15 ml',
  '20 ml',
  '40 ml',
  '2 x 40 ml',
  '60 g',
  '150 ml',
  'porcja',
  'wyciśnięty sok',
  'do pełna / uzupełniamy',
];

export interface GarnishCatalogItem {
  id: string;
  label: string;
}

export const GARNISH_CATALOG: GarnishCatalogItem[] = [
  { id: 'płatki róży', label: 'płatki róży' },
  { id: 'solony karmel', label: 'solony karmel' },
  { id: 'mięta', label: 'mięta' },
  {
    id: 'zest z pomarańczy',
    label: 'zest z pomarańczy (przypinamy / garnish)',
  },
  {
    id: 'zest z cytryny',
    label: 'zest z cytryny (przypinamy do szklanki)',
  },
  { id: 'zest z limonki', label: 'zest z limonki' },
  {
    id: 'plaster pomarańczy z goździkami',
    label: 'drugi, cały plaster pomarańczy z wbitymi goździkami',
  },
  { id: 'bita śmietana z syfonu', label: 'bita śmietana z syfonu' },
  { id: 'kakao (przez sitko)', label: 'kakao (przez sitko)' },
];

export const SERVING_BASES = [
  { id: 'none', label: 'brak podstawki / talerzyka' },
  {
    id: 'maly_talerzyk_na_wodzie',
    label: 'mały talerzyk, całość stawiamy na szklance z wodą',
  },
  {
    id: 'podluzna_deseczka_z_woda',
    label: 'podłużna deseczka + szklanka wody',
  },
  { id: 'maly_talerzyk', label: 'mały talerzyk (bez szklanki wody)' },
  { id: 'talerzyk_szklany', label: 'talerzyk szklany' },
  {
    id: 'kolorowy_talerzyk',
    label: 'kolorowy talerzyk (wybór koloru)',
  },
  {
    id: 'okragla_drewniana_podkladka',
    label: 'okrągła drewniana podkładka',
  },
  { id: 'mala_serwetka', label: 'mała serwetka' },
  {
    id: 'deska_6_elementow',
    label: 'deska z 6 elementami (HERBATA ROZGRZEWAJĄCA)',
  },
] as const;

export const HERBATA_ROZGRZEWAJACA_BOARD_ITEMS: string[] =
  ALL_RECIPES.find((r) => r.id === 'herbata_rozgrzewajaca')?.serving?.boardItems ?? [];
