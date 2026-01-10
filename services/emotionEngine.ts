/**
 * Emotion Engine Service
 * State machine for robot emotions inspired by EMO AI Robot's expression system
 * 
 * Manages:
 * - Emotion state transitions with cooldown periods
 * - Intensity decay over time (prevents mood lock-in)
 * - Visual parameter generation for FaceEngine
 * - Personality-driven behavior modulation
 */

import {
    RobotMood,
    EmotionTrigger,
    FaceParams,
    PersonalityProfile,
    EmotionEvent,
    EmotionConfig,
    DEFAULT_EMOTION_CONFIG,
    PERSONALITY_PRESETS
} from '../types/emotion';

export class EmotionEngine {
    // Core state
    private _currentMood: RobotMood = 'neutral';
    private _moodIntensity: number = 0; // 0-100 scale
    private _transitionCooldown: number = 0;

    // Configuration
    private config: EmotionConfig;
    private personality: PersonalityProfile;

    // History tracking (for debugging and learning)
    private emotionHistory: EmotionEvent[] = [];
    private maxHistorySize: number = 100;

    constructor(
        config: EmotionConfig = DEFAULT_EMOTION_CONFIG,
        personality: PersonalityProfile = PERSONALITY_PRESETS.balanced
    ) {
        this.config = config;
        this.personality = personality;
    }

    /**
     * Public getters for current state
     */
    get currentMood(): RobotMood {
        return this._currentMood;
    }

    get moodIntensity(): number {
        return this._moodIntensity;
    }

    /**
     * Main update loop - call once per frame
     * Handles intensity decay and cooldown timers
     */
    update(deltaTime: number): void {
        // Decay cooldown timer
        if (this._transitionCooldown > 0) {
            this._transitionCooldown--;
        }

        // Decay mood intensity over time (prevents permanent mood states)
        if (this._moodIntensity > 0) {
            const decayAmount = this.config.decayRate * deltaTime;
            this._moodIntensity = Math.max(0, this._moodIntensity - decayAmount);

            // Return to neutral when intensity fully decayed
            if (this._moodIntensity === 0 && this._currentMood !== 'neutral') {
                this._currentMood = 'neutral';
            }
        }
    }

    /**
     * Trigger an emotion transition
     * Respects cooldown period to prevent rapid mood swings
     * Applies personality modulation to intensity
     */
    transitionTo(newMood: RobotMood, baseIntensity: number): void {
        // Check cooldown - prevents rapid mood switching (like EMO's hormonal decay)
        if (this._transitionCooldown > 0) {
            return;
        }

        // Apply personality expressiveness modifier
        const modulatedIntensity = Math.min(
            100,
            baseIntensity * this.personality.expressiveness
        );

        // Update state
        this._currentMood = newMood;
        this._moodIntensity = modulatedIntensity;
        this._transitionCooldown = this.config.transitionCooldownFrames;

        // Record in history
        this.recordEvent(newMood, modulatedIntensity, {
            type: 'navigation_start', // Default, will be overridden by specific triggers
            intensity: baseIntensity,
            timestamp: Date.now()
        });
    }

    /**
     * Process a specific trigger event
     * Maps trigger types to appropriate moods
     */
    onTrigger(trigger: EmotionTrigger): void {
        const moodMap: Record<EmotionTrigger['type'], { mood: RobotMood; intensity: number }> = {
            task_complete: { mood: 'happy', intensity: 80 },
            collision: { mood: 'alert', intensity: 100 },
            stuck: { mood: 'confused', intensity: 60 },
            idle: { mood: 'bored', intensity: 40 },
            voice_active: { mood: 'processing', intensity: 50 },
            praise: { mood: 'happy', intensity: 70 },
            user_praise: { mood: 'happy', intensity: 90 }, // Higher intensity for touch praise
            navigation_start: { mood: 'focused', intensity: 60 },
            failure: { mood: 'frustrated', intensity: 70 },
            help_request: { mood: 'confused', intensity: 80 }
        };

        const mapping = moodMap[trigger.type];
        if (mapping) {
            this.transitionTo(mapping.mood, trigger.intensity || mapping.intensity);
            this.recordEvent(mapping.mood, mapping.intensity, trigger);
        }
    }

