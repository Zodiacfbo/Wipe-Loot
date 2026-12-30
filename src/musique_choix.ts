// Quelle musique jouer, et où (docs/MUSIQUE.md §12 et §14). Ce fichier ne joue rien : il choisit, d'après l'écran et le combat.
// Le lecteur est dans musique.ts, les morceaux dans public/musique/, leurs scripts dans tools/musique/.
import { isEnraged } from './engine/combat';
import { FOLIE_MAX } from './engine/folie';
import { LEGENDARY_QUEST } from './engine/quests';
import type { CombatState, RunState } from './engine/types';

/** Les morceaux et la durée exacte de leur boucle, en secondes (chaque fichier a 0,1 s de marge au début et à la fin).
 *  « _fort » : la couche forte, calée sur la même boucle (le combat d'un chapitre, la dernière phase d'un seigneur). */
export const DUREES = {
  air_chute: 8.33333,
  air_legende: 7.77778,
  air_victoire: 6.96429,
  camp: 80.00000,
  chap1: 102.85714,
  chap11: 100.00000,
  chap11_fort: 100.00000,
  chap12: 93.33333,
  chap12_fort: 93.33333,
  chap13: 92.30769,
  chap13_fort: 92.30769,
  chap1_fort: 102.85714,
  chap2: 106.66667,
  chap2_fort: 106.66667,
  chap3: 96.00000,
  chap3_fort: 96.00000,
  gardien: 80.00000,
  hall: 68.57143,
  sarvok: 83.47825,
  sarvok_fort: 83.47825,
  seigneur: 68.57143,
  seigneur_fort: 68.57143,
  yzhar: 80.00000,
  yzhar_fort: 80.00000,
} as const;
export type Piste = keyof typeof DUREES;

/** Ce qu'il faut entendre : un morceau, sa couche forte ou non, et ce que le combat fait à la musique. */
export interface Choix { piste: Piste; fort: boolean; danger: boolean; folie: number }

/** Un chapitre garde le même morceau : calme sur la carte, avec batterie et mélodie en combat. */
const CHAPITRES: Record<number, Piste> = { 1: 'chap1', 2: 'chap2', 3: 'chap3', 11: 'chap11', 12: 'chap12', 13: 'chap13' };

/** Le morceau de chaque seigneur, et la phase où il devient plus fort (le Sonneur n'a pas de phase : à la moitié de ses PV). */
const SEIGNEURS: Partial<Record<string, { piste: Piste; phase: number }>> = {
  vulkhar: { piste: 'seigneur', phase: 2 }, vhaeryx: { piste: 'seigneur', phase: 2 }, yzhar: { piste: 'yzhar', phase: 2 },
  sonneur: { piste: 'seigneur', phase: 2 }, recouseur: { piste: 'seigneur', phase: 2 }, sarvok: { piste: 'sarvok', phase: 3 },
};
/** Ces morceaux partent du début à chaque combat ; les autres reprennent où ils s'étaient arrêtés. */
export const DU_DEBUT: readonly Piste[] = ['seigneur', 'yzhar', 'sarvok'];

/** En danger : plus aucune Flamme (la prochaine chute termine l'expédition) et 30 % des PV ou moins. */
const DANGER = 0.3;

const calme = (piste: Piste): Choix => ({ piste, fort: false, danger: false, folie: 0 });
const chapitre = (run: RunState): Piste => CHAPITRES[run.act ?? 1] ?? 'chap1';

function choixCombat(run: RunState, c: CombatState): Choix {
  const commun = { danger: run.wipesLeft <= 0 && c.player.hp > 0 && c.player.hp <= c.player.maxHp * DANGER, folie: Math.min(1, (c.folie ?? 0) / FOLIE_MAX) };
  const e = c.enemies.find((x) => SEIGNEURS[x.defId]);
  if (e) {
    const s = SEIGNEURS[e.defId]!;
    return { piste: s.piste, fort: isEnraged(c) || (e.phase ?? 1) >= s.phase || (e.defId === 'sonneur' && e.hp <= e.maxHp / 2), ...commun };
  }
  if (c.tier === 'elite' || c.tier === 'boss') return { piste: 'gardien', fort: false, ...commun };
  return { piste: chapitre(run), fort: true, ...commun };
}

/** Le nom affiché dans le Menu de la version de test, pour donner son avis en jouant. */
export function nomPiste(piste: string): string {
  const noms: Record<string, string> = {
    hall: 'Eldrava (le thème)', camp: 'Braises', gardien: 'Le Gardien', seigneur: 'Le Seigneur', yzhar: 'Yzhar, le dieu endormi', sarvok: "Sarvok, l'Archiliche",
    chap1: 'Les Profondeurs Ardentes', chap2: "L'Aire de Vhaeryx", chap3: 'Irem, la cité ensevelie', chap11: "Les Ponts d'os", chap12: "Les Salles d'embaumement", chap13: 'La Cime de Sarvok',
  };
  return noms[piste] ?? piste;
}

/** La musique de l'écran affiché (pas d'expédition ouverte : le hall et l'accueil). */
export function choixMusique(run: RunState | null | undefined): Choix {
  if (!run || run.screen === 'victory' || run.screen === 'gameover') return calme('hall');
  if (run.screen === 'combat' && run.combat) return choixCombat(run, run.combat);
  return calme(run.screen === 'campfire' ? 'camp' : chapitre(run));
}

/** Ce qu'on retient d'un affichage à l'autre, pour reconnaître les grands moments. */
export interface Instant { seed: number; screen: string; seigneur: boolean; forge: boolean }

export function instant(run: RunState | null | undefined): Instant | null {
  if (!run) return null;
  const quete = LEGENDARY_QUEST[run.classId];
  return { seed: run.seed, screen: run.screen, seigneur: run.screen === 'combat' && run.combat?.tier === 'boss', forge: !!quete && run[quete] === 'forged' };
}

/** L'air court à jouer entre deux affichages : seigneur vaincu, fin de l'expédition, légendaire forgé. */
export function airCourt(avant: Instant | null, apres: Instant | null): Piste | null {
  if (!avant || !apres || avant.seed !== apres.seed) return null;
  if (!avant.forge && apres.forge) return 'air_legende';
  if (avant.screen !== 'gameover' && apres.screen === 'gameover') return 'air_chute';
  if (avant.seigneur && (apres.screen === 'reward' || apres.screen === 'victory')) return 'air_victoire';
  return null;
}
