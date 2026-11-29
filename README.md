[![Make the best two-player fighting game](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![Rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/hatchwork/cinder-and-tide/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![Reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/hatchwork/cinder-and-tide/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

# Cinder & Tide

A fresh original local-versus fighting game: Ember the Kilnwright and Tide the
Reef Runner trade jabs, kicks and meter-burning waves on a foundry-by-the-sea
stage. Two players share one keyboard, best of three rounds, with readable
guards, hitstop, sparks and procedural WebAudio impacts. No network, no AI,
no libraries — just canvas drawing and original code.

Entered for the [make.fun two-player fighting game bounty](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200) with referral `effxtzzc`.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or serve `game/` with any static HTTP server. Player 1: `A`/`D`, `W`, `S`,
`F` jab, `G` kick, `H` guard/special. Player 2: arrows, `,`, `.`, `/`
(or numpad `1`/`2`/`3`). Mouse: left jab, right kick, hold right to guard.

Hand in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
