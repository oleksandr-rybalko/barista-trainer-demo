import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  ActiveOrder,
  CupColor,
  GameMode,
  ItemStats,
  LocationId,
  MixologyEntry,
  OrderKind,
  PourLogEntry,
  SaucerColor,
  ShakerStepId,
  StationTab,
  ValidationResult,
  WorkspaceState,
} from '../data/types';
import {
  ALL_GLOBAL_RULES,
  ALL_PREPS,
  ALL_RECIPES,
  DEFAULT_LOCATION,
  getRecipeById,
  guestsCatalog,
} from '../data/catalog';
import { validateSubmission } from '../engine/validationEngine';

export function createEmptyWorkspace(): WorkspaceState {
  return {
    vesselId: null,
    cupColor: null,
    iceMode: 'none',
    iceCubes: 0,
    condensedMilkG: 0,
    inGlassItems: [],

    espressoShots: 0,
    isDecaf: false,
    extractionChecked: false,
    extraChargePln: 0,
    steamWand: 'none',
    steamWandLiquid: 'none',
    heatUntilBubbling: false,
    brewer: 'none',
    grinder: 'none',
    grindValue: 28,
    coffeeDoseG: 0,
    poursLog: [],
    aeropressPressSec: null,
    moccamasterBatch: 'none',
    moccamasterStirred: false,
    kettleTemp: 'none',
    teaDose: 'none',
    teaMethod: 'none',
    teaTiming: 'none',
    kettleWaterVolume: 'none',

    milkType: 'none',
    milkStyle: 'none',
    useMatchawan: false,
    matchaPowder: 'none',
    matchawanWater50g: false,
    whiskedChasan: false,
    mixologyItems: [],
    shakerIce: 'none',
    shakerSteps: [],

    servingBase: 'none',
    saucerColor: null,
    boardItemsSelected: [],
    sugar: 'brak',
    spoon: 'brak',
    straw: 'brak',
    garnishes: [],
    guestDialogue: 'smile_default',

    prepRatio: null,
    prepIngredients: [],
    prepEquipment: [],
    prepSteps: [],
    ruleCategories: [],
    ruleChecks: [],
    ruleExtraChargePln: null,
  };
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface ShiftSummary {
  totalOrders: number;
  averageScore: number;
  perfectCount: number;
  results: ValidationResult[];
}

interface GameStoreState {
  // Persisted settings & stats
  location: LocationId;
  hintsEnabledInLearn: boolean;
  selectedCategoryFilter: string; // 'all' | category.id | '__preps__' | '__rules__'
  selectedSpecificTargetId: string; // 'random' | specific id
  statsById: Record<string, ItemStats>;

  // Active session (non-persisted or transient)
  screen: 'menu' | 'play';
  mode: GameMode;
  activeStation: StationTab;
  activeOrder: ActiveOrder | null;
  examQueue: ActiveOrder[];
  examIndex: number;
  examResults: ValidationResult[];
  shiftSummary: ShiftSummary | null;

  workspace: WorkspaceState;
  lastValidation: ValidationResult | null;
  manualModalOpen: boolean;

  // Actions
  setLocation: (loc: LocationId) => void;
  setHintsEnabledInLearn: (enabled: boolean) => void;
  setCategoryFilter: (cat: string) => void;
  setSpecificTargetId: (id: string) => void;
  setActiveStation: (tab: StationTab) => void;
  openManual: () => void;
  closeManual: () => void;

  startLearnMode: (overrideKind?: OrderKind, overrideTargetId?: string, forceDecaf?: boolean) => void;
  startExamShift: () => void;
  startMistakesMode: () => void;
  returnToMenu: () => void;

  submitCurrentOrder: () => void;
  nextOrder: () => void;
  retryCurrentOrder: () => void;
  resetWorkspace: () => void;

  // Station 1 mutators
  selectVessel: (vesselId: string | null) => void;
  setCupColor: (color: CupColor) => void;
  setIceCubesDelta: (delta: number) => void;
  setIceDuzaIlosc: () => void;
  clearIce: () => void;
  setCondensedMilkG: (grams: number) => void;
  toggleInGlassItem: (id: string, label: string, maxCount: number) => void;

  // Station 2 mutators
  setEspressoShots: (shots: 0 | 1 | 2 | 3) => void;
  toggleDecaf: () => void;
  checkExtraction: () => void;
  addExtraCharge4Pln: () => void;
  resetExtraCharge: () => void;
  setSteamWand: (side: 'none' | 'left' | 'right') => void;
  setSteamWandLiquid: (liq: WorkspaceState['steamWandLiquid']) => void;
  toggleHeatUntilBubbling: () => void;
  setBrewer: (brewer: WorkspaceState['brewer']) => void;
  setGrinder: (grinder: WorkspaceState['grinder']) => void;
  setGrindValue: (val: number) => void;
  setCoffeeDoseG: (grams: number) => void;
  addPourStep: (pour: { targetG?: number; waterLabel?: string }) => void;
  toggleStirOnLastPour: () => void;
  popPourStep: () => void;
  clearPours: () => void;
  setAeropressPressSec: (sec: number | null) => void;
  setMoccamasterBatch: (batch: WorkspaceState['moccamasterBatch']) => void;
  toggleMoccamasterStirred: () => void;
  setKettleTemp: (temp: WorkspaceState['kettleTemp']) => void;
  setTeaDose: (dose: WorkspaceState['teaDose']) => void;
  setTeaMethod: (method: WorkspaceState['teaMethod']) => void;
  setTeaTiming: (timing: WorkspaceState['teaTiming']) => void;
  setKettleWaterVolume: (vol: WorkspaceState['kettleWaterVolume']) => void;

  // Station 3 mutators
  setMilkType: (type: WorkspaceState['milkType']) => void;
  setMilkStyle: (style: WorkspaceState['milkStyle']) => void;
  toggleMatchawan: () => void;
  setMatchaPowder: (powder: WorkspaceState['matchaPowder']) => void;
  toggleMatchawanWater50g: () => void;
  whiskWithChasan: () => void;
  addMixologyItem: (item: string, measure: string, target: 'glass' | 'shaker') => void;
  removeMixologyItem: (uid: string) => void;
  setShakerIce: (ice: WorkspaceState['shakerIce']) => void;
  appendShakerStep: (step: ShakerStepId) => void;
  clearShakerSteps: () => void;

  // Station 4 mutators
  setServingBase: (base: WorkspaceState['servingBase']) => void;
  setSaucerColor: (color: SaucerColor) => void;
  toggleBoardItem: (idx: number) => void;
  setSugar: (sugar: WorkspaceState['sugar']) => void;
  setSpoon: (spoon: WorkspaceState['spoon']) => void;
  setStraw: (straw: WorkspaceState['straw']) => void;
  toggleGarnish: (garnishLabel: string) => void;
  setGuestDialogue: (dlg: WorkspaceState['guestDialogue']) => void;

  // Prep & Rule Workbench mutators
  setPrepRatio: (ratio: string | null) => void;
  togglePrepIngredient: (ing: string) => void;
  togglePrepEquipment: (eq: string) => void;
  appendPrepStep: (step: string) => void;
  popPrepStep: () => void;
  clearPrepSteps: () => void;
  toggleRuleCategory: (cat: string) => void;
  toggleRuleCheck: (chk: string) => void;
  setRuleExtraChargePln: (pln: number | null) => void;
}

function buildOrderObject(
  kind: OrderKind,
  targetId: string,
  location: LocationId,
  forceDecaf?: boolean
): ActiveOrder {
  const guest = pickRandom(guestsCatalog);
  let isDecaf = false;
  let moccamasterRequestedBatch: '1 litr' | '0,5 litra' | undefined;

  if (kind === 'recipe') {
    const r = getRecipeById(targetId);
    if (r?.supportsDecaf) {
      isDecaf = forceDecaf !== undefined ? forceDecaf : Math.random() < 0.28;
    }
    if (r?.id === 'moccamaster') {
      moccamasterRequestedBatch = Math.random() < 0.5 ? '1 litr' : '0,5 litra';
    }
  }

  return {
    orderUid: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    kind,
    targetId,
    guestId: guest.id,
    isDecafOrder: isDecaf,
    moccamasterRequestedBatch,
    location,
    usedManualPeek: false,
  };
}

function pickNextLearnOrder(
  categoryFilter: string,
  specificId: string,
  location: LocationId,
  currentTargetId?: string
): ActiveOrder {
  if (categoryFilter === '__preps__') {
    if (specificId !== 'random' && ALL_PREPS.some((p) => p.id === specificId)) {
      return buildOrderObject('prep', specificId, location);
    }
    const pool = ALL_PREPS.filter((p) => p.id !== currentTargetId);
    const chosen = pickRandom(pool.length > 0 ? pool : ALL_PREPS);
    return buildOrderObject('prep', chosen.id, location);
  }

  if (categoryFilter === '__rules__') {
    if (specificId !== 'random' && ALL_GLOBAL_RULES.some((g) => g.id === specificId)) {
      return buildOrderObject('rule', specificId, location);
    }
    const pool = ALL_GLOBAL_RULES.filter((g) => g.id !== currentTargetId);
    const chosen = pickRandom(pool.length > 0 ? pool : ALL_GLOBAL_RULES);
    return buildOrderObject('rule', chosen.id, location);
  }

  const recipePool =
    categoryFilter === 'all'
      ? ALL_RECIPES
      : ALL_RECIPES.filter((r) => r.category === categoryFilter);

  if (specificId !== 'random' && recipePool.some((r) => r.id === specificId)) {
    return buildOrderObject('recipe', specificId, location);
  }

  const filtered = recipePool.filter((r) => r.id !== currentTargetId);
  const chosen = pickRandom(filtered.length > 0 ? filtered : recipePool);
  return buildOrderObject('recipe', chosen.id, location);
}

export function getMistakeTargetEntries(
  statsById: Record<string, ItemStats>
): { kind: OrderKind; id: string }[] {
  const result: { kind: OrderKind; id: string }[] = [];
  for (const [id, st] of Object.entries(statsById)) {
    if (st.needsReview) {
      if (ALL_RECIPES.some((r) => r.id === id)) {
        result.push({ kind: 'recipe', id });
      } else if (ALL_PREPS.some((p) => p.id === id)) {
        result.push({ kind: 'prep', id });
      } else if (ALL_GLOBAL_RULES.some((g) => g.id === id)) {
        result.push({ kind: 'rule', id });
      }
    }
  }
  return result;
}

export const useGameStore = create<GameStoreState>()(
  persist(
    (set, get) => ({
      location: DEFAULT_LOCATION,
      hintsEnabledInLearn: true,
      selectedCategoryFilter: 'all',
      selectedSpecificTargetId: 'random',
      statsById: {},

      screen: 'menu',
      mode: 'learn',
      activeStation: 1,
      activeOrder: null,
      examQueue: [],
      examIndex: 0,
      examResults: [],
      shiftSummary: null,

      workspace: createEmptyWorkspace(),
      lastValidation: null,
      manualModalOpen: false,

      setLocation: (loc) =>
        set((state) => ({
          location: loc,
          activeOrder: state.activeOrder ? { ...state.activeOrder, location: loc } : null,
        })),

      setHintsEnabledInLearn: (enabled) => set({ hintsEnabledInLearn: enabled }),

      setCategoryFilter: (cat) =>
        set({
          selectedCategoryFilter: cat,
          selectedSpecificTargetId: 'random',
        }),

      setSpecificTargetId: (id) => set({ selectedSpecificTargetId: id }),

      setActiveStation: (tab) => set({ activeStation: tab }),

      openManual: () =>
        set((state) => ({
          manualModalOpen: true,
          activeOrder: state.activeOrder
            ? { ...state.activeOrder, usedManualPeek: true }
            : null,
        })),

      closeManual: () => set({ manualModalOpen: false }),

      startLearnMode: (overrideKind, overrideTargetId, forceDecaf) => {
        const st = get();
        const order =
          overrideKind && overrideTargetId
            ? buildOrderObject(overrideKind, overrideTargetId, st.location, forceDecaf)
            : pickNextLearnOrder(
                st.selectedCategoryFilter,
                st.selectedSpecificTargetId,
                st.location
              );
        set({
          screen: 'play',
          mode: 'learn',
          activeStation: 1,
          activeOrder: order,
          examQueue: [],
          examIndex: 0,
          examResults: [],
          shiftSummary: null,
          workspace: createEmptyWorkspace(),
          lastValidation: null,
          manualModalOpen: false,
        });
      },

      startExamShift: () => {
        const st = get();
        const pickedRecipes = shuffle(ALL_RECIPES).slice(0, 8);
        // Ensure at least 1 decaf order in an 8-drink shift so globalRule decaf_espresso is tested!
        const decafCapableIdx = pickedRecipes.findIndex((r) => r.supportsDecaf);
        const queue = pickedRecipes.map((r, idx) =>
          buildOrderObject(
            'recipe',
            r.id,
            st.location,
            idx === decafCapableIdx ? true : undefined
          )
        );
        set({
          screen: 'play',
          mode: 'exam',
          activeStation: 1,
          activeOrder: queue[0],
          examQueue: queue,
          examIndex: 0,
          examResults: [],
          shiftSummary: null,
          workspace: createEmptyWorkspace(),
          lastValidation: null,
          manualModalOpen: false,
        });
      },

      startMistakesMode: () => {
        const st = get();
        const mistakes = shuffle(getMistakeTargetEntries(st.statsById));
        if (mistakes.length === 0) return;
        const queue = mistakes.map((m) => buildOrderObject(m.kind, m.id, st.location));
        set({
          screen: 'play',
          mode: 'mistakes',
          activeStation: 1,
          activeOrder: queue[0],
          examQueue: queue,
          examIndex: 0,
          examResults: [],
          shiftSummary: null,
          workspace: createEmptyWorkspace(),
          lastValidation: null,
          manualModalOpen: false,
        });
      },

      returnToMenu: () =>
        set({
          screen: 'menu',
          lastValidation: null,
          shiftSummary: null,
          manualModalOpen: false,
        }),

      submitCurrentOrder: () => {
        const st = get();
        if (!st.activeOrder) return;
        const res = validateSubmission(st.activeOrder, st.workspace, st.location);
        const prevStat = st.statsById[res.targetId];
        const peeked = st.activeOrder.usedManualPeek;
        const needsReview = res.scorePercent < 100 || peeked;

        const nextStat: ItemStats = {
          attempts: (prevStat?.attempts ?? 0) + 1,
          bestScore: Math.max(prevStat?.bestScore ?? 0, res.scorePercent),
          lastScore: res.scorePercent,
          everPeekedManualOnLast: peeked,
          needsReview,
        };

        set({
          lastValidation: res,
          statsById: {
            ...st.statsById,
            [res.targetId]: nextStat,
          },
          examResults:
            st.mode === 'exam' ? [...st.examResults, res] : st.examResults,
        });
      },

      nextOrder: () => {
        const st = get();
        if (st.mode === 'exam') {
          const nextIdx = st.examIndex + 1;
          if (nextIdx >= st.examQueue.length) {
            const results = st.examResults;
            const avg =
              results.length > 0
                ? Math.round(
                    results.reduce((acc, r) => acc + r.scorePercent, 0) / results.length
                  )
                : 0;
            const perfectCount = results.filter((r) => r.scorePercent === 100).length;
            set({
              lastValidation: null,
              shiftSummary: {
                totalOrders: results.length,
                averageScore: avg,
                perfectCount,
                results,
              },
            });
            return;
          }
          set({
            examIndex: nextIdx,
            activeOrder: { ...st.examQueue[nextIdx], location: st.location },
            activeStation: 1,
            workspace: createEmptyWorkspace(),
            lastValidation: null,
          });
          return;
        }

        if (st.mode === 'mistakes') {
          const remaining = getMistakeTargetEntries(st.statsById);
          if (remaining.length === 0) {
            set({
              screen: 'menu',
              lastValidation: null,
              activeOrder: null,
            });
            return;
          }
          const nextPick =
            remaining.find((m) => m.id !== st.activeOrder?.targetId) ?? remaining[0];
          set({
            activeOrder: buildOrderObject(nextPick.kind, nextPick.id, st.location),
            activeStation: 1,
            workspace: createEmptyWorkspace(),
            lastValidation: null,
          });
          return;
        }

        // Learn mode
        const nextOrd = pickNextLearnOrder(
          st.selectedCategoryFilter,
          st.selectedSpecificTargetId,
          st.location,
          st.activeOrder?.targetId
        );
        set({
          activeOrder: nextOrd,
          activeStation: 1,
          workspace: createEmptyWorkspace(),
          lastValidation: null,
        });
      },

      retryCurrentOrder: () => {
        const st = get();
        if (!st.activeOrder) return;
        set({
          activeOrder: {
            ...st.activeOrder,
            usedManualPeek: false,
          },
          activeStation: 1,
          workspace: createEmptyWorkspace(),
          lastValidation: null,
          examResults:
            st.mode === 'exam' && st.examResults.length > st.examIndex
              ? st.examResults.slice(0, st.examIndex)
              : st.examResults,
        });
      },

      resetWorkspace: () => set({ workspace: createEmptyWorkspace() }),

      // Station 1
      selectVessel: (vesselId) =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            vesselId,
            cupColor:
              vesselId === 'kolorowa_filizanka'
                ? s.workspace.cupColor ?? 'niebieska'
                : null,
          },
        })),

      setCupColor: (color) =>
        set((s) => ({ workspace: { ...s.workspace, cupColor: color } })),

      setIceCubesDelta: (delta) =>
        set((s) => {
          const next = Math.max(0, Math.min(12, s.workspace.iceCubes + delta));
          return {
            workspace: {
              ...s.workspace,
              iceCubes: next,
              iceMode: next === 0 ? 'none' : 'cubes',
            },
          };
        }),

      setIceDuzaIlosc: () =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            iceMode: s.workspace.iceMode === 'duzo_lodu' ? 'none' : 'duzo_lodu',
            iceCubes: 0,
          },
        })),

      clearIce: () =>
        set((s) => ({
          workspace: { ...s.workspace, iceMode: 'none', iceCubes: 0 },
        })),

      setCondensedMilkG: (grams) =>
        set((s) => ({
          workspace: { ...s.workspace, condensedMilkG: Math.max(0, grams) },
        })),

      toggleInGlassItem: (id, label, maxCount) =>
        set((s) => {
          const existing = s.workspace.inGlassItems.find((x) => x.id === id);
          let nextItems = [...s.workspace.inGlassItems];
          if (!existing) {
            nextItems.push({ id, label, count: 1 });
          } else if (existing.count < maxCount) {
            nextItems = nextItems.map((x) =>
              x.id === id ? { ...x, count: x.count + 1 } : x
            );
          } else {
            nextItems = nextItems.filter((x) => x.id !== id);
          }
          // Sync kawa_wietnamka with coffeeDoseG = 16
          const wietnamkaNow = nextItems.some((x) => x.id === 'kawa_wietnamka');
          return {
            workspace: {
              ...s.workspace,
              inGlassItems: nextItems,
              coffeeDoseG:
                id === 'kawa_wietnamka'
                  ? wietnamkaNow
                    ? 16
                    : 0
                  : s.workspace.coffeeDoseG,
            },
          };
        }),

      // Station 2
      setEspressoShots: (shots) =>
        set((s) => ({ workspace: { ...s.workspace, espressoShots: shots } })),

      toggleDecaf: () =>
        set((s) => ({
          workspace: { ...s.workspace, isDecaf: !s.workspace.isDecaf },
        })),

      checkExtraction: () =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            extractionChecked: !s.workspace.extractionChecked,
          },
        })),

      addExtraCharge4Pln: () =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            extraChargePln:
              s.workspace.extraChargePln >= 8 ? 0 : s.workspace.extraChargePln + 4,
          },
        })),

      resetExtraCharge: () =>
        set((s) => ({ workspace: { ...s.workspace, extraChargePln: 0 } })),

      setSteamWand: (side) =>
        set((s) => ({ workspace: { ...s.workspace, steamWand: side } })),

      setSteamWandLiquid: (liq) =>
        set((s) => ({ workspace: { ...s.workspace, steamWandLiquid: liq } })),

      toggleHeatUntilBubbling: () =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            heatUntilBubbling: !s.workspace.heatUntilBubbling,
          },
        })),

      setBrewer: (brewer) =>
        set((s) => ({ workspace: { ...s.workspace, brewer } })),

      setGrinder: (grinder) =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            grinder,
            grindValue:
              grinder === 'Comandante'
                ? 28
                : grinder === 'EK'
                ? 11
                : s.workspace.grindValue,
          },
        })),

      setGrindValue: (val) =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            grindValue: Math.round(val * 10) / 10,
          },
        })),

      setCoffeeDoseG: (grams) =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            coffeeDoseG: Math.max(0, Math.round(grams * 10) / 10),
          },
        })),

      addPourStep: (pour) =>
        set((s) => {
          const entry: PourLogEntry = {
            targetG: pour.targetG,
            waterLabel: pour.waterLabel,
            stir: false,
          };
          return {
            workspace: {
              ...s.workspace,
              poursLog: [...s.workspace.poursLog, entry],
            },
          };
        }),

      toggleStirOnLastPour: () =>
        set((s) => {
          if (s.workspace.poursLog.length === 0) return s;
          const copy = [...s.workspace.poursLog];
          const lastIdx = copy.length - 1;
          copy[lastIdx] = { ...copy[lastIdx], stir: !copy[lastIdx].stir };
          return { workspace: { ...s.workspace, poursLog: copy } };
        }),

      popPourStep: () =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            poursLog: s.workspace.poursLog.slice(0, -1),
          },
        })),

      clearPours: () =>
        set((s) => ({ workspace: { ...s.workspace, poursLog: [] } })),

      setAeropressPressSec: (sec) =>
        set((s) => ({ workspace: { ...s.workspace, aeropressPressSec: sec } })),

      setMoccamasterBatch: (batch) =>
        set((s) => ({ workspace: { ...s.workspace, moccamasterBatch: batch } })),

      toggleMoccamasterStirred: () =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            moccamasterStirred: !s.workspace.moccamasterStirred,
          },
        })),

      setKettleTemp: (temp) =>
        set((s) => ({ workspace: { ...s.workspace, kettleTemp: temp } })),

      setTeaDose: (dose) =>
        set((s) => ({ workspace: { ...s.workspace, teaDose: dose } })),

      setTeaMethod: (method) =>
        set((s) => ({ workspace: { ...s.workspace, teaMethod: method } })),

      setTeaTiming: (timing) =>
        set((s) => ({ workspace: { ...s.workspace, teaTiming: timing } })),

      setKettleWaterVolume: (vol) =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            kettleWaterVolume: vol,
            matchawanWater50g: vol === '50g' ? true : s.workspace.matchawanWater50g,
          },
        })),

      // Station 3
      setMilkType: (type) =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            milkType: type,
            milkStyle:
              type === 'none'
                ? 'none'
                : type === 'zimne'
                ? 'zimne'
                : s.workspace.milkStyle === 'none' || s.workspace.milkStyle === 'zimne'
                ? 'spienione_klasyczne'
                : s.workspace.milkStyle,
          },
        })),

      setMilkStyle: (style) =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            milkStyle: style,
            milkType:
              s.workspace.milkType === 'none' && style !== 'none'
                ? style === 'zimne'
                  ? 'zimne'
                  : 'zwykle'
                : s.workspace.milkType,
          },
        })),

      toggleMatchawan: () =>
        set((s) => ({
          workspace: { ...s.workspace, useMatchawan: !s.workspace.useMatchawan },
        })),

      setMatchaPowder: (powder) =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            matchaPowder: powder,
            useMatchawan: powder !== 'none' ? true : s.workspace.useMatchawan,
          },
        })),

      toggleMatchawanWater50g: () =>
        set((s) => {
          const next = !s.workspace.matchawanWater50g;
          return {
            workspace: {
              ...s.workspace,
              matchawanWater50g: next,
              useMatchawan: next ? true : s.workspace.useMatchawan,
              kettleWaterVolume: next ? '50g' : s.workspace.kettleWaterVolume,
            },
          };
        }),

      whiskWithChasan: () =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            whiskedChasan: !s.workspace.whiskedChasan,
            useMatchawan: true,
          },
        })),

      addMixologyItem: (item, measure, target) =>
        set((s) => {
          const entry: MixologyEntry = {
            uid: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            item,
            measure,
            target,
          };
          return {
            workspace: {
              ...s.workspace,
              mixologyItems: [...s.workspace.mixologyItems, entry],
            },
          };
        }),

      removeMixologyItem: (uid) =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            mixologyItems: s.workspace.mixologyItems.filter((m) => m.uid !== uid),
          },
        })),

      setShakerIce: (ice) =>
        set((s) => ({ workspace: { ...s.workspace, shakerIce: ice } })),

      appendShakerStep: (step) =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            shakerSteps: [...s.workspace.shakerSteps, step],
          },
        })),

      clearShakerSteps: () =>
        set((s) => ({ workspace: { ...s.workspace, shakerSteps: [] } })),

      // Station 4
      setServingBase: (base) =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            servingBase: base,
            saucerColor:
              base === 'kolorowy_talerzyk'
                ? s.workspace.saucerColor ?? 'niebieski'
                : null,
          },
        })),

      setSaucerColor: (color) =>
        set((s) => ({ workspace: { ...s.workspace, saucerColor: color } })),

      toggleBoardItem: (idx) =>
        set((s) => {
          const exists = s.workspace.boardItemsSelected.includes(idx);
          const next = exists
            ? s.workspace.boardItemsSelected.filter((i) => i !== idx)
            : [...s.workspace.boardItemsSelected, idx].sort((a, b) => a - b);
          return {
            workspace: {
              ...s.workspace,
              boardItemsSelected: next,
              spoon:
                idx === 3 && !exists && s.workspace.spoon === 'brak'
                  ? 'srednia'
                  : s.workspace.spoon,
            },
          };
        }),

      setSugar: (sugar) =>
        set((s) => ({ workspace: { ...s.workspace, sugar } })),

      setSpoon: (spoon) =>
        set((s) => ({ workspace: { ...s.workspace, spoon } })),

      setStraw: (straw) =>
        set((s) => ({ workspace: { ...s.workspace, straw } })),

      toggleGarnish: (garnishLabel) =>
        set((s) => {
          const exists = s.workspace.garnishes.includes(garnishLabel);
          return {
            workspace: {
              ...s.workspace,
              garnishes: exists
                ? s.workspace.garnishes.filter((g) => g !== garnishLabel)
                : [...s.workspace.garnishes, garnishLabel],
            },
          };
        }),

      setGuestDialogue: (dlg) =>
        set((s) => ({ workspace: { ...s.workspace, guestDialogue: dlg } })),

      // Prep & Rule mutators
      setPrepRatio: (ratio) =>
        set((s) => ({ workspace: { ...s.workspace, prepRatio: ratio } })),

      togglePrepIngredient: (ing) =>
        set((s) => {
          const exists = s.workspace.prepIngredients.includes(ing);
          return {
            workspace: {
              ...s.workspace,
              prepIngredients: exists
                ? s.workspace.prepIngredients.filter((x) => x !== ing)
                : [...s.workspace.prepIngredients, ing],
            },
          };
        }),

      togglePrepEquipment: (eq) =>
        set((s) => {
          const exists = s.workspace.prepEquipment.includes(eq);
          return {
            workspace: {
              ...s.workspace,
              prepEquipment: exists
                ? s.workspace.prepEquipment.filter((x) => x !== eq)
                : [...s.workspace.prepEquipment, eq],
            },
          };
        }),

      appendPrepStep: (step) =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            prepSteps: s.workspace.prepSteps.includes(step)
              ? s.workspace.prepSteps
              : [...s.workspace.prepSteps, step],
          },
        })),

      popPrepStep: () =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            prepSteps: s.workspace.prepSteps.slice(0, -1),
          },
        })),

      clearPrepSteps: () =>
        set((s) => ({ workspace: { ...s.workspace, prepSteps: [] } })),

      toggleRuleCategory: (cat) =>
        set((s) => {
          const exists = s.workspace.ruleCategories.includes(cat);
          return {
            workspace: {
              ...s.workspace,
              ruleCategories: exists
                ? s.workspace.ruleCategories.filter((c) => c !== cat)
                : [...s.workspace.ruleCategories, cat],
            },
          };
        }),

      toggleRuleCheck: (chk) =>
        set((s) => {
          const exists = s.workspace.ruleChecks.includes(chk);
          return {
            workspace: {
              ...s.workspace,
              ruleChecks: exists
                ? s.workspace.ruleChecks.filter((c) => c !== chk)
                : [...s.workspace.ruleChecks, chk],
            },
          };
        }),

      setRuleExtraChargePln: (pln) =>
        set((s) => ({ workspace: { ...s.workspace, ruleExtraChargePln: pln } })),
    }),
    {
      name: 'barista-exam-trainer-demo-v1',
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as Partial<GameStoreState>;
        const validLocation: LocationId =
          persisted.location === 'lokal_a' || persisted.location === 'lokal_b'
            ? persisted.location
            : DEFAULT_LOCATION;
        return {
          ...currentState,
          ...persisted,
          location: validLocation,
        };
      },
      partialize: (state) => ({
        location: state.location,
        hintsEnabledInLearn: state.hintsEnabledInLearn,
        selectedCategoryFilter: state.selectedCategoryFilter,
        selectedSpecificTargetId: state.selectedSpecificTargetId,
        statsById: state.statsById,
      }),
    }
  )
);
