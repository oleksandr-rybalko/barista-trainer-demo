import type { ActiveOrder, LocationId } from '../data/types';
import {
  getRecipeById,
  getPrepById,
  getGlobalRuleById,
  getApplicableGlobalRules,
} from '../data/catalog';

export interface StepHint {
  station: string;
  text: string;
}

/**
 * Generates step-by-step hints strictly from src/data/recipes.json without hardcoding recipes.
 */
export function generateOrderHints(order: ActiveOrder, location: LocationId): StepHint[] {
  if (order.kind === 'prep') {
    const prep = getPrepById(order.targetId);
    if (!prep) return [];
    return prep.manualLines.map((line) => ({
      station: 'Prep',
      text: line,
    }));
  }

  if (order.kind === 'rule') {
    const rule = getGlobalRuleById(order.targetId);
    if (!rule) return [];
    return rule.manualLines.map((line) => ({
      station: 'Zasada',
      text: line,
    }));
  }

  const recipe = getRecipeById(order.targetId);
  if (!recipe) return [];

  const hints: StepHint[] = [];

  // Global rule reminders (e.g. decaf_espresso)
  const rules = getApplicableGlobalRules(recipe, order.isDecafOrder);
  for (const r of rules) {
    if (r.id === 'decaf_espresso') {
      hints.push({
        station: '2. Ekspres',
        text: r.manualLines[0],
      });
    }
  }

  // Location override hint if present
  const locOverride = recipe.locationOverrides?.[location];
  if (locOverride?.vesselLabel) {
    hints.push({
      station: location === 'lokal_a' ? 'Lokal A' : 'Lokal B',
      text: locOverride.vesselLabel,
    });
  }

  // Original manual lines verbatim
  for (const line of recipe.manualLines) {
    hints.push({
      station: 'Manual',
      text: line,
    });
  }

  return hints;
}
