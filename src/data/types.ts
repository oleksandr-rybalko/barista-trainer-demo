export type LocationId = 'lokal_a' | 'lokal_b';

export interface LocationMeta {
  id: LocationId;
  label: string;
}

export interface GlobalRule {
  id: string;
  appliesToCategories: string[];
  title: string;
  requireExtractionCheck?: string[];
  extraChargePln?: number;
  manualLines: string[];
}

export interface CategoryDef {
  id: string;
  name: string;
}

export interface ObjectIngredientSpec {
  item: string;
  amount?: number | string;
  unit?: string;
  approx?: boolean;
  note?: string;
  pourNote?: string;
}

export type IngredientSpec = string | ObjectIngredientSpec;

export interface PourStepSpec {
  targetG?: number;
  stir?: boolean;
  waterG?: number;
  waterLabel?: string;
  action?: string;
}

export interface SugarSpec {
  optional?: boolean;
  brown?: number;
  white?: number;
  total?: number;
}

export interface ServingVariantSpec {
  vesselId: string;
  vesselLabel: string;
  base?: string;
  waterGlass?: boolean;
  sugar?: SugarSpec | null;
  spoon?: string | null;
}

export interface ServingSpec {
  acceptedVariants?: ServingVariantSpec[];
  vesselId?: string;
  acceptedVesselIds?: string[];
  vesselLabel?: string;
  base?: string;
  matchSaucerColor?: boolean;
  sugar?: SugarSpec | null;
  spoon?: string | null;
  straw?: string;
  garnish?: string[];
  boardItems?: string[];
  note?: string;
}

export interface BatchOptionSpec {
  label: string;
  coffeeG: number;
  waterMl: number;
}

export interface RecipePreparationSpec {
  espressoShots?: number;
  waterTempC?: number;
  waterTempRangeC?: [number, number];
  waterLabel?: string;
  waterFillLevel?: string;
  targetTotalVolumeMl?: number;
  milk?: string;
  milkType?: string;
  technique?: string;
  ice?: boolean | string;
  iceCubes?: {
    min?: number;
    max?: number;
    approx?: number;
    note?: string;
  };
  ingredients?: IngredientSpec[];
  brewer?: string;
  doseG?: number;
  coffeeG?: number;
  grind?: {
    comandante: number;
    ek: number;
  };
  pours?: PourStepSpec[];
  pressTimeSec?: number;
  batchOptions?: BatchOptionSpec[];
  stirAfterMl?: number;
  bowl?: string;
  whisk?: string;
  powderItem?: string;
  powderG?: number;
  waterG?: number;
  steps?: string[];
  teaType?: string;
  teaAmount?: string;
  infusionsMin?: number[];
  steepTimeNoteMin?: number;
  totalInfusions?: number;
  warning?: string;
  base?: string;
  method?: string;
  wetShakeIngredients?: ObjectIngredientSpec[];
  dryShakeIngredients?: ObjectIngredientSpec[];
  inGlassBeforePour?: { item: string; amount: number | string }[];
  heatedLiquid?: { item: string; amount: string };
  steamWandSide?: 'left' | 'right';
  heatUntil?: string;
  heatedOnSteamWand?: { item: string; amount: number | string; unit?: string }[];
  source?: string;
  volumeMl?: number;
}

export interface GuestDialogueSpec {
  required: boolean;
  question?: string;
  ifFirstTime?: string;
  ifNotFirstTime?: string;
  info?: string;
}

export interface BatchPrepSpec {
  tasteCheckRequired?: boolean;
  stockRules?: Record<string, string>;
  steps: string[];
}

export interface LocationOverrideSpec {
  vesselId?: string;
  vesselLabel?: string;
}

export interface Recipe {
  id: string;
  name: string;
  category: string;
  supportsDecaf?: boolean;
  extraChargePln?: number;
  stations: string[];
  batchPrep?: BatchPrepSpec;
  preparation: RecipePreparationSpec;
  serving?: ServingSpec;
  locationOverrides?: Partial<Record<LocationId, LocationOverrideSpec>>;
  guestDialogue?: GuestDialogueSpec;
  manualLines: string[];
}

export interface PrepProcedure {
  id: string;
  name: string;
  ratio?: string;
  ingredients?: IngredientSpec[];
  manualLines: string[];
}

export interface RecipesData {
  meta: {
    source: string;
    defaultLocation: LocationId;
    locations: LocationMeta[];
  };
  globalRules: GlobalRule[];
  categories: CategoryDef[];
  recipes: Recipe[];
  prepsAndProcedures: PrepProcedure[];
}

// ==========================================
// Game Modes, Orders & Station State Types
// ==========================================

export type GameMode = 'learn' | 'exam' | 'mistakes';
export type StationTab = 1 | 2 | 3 | 4;

export type CupColor = 'niebieska' | 'różowa' | 'zielona';
export type SaucerColor = 'niebieski' | 'różowy' | 'zielony';

export type OrderKind = 'recipe' | 'prep' | 'rule';

