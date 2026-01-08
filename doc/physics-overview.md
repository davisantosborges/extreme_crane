# Physics System Overview

The **Extreme Crane** game uses a physics-driven architecture built on top of [Matter.js](https://brm.io/matter-js/) integrated with [React Native Game Engine](https://github.com/bberak/react-native-game-engine).

## Technology Stack

| Layer | Technology | Purpose |
|:------|:-----------|:--------|
| **Physics Engine** | Matter.js | Rigid body dynamics, collision detection, constraints |
| **Game Loop** | react-native-game-engine | ECS pattern, system updates, rendering |
| **Rendering** | React Native Views | Visual representation of physics bodies |
| **Controls** | Touch Events | D-pad and action button input handling |

## Architecture Overview

```mermaid
flowchart TD
    subgraph GameEngine
        A[Entities.ts] --> B[Physics Bodies]
        B --> C[Physics.ts System]
        B --> D[GameLogic.ts System]
        C --> E[Matter.Engine.update]
        D --> F[Block Settlement Detection]
    end
    
    subgraph Rendering
        G[Renderers/] --> H[Cable.tsx]
        G --> I[Magnet.tsx]
        G --> J[Block.tsx]
        G --> K[Floor.tsx]
    end
    
    B --> G
```

## Entity-Component-System Pattern

The game follows an ECS-like pattern where:

1. **Entities** ([Entities.ts](file:///Users/daviborges/Projects/games/robot_arm/components/Game/Entities.ts))
   - Factory function `restart()` creates all physics bodies
   - Returns an entity dictionary with physics world reference

2. **Systems** (processed each frame in order)
   - [Physics.ts](file:///Users/daviborges/Projects/games/robot_arm/components/Game/Physics.ts) — Movement, cable, magnet logic
   - [GameLogic.ts](file:///Users/daviborges/Projects/games/robot_arm/components/Game/GameLogic.ts) — Block spawning, scoring

3. **Renderers** ([Renderers/](file:///Users/daviborges/Projects/games/robot_arm/components/Game/Renderers))
   - React components that visualize body positions
   - Receive entity props including body reference

## Physics Loop Integration

The `GameEngine` component in [index.tsx](file:///Users/daviborges/Projects/games/robot_arm/app/index.tsx) orchestrates the loop:

```tsx
<GameEngine
    systems={[Physics, GameLogic]}
    entities={restart()}
    running={running}
    onEvent={onEvent}
/>
```

Each frame:
1. Input events are dispatched via `control_update`
2. `Physics` system processes movement and magnet logic
3. `GameLogic` system handles block lifecycle
4. `Matter.Engine.update(engine, time.delta)` advances physics
5. Renderers reflect updated body positions

---

**Next:** [Physics Entities](./physics-entities.md)
