import React from "react";
import { View } from "react-native";

const ClawRenderer = (props: any) => {
    const { body, fingerLeft, fingerRight, grabConstraint } = props;

    // Main claw body dimensions
    const bodyWidth = 80;
    const bodyHeight = 20;
    const bodyX = body.position.x - bodyWidth / 2;
    const bodyY = body.position.y - bodyHeight / 2;

    // Finger dimensions
    const fingerWidth = 15;
    const fingerHeight = 60;

    // Get finger positions
    const fLeftX = fingerLeft.position.x - fingerWidth / 2;
    const fLeftY = fingerLeft.position.y - fingerHeight / 2;
    const fLeftRot = fingerLeft.angle;

    const fRightX = fingerRight.position.x - fingerWidth / 2;
    const fRightY = fingerRight.position.y - fingerHeight / 2;
    const fRightRot = fingerRight.angle;

    // Color changes when grabbing
    const isGrabbing = !!grabConstraint;
    const fingerColor = isGrabbing ? "#00ff88" : "#555";
    const borderColor = isGrabbing ? "#00ff88" : "#00ecff";

    return (
        <View style={{ position: "absolute" }}>
            {/* Main Body - The horizontal bar of the claw */}
            <View style={{
                position: "absolute",
                left: bodyX,
                top: bodyY,
                width: bodyWidth,
                height: bodyHeight,
                backgroundColor: "#333",
                borderRadius: 4,
                borderWidth: 2,
                borderColor: borderColor,
            }} />

            {/* Cable attachment point indicator */}
            <View style={{
                position: "absolute",
                left: body.position.x - 5,
                top: bodyY - 5,
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: "#00ecff",
            }} />

            {/* Left Finger */}
            <View style={{
                position: "absolute",
                left: fLeftX,
                top: fLeftY,
                width: fingerWidth,
                height: fingerHeight,
                backgroundColor: fingerColor,
                borderRadius: 8,
                borderWidth: 2,
                borderColor: borderColor,
                transform: [{ rotate: `${fLeftRot}rad` }],
            }}>
                {/* Grip texture */}
                <View style={{
                    position: "absolute",
                    right: 0,
                    top: 10,
                    width: 4,
                    height: fingerHeight - 20,
                    backgroundColor: "rgba(0,0,0,0.3)",
                    borderRadius: 2,
                }} />
            </View>

            {/* Right Finger */}
            <View style={{
                position: "absolute",
                left: fRightX,
                top: fRightY,
                width: fingerWidth,
                height: fingerHeight,
                backgroundColor: fingerColor,
                borderRadius: 8,
                borderWidth: 2,
                borderColor: borderColor,
                transform: [{ rotate: `${fRightRot}rad` }],
            }}>
                {/* Grip texture */}
                <View style={{
                    position: "absolute",
                    left: 0,
                    top: 10,
                    width: 4,
                    height: fingerHeight - 20,
                    backgroundColor: "rgba(0,0,0,0.3)",
                    borderRadius: 2,
                }} />
            </View>
        </View>
    );
};

export default ClawRenderer;
