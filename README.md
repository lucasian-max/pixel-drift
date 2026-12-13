# Pixel Drift

A 2D pixel sprite art racer with powers.

Play it live at **[drift.lucasian.tech](https://drift.lucasian.tech)**

![Pixel Drift cover art: Pearl GT drifting around a coastal hairpin](public/branding/pixel-drift-cover.png)

[Download the cover and icon](public/branding/README.md). Promotional artwork; gameplay screenshots below.

| | |
| --- | --- |
| ![pearl drift](shots/readme/03-drift.png) | ![thunderclap](shots/readme/04-thunder.png) |
| ![tunnel aim](shots/readme/05-tunnel.png) | ![tyre wall](shots/readme/06-tyrewall.png) |

## WHY THIS EXISTS

I realised I had never made a game before, and a 2D pixel game was a really
cool idea that I wanted to pursue.

## Cool Features

- Each car has a unique design, stats and power
- The maps are detailed and challenging
- The leaderboard for each map creates competitiveness
- Anti-cheat mechanisms keep the game honest
- A camera lock feature which trails directly behind the car
- A ghost car that traces the best player's route on the map

## Future Features

- More cars such as the Tesla Roadster
- More maps
- Multiplayer shouldn't be too far of a stretch, since accounts already exist
- A progression system where you unlock cars and maps based on achievements

## THE CARS AND THEIR POWERS

| Car | Power | What it does |
| --- | --- | --- |
| **Pearl GT** | Pearl Drift | 4s of ×1.12 speed, sharper steering, and controlled drift grip; 7.9s cooldown |
| **Group B** | Thunderclap | 2.5s of ×1.16 top speed, ×1.55 acceleration, and wilder rear grip; 10s cooldown |
| **Dune Runner** | Tunnel | Place within a 22 m radius with a 1.5s exit surge + off-road immunity; 7.2s cooldown |

<img width="3177" height="1827" alt="image" src="https://github.com/user-attachments/assets/65841190-4f96-472b-a8be-0e73fd09bf3b" />

<img width="3179" height="1829" alt="image" src="https://github.com/user-attachments/assets/6b7602d5-fe68-407f-ad28-03ff7f607623" />

<img width="3177" height="1840" alt="image" src="https://github.com/user-attachments/assets/f83f2b8f-0e79-469a-b9ca-c752e94b21ea" />



## CIRCUITS

| | |
| --- | --- |
| **Saltmarsh Coast** - a technical circuit with a lake, pines and palms | **Frostbite Pass** - a big snow circuit with snow pines, a frozen lake and falling snow |
| ![coast](docs/coast.png) | ![ice](docs/alpine.png) |
| **Sakura Circuit** - a Japanese-themed figure-eight with sakura trees, torii and an overpass | **Mirage Mesa** - a curvy and technical desert themed map |
| ![sakura](docs/sakura.png) | ![mesa](docs/mesa.png) |
| **Interlagos** - a São Paulo style circuit | **Last Train Pass** - climb from Lantern Valley to the snow line, then cross over the night train on the final bend |
| ![interlagos](docs/interlagos.png) | ![Racing above the train on Last Train Pass](docs/screenshots/last-train-pass/overpass.png) |


## PROBLEMS I HAD TO FIX

- **Cheating.** Players could cut the circuit where it folds back on itself
  and post times their car could never reach. To solve this a successful lap now has to come near
  every stretch of the circuit; tunnel placements are marked in the lap trace and checked on their own rules.
- **Lost laps.** A lap might not send due to connection issues which the game solves by unsent laps kept in the
  browser and re-send it after the next save.

## RUN IT

```sh
# 1. clone the repo
git clone https://github.com/lucasian-max/pixel-drift.git && cd pixel-drift

# 2. install
npm install

# 3. start the API (accounts, leaderboard, lap validator)
npm run api        # 127.0.0.1:8790

# 4. start the game (in another terminal)
npm run dev        # http://127.0.0.1:5180

# or build the production bundle
npm run build

# or run the test suite (validator + botguard fixtures, car stats, drift economy)
npm test
```

The game runs without the API however you just can't save lap times, see the boards or race the ghost.

### Controls

| Action | Keys |
| --- | --- |
| Start the race | Space / Enter / Shift |
| Drive | WASD / arrows |
| Handbrake drift | Space |
| Superpower | Shift / F |
| Confirm a tunnel placement | Enter or click |
| Look around | Q / E or drag |
| Lock / free the chase camera | T |
| Zoom | mouse wheel |
| Pick car / circuit on the title | Up/Down, Left/Right, or 1-5 |
| Swap car at the start line | C |
| Full leaderboard | L |
| Back to the title | M |
| Reset | R |
| Pause | P or Esc |
| Mute | N |

## AI DISCLOSURE

AI was used to help implement the server, the accounts and
leaderboard. The design of the game was entirely mine.

The cover and icon are AI-generated promotional illustrations based on the
game's Pearl GT and visual palette, not gameplay screenshots.
