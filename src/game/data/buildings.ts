import type { BuildingDef } from '../types'

export const BUILDINGS: BuildingDef[] = [
  { id: 'hand', name: "Chef's Hand", blurb: 'A helping hand that taps the pizza for you.', basePrice: 15, basePps: 0.1, color: 'gold', he: { name: 'יד השף', blurb: 'יד עוזרת שלוחצת על הפיצה במקומכם.' } },
  { id: 'nonna', name: 'Nonna', blurb: 'Rolls dough since 1952. Will not take advice.', basePrice: 100, basePps: 1, color: 'red', he: { name: 'נונה', blurb: 'מגלגלת בצק מאז 1952. לא מקבלת עצות.' } },
  { id: 'tomato', name: 'Tomato Farm', blurb: 'San Marzanos, sun-warm and ready.', basePrice: 1100, basePps: 8, color: 'green', he: { name: 'חוות עגבניות', blurb: 'סן מרצאנו, חמות מהשמש ומוכנות.' } },
  { id: 'cheese', name: 'Cheese Cave', blurb: 'Mozzarella, aged by mood.', basePrice: 12000, basePps: 47, color: 'gold', he: { name: 'מערת הגבינות', blurb: 'מוצרלה, מתיישנת לפי מצב הרוח.' } },
  { id: 'dough', name: 'Dough Factory', blurb: 'Conveyor belts of proofing dough.', basePrice: 130000, basePps: 260, color: 'blue', he: { name: 'מפעל הבצק', blurb: 'פסי ייצור של בצק מתפיח.' } },
  { id: 'bank', name: 'Pizza Bank', blurb: 'Deposits are tips. Interest is olive oil.', basePrice: 1400000, basePps: 1400, color: 'green', he: { name: 'בנק הפיצה', blurb: 'הפקדות הן טיפים. הריבית היא שמן זית.' } },
  { id: 'temple', name: 'Pizza Temple', blurb: 'Pilgrims arrive hungry, leave blessed.', basePrice: 20000000, basePps: 7800, color: 'red', he: { name: 'מקדש הפיצה', blurb: 'עולי רגל מגיעים רעבים ויוצאים מבורכים.' } },
  { id: 'wizard', name: 'Wizard Oven', blurb: 'Casts Margherita out of thin air.', basePrice: 330000000, basePps: 44000, color: 'blue', he: { name: 'תנור הקוסם', blurb: 'מקסים מרגריטה מתוך האוויר.' } },
  { id: 'scooter', name: 'Scooter Fleet', blurb: 'Hot in thirty minutes or it is a legend.', basePrice: 5100000000, basePps: 260000, color: 'gold', he: { name: 'צי הקטנועים', blurb: 'חם תוך שלושים דקות, או שזו אגדה.' } },
  { id: 'sauce', name: 'Sauce Lab', blurb: 'Bubbling beakers of secret red.', basePrice: 75000000000, basePps: 1600000, color: 'red', he: { name: 'מעבדת הרוטב', blurb: 'מבחנות רותחות של אדום סודי.' } },
  { id: 'portal', name: 'Pizza Portal', blurb: 'A doorway straight to Naples.', basePrice: 1000000000000, basePps: 10000000, color: 'blue', he: { name: 'פורטל הפיצה', blurb: 'דלת ישר לנאפולי.' } },
  { id: 'time', name: 'Time Oven', blurb: 'Bakes yesterday. Delivers last week.', basePrice: 14000000000000, basePps: 65000000, color: 'green', he: { name: 'תנור הזמן', blurb: 'אופה אתמול. מספק שבוע שעבר.' } },
]
