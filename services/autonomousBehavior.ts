
import { RobotMood } from '../types/emotion';

export type IdleAction = 'whistle' | 'look_around' | 'stretch' | 'clean_tyres' | 'none';

export class AutonomousBehavior {
    private lastInteractionTime: number = Date.now();
    private idleThreshold: number = 10000; // 10 seconds to consider idle
    private boredomThreshold: number = 30000; // 30 seconds to consider bored

    private currentAction: IdleAction = 'none';
    private actionTimer: number = 0;

    // Track interaction to reset idle timer
    notifyInteraction() {
        this.lastInteractionTime = Date.now();
        this.currentAction = 'none';
    }

    update(deltaTime: number): IdleAction {
        const now = Date.now();
        const timeSinceInteraction = now - this.lastInteractionTime;

        // If currently performing an action, maintain it until duration ends
        if (this.currentAction !== 'none') {
            this.actionTimer -= deltaTime;
            if (this.actionTimer <= 0) {
                this.currentAction = 'none';
            }
            return this.currentAction;
        }

        // Check for Boredom
        if (timeSinceInteraction > this.boredomThreshold) {
            // 0.5% chance per frame to trigger proactive behavior
            if (Math.random() < 0.005) {
                return this.triggerRandomAction();
            }
        }

        // Check for basic Idleness
        else if (timeSinceInteraction > this.idleThreshold) {
            // 0.2% chance per frame
            if (Math.random() < 0.002) {
                return this.triggerRandomAction();
            }
        }

        return 'none';
    }

    private triggerRandomAction(): IdleAction {
        const actions: IdleAction[] = ['whistle', 'look_around', 'stretch', 'clean_tyres'];
        const selected = actions[Math.floor(Math.random() * actions.length)];

        this.currentAction = selected;
        this.actionTimer = 3.0; // Actions last 3 seconds usually

        console.log(`[AutoBehavior] Triggering proactive action: ${selected}`);
        return selected;
    }
}
