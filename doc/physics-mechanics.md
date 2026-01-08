# Physics Mechanics

Core gameplay mechanics implemented in [Physics.ts](file:///Users/daviborges/Projects/games/robot_arm/components/Game/Physics.ts) and [GameLogic.ts](file:///Users/daviborges/Projects/games/robot_arm/components/Game/GameLogic.ts).

---

## 1. Crane Movement

### Anchor-Led Horizontal Movement

The crane moves by repositioning the **static cable anchor**, which pulls the magnet via the constraint.

```typescript
// Left movement
Matter.Body.setPosition(cableAnchor, {
    x: Math.max(50, cableAnchor.position.x - MOVE_SPEED),
    y: cableAnchor.position.y
});
```

| Direction | Boundary | Speed |
|:----------|:---------|:------|
| Left | x ≥ 50 | 4 px/frame |
| Right | x ≤ width - 50 | 4 px/frame |

> [!IMPORTANT]
> Moving the anchor (not the magnet) creates realistic pendulum swinging. Rapid direction changes cause the magnet to swing dramatically.

### Vertical Cable Extension

The cable length is adjusted directly on the constraint:

```typescript
// Extend cable (move down)
cableConstraint.length = Math.min(MAX_CABLE_LENGTH, cableConstraint.length + CABLE_EXTEND_SPEED);

// Retract cable (move up)
cableConstraint.length = Math.max(MIN_CABLE_LENGTH, cableConstraint.length - CABLE_EXTEND_SPEED);
```

| Parameter | Value |
|:----------|:------|
| `MIN_CABLE_LENGTH` | 50 px |
| `MAX_CABLE_LENGTH` | height - 150 px |
| `CABLE_EXTEND_SPEED` | 5 px/frame |

---

## 2. Magnet Toggle System

Unlike a "hold-to-grab" mechanic, the magnet uses a **toggle pattern** for mobile accessibility.

### Edge Detection

```typescript
// Detect button press (rising edge)
const currentMagnetToggle = entities.controls.magnetToggle;
if (currentMagnetToggle && !previousMagnetToggle) {
    entities.magnet.isEngaged = !entities.magnet.isEngaged;
}
previousMagnetToggle = currentMagnetToggle;
```

The UI sends a 50ms pulse on button press:

```typescript
// index.tsx - magnet button handler
gameEngine.current.dispatch({ type: "control_update", key: "magnetToggle", value: true });
setTimeout(() => {
    gameEngine.current.dispatch({ type: "control_update", key: "magnetToggle", value: false });
}, 50);
```

---

## 3. Magnetic Attraction & Grabbing

When the magnet is **engaged** and no block is held, it searches for nearby blocks.

### Proximity Detection

```typescript
const dx = magnetBody.position.x - blockBody.position.x;
const dy = magnetBody.position.y - blockBody.position.y;
const distance = Math.sqrt(dx * dx + dy * dy);

// Block must be within range AND below the magnet (dy < 0)
if (distance < MAGNET_RANGE && dy < 0) {
    // Attach block
}
```

| Parameter | Value |
|:----------|:------|
| `MAGNET_RANGE` | 80 px |

### Constraint-Based Grabbing

When a block is in range, a new constraint links them:

```typescript
const grabConstraint = Matter.Constraint.create({
    bodyA: magnetBody,
    pointA: { x: 0, y: 15 },  // Bottom of magnet
    bodyB: blockBody,
    pointB: { x: 0, y: 0 },   // Center of block
    stiffness: 0.8,           // Tight link
    length: 5,                // Short distance
    damping: 0.3
});
Matter.World.add(world, grabConstraint);
```

### Release Mechanics

When the magnet is toggled **off**, the constraint is removed:

```typescript
if (!isEngaged && entities.magnet.grabConstraint) {
    Matter.World.remove(world, entities.magnet.grabConstraint);
    entities.magnet.grabConstraint = null;
    entities.magnet.grabbedBlock = null;
}
```

---

## 4. Block Settlement & Scoring

[GameLogic.ts](file:///Users/daviborges/Projects/games/robot_arm/components/Game/GameLogic.ts) determines when a block is successfully deposited.

### Settlement Conditions

A block is considered "deposited" when ALL conditions are met:

1. **Was grabbed** - The block was picked up at some point
2. **Magnet released** - Magnet is currently OFF
3. **In drop zone** - Horizontally within the target area
4. **Near floor** - Below a certain Y threshold
5. **Low velocity** - Nearly stationary

```typescript
const isInDropZone = blockBody.position.x >= DROP_ZONE_LEFT &&
                     blockBody.position.x <= DROP_ZONE_RIGHT;
const isNearFloor = blockBody.position.y > FLOOR_Y - 150;
const hasLowVelocity = Math.abs(blockBody.velocity.x) < 0.5 &&
                       Math.abs(blockBody.velocity.y) < 0.5;
```

### Settlement Timer

The block must remain stable for **500ms** before scoring:

```typescript
if (blockWasHeld && !magnetEngaged && isInDropZone && isNearFloor && hasLowVelocity) {
    settlementTimer += time.delta;
    if (settlementTimer > 500) {
        // Calculate score and spawn next block
    }
}
```

### Altitude Scoring

Score is based on how high the block rests:

```typescript
const altitude = Math.round((FLOOR_Y - blockBody.position.y) / 10);
dispatch({ type: "score_update", altitude: Math.max(0, altitude) });
```

---

## 5. Game Over Condition

If a block falls off the screen:

```typescript
if (blockBody.position.y > height + 100) {
    Matter.World.remove(world, blockBody);
    delete entities[currentBlockId];
    dispatch({ type: "game_over" });
}
```

---

**Prev:** [Entities](./physics-entities.md) | **Next:** [Tuning Guide](./physics-tuning.md)
