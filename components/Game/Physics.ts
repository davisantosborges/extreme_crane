import Matter from "matter-js";
import { Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

// Physics constants
const MOVE_SPEED = 4;
const CABLE_EXTEND_SPEED = 5;
const MIN_CABLE_LENGTH = 50;
const MAX_CABLE_LENGTH = height - 150;
const MAGNET_RANGE = 80; // How close the magnet needs to be to attract

// Cable stiffness values - stiffer when loaded to reduce oscillation
const DEFAULT_CABLE_STIFFNESS = 0.02;
const DEFAULT_CABLE_DAMPING = 0.05;
const LOADED_CABLE_STIFFNESS = 0.15;  // More rigid under load
const LOADED_CABLE_DAMPING = 0.25;    // Faster oscillation decay

// Track previous toggle state to detect button press
let previousMagnetToggle = false;

const Physics = (entities: any, { time, events }: any) => {
    const engine = entities.physics.engine;
    const world = entities.physics.world;
    const cableConstraint = entities.physics.cableConstraint;
    const cableAnchor = entities.physics.cableAnchor;
    const magnetBody = entities.magnet.body;

    // Update controls based on events
    if (events && events.length) {
        events.forEach((e: any) => {
            if (e.type === "control_update") {
                entities.controls[e.key] = e.value;
            }
        });
    }

    // ===== MAGNET TOGGLE LOGIC =====
    // Toggle magnet on button press (not hold)
    const currentMagnetToggle = entities.controls.magnetToggle;
    if (currentMagnetToggle && !previousMagnetToggle) {
        // Button was just pressed - toggle the magnet state
        entities.magnet.isEngaged = !entities.magnet.isEngaged;
    }
    previousMagnetToggle = currentMagnetToggle;

    // ===== HORIZONTAL MOVEMENT =====
    // Move the cable anchor horizontally
    if (entities.controls.moveLeft) {
        Matter.Body.setPosition(cableAnchor, {
            x: Math.max(50, cableAnchor.position.x - MOVE_SPEED),
            y: cableAnchor.position.y
        });
    }
    if (entities.controls.moveRight) {
        Matter.Body.setPosition(cableAnchor, {
            x: Math.min(width - 50, cableAnchor.position.x + MOVE_SPEED),
            y: cableAnchor.position.y
        });
    }

    // Update cable visual anchor position
    entities.cable.anchorX = cableAnchor.position.x;

    // ===== VERTICAL MOVEMENT (Cable Extend/Retract) =====
    if (entities.controls.moveUp) {
        cableConstraint.length = Math.max(MIN_CABLE_LENGTH, cableConstraint.length - CABLE_EXTEND_SPEED);
    }
    if (entities.controls.moveDown) {
        cableConstraint.length = Math.min(MAX_CABLE_LENGTH, cableConstraint.length + CABLE_EXTEND_SPEED);
    }

    // ===== MAGNET ATTRACTION LOGIC =====
    const isEngaged = entities.magnet.isEngaged;

    // Find all blocks
    const blockKeys = Object.keys(entities).filter(key => key.startsWith("block_"));

    if (isEngaged && !entities.magnet.grabConstraint) {
        // Magnet is ON and nothing grabbed yet - check for nearby blocks
        for (const blockKey of blockKeys) {
            const block = entities[blockKey];
            if (!block || !block.body) continue;

            const blockBody = block.body;
            const dx = magnetBody.position.x - blockBody.position.x;
            const dy = magnetBody.position.y - blockBody.position.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            // Check if block is within magnet range (block should be below the magnet)
            if (distance < MAGNET_RANGE && dy < 0) {
                // Get block dimensions for proper attachment
                const blockHalfHeight = block.size?.height ? block.size.height / 2 : 25;

                // ATTRACT AND ATTACH the block
                // Attach to: bottom of magnet (y=15) → top of block (y=-blockHalfHeight)
                const grabConstraint = Matter.Constraint.create({
                    bodyA: magnetBody,
                    pointA: { x: 0, y: 15 }, // Bottom of magnet (magnet is 30px tall)
                    bodyB: blockBody,
                    pointB: { x: 0, y: -blockHalfHeight }, // TOP of block, not center
                    stiffness: 1.0,  // Maximum stiffness - rigid connection
                    length: 0,       // Zero length - direct contact
                    damping: 1.0     // Maximum damping - no oscillation
                });

                // Save original angular velocity and lock rotation
                entities.magnet.originalInertia = blockBody.inertia;
                Matter.Body.setInertia(blockBody, Infinity); // Prevent rotation while grabbed

                Matter.World.add(world, grabConstraint);
                entities.magnet.grabConstraint = grabConstraint;
                entities.magnet.grabbedBlock = blockKey;

                // Stiffen the cable when carrying a load
                cableConstraint.stiffness = LOADED_CABLE_STIFFNESS;
                cableConstraint.damping = LOADED_CABLE_DAMPING;
                break;
            }
        }
    } else if (!isEngaged && entities.magnet.grabConstraint) {
        // Magnet is OFF - release the block
        Matter.World.remove(world, entities.magnet.grabConstraint);

        // Restore block's ability to rotate
        const grabbedBlockKey = entities.magnet.grabbedBlock;
        if (grabbedBlockKey && entities[grabbedBlockKey]) {
            const blockBody = entities[grabbedBlockKey].body;
            if (entities.magnet.originalInertia) {
                Matter.Body.setInertia(blockBody, entities.magnet.originalInertia);
            }
        }

        entities.magnet.grabConstraint = null;
        entities.magnet.grabbedBlock = null;
        entities.magnet.originalInertia = null;

        // Restore cable to default (rope-like) behavior
        cableConstraint.stiffness = DEFAULT_CABLE_STIFFNESS;
        cableConstraint.damping = DEFAULT_CABLE_DAMPING;
    }

    // Update physics engine
    Matter.Engine.update(engine, time.delta);

    return entities;
};

// Reset function for game restart
export const resetPhysics = () => {
    previousMagnetToggle = false;
};

export default Physics;
