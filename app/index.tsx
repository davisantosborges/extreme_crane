import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Grab } from "lucide-react-native";
import React, { useRef, useState } from "react";
import { Dimensions, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { GameEngine } from "react-native-game-engine";
import { restart } from "../components/Game/Entities";
import GameLogic from "../components/Game/GameLogic";
import Physics from "../components/Game/Physics";

const { width, height } = Dimensions.get("window");

export default function App() {
    const [running, setRunning] = useState(true);
    const [score, setScore] = useState(0);
    const gameEngine = useRef<any>(null);

    const [controls, setControls] = useState({
        moveLeft: false,
        moveRight: false,
        moveUp: false,
        moveDown: false,
        clawClosed: false,
    });

    const onEvent = (e: any) => {
        if (e.type === "game_over") {
            setRunning(false);
        }
        if (e.type === "score_update") {
            setScore((prev: number) => Math.max(prev, e.altitude));
        }
    };

    const handleControl = (key: string, value: boolean) => {
        setControls(prev => ({ ...prev, [key]: value }));
        if (gameEngine.current) {
            gameEngine.current.dispatch({ type: "control_update", key, value });
        }
    };


    return (
        <View style={styles.container}>
            <StatusBar hidden={true} />
            <View style={styles.bg}>
                <Text style={styles.scoreText}>Altitude: {score}m</Text>
            </View>

            <GameEngine
                ref={gameEngine}
                style={styles.gameContainer}
                systems={[Physics, GameLogic]}
                entities={restart()}
                running={running}
                onEvent={onEvent}
            />

            {!running && (
                <TouchableOpacity style={styles.fullScreen} onPress={() => {
                    setRunning(true);
                    setScore(0);
                    gameEngine.current.swap(restart());
                }}>
                    <View style={styles.gameOverContainer}>
                        <Text style={styles.gameOverText}>GAME OVER</Text>
                        <Text style={styles.restartText}>Tap to Restart</Text>
                    </View>
                </TouchableOpacity>
            )}

            {/* Controls Overlay */}
            <View style={styles.controlsContainer}>
                <View style={styles.dpad}>
                    <View style={styles.row}>
                        <TouchableOpacity
                            activeOpacity={0.7}
                            onPressIn={() => handleControl("moveUp", true)}
                            onPressOut={() => handleControl("moveUp", false)}
                            style={styles.btn}
                        >
                            <ArrowUp color="#00ecff" size={32} />
                        </TouchableOpacity>
                    </View>
                    <View style={styles.row}>
                        <TouchableOpacity
                            activeOpacity={0.7}
                            onPressIn={() => handleControl("moveLeft", true)}
                            onPressOut={() => handleControl("moveLeft", false)}
                            style={styles.btn}
                        >
                            <ArrowLeft color="#00ecff" size={32} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            activeOpacity={0.7}
                            onPressIn={() => handleControl("moveDown", true)}
                            onPressOut={() => handleControl("moveDown", false)}
                            style={styles.btn}
                        >
                            <ArrowDown color="#00ecff" size={32} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            activeOpacity={0.7}
                            onPressIn={() => handleControl("moveRight", true)}
                            onPressOut={() => handleControl("moveRight", false)}
                            style={styles.btn}
                        >
                            <ArrowRight color="#00ecff" size={32} />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.actionContainer}>
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => {
                            // Send a quick pulse for toggle detection
                            if (gameEngine.current) {
                                gameEngine.current.dispatch({ type: "control_update", key: "magnetToggle", value: true });
                                // Reset after a brief moment
                                setTimeout(() => {
                                    gameEngine.current.dispatch({ type: "control_update", key: "magnetToggle", value: false });
                                }, 50);
                            }
                        }}
                        style={[styles.btn, styles.clawBtn]}
                    >
                        <Grab color="#ff3366" size={48} />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0a0a0a",
    },
    gameContainer: {
        flex: 1,
    },
    bg: {
        paddingTop: 50,
        paddingHorizontal: 20,
        position: "absolute",
        top: 0,
        width,
        zIndex: 1,
        alignItems: "center"
    },
    scoreText: {
        color: "#00ecff",
        fontSize: 24,
        fontWeight: "bold",
        textShadowColor: "rgba(0, 236, 255, 0.5)",
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 10,
    },
    controlsContainer: {
        position: "absolute",
        bottom: 20,
        width: "100%",
        flexDirection: "row",
        justifyContent: "space-around",
        paddingHorizontal: 10,
        zIndex: 10,
    },
    dpad: {
        flexDirection: "column",
        alignItems: "center",
    },
    row: {
        flexDirection: "row",
    },
    btn: {
        backgroundColor: "rgba(0, 236, 255, 0.1)",
        padding: 15,
        borderRadius: 50,
        margin: 5,
        borderWidth: 2,
        borderColor: "rgba(0, 236, 255, 0.3)",
        alignItems: "center",
        justifyContent: "center",
    },
    clawBtn: {
        padding: 25,
        backgroundColor: "rgba(0, 236, 255, 0.2)",
    },
    actionContainer: {
        justifyContent: "center",
    },
    fullScreen: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.8)",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 20,
    },
    gameOverContainer: {
        alignItems: "center",
    },
    gameOverText: {
        color: "#ff006e",
        fontSize: 48,
        fontWeight: "bold",
        marginBottom: 20,
    },
    restartText: {
        color: "#00ecff",
        fontSize: 24,
    }
});
