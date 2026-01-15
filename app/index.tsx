import { Magnet, Volume2, VolumeOff } from "lucide-react-native";
import React, { useRef, useState } from "react";
import { Dimensions, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { GameEngine } from "react-native-game-engine";
import { restart } from "../components/Game/Entities";
import GameLogic from "../components/Game/GameLogic";
import Physics from "../components/Game/Physics";
import { useGameAudio } from "../hooks/useBackgroundMusic";

const { width, height } = Dimensions.get("window");

// Control panel positioning - sits at bottom of screen
const CONTROL_PANEL_HEIGHT = 140;

export default function App() {
    const [running, setRunning] = useState(true);
    const [score, setScore] = useState(0);
    const [magnetEngaged, setMagnetEngaged] = useState(false);
    const gameEngine = useRef<any>(null);

    // Audio - background music and sound effects
    const { isMuted, toggleMute, playGrab, playDrop, playGameOver } = useGameAudio();

    const onEvent = (e: any) => {
        if (e.type === "game_over") {
            setRunning(false);
            playGameOver();
        }
        if (e.type === "score_update") {
            setScore((prev: number) => Math.max(prev, e.altitude));
        }
        if (e.type === "block_grabbed") {
            playGrab();
        }
        if (e.type === "block_dropped") {
            playDrop();
        }
    };

    const handleControl = (key: string, value: boolean) => {
        if (gameEngine.current) {
            gameEngine.current.dispatch({ type: "control_update", key, value });
        }
    };

    const toggleMagnet = () => {
        setMagnetEngaged(prev => !prev);
        if (gameEngine.current) {
            gameEngine.current.dispatch({ type: "control_update", key: "magnetToggle", value: true });
            setTimeout(() => {
                gameEngine.current.dispatch({ type: "control_update", key: "magnetToggle", value: false });
            }, 50);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar hidden={true} />
            <View style={styles.bg}>
                <Text style={styles.scoreText}>Altitude: {score}m</Text>
                <TouchableOpacity style={styles.muteButton} onPress={toggleMute}>
                    {isMuted ? (
                        <VolumeOff color="#00ecff" size={24} />
                    ) : (
                        <Volume2 color="#00ecff" size={24} />
                    )}
                </TouchableOpacity>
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
                    setMagnetEngaged(false);
                    gameEngine.current.swap(restart());
                }}>
                    <View style={styles.gameOverContainer}>
                        <Text style={styles.gameOverText}>GAME OVER</Text>
                        <Text style={styles.restartText}>Tap to Restart</Text>
                    </View>
                </TouchableOpacity>
            )}

            {/* Control Panel - Positioned above floor */}
            <View style={styles.controlPanel}>
                {/* Panel Header */}
                <View style={styles.panelHeader}>
                    <Text style={styles.panelTitle}>CRANE CONTROL</Text>
                </View>

                <View style={styles.controlsRow}>
                    {/* Left: Vertical Cable Lever (Up/Down) */}
                    <View style={styles.leverContainer}>
                        <Text style={styles.leverLabel}>CABLE</Text>
                        <View style={styles.verticalLeverTrack}>
                            <TouchableOpacity
                                activeOpacity={0.7}
                                onPressIn={() => handleControl("moveUp", true)}
                                onPressOut={() => handleControl("moveUp", false)}
                                style={styles.leverButton}
                            >
                                <Text style={styles.leverArrow}>▲</Text>
                                <Text style={styles.leverText}>RETRACT</Text>
                            </TouchableOpacity>
                            <View style={styles.leverDivider} />
                            <TouchableOpacity
                                activeOpacity={0.7}
                                onPressIn={() => handleControl("moveDown", true)}
                                onPressOut={() => handleControl("moveDown", false)}
                                style={styles.leverButton}
                            >
                                <Text style={styles.leverText}>EXTEND</Text>
                                <Text style={styles.leverArrow}>▼</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Center: Magnet Toggle Button */}
                    <View style={styles.magnetContainer}>
                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={toggleMagnet}
                            style={[
                                styles.magnetButton,
                                magnetEngaged && styles.magnetButtonEngaged
                            ]}
                        >
                            <View style={[
                                styles.magnetGlow,
                                magnetEngaged && styles.magnetGlowActive
                            ]} />
                            <Magnet
                                color={magnetEngaged ? "#ff3366" : "#666"}
                                size={40}
                                strokeWidth={2.5}
                            />
                        </TouchableOpacity>
                        <Text style={[
                            styles.magnetLabel,
                            magnetEngaged && styles.magnetLabelActive
                        ]}>
                            {magnetEngaged ? "ENGAGED" : "OFF"}
                        </Text>
                    </View>

                    {/* Right: Horizontal Trolley Lever (Left/Right) */}
                    <View style={styles.leverContainer}>
                        <Text style={styles.leverLabel}>TROLLEY</Text>
                        <View style={styles.horizontalLeverTrack}>
                            <TouchableOpacity
                                activeOpacity={0.7}
                                onPressIn={() => handleControl("moveLeft", true)}
                                onPressOut={() => handleControl("moveLeft", false)}
                                style={styles.leverButtonHorizontal}
                            >
                                <Text style={styles.leverArrow}>◄</Text>
                            </TouchableOpacity>
                            <View style={styles.leverDividerHorizontal} />
                            <TouchableOpacity
                                activeOpacity={0.7}
                                onPressIn={() => handleControl("moveRight", true)}
                                onPressOut={() => handleControl("moveRight", false)}
                                style={styles.leverButtonHorizontal}
                            >
                                <Text style={styles.leverArrow}>►</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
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
    muteButton: {
        position: "absolute",
        right: 20,
        top: 50,
        padding: 8,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        borderRadius: 20,
        borderWidth: 1,
        borderColor: "rgba(0, 236, 255, 0.3)",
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
    },
    // Control Panel Styles
    controlPanel: {
        position: "absolute",
        bottom: 20, // Fixed at bottom of screen
        left: 10,
        right: 10,
        height: CONTROL_PANEL_HEIGHT,
        backgroundColor: "rgba(10, 20, 30, 0.95)",
        borderRadius: 12,
        borderWidth: 2,
        borderColor: "#00ecff",
        zIndex: 10,
        shadowColor: "#00ecff",
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 15,
    },
    panelHeader: {
        alignItems: "center",
        paddingVertical: 4,
        borderBottomWidth: 1,
        borderBottomColor: "rgba(0, 236, 255, 0.3)",
    },
    panelTitle: {
        color: "#00ecff",
        fontSize: 12,
        fontWeight: "bold",
        letterSpacing: 2,
    },
    controlsRow: {
        flex: 1,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 15,
        paddingVertical: 8,
    },
    // Lever Styles
    leverContainer: {
        alignItems: "center",
        flex: 1,
    },
    leverLabel: {
        color: "#00ecff",
        fontSize: 10,
        fontWeight: "bold",
        marginBottom: 4,
        letterSpacing: 1,
    },
    verticalLeverTrack: {
        width: 70,
        height: 80,
        backgroundColor: "rgba(0, 236, 255, 0.1)",
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "rgba(0, 236, 255, 0.4)",
        overflow: "hidden",
    },
    leverButton: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 4,
    },
    leverDivider: {
        height: 1,
        backgroundColor: "rgba(0, 236, 255, 0.3)",
    },
    leverArrow: {
        color: "#00ecff",
        fontSize: 16,
        fontWeight: "bold",
    },
    leverText: {
        color: "#00ecff",
        fontSize: 8,
        fontWeight: "bold",
        opacity: 0.7,
    },
    horizontalLeverTrack: {
        width: 100,
        height: 50,
        backgroundColor: "rgba(0, 236, 255, 0.1)",
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "rgba(0, 236, 255, 0.4)",
        flexDirection: "row",
        overflow: "hidden",
    },
    leverButtonHorizontal: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    leverDividerHorizontal: {
        width: 1,
        backgroundColor: "rgba(0, 236, 255, 0.3)",
    },
    // Magnet Button Styles
    magnetContainer: {
        alignItems: "center",
        flex: 1,
    },
    magnetButton: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: "rgba(40, 40, 40, 0.9)",
        borderWidth: 3,
        borderColor: "#444",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
    },
    magnetButtonEngaged: {
        borderColor: "#ff3366",
        backgroundColor: "rgba(255, 51, 102, 0.2)",
    },
    magnetGlow: {
        position: "absolute",
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: "transparent",
    },
    magnetGlowActive: {
        backgroundColor: "rgba(255, 51, 102, 0.3)",
        shadowColor: "#ff3366",
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 20,
    },
    magnetLabel: {
        color: "#666",
        fontSize: 10,
        fontWeight: "bold",
        marginTop: 4,
        letterSpacing: 1,
    },
    magnetLabelActive: {
        color: "#ff3366",
    },
});
