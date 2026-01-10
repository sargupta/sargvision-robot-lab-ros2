
import { RobotMood } from '../types/emotion';

export interface VitalityState {
    energy: number;   // 0-100 (Battery equivalent)
    health: number;   // 0-100 (Physical integrity)
    comfort: number;  // 0-100 (Temperature/Environmental comfort)
    isSick: boolean;
    isSleeping: boolean;
}

export class BiologicalEngine {
    private state: VitalityState = {
        energy: 100,
        health: 100,
        comfort: 100,
        isSick: false,
        isSleeping: false
    };

    private readonly ENERGY_DECAY = 0.05; // per second
    private readonly RECHARGE_RATE = 2.0; // per second
    private readonly SICKNESS_THRESHOLD = 30; // Health below this risks sickness
    private readonly SLEEP_THRESHOLD = 10; // Forced sleep below this energy

    // Returns current state for React
    get snapshot(): VitalityState {
        return { ...this.state };
    }

    // Main tick loop
    update(deltaTime: number, isCharging: boolean, stressLevel: number) {
        // 1. Manage Energy
        if (isCharging) {
            this.state.energy = Math.min(100, this.state.energy + (this.RECHARGE_RATE * deltaTime));
            if (this.state.energy > 90) this.state.isSleeping = false; // Wake up
        } else {
            this.state.energy = Math.max(0, this.state.energy - (this.ENERGY_DECAY * deltaTime));
        }

        // 2. Manage Health (degrades with high stress/collisions)
        if (stressLevel > 50) {
            this.state.health = Math.max(0, this.state.health - (0.5 * deltaTime));
        } else {
            // Natural healing
            this.state.health = Math.min(100, this.state.health + (0.1 * deltaTime));
        }

        // 3. Sickness System (Probabilistic entry)
        if (!this.state.isSick) {
            if (this.state.health < this.SICKNESS_THRESHOLD) {
                // 1% chance per second to get sick if health is low
                if (Math.random() < 0.01 * deltaTime) {
                    this.state.isSick = true;
                    console.log('[BioEngine] Robot has fallen ill due to low health.');
                }
            }
        } else {
            // Recovery logic
            if (this.state.health > 80 && this.state.energy > 80) {
                if (Math.random() < 0.1 * deltaTime) {
                    this.state.isSick = false;
                    console.log('[BioEngine] Robot recovered!');
                }
            }
        }

        // 4. Forced Sleep
        if (this.state.energy < this.SLEEP_THRESHOLD && !this.state.isSleeping) {
            this.state.isSleeping = true;
            console.log('[BioEngine] Energy critical. Entering sleep mode.');
        }
    }

    // Interaction handlers
    feed() {
        this.state.energy = Math.min(100, this.state.energy + 20);
        this.state.health = Math.min(100, this.state.health + 5);
    }

    heal() {
        this.state.health = Math.min(100, this.state.health + 20);
        this.state.comfort = Math.min(100, this.state.comfort + 10);
    }

    // Get mood overrides based on biological state
    getMoodOverride(): RobotMood | null {
        if (this.state.isSleeping) return 'neutral'; // Should technically be 'sleeping' but mapped to neutral for now
        if (this.state.isSick) return 'dizzy'; // Mapped to dizzy for visual
        if (this.state.energy < 20) return 'bored'; // Tired/Sluggish
        return null;
    }
}
