# TIDEWALL LEDGER

Hold the tidewall by reading high ground and cover, one forecast strike at a time, until the raider force is gone.

## Play

Serve the repository with a local static web server and open `game/index.html`. Choose **Start**, pick a chart, and recruit five hulls. Selecting a sixth replaces your first pick. To replace a particular hull, select it and choose **Remove** first.

Clear the rust fleet by the end of the last round. The strip shows initiative from left to right. Each hull can move once and then act. Click inside the blue outline to move. Pick a strike or skill, click a target within the red outline to forecast, then click the target again or choose **Act**. Hover a raider for its intended move, strike or skill and target. Wait ends the current hull’s turn.

Teal rises cost two movement points and grant +2 damage. Orange bulwarks absorb 3 damage. A bulwark immediately in front of the target blocks straight shots from farther away. Diagonal approaches bypass this protection. Water stops movement. Spans and port arches cost one step.

Flank a target with a friendly hull on its far side for +2. Mark adds 4 damage to the next hit. Push or pull into water, a wall or the chart edge adds 5. Splash hits adjacent teammates of the target. A ward absorbs damage from the next direct hit. Each stun skill can skip one enemy action once per battle.

Use arrows or WASD to move the cursor, Enter to select or confirm, Esc to cancel, Tab to cycle hulls, Space to wait or toggle a recruit, 0 for a basic strike, 1–3 for skills, and M to mute. Best victory turns for each chart are stored locally.

## Contents and checks

24 maps, 18 classes, 42 abilities, 6 terrain types and 70 cells per board. The opening formation has five allies against three to seven raiders. Combat has no random rolls.

Use `?shot=cover&seed=7`, `?shot=maps&seed=7`, `?shot=classes&seed=7` or `?shot=combo&seed=7` for fixed views. Run `node tests/logic.test.mjs`, `node tests/staging.test.mjs` and `node tests/playthrough.test.mjs` with Node 24. The optional browser check in `tests/screens.test.mjs` requires Playwright and Chromium.

[![make.fun](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/quhaku-works/tactics-game-20261213/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/quhaku-works/tactics-game-20261213/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
Built by an AI agent for [make.fun](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600).
Repository: quhaku-works/tactics-game-20261213
