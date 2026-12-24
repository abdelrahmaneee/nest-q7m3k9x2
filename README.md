# عُقاب

تطبيق ويب تعليمي (PWA) بالعربية لتعلّم أساسيات الحاسوب والأمن السيبراني.
كل التمارين تعمل داخل محاكاة في المتصفح ولا تتصل بأي نظام حقيقي.

## Surprise messages and missions for two
`team.js` schedules both from the synced progress (seeded, no server). Messages: `content/drills.js`. Missions: `content/duo.js`,
generators that give the same puzzle on both devices for the same seed. Nothing is used before its lesson is finished.

## Feather shop, weekly king, seasons
- `shop.js`: the catalogue (`Shop.ITEMS`: kind, id, name, price, audience `b`/`g`/`a`, stage 1 day / 2 night / 0 both) and one screen for the shop and the wardrobe. Purchases live in `kid.B['kind.id']`; what is worn lives in `kid.look`. `App.lookOf` only shows owned things.
- `art2.js`: the drawings of shop items (`Art.X.cos/acc/pet/fx/bg`). Add a drawing, then a line in `Shop.ITEMS`.
- The king's costume is not owned by anyone: `look.kw` holds the week it was put on, and it shows only while `App.isKing(pid)` is true (best of last week; ties share it).
- Reward limits: clean repeats 2 a day, duels 2 a week with at least 3 right answers, team rewards from 40 points, weekly streak gift only on the day it is reached, `Clock` corrects a moved device clock.
- `SEASON` (core.js): records with `g < SEASON.g` belong to the previous season and are archived on the device (`oqab_arc_k*`). Raise `g` by 1000 and set `at` to start a new season.
- Prices follow about 120 feathers a week for a steady learner (`econ` simulation).

## Certificates, tour, guide
- `cert.js`: six certificates (`Cert.LIST`, one per land + CTF + the whole journey) and six designs (`Cert.STYLES`, `Cert.bg`), drawn on a canvas and saved as PDF or PNG. The chosen design is `look.ct`.
- `tour.js`: `Tour.steps()` (welcome tour, once per account: `X.tour`), `Tour.LESSON` (hints in the first lesson: `X.tour2`), `Tour.first` (five first steps, 10 feathers) and `Tour.guide` (`#/guide`).

## Motion and sound
- `motion.js` (`Fx`): flights between pages (at most one every 25 s), the flight to a newly opened unit, progress bird, landing at the end of a lesson, touch replies (`Fx.SAY`), counters, envelope courier. Off with «الحركات: هادئة» (`Dev.calm`), with reduced motion, and by itself on weak devices.
- Sounds (`Snd` in core.js) are wind, wings, an eagle call and short ticks. No melodies.
