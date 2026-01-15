import Matter from "matter-js";
import { Dimensions } from "react-native";
import CableRenderer from "./Renderers/Cable";
import FloorRenderer from "./Renderers/Floor";
import MagnetRenderer from "./Renderers/Magnet";

const { width, height } = Dimensions.get("window");

export const restart = () => {
    let engine = Matter.Engine.create({ enableSleeping: false });
    let world = engine.world;
    world.gravity.y = 0.6;

    // 1. Cable Anchor (FIXED at the top of the screen)
    const anchorX = width / 2;
    const anchorY = 0;
    let cableAnchor = Matter.Bodies.circle(anchorX, anchorY, 5, {
        isStatic: true,
        label: "CableAnchor"
    });

    // 2. Magnet Body - A simple rectangle that acts as electromagnet
    const magnetStartY = 200;
    let magnetBody = Matter.Bodies.rectangle(width / 2, magnetStartY, 60, 30, {
        label: "Magnet",
        friction: 1,
        frictionStatic: 2,
        density: 0.005 // Heavier to swing more realistically
    });

    // Lock magnet rotation - prevents tilting while suspended
    Matter.Body.setInertia(magnetBody, Infinity);

    // 3. Rope-like Cable - Uses LOWER stiffness for swaying effect
    // Stiffness < 1 allows stretching and bouncing like a rope
    let cableConstraint = Matter.Constraint.create({
        bodyA: cableAnchor,
        bodyB: magnetBody,
        stiffness: 0.02, // Low stiffness = rope-like behavior
        damping: 0.05, // Some damping to prevent infinite swinging
        length: magnetStartY - anchorY,
        render: { visible: false }
    });

    // 4. Floor - positioned well above the control panel
    // Larger offset = higher on screen
    const FLOOR_Y = height - 220;
    let floor = Matter.Bodies.rectangle(width / 2, FLOOR_Y, width, 30, {
        isStatic: true,
        label: "Floor",
        friction: 0.9
    });

    Matter.World.add(world, [
        cableAnchor,
        magnetBody,
        cableConstraint,
        floor
    ]);

    return {
        physics: { engine, world, cableConstraint, cableAnchor },
        cable: {
            anchor: cableAnchor,  // Pass the body so renderer reads live position
            body: magnetBody,
            renderer: CableRenderer
        },
        magnet: {
            body: magnetBody,
            isEngaged: false, // Toggle state for magnet
            grabbedBlock: null,
            grabConstraint: null,
            renderer: MagnetRenderer
        },
        floor: { body: floor, renderer: FloorRenderer },
        controls: {
            moveLeft: false,
            moveRight: false,
            moveUp: false,
            moveDown: false,
            magnetToggle: false, // Changed from clawClosed
        },
    };
};
