// L'organisateur : son compte (UID Firebase) ouvre la page admin et, dans le jeu, le panneau « Organisateur »
// (débloquer les classes, bonus d'expérience réglable). Le même UID est dans `admin()` de firestore.rules.
// Décision du 7 décembre 2026 : ce panneau n'apparaît que pour ce compte, sur tous les sites (playtest compris).

export const ORGANIZER_UIDS: readonly string[] = ['PUomfoQPqgX5FYny6rz1Z2pVgry1'];

export const isOrganizer = (uid: string | null | undefined): boolean => !!uid && ORGANIZER_UIDS.includes(uid);

/** Les bonus d'expérience proposés dans le panneau. */
export const XP_BOOSTS: readonly number[] = [1, 2, 3, 5, 10, 20];
