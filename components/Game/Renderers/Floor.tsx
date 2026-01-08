import React from "react";
import { Dimensions, View } from "react-native";

const { width: screenWidth } = Dimensions.get("window");

// Drop zone dimensions (visual indicator)
const DROP_ZONE_WIDTH = 150;

const FloorRenderer = (props: any) => {
    const floorWidth = props.body.bounds.max.x - props.body.bounds.min.x;
    const floorHeight = props.body.bounds.max.y - props.body.bounds.min.y;
    const x = props.body.position.x - floorWidth / 2;
    const y = props.body.position.y - floorHeight / 2;

    // Drop zone is centered on the floor
    const dropZoneX = screenWidth / 2 - DROP_ZONE_WIDTH / 2;

    return (
        <View style={{ position: "absolute" }}>
            {/* Main Floor */}
            <View style={{
                position: "absolute",
                left: x,
                top: y,
                width: floorWidth,
                height: floorHeight,
                backgroundColor: "#1a1a1a",
                borderTopWidth: 4,
                borderColor: "#00ecff"
            }} />

            {/* Drop Zone Indicator - Glowing target area */}
            <View style={{
                position: "absolute",
                left: dropZoneX,
                top: y - 10, // Slightly above the floor
                width: DROP_ZONE_WIDTH,
                height: 10,
                backgroundColor: "rgba(0, 236, 255, 0.3)",
                borderWidth: 2,
                borderColor: "#00ecff",
                borderStyle: "dashed",
            }} />

            {/* Drop Zone Vertical Guides */}
            <View style={{
                position: "absolute",
                left: dropZoneX,
                top: y - 200,
                width: 2,
                height: 200,
                backgroundColor: "rgba(0, 236, 255, 0.15)",
            }} />
            <View style={{
                position: "absolute",
                left: dropZoneX + DROP_ZONE_WIDTH - 2,
                top: y - 200,
                width: 2,
                height: 200,
                backgroundColor: "rgba(0, 236, 255, 0.15)",
            }} />
        </View>
    );
};

export default FloorRenderer;
