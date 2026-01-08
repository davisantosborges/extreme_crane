import React from "react";
import { View } from "react-native";

const BlockRenderer = (props: any) => {
    const width = props.body.bounds.max.x - props.body.bounds.min.x;
    const height = props.body.bounds.max.y - props.body.bounds.min.y;
    const x = props.body.position.x - width / 2;
    const y = props.body.position.y - height / 2;
    const angle = props.body.angle;

    return (
        <View style={{
            position: "absolute",
            left: x,
            top: y,
            width: width,
            height: height,
            backgroundColor: props.color || "#ff00ff",
            borderWidth: 2,
            borderColor: "#fff",
            borderRadius: 4,
            transform: [{ rotate: `${angle}rad` }]
        }} />
    );
};

export default BlockRenderer;
