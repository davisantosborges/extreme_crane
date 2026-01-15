import Matter from "matter-js";
import { Dimensions } from "react-native";
import BlockRenderer from "./Renderers/Block";

const { width, height } = Dimensions.get("window");

// Game constants
const FLOOR_Y = height - 220; // Match Entities.ts floor position
const DROP_ZONE_LEFT = width / 2 - 75;
const DROP_ZONE_RIGHT = width / 2 + 75;
const SPAWN_X = 60; // Left side of screen
const SPAWN_Y = 150; // Near top

let blockIdCounter = 0;
let currentBlockId: string | null = null;
let blockWasHeld = false; // Track if block was ever grabbed
let blockIsCurrentlyHeld = false; // Track if block is currently being held
let settlementTimer = 0; // Timer to check if block has settled
let placedBlocks: Set<string> = new Set(); // Track blocks that are part of the stack
let outsideDropZoneTimer = 0; // Timer for block settling outside drop zone

const GameLogic = (entities: any, { dispatch, time }: any) => {
    const world = entities.physics.world;
    const magnetEngaged = entities.magnet?.isEngaged || false;

    // Get current block
    const currentBlock = currentBlockId ? entities[currentBlockId] : null;

    // ===== SPAWN FIRST BLOCK =====
    if (!currentBlockId || !currentBlock) {
        currentBlockId = spawnBlock(entities, world);
        blockWasHeld = false;
        settlementTimer = 0;
        outsideDropZoneTimer = 0;
        return entities;
    }

    const blockBody = currentBlock.body;

    // ===== TRACK IF BLOCK WAS GRABBED =====
    const magnetBody = entities.magnet?.body;
    if (!magnetBody) return entities;

    const distanceToBlock = Math.abs(magnetBody.position.x - blockBody.position.x) +
        Math.abs(magnetBody.position.y - blockBody.position.y);

    const isNearMagnet = magnetEngaged && distanceToBlock < 100;

    // Detect grab event (transition from not held to held)
    if (isNearMagnet && !blockIsCurrentlyHeld) {
        blockIsCurrentlyHeld = true;
        blockWasHeld = true;
        dispatch({ type: "block_grabbed" });
    }

    // Detect drop event (transition from held to not held)
    if (blockIsCurrentlyHeld && !magnetEngaged) {
        blockIsCurrentlyHeld = false;
        dispatch({ type: "block_dropped" });
    }

    // ===== CHECK BLOCK POSITION =====
    const isInDropZone = blockBody.position.x >= DROP_ZONE_LEFT &&
        blockBody.position.x <= DROP_ZONE_RIGHT;
    const isNearFloor = blockBody.position.y > FLOOR_Y - 150;
    const hasLowVelocity = Math.abs(blockBody.velocity.x) < 0.5 &&
        Math.abs(blockBody.velocity.y) < 0.5;
    const isReleased = blockWasHeld && !magnetEngaged;

    // ===== LOSE CONDITION 1: Block lands OUTSIDE drop zone =====
    if (isReleased && !isInDropZone && isNearFloor && hasLowVelocity) {
        outsideDropZoneTimer += time.delta;

        // If block settles outside drop zone for 500ms = game over
        if (outsideDropZoneTimer > 500) {
            dispatch({ type: "game_over", reason: "Block missed the drop zone!" });
            return entities;
        }
    } else {
        outsideDropZoneTimer = 0;
    }

    // ===== SUCCESS: Block deposited in drop zone =====
    if (isReleased && isInDropZone && isNearFloor && hasLowVelocity) {
        settlementTimer += time.delta;

        // Wait for block to settle for 500ms before scoring
        if (settlementTimer > 500) {
            // Mark this block as placed in the stack
            placedBlocks.add(currentBlockId);

            // Calculate altitude score based on block position
            const altitude = Math.round((FLOOR_Y - blockBody.position.y) / 10);
            dispatch({ type: "score_update", altitude: Math.max(0, altitude) });

            // Spawn next block
            currentBlockId = spawnBlock(entities, world);
            blockWasHeld = false;
            settlementTimer = 0;
        }
    } else {
        settlementTimer = 0;
    }

    // ===== LOSE CONDITION 2: Current block falls off screen =====
    if (blockBody.position.y > height + 100) {
        Matter.World.remove(world, blockBody);
        delete entities[currentBlockId];
        dispatch({ type: "game_over", reason: "Block fell off screen!" });
        currentBlockId = null;
        return entities;
    }

    // ===== LOSE CONDITION 3: Stack collapse - placed block falls =====
    for (const placedBlockId of placedBlocks) {
        const placedBlock = entities[placedBlockId];
        if (!placedBlock || !placedBlock.body) {
            // Block was already removed, clean up tracking
            placedBlocks.delete(placedBlockId);
            continue;
        }

        const placedBody = placedBlock.body;

        // Check if placed block fell off screen
        if (placedBody.position.y > height + 100) {
            dispatch({ type: "game_over", reason: "Stack collapsed! A block fell off." });
            return entities;
        }

        // Check if placed block fell outside drop zone (horizontal fall)
        if (placedBody.position.x < DROP_ZONE_LEFT - 50 ||
            placedBody.position.x > DROP_ZONE_RIGHT + 50) {
            dispatch({ type: "game_over", reason: "Stack collapsed! A block fell off the sides." });
            return entities;
        }
    }

    return entities;
};

const spawnBlock = (entities: any, world: any): string => {
    blockIdCounter++;
    const id = `block_${blockIdCounter}`;

    // Random color and size
    const colors = ["#ff006e", "#3a86ff", "#ffbe0b", "#fb5607", "#8338ec"];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const bWidth = 50 + Math.random() * 30; // 50-80px wide
    const bHeight = 40 + Math.random() * 20; // 40-60px tall

    const blockBody = Matter.Bodies.rectangle(SPAWN_X, SPAWN_Y, bWidth, bHeight, {
        label: id,
        friction: 0.8,
        restitution: 0.1,
        density: 0.002
    });

    Matter.World.add(world, blockBody);

    entities[id] = {
        body: blockBody,
        color: color,
        size: { width: bWidth, height: bHeight },
        renderer: BlockRenderer
    };

    return id;
};

// Reset function for game restart
export const resetGameLogic = () => {
    blockIdCounter = 0;
    currentBlockId = null;
    blockWasHeld = false;
    blockIsCurrentlyHeld = false;
    settlementTimer = 0;
    placedBlocks.clear();
    outsideDropZoneTimer = 0;
};

export default GameLogic;
