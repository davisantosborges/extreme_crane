import React from "react";
import { View } from "react-native";

const MagnetRenderer = (props: any) => {
    const { body, isEngaged } = props;

    // Magnet dimensions
    const magnetWidth = 60;
    const magnetHeight = 30;
    const x = body.position.x - magnetWidth / 2;
    const y = body.position.y - magnetHeight / 2;
    const rotation = body.angle;

    // Color changes based on magnet state
    const bodyColor = isEngaged ? "#ff3366" : "#666";
    const glowColor = isEngaged ? "rgba(255, 51, 102, 0.5)" : "rgba(0, 236, 255, 0.2)";
    const borderColor = isEngaged ? "#ff3366" : "#00ecff";

    return (
        <View style={{ position: "absolute" }}>
            {/* Glow effect when engaged */}
            {isEngaged && (
                <View style={{
                    position: "absolute",
                    left: x - 10,
                    top: y - 10,
                    width: magnetWidth + 20,
                    height: magnetHeight + 20,
                    borderRadius: 10,
                    backgroundColor: glowColor,
                    transform: [{ rotate: `${rotation}rad` }],
                }} />
            )}

            {/* Main Magnet Body */}
            <View style={{
                position: "absolute",
                left: x,
                top: y,
                width: magnetWidth,
                height: magnetHeight,
                backgroundColor: bodyColor,
                borderRadius: 6,
                borderWidth: 3,
                borderColor: borderColor,
                transform: [{ rotate: `${rotation}rad` }],
                // Add shadow for depth
                shadowColor: borderColor,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.8,
                shadowRadius: isEngaged ? 15 : 5,
            }}>
                {/* Magnet poles indicator */}
                <View style={{
                    position: "absolute",
                    left: 5,
                    top: 5,
                    bottom: 5,
                    width: 20,
                    backgroundColor: "#ff0000",
                    borderRadius: 3,
                }} />
                <View style={{
                    position: "absolute",
                    right: 5,
                    top: 5,
                    bottom: 5,
                    width: 20,
                    backgroundColor: "#0066ff",
                    borderRadius: 3,
                }} />
            </View>

            {/* Cable attachment point */}
            <View style={{
                position: "absolute",
                left: body.position.x - 6,
                top: y - 8,
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: "#444",
                borderWidth: 2,
                borderColor: "#00ecff",
            }} />
        </View>
    );
};

export default MagnetRenderer;
