// « Le début du jeu » (9 décembre 2026) : la hausse des PV de base des Profondeurs (« Le temps du combat », 7 décembre)
// arrive par tiers avec la difficulté : rien en difficulté 0, un tiers en 1, deux tiers en 2, toute la hausse à partir de 3.
// Ce tableau garde les PV d'avant la hausse [min, max] ; la Nécropole n'y est pas (toute sa hausse à tous les niveaux).
export const HP_BEFORE_RAISE: Record<string, [number, number]> = {
  molosse: [18,22], eclaireur: [14,16], etincelle: [8,8], seigneur: [36,36], lieutenant: [30,30], cendrine: [75,75],
  gardien: [32,32], pretre: [22,22], morvax: [85,85], croc: [90,90], gorlok: [70,70], vossk: [95,95],
  zhaal: [80,80], kragg: [95,95], molosse_enrage: [24,24], saldris: [60,60], brannoc: [70,70], dragonnet: [13,13],
  drakonide: [40,40], alchimiste: [20,20], serviteur: [32,32], drake_os: [48,48], chimere: [55,55], garde_draconique: [60,60],
  skarn: [100,100], ysolde: [160,160], draksis: [130,130], drake_braise: [62,62], drake_ombre: [62,62], drake_cendre: [62,62],
  prismagor: [160,160], grizzik: [110,110], ossyrax: [110,110], vashka: [100,100], vhaeryx: [320,320], scarabee: [10,10],
  soldat_irem: [40,40], pretre_insecte: [28,28], momie: [38,38], ver_mineur: [35,35], gardien_obsidienne: [60,60], garde_royale: [55,55],
  mehkar: [100,100], asheth: [80,80], neshet: [80,80], gharul: [140,140], kesh: [60,60], vorra: [45,45],
  tazz: [40,40], limon: [110,110], sartaq: [160,160], nebet: [95,95],
};

/** Part de la hausse des PV de base appliquée à un niveau de difficulté des Profondeurs. */
export function hpRaiseShare(level: number): number {
  return level >= 3 ? 1 : Math.max(0, level) / 3;
}
