# The Lanterns of Pasar Senja

![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)
![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/JakeSullyID/best-point-and-click-game-20261206-v2/rank.svg)
![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/JakeSullyID/best-point-and-click-game-20261206-v2/reward.svg)

[Play the bounty on make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

Lila, a girl with a red scarf, must light the three great lanterns of the dusk market — the square lantern, the dock lantern and the great lamp of the Lantern Tower — before the midnight tide swallows the lights of Pasar Senja. She feeds a guard-cat to win a brass key, trades a silver coin for lamp oil, mends a broken jetty with rope, shoos a thieving gull from the tower lens, and pulls the lever that wakes every lantern at once. The market remembers what she does: the cat purrs and follows once fed, the merchant calls her little lantern-keeper after the trade, and the boatman rows out to meet the tide once his jetty holds. Ten objectives, 200 points, four endings by lanterns lit and kindness shown.

## How to play

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Click a glowing spot to walk there — Lila walks over and the use happens on arrival. Click an item in the satchel, then a place, to use it there. Number keys 1–7 select satchel items, M mutes the sound. Light all three lanterns and pull the tower lever to win; Play Again starts a fresh game.

## Scoring

Ten objectives, 200 points in all. Rank S needs 180+, A 150+, B 110+.

| Objective | Points |
| --- | --- |
| Read the notice board | 10 |
| Take the fish, feed Mochi (brass key) | 15 |
| Open the stall drawer (silver coin) | 15 |
| Trade the coin for an oil can | 15 |
| Find the flint striker | 10 |
| Take rope, mend the broken jetty | 15 |
| Take the lens cloth | 10 |
| Light the square lantern | 20 |
| Light the dock lantern | 20 |
| Clean the lens, fill and light the great lamp, pull the lever | 70 |

Four endings: **The Market Shines** (3 lanterns + both kindnesses), **Three Lights** (3 lanterns), **Two Lights, One Dark**, **A Single Light**.

## The game

- Three hand-painted scenes (Market Square, Canal Dock, Lantern Tower), all drawn in canvas 2D with gradients and shapes — no image assets, no network.
- Ten objectives worth 200 points, ranked S / A / B / C, with four endings.
- NPCs with memory: Mochi the cat, Bu Ratna the merchant, Pak Darma the boatman, and a gull who steals your lens cloth if you clean while it watches.
- Wrong uses are refused with a line, never with points: oil without a spark, flint without oil, a key on the merchant's cart, rope on a lantern, fish for a man watching the tide.
- Sound is a tiny WebAudio synth (click blip, success chime, lantern swell) with a mute toggle. No audio files.
- Deterministic: `?seed=N` fixes the random drift, and `?shot=start|play|tower|win` stages a scene for screenshots.
