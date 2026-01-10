/**
 * Emotion System Type Definitions
 * Inspired by EMO AI Robot's 1000+ expression system
 */

/**
 * Core emotion states for the robot
 * Each emotion has distinct visual and behavioral characteristics
 */
// Core emotion states for the robot
export type RobotMood =
    | 'happy'       // Task completed, user praise, positive feedback
    | 'focused'     // Actively navigating, working on task, processing
    | 'alert'       // Collision detected, emergency, sudden obstacle
    | 'confused'    // Path blocked, unclear command, lost
    | 'frustrated'  // Repeated failures, timeout, stuck
    | 'bored'       // Idle state, no tasks, awaiting interaction
    | 'neutral'     // Default calm state
    | 'dizzy'       // Sickness, disorientation, shaking
    | 'sleeping'    // Low energy, charging, deep idle
    | 'processing'; // Voice/AI active thought process

// Events that trigger emotion transitions
export interface EmotionTrigger {
    type:
    | 'task_complete'    // Successfully reached goal
    | 'collision'        // Hit an obstacle
    | 'stuck'            // Path blocked, can't proceed
    | 'idle'             // No activity for extended period
    | 'voice_active'     // User is speaking
    | 'praise'           // Positive user feedback
    | 'user_praise'      // Explicit user praise (mapped)
    | 'navigation_start' // Beginning autonomous navigation
    | 'failure'          // Task failed or aborted
    | 'help_request';    // Robot needs assistance
    intensity: number;     // 0-100: How strongly this affects mood
    timestamp: number;     // When the trigger occurred
}

export interface FaceParams {
    eyeSymbol: string;           // Unicode character or SVG path ID
    eyeColor: string;            // Tailwind color class (e.g., 'emerald-400')
    animation: AnimationType;    // CSS animation to apply
    glowIntensity: number;       // 0-1: Strength of box-shadow glow
}

// Available animation types for face expressions
export type AnimationType =
    | 'bounce'    // Happy, celebratory motion
    | 'shake'     // Frustrated, annoyed motion
    | 'pulse'     // Alert, attention-grabbing
    | 'sway'      // Confused, uncertain motion
    | 'spin'      // Dizzy, processing
    | 'shiver'    // Sick, cold, scared
    | 'heartbeat' // Love, affection
    | 'tantrum'   // Extreme frustration
    | 'none';     // Static display

/**
 * Robot personality configuration
 * Allows users to customize behavioral characteristics
 */
export interface PersonalityProfile {
    name: string;              // Display name (e.g., "Professional", "Enthusiastic")
    expressiveness: number;    // 0-1: How intensely emotions are displayed
    patience: number;          // 0-1: Threshold before frustration triggers
    chattiness: number;        // 0-1: Frequency of proactive speech/interaction
    formality: number;         // 0-1: Casual (0) vs. Professional (1) tone
}

/**
 * Preset personality profiles
 */
export const PERSONALITY_PRESETS: Record<string, PersonalityProfile> = {
    professional: {
        name: 'Professional',
        expressiveness: 0.3,
        patience: 0.9,
        chattiness: 0.2,
        formality: 0.9
    },
    balanced: {
        name: 'Balanced',
        expressiveness: 0.6,
        patience: 0.6,
        chattiness: 0.5,
        formality: 0.5
    },
    enthusiastic: {
        name: 'Enthusiastic',
        expressiveness: 1.0,
        patience: 0.4,
        chattiness: 0.9,
        formality: 0.2
    }
};

/**
 * Internal state for emotion history tracking
 * Used for debugging and behavior analysis
 */
export interface EmotionEvent {
    mood: RobotMood;
    intensity: number;
    trigger: EmotionTrigger;
    timestamp: number;
}

/**
 * Configuration for emotion decay behavior
 */
export interface EmotionConfig {
    decayRate: number;              // Points per second intensity decreases
    transitionCooldownFrames: number; // Minimum frames between forced transitions
    idleThresholdSeconds: number;   // Time before 'bored' triggers
    frustrationThreshold: number;   // Consecutive failures before 'frustrated'
}

/**
 * Default emotion system configuration
 */
export const DEFAULT_EMOTION_CONFIG: EmotionConfig = {
    decayRate: 2.0,                // 2 intensity points per second
    transitionCooldownFrames: 60,  // 1 second at 60 FPS
    idleThresholdSeconds: 120,     // 2 minutes
    frustrationThreshold: 3        // 3 consecutive failures
};