export interface ActiveOrder {
  orderUid: string;
  kind: OrderKind;
  targetId: string; // recipe.id | prep.id | rule.id
  guestId: string;
  isDecafOrder: boolean;
  moccamasterRequestedBatch?: '1 litr' | '0,5 litra';
  location: LocationId;
  usedManualPeek: boolean;
}

export interface InGlassItemEntry {
  id: string;
  label: string;
  count: number;
}

export interface PourLogEntry {
  targetG?: number;
  waterLabel?: string;
  stir: boolean;
}

export interface MixologyEntry {
  uid: string;
  item: string;
  measure: string;
  target: 'glass' | 'shaker';
}

export type ShakerStepId =
  | 'wet_shake'
  | 'strain_discard_ice'
  | 'add_egg_white_20g'
  | 'dry_shake';

export interface WorkspaceState {
  // Station 1: Vessel & Base
  vesselId: string | null;
  cupColor: CupColor | null;
  iceMode: 'none' | 'cubes' | 'duzo_lodu';
  iceCubes: number;
  condensedMilkG: number;
  inGlassItems: InGlassItemEntry[];

  // Station 2: Coffee, Alternatives & Tea
  espressoShots: 0 | 1 | 2 | 3;
  isDecaf: boolean;
  extractionChecked: boolean;
  extraChargePln: number;
  steamWand: 'none' | 'left' | 'right';
  steamWandLiquid: 'none' | 'grzaniec_winny' | 'sok_jablkowy' | 'orange_korzenny';
  heatUntilBubbling: boolean;
  brewer:
    | 'none'
    | 'AeroPress'
    | 'Chemex'
    | 'Moccamaster'
    | 'Drip'
    | 'frenchpress'
    | 'phin (zaparzacz)';
  grinder: 'none' | 'Comandante' | 'EK';
  grindValue: number;
  coffeeDoseG: number;
  poursLog: PourLogEntry[];
  aeropressPressSec: number | null;
  moccamasterBatch: 'none' | '0,5 litra' | '1 litr';
  moccamasterStirred: boolean;
  kettleTemp: 'none' | '70' | '70-80' | '80' | '94' | '100';
  teaDose: 'none' | '4g' | '6g' | '1/3 koszyczka';
  teaMethod:
    | 'none'
    | 'woreczek'
    | 'szklany_czajniczek'
    | 'czajnik_stalowy'
    | 'french_press_stalowy'
    | 'sitko_na_szklance';
  teaTiming: 'none' | '2_2_3' | '3_min' | '2_zalania';
  kettleWaterVolume: 'none' | 'do_150ml' | '50g' | 'do_3_4' | 'do_pelna';

  // Station 3: Milk, Matcha & Mixology
  milkType: 'none' | 'zwykle' | 'owsiane' | 'zimne';
  milkStyle:
    | 'none'
    | 'zimne'
    | 'spienione_klasyczne'
    | 'spienione_cappuccino'
    | 'flat_white'
    | 'latte'
    | 'latte_art'
    | 'spieniacz_podgrzac';
  useMatchawan: boolean;
  matchaPowder: 'none' | 'matcha_2g' | 'hoijcha_2g';
  matchawanWater50g: boolean;
  whiskedChasan: boolean;
  mixologyItems: MixologyEntry[];
  shakerIce: 'none' | 'ok_8_kostek' | 'duzo_lodu';
  shakerSteps: ShakerStepId[];

  // Station 4: Serving & Guest Dialogue
  servingBase:
    | 'none'
    | 'maly_talerzyk_na_wodzie'
    | 'podluzna_deseczka_z_woda'
    | 'maly_talerzyk'
    | 'talerzyk_szklany'
    | 'kolorowy_talerzyk'
    | 'okragla_drewniana_podkladka'
    | 'mala_serwetka'
    | 'deska_6_elementow';
  saucerColor: SaucerColor | null;
  boardItemsSelected: number[];
  sugar: 'brak' | '1_brazowy' | '1_bialy_1_brazowy' | '2_cukry';
  spoon: 'brak' | 'malutka' | 'srednia' | 'dluga';
  straw: 'brak' | 'rurka' | 'zlota_rurka';
  garnishes: string[];
  guestDialogue:
    | 'smile_default'
    | 'wietnamka_first_time'
    | 'ya_bao_3_min'
    | 'gryczana_2_zalania';

  // Interactive Prep & Global Rules Workbench
  prepRatio: string | null;
  prepIngredients: string[];
  prepEquipment: string[];
  prepSteps: string[];
  ruleCategories: string[];
  ruleChecks: string[];
  ruleExtraChargePln: number | null;
}

export interface ValidationCheckItem {
  id: string;
  label: string;
  passed: boolean;
  expected: string;
  actual: string;
}

export interface ValidationResult {
  targetId: string;
  targetName: string;
  kind: OrderKind;
  scorePercent: number;
  passedAll: boolean;
  checks: ValidationCheckItem[];
  manualLines: string[];
  relatedRuleLines: { title: string; lines: string[] }[];
}

export interface ItemStats {
  attempts: number;
  bestScore: number;
  lastScore: number;
  everPeekedManualOnLast: boolean;
  needsReview: boolean;
}
