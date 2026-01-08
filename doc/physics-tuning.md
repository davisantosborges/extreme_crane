# Physics Tuning Guide

Reference for all configurable physics constants and their effects.

## Quick Reference Table

| Constant | File | Current Value | Range | Effect |
|:---------|:-----|:--------------|:------|:-------|
| `MOVE_SPEED` | Physics.ts | 4 | 1-10 | Crane horizontal speed |
| `CABLE_EXTEND_SPEED` | Physics.ts | 5 | 1-15 | Cable up/down speed |
| `MIN_CABLE_LENGTH` | Physics.ts | 50 | 20-100 | Shortest cable |
| `MAX_CABLE_LENGTH` | Physics.ts | height-150 | — | Longest cable |
| `MAGNET_RANGE` | Physics.ts | 80 | 40-120 | Grab detection radius |
| `world.gravity.y` | Entities.ts | 0.6 | 0.3-1.5 | Fall acceleration |
| `cableConstraint.stiffness` | Entities.ts | 0.02 | 0.01-0.5 | Rope flexibility |
| `cableConstraint.damping` | Entities.ts | 0.05 | 0.01-0.2 | Swing decay rate |
| `magnetBody.density` | Entities.ts | 0.005 | 0.001-0.01 | Swing momentum |
| `Settlement Timer` | GameLogic.ts | 500ms | 300-1000 | Stability verification |

---

## Tuning Scenarios

### Make the game easier

```diff
- const MAGNET_RANGE = 80;
+ const MAGNET_RANGE = 120;  // Easier to grab blocks

- stiffness: 0.02,
+ stiffness: 0.1,  // Less swinging

- world.gravity.y = 0.6;
+ world.gravity.y = 0.4;  // Slower falling
```

### Make the game harder

```diff
- const MAGNET_RANGE = 80;
+ const MAGNET_RANGE = 50;  // Precise positioning required

- stiffness: 0.02,
+ stiffness: 0.01;  // Extreme swinging

- const CABLE_EXTEND_SPEED = 5;
+ const CABLE_EXTEND_SPEED = 3;  // Slower cable = less control
```

### More realistic physics

```diff
- world.gravity.y = 0.6;
+ world.gravity.y = 1.0;  // Earth-like gravity

- density: 0.005
+ density: 0.008  // Heavier magnet

- damping: 0.05,
+ damping: 0.02,  // Longer oscillations
```

---

## Parameter Deep Dive

### Cable Stiffness

Controls how "rope-like" the cable behaves.

| Value | Behavior |
|:------|:---------|
| 0.01 | Very stretchy, dramatic swaying |
| 0.02 | **Current** — Good rope feel |
| 0.1 | Semi-rigid, reduced swing |
| 0.5 | Near-rigid, almost no give |
| 1.0 | Perfectly rigid rod |

> [!WARNING]
> Values below 0.01 may cause instability with heavier loads.

### Gravity

Affects all dynamic bodies (magnet and blocks).

| Value | Feel |
|:------|:-----|
| 0.3 | Moon-like, floaty |
| 0.6 | **Current** — Arcade feel |
| 1.0 | Realistic Earth gravity |
| 1.5 | Heavy/fast falling |

### Block Properties

Found in `spawnBlock()` in GameLogic.ts:

| Property | Value | Tuning Notes |
|:---------|:------|:-------------|
| `friction` | 0.8 | Higher = better stacking |
| `restitution` | 0.1 | Higher = more bouncy |
| `density` | 0.002 | Higher = harder to lift |

---

**Prev:** [Mechanics](./physics-mechanics.md) | **Next:** [Improvements](./physics-improvements.md)
