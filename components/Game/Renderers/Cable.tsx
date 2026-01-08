import React from "react";
import { Dimensions, View } from "react-native";
import Svg, { Defs, Line, LinearGradient, Stop } from "react-native-svg";

const { width, height } = Dimensions.get("window");

const CableRenderer = (props: any) => {
    // anchor is the physics body that moves with the crane
    // body is the magnet body that swings below
    const { anchor, body } = props;

    // Read LIVE positions from physics bodies
    const anchorX = anchor.position.x;
    const anchorY = anchor.position.y;
    const magnetX = body.position.x;
    const magnetY = body.position.y;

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
                {/* Glow layer */}
                <Line
                    x1={anchorX}
                    y1={anchorY}
                    x2={magnetX}
                    y2={magnetY}
                    stroke="rgba(0, 236, 255, 0.2)"
                    strokeWidth="10"
                />
                {/* Main cable */}
                <Line
                    x1={anchorX}
                    y1={anchorY}
                    x2={magnetX}
                    y2={magnetY}
                    stroke="#444"
                    strokeWidth="4"
                />
                {/* Highlight */}
                <Line
                    x1={anchorX}
                    y1={anchorY}
                    x2={magnetX}
                    y2={magnetY}
                    stroke="#00ecff"
                    strokeWidth="2"
                />
            </Svg>
        </View>
    );
};

export default CableRenderer;
