import { BUILDINGS } from './buildings'
import type { AchievementDef } from '../types'

// [threshold, English name, English description, Hebrew name, Hebrew description]
const BAKED = [
  [1, 'First Slice', 'Bake your first pizza.', 'פרוסה ראשונה', 'אפו את הפיצה הראשונה שלכם.'],
  [100, 'Pie in the Sky', 'Bake 100 pizzas.', 'פיצה בשמיים', 'אפו 100 פיצות.'],
  [1_000, 'Neighborhood Favorite', 'Bake 1,000 pizzas.', 'האהוב על השכונה', 'אפו 1,000 פיצות.'],
  [10_000, 'Line Out the Door', 'Bake 10,000 pizzas.', 'תור עד הדלת', 'אפו 10,000 פיצות.'],
  [100_000, 'Pizza Town', 'Bake 100,000 pizzas.', 'עיר הפיצה', 'אפו 100,000 פיצות.'],
  [1_000_000, 'Pizza Millionaire', 'Bake a million pizzas.', 'מיליונר פיצות', 'אפו מיליון פיצות.'],
  [1e9, 'Dough Baron', 'Bake a billion pizzas.', 'ברון הבצק', 'אפו מיליארד פיצות.'],
  [1e12, 'Slice of the Universe', 'Bake a trillion pizzas.', 'פרוסה מהיקום', 'אפו טריליון פיצות.'],
] as const

const CLICKS = [
  [1, 'Tap Tap', 'Tap the pizza.', 'טאפ טאפ', 'לחצו על הפיצה.'],
  [100, 'Warm Fingers', 'Tap 100 times.', 'אצבעות חמות', 'לחצו 100 פעמים.'],
  [1_000, 'Thumb Workout', 'Tap 1,000 times.', 'אימון אגודל', 'לחצו 1,000 פעמים.'],
  [10_000, 'Carpal Tunnel Calzone', 'Tap 10,000 times.', 'קלצונה לתסמונת התעלה', 'לחצו 10,000 פעמים.'],
] as const

const OWN_NAMES = ['Hired', 'Staffed', 'Crew', 'Brigade']
const OWN_NAMES_HE = ['גויס', 'צוות', 'חבורה', 'בריגדה']
const OWN_COUNTS = [1, 10, 25, 50]

export const ACHIEVEMENTS: AchievementDef[] = [
  ...BAKED.map(
    ([n, name, desc, heName, heDesc]): AchievementDef => ({
      id: `baked${n}`,
      name,
      desc,
      test: (s) => s.totalBaked >= n,
      he: { name: heName, desc: heDesc },
    }),
  ),
  ...CLICKS.map(
    ([n, name, desc, heName, heDesc]): AchievementDef => ({
      id: `clicks${n}`,
      name,
      desc,
      test: (s) => s.clicks >= n,
      he: { name: heName, desc: heDesc },
    }),
  ),
  {
    id: 'golden1',
    name: 'Special Delivery',
    desc: 'Catch a flying pizza box.',
    test: (s) => s.goldenClicks >= 1,
    he: { name: 'משלוח מיוחד', desc: 'תפסו קופסת פיצה מעופפת.' },
  },
  {
    id: 'golden7',
    name: 'Box Collector',
    desc: 'Catch 7 flying pizza boxes.',
    test: (s) => s.goldenClicks >= 7,
    he: { name: 'אספן קופסאות', desc: 'תפסו 7 קופסאות פיצה מעופפות.' },
  },
  ...BUILDINGS.flatMap((b, i) =>
    OWN_COUNTS.map(
      (n, ti): AchievementDef => ({
        id: `own${i}_${n}`,
        name: `${b.name}: ${OWN_NAMES[ti]}`,
        desc: `Own ${n} ${b.name}.`,
        test: (s) => s.buildings[i] >= n,
        he: { name: `${b.he.name}: ${OWN_NAMES_HE[ti]}`, desc: `יש לכם ${n} × ${b.he.name}.` },
      }),
    ),
  ),
]
