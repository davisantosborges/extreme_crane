# Physics Entities

All physics bodies are created in [Entities.ts](file:///Users/daviborges/Projects/games/robot_arm/components/Game/Entities.ts) via the `restart()` factory function.

## World Configuration

```typescript
let engine = Matter.Engine.create({ enableSleeping: false });
let world = engine.world;
world.gravity.y = 0.6;  // Lower than default (1.0) for floaty feel
```

> [!NOTE]
> `enableSleeping: false` ensures continuous physics updates for all bodies.

---

## Body Definitions

### Cable Anchor (Static)

The anchor is a fixed point at the top of the screen from which the cable hangs.

| Property | Value | Notes |
|:---------|:------|:------|
| Shape | Circle (r=5) | Minimal visual footprint |
| Position | `(width/2, 0)` | Centered at screen top |
| `isStatic` | `true` | Does not respond to forces |

```typescript
let cableAnchor = Matter.Bodies.circle(anchorX, anchorY, 5, {
    isStatic: true,
    label: "CableAnchor"
});
```

---

### Magnet Body (Dynamic)

The electromagnetic pickup head that grabs blocks.

| Property | Value | Notes |
|:---------|:------|:------|
| Shape | Rectangle (60×30) | Wide for block contact |
| Initial Y | 200 | Below anchor |
| `friction` | 1.0 | High grip on blocks |
| `frictionStatic` | 2.0 | Prevents sliding when stationary |
| `density` | 0.005 | Heavier for realistic swing |

```typescript
let magnetBody = Matter.Bodies.rectangle(width / 2, magnetStartY, 60, 30, {
    label: "Magnet",
    friction: 1,
    frictionStatic: 2,
    density: 0.005
});
```

---

### Cable Constraint (Rope Simulation)

A soft constraint connecting anchor to magnet, simulating a flexible cable.

| Property | Value | Effect |
|:---------|:------|:-------|
| `stiffness` | **0.02** | Very low = rope-like stretching/swaying |
| `damping` | 0.05 | Reduces infinite oscillation |
| `length` | 200 (initial) | Distance from anchor to magnet |

```typescript
let cableConstraint = Matter.Constraint.create({
    bodyA: cableAnchor,
    bodyB: magnetBody,
    stiffness: 0.02,  // Key value for rope behavior
    damping: 0.05,
    length: magnetStartY - anchorY,
});
```

> [!TIP]
> Lower stiffness creates more dramatic swinging. Values below 0.01 may cause instability.

---

### Floor (Static)

The ground platform and drop zone for blocks.

| Property | Value | Notes |
|:---------|:------|:------|
| Shape | Rectangle (width × 50) | Full-width platform |
| Position | `(width/2, height-100)` | Near bottom |
| `friction` | 0.9 | Blocks grip well |

```typescript
let floor = Matter.Bodies.rectangle(width / 2, height - 100, width, 50, {
    isStatic: true,
    label: "Floor",
    friction: 0.9
});
```

---

### Blocks (Dynamic - Spawned)

Blocks are created dynamically by [GameLogic.ts](file:///Users/daviborges/Projects/games/robot_arm/components/Game/GameLogic.ts).

| Property | Value | Notes |
|:---------|:------|:------|
| Size | 50-80 × 40-60 | Randomized per block |
| `friction` | 0.8 | Stack stability |
| `restitution` | 0.1 | Low bounce |
| `density` | 0.002 | Light for easy lifting |

```typescript
const blockBody = Matter.Bodies.rectangle(SPAWN_X, SPAWN_Y, bWidth, bHeight, {
    label: id,
    friction: 0.8,
    restitution: 0.1,
    density: 0.002
});
```

---

**Prev:** [Overview](./physics-overview.md) | **Next:** [Mechanics](./physics-mechanics.md)
