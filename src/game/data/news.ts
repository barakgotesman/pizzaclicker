import type { GameState } from '../types'

type Line = { when?: (s: GameState) => boolean; en: string; he: string }

/** Headlines, English and Hebrew side by side. `when` limits a line to a stage of the game. */
export const NEWS: Line[] = [
  { en: 'Local man insists pineapple is a vegetable. Court adjourned.', he: 'אדם מקומי טוען שאננס הוא ירק. בית המשפט נדחה.' },
  { en: 'Study finds 9 out of 10 slices prefer to be eaten hot.', he: 'מחקר: 9 מתוך 10 פרוסות מעדיפות להיאכל חמות.' },
  { en: 'Breaking: crust-first eaters demand a recount.', he: 'מבזק: אוכלי הקרום-קודם דורשים ספירה מחדש.' },
  { en: 'Oregano shortage blamed on "mysterious Tuesday".', he: 'מחסור באורגנו מיוחס ל"יום שלישי מסתורי".' },
  { en: 'Neighbor smells dough, writes poem.', he: 'שכן מריח בצק, כותב שיר.' },
  { en: 'Mozzarella prices stretch to new highs.', he: 'מחירי המוצרלה נמתחים לשיאים חדשים.' },
  { en: 'Pigeon spotted carrying an entire calzone. Nobody stopped it.', he: 'יונה נצפתה נושאת קלצונה שלמה. אף אחד לא עצר אותה.' },
  { when: (s) => s.totalBaked < 50, en: 'A tiny pizzeria opens its doors. The oven is warm.', he: 'פיצרייה קטנה פותחת את שעריה. התנור חם.' },
  { when: (s) => s.buildings[1] > 0, en: 'Nonna says the sauce needs more love. And salt.', he: 'נונה אומרת שהרוטב צריך עוד אהבה. ועוד מלח.' },
  { when: (s) => s.buildings[2] > 0, en: 'Tomatoes ripen faster when you whisper to them, farmers report.', he: 'עגבניות מבשילות מהר יותר כשלוחשים להן, מדווחים החקלאים.' },
  { when: (s) => s.buildings[7] > 0, en: 'Wizard Oven accused of baking a pizza before it was ordered.', he: 'תנור הקוסם הואשם באפיית פיצה לפני שהוזמנה.' },
  { when: (s) => s.buildings[10] > 0, en: 'Portal delivery arrives from Naples, still steaming.', he: 'משלוח הפורטל מנאפולי הגיע, עדיין מהביל.' },
  { when: (s) => s.totalBaked > 1e6, en: 'Economists baffled: GDP now measured in slices.', he: 'כלכלנים נבוכים: התוצר הלאומי נמדד עכשיו בפרוסות.' },
  { when: (s) => s.totalBaked > 1e9, en: 'Moon declared a very large pizza. NASA confirms: it is cheese.', he: 'הירח הוכרז כפיצה גדולה מאוד. נאס"א מאשרת: זו גבינה.' },
]

/**
 * Picks a random headline that fits the player's progress.
 * The index is stored (not the text) so the headline switches language instantly.
 * @param s - game state, used to filter context-specific headlines
 * @returns index into NEWS
 */
export function pickNewsIndex(s: GameState): number {
  const ok = NEWS.map((l, i) => ({ l, i })).filter(({ l }) => !l.when || l.when(s))
  return ok[Math.floor(Math.random() * ok.length)].i
}
