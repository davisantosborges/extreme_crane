import { Audio } from 'expo-av';
import { useCallback, useEffect, useRef, useState } from 'react';

// Audio settings
const MUSIC_VOLUME = 0.45;
const SFX_VOLUME = 0.6;

// Sound effect type definitions
type SoundEffectName = 'grab' | 'drop' | 'gameover';

interface AudioState {
    isPlaying: boolean;
    isMuted: boolean;
}

/**
 * Audio manager hook for the crane game
 * Handles background music and sound effects
 */
export function useGameAudio() {
    const musicRef = useRef<Audio.Sound | null>(null);
    const sfxRefs = useRef<Map<SoundEffectName, Audio.Sound>>(new Map());
    const [audioState, setAudioState] = useState<AudioState>({
        isPlaying: false,
        isMuted: false,
    });

    // Initialize audio on mount
    useEffect(() => {
        let isMounted = true;

        const initializeAudio = async () => {
            try {
                // Configure audio mode
                await Audio.setAudioModeAsync({
                    allowsRecordingIOS: false,
                    playsInSilentModeIOS: true,
                    staysActiveInBackground: false,
                    shouldDuckAndroid: true,
                });

                // Load background music
                const { sound: music } = await Audio.Sound.createAsync(
                    require('../assets/audio/background.mp3'),
                    {
                        isLooping: true,
                        volume: MUSIC_VOLUME,
                        shouldPlay: true,
                    }
                );

                if (isMounted) {
                    musicRef.current = music;
                    setAudioState(prev => ({ ...prev, isPlaying: true }));
                }

                // Preload sound effects
                const sfxFiles: Record<SoundEffectName, any> = {
                    grab: require('../assets/audio/grab.mp3'),
                    drop: require('../assets/audio/drop.mp3'),
                    gameover: require('../assets/audio/gameover.mp3'),
                };

                for (const [name, file] of Object.entries(sfxFiles)) {
                    const { sound } = await Audio.Sound.createAsync(file, {
                        volume: SFX_VOLUME,
                        shouldPlay: false,
                    });
                    if (isMounted) {
                        sfxRefs.current.set(name as SoundEffectName, sound);
                    }
                }
            } catch (error) {
                console.log('Error initializing audio:', error);
            }
        };

        initializeAudio();

        // Cleanup on unmount
        return () => {
            isMounted = false;
            musicRef.current?.unloadAsync();
            sfxRefs.current.forEach(sound => sound.unloadAsync());
            sfxRefs.current.clear();
        };
    }, []);

    // Toggle mute for music
    const toggleMute = useCallback(async () => {
        if (musicRef.current) {
            const newMuted = !audioState.isMuted;
            await musicRef.current.setVolumeAsync(newMuted ? 0 : MUSIC_VOLUME);
            setAudioState(prev => ({ ...prev, isMuted: newMuted }));
        }
    }, [audioState.isMuted]);

    // Pause background music
    const pauseMusic = useCallback(async () => {
        if (musicRef.current && audioState.isPlaying) {
            await musicRef.current.pauseAsync();
            setAudioState(prev => ({ ...prev, isPlaying: false }));
        }
    }, [audioState.isPlaying]);

    // Resume background music
    const resumeMusic = useCallback(async () => {
        if (musicRef.current && !audioState.isPlaying) {
            await musicRef.current.playAsync();
            setAudioState(prev => ({ ...prev, isPlaying: true }));
        }
    }, [audioState.isPlaying]);

    // Play a sound effect
    const playSfx = useCallback(async (name: SoundEffectName) => {
        const sound = sfxRefs.current.get(name);
        if (sound) {
            try {
                // Reset to start and play
                await sound.setPositionAsync(0);
                await sound.playAsync();
            } catch (error) {
                console.log(`Error playing ${name} sfx:`, error);
            }
        }
    }, []);

    // Convenience methods for specific sounds
    const playGrab = useCallback(() => playSfx('grab'), [playSfx]);
    const playDrop = useCallback(() => playSfx('drop'), [playSfx]);
    const playGameOver = useCallback(() => playSfx('gameover'), [playSfx]);

    return {
        // State
        isPlaying: audioState.isPlaying,
        isMuted: audioState.isMuted,
        // Music controls
        toggleMute,
        pauseMusic,
        resumeMusic,
        // Sound effect controls
        playSfx,
        playGrab,
        playDrop,
        playGameOver,
    };
}

// Legacy hook for backward compatibility
export function useBackgroundMusic() {
    const { isPlaying, isMuted, toggleMute, pauseMusic, resumeMusic } = useGameAudio();
    return {
        isPlaying,
        isMuted,
        toggleMute,
        pause: pauseMusic,
        resume: resumeMusic,
    };
}
