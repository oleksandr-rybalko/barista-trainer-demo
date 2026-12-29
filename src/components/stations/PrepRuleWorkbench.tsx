import React from 'react';
import { ClipboardCheck, RotateCcw } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { ALL_CATEGORIES, getGlobalRuleById, getPrepById } from '../../data/catalog';
import type { ActiveOrder } from '../../data/types';

const PREP_STEP_BANKS: Record<string, string[]> = {
  prep_sweet: [
    'Dodaj gorącą wodę do cukru i mieszaj do całkowitego rozpuszczenia (bez osadu na dnie!)',
    'Wsyp cukier do blendera lub garnka',
    'Odmierz gorącą wodę w osobnej zlewce',
    'Zagotuj syrop przez 10 minut na dużym ogniu',
  ],
  prep_sour: [
    'Przelewamy sok przez sito i lejek do czystej butelki',
    'Wyciskamy świeże cytryny w wyciskarce do cytrusów',
    'Blendujemy cytryny ze skórką i cukrem',
  ],
  proc_syfon_smietana: [
    '3. Myjemy wszystko.',
    '1. Spuszczamy cały gaz (naciskając tak, jakbyśmy chcieli nałożyć śmietanę).',
    '5. Zakręcamy, aplikujemy jeden nabój, później kolejny.',
    '2. Odkręcamy całą butlę.',
    '6. Wstrząsamy (testujemy, czy leci w zlewie).',
    '4. Wlewamy do środka śmietanę 30% i dodajemy łyżkę cukru pudru.',
  ],
};

