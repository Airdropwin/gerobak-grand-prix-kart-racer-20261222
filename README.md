[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/Airdropwin/gerobak-grand-prix-kart-racer-20261222/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/Airdropwin/gerobak-grand-prix-kart-racer-20261222/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

# GEROBAK GRAND PRIX — Pasar Malam Kart Cup

Eight racers in souped-up Indonesian night-market food carts drift around a lantern-lit pasar malam circuit, grabbing sambal rockets and kerupuk shields, cutting through a stall alley shortcut, to cross the finish first after 3 laps.

## How to play

Race three laps against seven rivals. Follow the kerbs, drift through bends to charge a mini-turbo, collect floating item crates, and learn the JALAN TIKUS stall alley to gain a shorter route. The game supports 1280×800 and 1600×900 layouts, pointer steering, keyboard controls, and deterministic `?seed=N` sessions. Choose Santai, Normal, or Ngebut on the title screen by clicking the difficulty label.

### Items

- **Sambal Rocket:** immediate speed boost.
- **Kerupuk Shield:** blocks one spin or hit.
- **Kembang Api:** homes toward the kart ahead and spins it once.
- **Es Teh Slick:** leaves a puddle that spins rivals.
- **Angin Topan:** a last-place comeback boost with temporary invulnerability.

### Controls

- **W / Up:** accelerate. **S / Down:** brake and reverse.
- **A / Left** and **D / Right:** steer. **Shift / Space:** drift while steering.
- **E / Space:** use a held item. Right click also uses an item; click starts the race.
- **P:** pause. **H:** race notes. **M:** mute. **R:** restart after finishing or while paused.

## Run

Run `node serve.ts` from the repository root, then open the local address printed by the server. The make.fun handoff can be checked with `mkdir -p /tmp/kg-out && MAKEFUN_OUTPUT_DIR=/tmp/kg-out node main.ts`. Screenshot scenes are staged with `?shot=play&seed=1`, `?shot=grid&seed=1`, `?shot=items&seed=1`, and `?shot=finish&seed=1`.

## License

The project retains the starter kit's MIT license in [LICENSE](LICENSE).