    /**
     * Get visual parameters for current mood
     * Used by FaceEngine to render appropriate expression
     */
    getMoodVisualization(): FaceParams {
        // Base visualization for each mood
        const visualizations: Record<RobotMood, FaceParams> = {
            happy: {
                eyeSymbol: '♥',
                eyeColor: 'emerald-400',
                animation: 'bounce',
                glowIntensity: 0.8
            },
            focused: {
                eyeSymbol: '→',
                eyeColor: 'amber-500',
                animation: 'none',
                glowIntensity: 0.5
            },
            alert: {
                eyeSymbol: '!',
                eyeColor: 'rose-500',
                animation: 'pulse',
                glowIntensity: 1.0
            },
            confused: {
                eyeSymbol: '？',
                eyeColor: 'purple-400',
                animation: 'sway',
                glowIntensity: 0.6
            },
            frustrated: {
                eyeSymbol: '╬',
                eyeColor: 'orange-600',
                animation: 'shake',
                glowIntensity: 0.9
            },
            bored: {
                eyeSymbol: '...',
                eyeColor: 'gray-400',
                animation: 'none',
                glowIntensity: 0.2
            },
            neutral: {
                eyeSymbol: '●',
                eyeColor: 'slate-300',
                animation: 'none',
                glowIntensity: 0.3
            },
            dizzy: {
                eyeSymbol: '@_@',
                eyeColor: 'pink-400',
                animation: 'spin',
                glowIntensity: 0.7
            },
            sleeping: {
                eyeSymbol: '—',
                eyeColor: 'indigo-400',
                animation: 'none',
                glowIntensity: 0.1
            },
            processing: {
                eyeSymbol: '○',
                eyeColor: 'cyan-400',
                animation: 'pulse',
                glowIntensity: 0.6
            }
        };

        const baseParams = visualizations[this._currentMood];

        // Modulate glow intensity by current mood intensity
        return {
            ...baseParams,
            glowIntensity: baseParams.glowIntensity * (this._moodIntensity / 100)
        };
    }

    /**
     * Update personality profile
     * Affects how intensely emotions are expressed
     */
    setPersonality(profile: PersonalityProfile): void {
        this.personality = profile;
    }

    /**
     * Get current personality settings
     */
    getPersonality(): PersonalityProfile {
        return this.personality;
    }

    /**
     * Check if robot should express frustration
     * Based on personality patience level
     */
    shouldShowFrustration(failureCount: number): boolean {
        const threshold = this.config.frustrationThreshold * this.personality.patience;
        return failureCount >= threshold;
    }

    /**
     * Check if robot should initiate proactive behavior
     * Based on personality chattiness level
     */
    shouldInitiateInteraction(timeSinceLastInteraction: number): boolean {
        const baseThreshold = 300; // 5 minutes in seconds
        const threshold = baseThreshold * (1 - this.personality.chattiness);
        return timeSinceLastInteraction > threshold;
    }

    /**
     * Record emotion event in history
     * Limited to maxHistorySize most recent events
     */
    private recordEvent(mood: RobotMood, intensity: number, trigger: EmotionTrigger): void {
        const event: EmotionEvent = {
            mood,
            intensity,
            trigger,
            timestamp: Date.now()
        };

        this.emotionHistory.push(event);

        // Maintain maximum history size
        if (this.emotionHistory.length > this.maxHistorySize) {
            this.emotionHistory.shift();
        }
    }

    /**
     * Get recent emotion history
     * Useful for debugging and behavior analysis
     */
    getHistory(count: number = 10): EmotionEvent[] {
        return this.emotionHistory.slice(-count);
    }

    /**
     * Reset emotion engine to neutral state
     */
    reset(): void {
        this._currentMood = 'neutral';
        this._moodIntensity = 0;
        this._transitionCooldown = 0;
    }

    /**
     * Get detailed state for debugging
     */
    getDebugInfo(): {
        currentMood: RobotMood;
        intensity: number;
        cooldown: number;
        personality: string;
        recentHistory: EmotionEvent[];
    } {
        return {
            currentMood: this._currentMood,
            intensity: this._moodIntensity,
            cooldown: this._transitionCooldown,
            personality: this.personality.name,
            recentHistory: this.getHistory(5)
        };
    }
}
