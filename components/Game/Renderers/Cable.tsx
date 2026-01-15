import React from "react";
import { Dimensions, View } from "react-native";
import Svg, { Defs, Line, LinearGradient, Stop } from "react-native-svg";

const { width, height } = Dimensions.get("window");

// Spreader cable configuration
const JUNCTION_OFFSET_Y = 30; // Junction point above magnet center
const SPREADER_WIDTH = 25;   // Left/right cable offset from center

const CableRenderer = (props: any) => {
    // anchor is the physics body that moves with the crane
    // body is the magnet body that swings below
    const { anchor, body } = props;

    // Read LIVE positions from physics bodies
    const anchorX = anchor.position.x;
    const anchorY = anchor.position.y;
    const magnetX = body.position.x;
    const magnetY = body.position.y;

    // Junction point - where main cable meets spreader cables
    const junctionX = magnetX;
    const junctionY = magnetY - JUNCTION_OFFSET_Y;

    // Magnet attachment points (left, center, right)
    const magnetTop = magnetY - 15; // Top of magnet (magnet is 30px tall)
    const attachLeft = { x: magnetX - SPREADER_WIDTH, y: magnetTop };
    const attachCenter = { x: magnetX, y: magnetTop };
    const attachRight = { x: magnetX + SPREADER_WIDTH, y: magnetTop };

    // Helper to render a cable segment with glow
    const renderCableSegment = (
        x1: number, y1: number,
        x2: number, y2: number,
        key: string,
        isMain: boolean = false
    ) => (
        <React.Fragment key={key}>
            {/* Glow layer */}
            <Line
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke="rgba(0, 236, 255, 0.2)"
                strokeWidth={isMain ? 10 : 6}
            />
            {/* Main cable */}
            <Line
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke="#444"
                strokeWidth={isMain ? 4 : 2}
            />
            {/* Highlight */}
            <Line
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke="#00ecff"
                strokeWidth={isMain ? 2 : 1}
            />
        </React.Fragment>
    );

    return (
        <View style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: width,
            height: height,
            pointerEvents: "none",
        }}>
            <Svg width={width} height={height}>
                <Defs>
                    <LinearGradient id="cableGlow" x1="0" y1="0" x2="1" y2="0">
                        <Stop offset="0" stopColor="#00ecff" stopOpacity="0.3" />
                        <Stop offset="0.5" stopColor="#00ecff" stopOpacity="0.8" />
                        <Stop offset="1" stopColor="#00ecff" stopOpacity="0.3" />
                    </LinearGradient>
                </Defs>

                {/* Main cable: Anchor to Junction */}
                {renderCableSegment(anchorX, anchorY, junctionX, junctionY, "main-cable", true)}

                {/* Spreader cables: Junction to Magnet attachment points */}
                {renderCableSegment(junctionX, junctionY, attachLeft.x, attachLeft.y, "spreader-left")}
                {renderCableSegment(junctionX, junctionY, attachCenter.x, attachCenter.y, "spreader-center")}
                {renderCableSegment(junctionX, junctionY, attachRight.x, attachRight.y, "spreader-right")}
            </Svg>
        </View>
    );
};

export default CableRenderer;