export const PrepRuleWorkbench: React.FC<{ order: ActiveOrder }> = ({ order }) => {
  const ws = useGameStore((s) => s.workspace);
  const setPrepRatio = useGameStore((s) => s.setPrepRatio);
  const togglePrepIngredient = useGameStore((s) => s.togglePrepIngredient);
  const togglePrepEquipment = useGameStore((s) => s.togglePrepEquipment);
  const appendPrepStep = useGameStore((s) => s.appendPrepStep);
  const popPrepStep = useGameStore((s) => s.popPrepStep);
  const clearPrepSteps = useGameStore((s) => s.clearPrepSteps);
  const toggleRuleCategory = useGameStore((s) => s.toggleRuleCategory);
  const toggleRuleCheck = useGameStore((s) => s.toggleRuleCheck);
  const setRuleExtraChargePln = useGameStore((s) => s.setRuleExtraChargePln);

  if (order.kind === 'prep') {
    const prep = getPrepById(order.targetId);
    if (!prep) return null;

    const stepBank = PREP_STEP_BANKS[prep.id] ?? [];

    return (
      <div className="h-full bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-4 overflow-y-auto cafe-scroll space-y-4">
        <div className="flex items-center justify-between border-b-2 border-[#3E2723]/15 pb-2">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#E06D3B]">
              Zaplecze baru — Prepy & Procedury
            </span>
            <h2 className="font-display font-bold text-xl text-[#3E2723]">{prep.name}</h2>
          </div>
          <ClipboardCheck className="w-7 h-7 text-[#7A9E7E]" />
        </div>

        {/* Ratio selector if applicable */}
        {(prep.id === 'prep_sweet' || prep.id === 'prep_half_and_half') && (
          <div className="p-3 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/30">
            <div className="text-xs font-extrabold mb-2">Wybierz dokładne proporcje z manuala:</div>
            <div className="flex gap-2 flex-wrap">
              {['1:1', '2:1', '1:2', '3:1'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setPrepRatio(r)}
                  className={`px-4 py-2 rounded-xl text-sm font-extrabold border-2 transition ${
                    ws.prepRatio === r
                      ? 'bg-[#3E2723] text-white border-[#3E2723]'
                      : 'bg-white text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Equipment for SOUR */}
        {prep.id === 'prep_sour' && (
          <div className="p-3 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/30">
            <div className="text-xs font-extrabold mb-2">Wybierz wymagany sprzęt:</div>
            <div className="flex flex-wrap gap-2">
              {[
                'wyciskarka do cytrusów',
                'dzbanek / zlewka',
                'sito i lejek',
                'butelka',
                'blender kielichowy',
                'shaker bostoński',
              ].map((eq) => {
                const active = ws.prepEquipment.includes(eq);
                return (
                  <button
                    key={eq}
                    type="button"
                    onClick={() => togglePrepEquipment(eq)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition ${
                      active
                        ? 'bg-[#7A9E7E] text-white border-[#3E2723]'
                        : 'bg-white border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                    }`}
                  >
                    {eq} {active ? '✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Ingredients for SWEET / half&half / MIX KORZENNY / Syfon */}
        {prep.id !== 'prep_sour' && (
          <div className="p-3 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/30">
            <div className="text-xs font-extrabold mb-2">Wybierz właściwe składniki / naboje:</div>
            <div className="flex flex-wrap gap-2">
              {(prep.id === 'prep_sweet'
                ? ['cukier 500g', 'gorąca woda 250ml', 'zimna woda 500ml', 'cukier puder 250g']
                : prep.id === 'prep_half_and_half'
                ? ['śmietanka 30%', 'mleko', 'OWSIANE mleko', 'śmietanka 18%', 'mleko skondensowane']
                : prep.id === 'prep_mix_korzenny'
                ? ['mielone goździki', 'cynamon', 'anyż', 'imbir w proszku', 'kardamon', 'gałka muszkatołowa']
                : [
                    'śmietana 30%',
                    'łyżka cukru pudru',
                    '2 naboje (jeden, później kolejny)',
                    '1 nabój',
                    'syrop waniliowy',
                    'mleko 3,2%',
                  ]
              ).map((ing) => {
                const active = ws.prepIngredients.includes(ing);
                return (
                  <button
                    key={ing}
                    type="button"
                    onClick={() => togglePrepIngredient(ing)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition ${
                      active
                        ? 'bg-[#C68B59] text-white border-[#3E2723]'
                        : 'bg-white border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                    }`}
                  >
                    {ing} {active ? '✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Ordered steps builder */}
        {stepBank.length > 0 && (
          <div className="p-3 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/30 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold">
                Ułóż kroki procedury we właściwej kolejności:
              </span>
              {ws.prepSteps.length > 0 && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={popPrepStep}
                    className="text-xs font-bold underline"
                  >
                    Cofnij ostatni
                  </button>
                  <button
                    type="button"
                    onClick={clearPrepSteps}
                    className="text-xs font-bold text-[#C84B5B] flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Wyczyść
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {stepBank.map((st) => {
                const used = ws.prepSteps.includes(st);
                return (
                  <button
                    key={st}
                    type="button"
                    disabled={used}
                    onClick={() => appendPrepStep(st)}
                    className={`p-2 rounded-xl text-left text-xs font-bold border transition ${
                      used
                        ? 'bg-[#F3E7D3]/60 text-[#3E2723]/40 border-[#3E2723]/15'
                        : 'bg-white text-[#3E2723] border-[#3E2723]/40 hover:bg-[#F3E7D3]'
                    }`}
                  >
                    + {st}
                  </button>
                );
              })}
            </div>

            <div className="p-2.5 rounded-xl bg-white border border-[#3E2723]/30">
              <div className="text-[11px] font-extrabold mb-1">Twoja kolejność kroków:</div>
              {ws.prepSteps.length === 0 ? (
                <div className="text-xs text-[#3E2723]/50 italic">
                  Klikaj kroki powyżej w kolejności od pierwszego do ostatniego...
                </div>
              ) : (
                <ol className="list-decimal list-inside space-y-1 text-xs font-bold">
                  {ws.prepSteps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Global Rule Workbench
  const rule = getGlobalRuleById(order.targetId);
  if (!rule) return null;

  return (
    <div className="h-full bg-[#FFFDF9] rounded-2xl border-2 border-[#3E2723] p-4 overflow-y-auto cafe-scroll space-y-4">
      <div className="border-b-2 border-[#3E2723]/15 pb-2">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#C84B5B]">
          Zasada ogólna z manuala (Egzamin)
        </span>
        <h2 className="font-display font-bold text-xl text-[#3E2723]">{rule.title}</h2>
      </div>

      {/* Category applicability */}
      <div className="p-3 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/30">
        <div className="text-xs font-extrabold mb-2">
          1. Których kategorii menu dotyczy ta zasada?
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ALL_CATEGORIES.map((cat) => {
            const active = ws.ruleCategories.includes(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleRuleCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition ${
                  active
                    ? 'bg-[#3E2723] text-white border-[#3E2723]'
                    : 'bg-white text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                }`}
              >
                {cat.name} {active ? '✓' : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rule-specific checks */}
      <div className="p-3 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/30">
        <div className="text-xs font-extrabold mb-2">
          2. Zaznacz wszystkie wymagania tej zasady z manuala:
        </div>
        <div className="flex flex-col gap-1.5">
          {(rule.id === 'decaf_espresso'
            ? ['czas', 'uzysk', 'smak', 'temperatura mleka', 'kolor talerzyka']
            : rule.id === 'alternatywy_calibration'
            ? [
                'próbujemy każdej kawy (metody wyjściowe)',
                'zapisujemy zmiany mielenia, temperatury i gramatury',
                'notujemy korekty w dzienniku kalibracji',
                'zmieniamy wyłącznie grubość mielenia bez próbowania kawy',
              ]
            : [
                '4 g herbaty, pilnujemy czasu i temperatury',
                'zielona herbata parzona za długo lub w zbyt wysokiej temperaturze będzie gorzka',
                'inne przygotowanie w Lokalu A i w Lokalu B (inne naczynia)',
                'zawsze zalewamy wrzątkiem 100°C niezależnie od herbaty',
              ]
          ).map((chk) => {
            const active = ws.ruleChecks.includes(chk);
            return (
              <button
                key={chk}
                type="button"
                onClick={() => toggleRuleCheck(chk)}
                className={`p-2 rounded-xl text-left text-xs font-bold border-2 transition ${
                  active
                    ? 'bg-[#7A9E7E] text-white border-[#3E2723]'
                    : 'bg-white text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                }`}
              >
                {active ? '✓ ' : '☐ '} {chk}
              </button>
            );
          })}
        </div>
      </div>

      {rule.id === 'decaf_espresso' && (
        <div className="p-3 rounded-xl bg-[#FBF6EE] border border-[#3E2723]/30">
          <div className="text-xs font-extrabold mb-2">
            3. Ile doliczamy przy zamawianiu espresso bezkofeinowego?
          </div>
          <div className="flex gap-2">
            {[0, 2, 4, 6].map((pln) => (
              <button
                key={pln}
                type="button"
                onClick={() => setRuleExtraChargePln(pln)}
                className={`px-4 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                  ws.ruleExtraChargePln === pln
                    ? 'bg-[#E06D3B] text-white border-[#3E2723]'
                    : 'bg-white text-[#3E2723] border-[#3E2723]/35 hover:bg-[#F3E7D3]'
                }`}
              >
                +{pln} zł
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
