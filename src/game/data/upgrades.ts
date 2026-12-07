import { BUILDINGS } from './buildings'
import type { UpgradeDef } from '../types'

const NAMES: string[][] = [
  ['Rolling Pin Grip', 'Floured Fingers', 'Ambidextrous Toss', 'Dough Whisperer'],
  ['Better Apron', 'Rolling Pin Polish', 'Secret Family Recipe', 'Nonna Council'],
  ['Basil Beds', 'Drip Irrigation', 'Sun Lamp Rows', 'Tomato Whisperers'],
  ['Cave Lanterns', 'Whey Channels', 'Wheel Rotation', 'Moon-Aged Wheels'],
  ['Stainless Rollers', 'Flour Silos', 'Night Shift', 'Dough Robots'],
  ['Tip Jar Vault', 'Crust Bonds', 'Compound Cheese', 'Golden Crust Standard'],
  ['Incense of Oregano', 'Choir of Chefs', 'Holy Flour', 'Garlic Miracle'],
  ['Pointy Hat Polish', 'Spell of Stretch', 'Oven Familiar', 'Grand Calzone Rite'],
  ['Insulated Boxes', 'Bike Lanes', 'GPS Nonna', 'Teleport Helmet'],
  ['Copper Pipes', 'Distillation', 'Reduction Mastery', 'Philosopher Passata'],
  ['Stable Doorframe', 'Wormhole Delivery', 'Naples Express', 'Dimension Dough'],
  ['Slow Clocks', 'Paradox Crust', 'Pre-Baked Pizzas', 'Eternal Sunday'],
]

/** Hebrew names, in the same order as NAMES. */
const NAMES_HE: string[][] = [
  ['אחיזה במערוך', 'אצבעות מקומחות', 'זריקה דו-ידנית', 'לוחש הבצק'],
  ['סינר משופר', 'צחצוח המערוך', 'מתכון משפחתי סודי', 'מועצת הנונות'],
  ['ערוגות בזיליקום', 'השקיה בטפטוף', 'שורות מנורות שמש', 'לוחשי עגבניות'],
  ['פנסי מערה', 'תעלות מי גבינה', 'סבב גלגלים', 'גלגלים שהתיישנו בירח'],
  ['גלילי נירוסטה', 'ממגורות קמח', 'משמרת לילה', 'רובוטי בצק'],
  ['כספת קופסת הטיפים', 'אג"ח קרום', 'גבינה דריבית', 'תקן הקרום הזהוב'],
  ['קטורת אורגנו', 'מקהלת שפים', 'קמח קדוש', 'נס השום'],
  ['צחצוח כובע מחודד', 'לחש מתיחה', 'מלווה תנור', 'טקס הקלצונה הגדול'],
  ['קופסאות מבודדות', 'נתיבי אופניים', 'נונה עם GPS', 'קסדת טלפורטציה'],
  ['צנרת נחושת', 'זיקוק', 'שליטה בצמצום', 'פסטת הפילוסוף'],
  ['משקוף יציב', 'משלוח חור תולעת', 'אקספרס נאפולי', 'בצק ממדי'],
  ['שעונים איטיים', 'קרום פרדוקסלי', 'פיצות אפויות מראש', 'יום ראשון נצחי'],
]

// Owned counts that unlock each tier, and cost multipliers of the base price.
const TIERS = [
  { owned: 1, mult: 10 },
  { owned: 5, mult: 50 },
  { owned: 25, mult: 500 },
  { owned: 50, mult: 5000 },
]

const buildingUpgrades: UpgradeDef[] = BUILDINGS.flatMap((b, i) =>
  TIERS.map(
    (t, ti): UpgradeDef => ({
      id: `b${i}t${ti}`,
      name: NAMES[i][ti],
      desc: i === 0 ? 'Chef hands and your tap are twice as strong.' : `${b.name} bakes twice as fast.`,
      cost: b.basePrice * t.mult,
      target: i,
      reveal: { building: i, owned: t.owned },
      he: {
        name: NAMES_HE[i][ti],
        desc: i === 0 ? 'ידי השף והלחיצה שלכם חזקות פי 2.' : `${b.he.name} אופה מהר פי 2.`,
      },
    }),
  ),
)

const CLICK_NAMES = ['Sharper Pizza Cutter', 'Double Garlic Tap', 'Extra Cheese Tap', 'Stone-Oven Tap', 'Golden Rolling Pin', 'Michelin Fingers']
const CLICK_NAMES_HE = ['סכין פיצה חדה יותר', 'לחיצת שום כפולה', 'לחיצת גבינה נוספת', 'לחיצת תנור אבן', 'מערוך זהב', 'אצבעות מישלן']

const clickUpgrades: UpgradeDef[] = CLICK_NAMES.map(
  (name, i): UpgradeDef => ({
    id: `c${i}`,
    name,
    desc: 'Each tap bakes twice as many pizzas.',
    cost: 500 * 10 ** i,
    target: 'click',
    reveal: { baked: 100 * 10 ** i },
    he: { name: CLICK_NAMES_HE[i], desc: 'כל לחיצה אופה פי 2 פיצות.' },
  }),
)

export const UPGRADES: UpgradeDef[] = [...clickUpgrades, ...buildingUpgrades]
export const UPGRADE_BY_ID = new Map(UPGRADES.map((u) => [u.id, u]))
