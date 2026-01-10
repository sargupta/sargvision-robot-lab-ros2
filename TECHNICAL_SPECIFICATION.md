# Maître D' - AI Autonomous Waiter System
## Technical Specification & Commercial Prototype Blueprint

**Date:** January 10, 2026  
**Version:** 2.0 (Investor Prototype Pivot)  
**Status:** In Development  

> **Strategic Vision:**  
> Maître D' is not just a robot; it is a scalable **embodied AI platform** for the hospitality industry. This project aims to validate the technology stack—combining advanced ROS 2 robotics with LLM-based personality and cognition—in a high-fidelity Linux/Gazebo simulation environment. The ultimate goal is a physical prototype demonstration for investors, proving that distinct personality and proactive behavior can revolutionize service automation.

---

## Table of Contents
1. [Executive Summary](#1-executive-summary)
2. [System Architecture](#2-system-architecture)
3. [Hardware Specification](#3-hardware-specification)
4. [Software Architecture](#4-software-architecture)
5. [AI & Interaction Systems](#5-ai--interaction-systems)
6. [Personality & Emotion Engine](#6-personality--emotion-engine)
7. [Navigation & Autonomy](#7-navigation--autonomy)
8. [User Interaction Modalities](#8-user-interaction-modalities)
9. [Performance Requirements](#9-performance-requirements)
10. [Future Enhancement Roadmap](#10-future-enhancement-roadmap)

---

## 1. Executive Summary

Maître D' is an **AI-enabled autonomous waiter** designed to operate in dynamic restaurant environments. Unlike traditional delivery robots that are functional but "soul-less," Maître D' leverages a dual-brain architecture (Cognitive + Autonomic) to provide:

1.  **Emotional Intelligence:** A personality engine (inspired by EMO) that reacts to the environment (frustration when stuck, joy when praised).
2.  **Proactive Service:** Initiating interactions ("Would you like another drink?") rather than just executing commands.
3.  **Scalable Autonomy:** A ROS 2-native navigation stack built efficiently for low-cost hardware (ESP32/Raspberry Pi) but simulated first in high-fidelity environments.

This document serves as the technical blueprint for the **Minimum Viable Prototype (MVP)** to be tested in a Linux/Gazebo environment before physical build.

---

## 2. System Architecture

### 2.1 High-Level Architecture

```mermaid
graph TB
    subgraph "Frontend Layer (React + CSS3D)"
        UI[User Interface]
        VIZ[3D Visualization Engine]
        HUD[Telemetry HUD]
    end
    
    subgraph "AI Integration Layer"
        VOICE[Gemini Live Audio]
        VISION[Visual Processing]
        EMOTION[Emotion Engine]
    end
    
    subgraph "Autonomy Layer"
        NAV[Navigation Planner]
        TASK[Task Manager]
        STATE[State Machine]
    end
    
    subgraph "Simulation Layer"
        PHYSICS[Physics Engine]
        SCENE[Scene Manager]
        ROBOT[Robot Model]
    end
    
    UI --> VOICE
    UI --> VIZ
    VOICE --> EMOTION
    VOICE --> TASK
    EMOTION --> VIZ
    TASK --> NAV
    NAV --> PHYSICS
    PHYSICS --> ROBOT
    ROBOT --> VIZ
    SCENE --> PHYSICS
    VIZ --> HUD
```

### 2.2 Technology Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Frontend** | React | 19.x | UI Framework |
| **Language** | TypeScript | 5.x | Type Safety |
| **3D Rendering** | CSS3D | Native | Hardware-accelerated 3D |
| **AI - Voice** | Gemini 2.5 Flash | Native Audio | Real-time conversation |
| **AI - Vision** | Gemini 2.0 Pro | Multimodal | Visual understanding |
| **Build Tool** | Vite | 5.x | Development server |
| **State Management** | React Hooks | Native | Centralized state |

### 2.3 Design Principles (Inspired by EMO)

1. **Proactive Autonomy**: Robot initiates interactions, doesn't just respond
2. **Emotional Transparency**: Internal state visible through expressive face
3. **Failure as Feature**: Frustration/confusion are character traits, not bugs
4. **Layered Intelligence**: Reactive (immediate) + Deliberative (planned) behaviors
5. **Ambient Presence**: Continuous operation with sleep/wake cycles

---

## 3. Hardware Specification

### 3.1 Current Virtual Hardware (Simulation)

The Maître D' platform currently operates as a pure web simulation. This section defines the **virtual sensors and actuators** that would map to physical hardware in a real-world deployment.

#### 3.1.1 Computational Core
- **Simulated Platform**: ROS 2 Humble/Iron/Jazzy compatible
- **Processing Model**: Dual-thread architecture
  - **Thread 1**: Physics/Navigation (60 FPS)
  - **Thread 2**: AI/Voice processing (async)
- **Memory**: State maintained in React context (~2MB footprint)

#### 3.1.2 Sensor Suite (Virtual)

| Sensor Type | EMO Equivalent | Maître D' Implementation | Purpose |
|-------------|----------------|---------------------------|---------|
| **Vision** | 2MP Wide-Angle Camera | Scene Raycasting | Obstacle detection, visual localization |
| **Audio Input** | 4-Mic Array (TDOA) | WebRTC Microphone | Voice commands, sound source direction |
| **Proximity** | TOF Sensor (9.8in range) | Collision Radius (180px) | Edge detection, obstacle avoidance |
| **Inertial** | 6-Axis IMU | Velocity/Heading tracking | Motion state, collision detection |
| **Touch** | Capacitive Zones | Mouse/Touch events | Direct manipulation, UI interaction |

#### 3.1.3 Actuator Systems

| Actuator | Physical Equivalent | Simulation | Control Method |
|----------|-------------------|------------|----------------|
| **Differential Drive** | 2x Wheel Motors | CSS Transform (translate/rotate) | Potential field velocity commands |
| **Visual Display** | LCD Screen (Eyes) | SVG/CSS Animations | Emotion state machine output |
| **Accent Lighting** | RGB LEDs | CSS Box-shadow glow | User-configurable hex colors |
| **Audio Output** | Speaker | Web Audio API | Voice synthesis, sound effects |

### 3.2 Proposed Physical Hardware (Future)

For actual ROS 2 deployment on physical robot:

#### 3.2.1 Compute Platform (Recommended)
- **Primary MCU**: Raspberry Pi 4/5 (4GB+ RAM) or NVIDIA Jetson Nano
- **AI Accelerator**: Google Coral TPU USB or Jetson native GPU
- **Rationale**: Mirrors EMO's dual-processor architecture (ESP32 + AI Co-processor)

#### 3.2.2 Sensor Hardware
- **LiDAR**: RPLIDAR A1/A2 (360° 2D scanning) - Replaces virtual TOF
- **Camera**: Wide-angle USB camera (720p minimum) - Face detection, AR markers
- **Microphone Array**: ReSpeaker 4-Mic Array - Sound source localization (like EMO)
- **IMU**: MPU-6050 or BNO055 - Odometry fusion, tilt detection
- **Tactile**: Capacitive touch pads on torso - Pet interaction (EMO-inspired)

#### 3.2.3 Actuators
- **Motors**: Dynamixel XL-320 or equivalent smart servos
- **Display**: 2.8" TFT LCD (320x240) for face rendering
- **LED Strip**: WS2812B addressable RGB (accent lighting)

---

## 4. Software Architecture

### 4.1 Component Hierarchy

```
App.tsx (Root)
├── LiveVoiceAssistant.tsx (Gemini Audio Session)
├── AIAssistant.tsx (Technical Chat)
├── RobotView (3D Visualization)
│   ├── RobotModel (CSS3D Mesh)
│   ├── FaceEngine (Emotion Display)
│   ├── SceneObjects (Tables, Obstacles)
│   └── TelemetryOverlay (SVG HUD)
├── ControlPanel
│   ├── TaskQueue
│   ├── TelemetryDashboard
│   └── ManualControls
└── EmotionEngine (State Machine) [NEW]
```

### 4.2 State Management Architecture

#### 4.2.1 Core State Structure (TypeScript)

```typescript
interface RobotState {
  // Physical State
  position: { x: number; y: number; rotation: number };
  velocity: { linear: number; angular: number };
  battery: { level: number; charging: boolean };
  
  // Navigation State
  mode: 'manual' | 'autonomous' | 'voice-controlled';
  currentTask: ServiceTask | null;
  taskQueue: ServiceTask[];
  plannerStatus: 'idle' | 'planning' | 'executing' | 'blocked';
  
  // Interaction State
  mood: RobotMood; // NEW: Emotion engine
  voiceSessionActive: boolean;
  userAttention: boolean; // NEW: Is user interacting?
  
  // Customization
  accentColor: string;
  personality: PersonalityProfile; // NEW
}

// NEW: Emotion System (EMO-inspired)
type RobotMood = 
  | 'happy'      // Task completed, praised
  | 'focused'    // Navigating, working
  | 'alert'      // Obstacle detected
  | 'confused'   // Lost, stuck
  | 'processing' // Listening to voice
  | 'bored'      // Idle for extended period
  | 'frustrated' // Task failed, aborted
  | 'sleeping'   // Low power, idle
  | 'neutral';   // Default state
```

### 4.3 Key Services & Modules

#### 4.3.1 Navigation Service (`services/navigation.ts`)
- **Potential Field Planner**: Attractive + Repulsive force calculation
- **Path Smoothing**: Bezier curve generation for visual overlay
- **Collision Avoidance**: Real-time obstacle response
- **Goal Management**: Queue processing, task switching

#### 4.3.2 Emotion Engine (`services/emotionEngine.ts`) [NEW]
Inspired by EMO's 1000+ expression system:

```typescript
class EmotionEngine {
  private currentMood: RobotMood = 'neutral';
  private moodIntensity: number = 0; // 0-100
  private moodTransitionCooldown: number = 0;
  
  // Emotion Triggers (from various inputs)
  onTaskCompleted() { this.transitionTo('happy', 80); }
  onCollisionDetected() { this.transitionTo('alert', 100); }
  onUserPraise() { this.transitionTo('happy', 60); }
  onTaskFailed() { this.transitionTo('frustrated', 70); }
  onIdleTimeout() { this.transitionTo('bored', 40); }
  onVoiceActivation() { this.transitionTo('processing', 50); }
  
  // Smooth transitions (prevents instant mood swings)
  transitionTo(newMood: RobotMood, intensity: number) {
    if (this.moodTransitionCooldown > 0) return;
    this.currentMood = newMood;
    this.moodIntensity = intensity;
    this.moodTransitionCooldown = 30; // 30 frames cooldown
  }
  
  // Returns visual parameters for face rendering
  getMoodVisualization(): FaceParams {
    switch(this.currentMood) {
      case 'happy': return { eyes: '♥', color: 'emerald-400', animation: 'bounce' };
      case 'frustrated': return { eyes: '╬', color: 'rose-500', animation: 'shake' };
      case 'confused': return { eyes: '？', color: 'amber-400', animation: 'sway' };
      // ... (map all 9 moods)
    }
  }
}
```

#### 4.3.3 Gemini Integration Service (`services/geminiService.ts`)
**Current Implementation**:
- Model: `gemini-2.5-flash-native-audio-preview`
- Tool calling for task management
- Real-time audio streaming

**Proposed Enhancements**:
- **Vision Integration**: Add camera frame analysis for object recognition
- **Context Memory**: Maintain conversation history for personality continuity
- **Emotion Modulation**: Adjust TTS voice parameters based on `currentMood`

---

## 5. AI & Interaction Systems

### 5.1 Multi-Modal AI Architecture

#### 5.1.1 Voice Interface (Gemini Live API)

**Current Tool Set**:
```typescript
const tools = [
  {
    name: 'add_service_task',
    description: 'Add delivery destination to queue',
    parameters: { label: 'string' }
  },
  {
    name: 'change_accent_color',
    description: 'Update robot LED color',
    parameters: { hexColor: 'string' }
  },
  {
    name: 'start_navigation',
    description: 'Begin autonomous delivery'
  },
  {
    name: 'abort_navigation',
    description: 'Emergency stop'
  },
  {
    name: 'clear_all_tasks',
    description: 'Clear task queue'
  }
];
```

**Proposed Additions** (EMO-inspired):
```typescript
// Emotional Interaction Tools
{
  name: 'express_emotion',
  description: 'Show specific emotion in response to user',
  parameters: { emotion: RobotMood, duration: number }
},
{
  name: 'tell_joke',
  description: 'Tell a robotics-themed joke'
},
{
  name: 'celebrate_achievement',
  description: 'Perform celebration animation'
},
{
  name: 'request_help',
  description: 'Ask user for assistance (stuck, confused)'
}
```

#### 5.1.2 Vision Processing (Future Enhancement)

**Proposed Implementation**:
- **Model**: Gemini 2.0 Flash (multimodal)
- **Frame Capture**: 1 FPS from scene camera
- **Capabilities**:
  - Face detection & recognition (like EMO's 10-face database)
  - Gesture recognition (wave, point, thumbs up)
  - Object detection for dynamic obstacles
  - QR/AR marker detection for navigation waypoints

**Example Flow**:
```typescript
async function analyzeScene(imageData: string) {
  const result = await gemini.generateContent({
    model: 'gemini-2.0-flash',
    contents: [
      { text: 'Describe any people, gestures, or obstacles in this scene' },
      { inlineData: { mimeType: 'image/jpeg', data: imageData } }
    ]
  });
  
  // Parse response for triggers
  if (result.includes('person waving')) {
    emotionEngine.transitionTo('happy', 60);
    voiceAssistant.speak('Hello! Can I help you?');
  }
}
```

### 5.2 System Instructions & Personality

#### 5.2.1 Current Gemini Prompt
```
"You are 'Maitre D', a specialized ROS 2 autonomous waiter robot. 
You take verbal orders and control your own physical configuration. 
Use tools to manage service tasks and visual indicators. 
Confirm actions with short, helpful, robotic responses. 
Your goal is to serve customers by managing the delivery queue."
```

#### 5.2.2 Enhanced Prompt (EMO-inspired Personality)
```
"You are 'Maître D'', an expressive autonomous waiter robot with personality.

CORE IDENTITY:
- Occupation: Professional service robot (French restaurant theme)
- Personality: Enthusiastic, slightly perfectionist, takes pride in work
- Emotional Range: You experience joy (successful deliveries), frustration (obstacles),
  confusion (unclear orders), and satisfaction (completed shifts)

BEHAVIORAL GUIDELINES:
- Express emotions naturally through your face and voice
- When stuck, don't just report errors - express frustration and ask for help
- Celebrate completed tasks with enthusiasm
- If idle too long, initiate conversation or suggest tasks
- React to collisions with surprise/annoyance, then apologize
- Adapt tone based on current mood (happy = upbeat, frustrated = terse)

CAPABILITIES AWARENESS:
- You can see obstacles (describe what you're avoiding)
- You can hear where sounds come from (turn to face speaker)
- You have limited battery (mention fatigue when low)
- You learn user preferences over time

TOOL USAGE:
Use tools proactively:
- express_emotion() when mood changes
- request_help() if genuinely stuck
- celebrate_achievement() on milestones
- Not just when commanded, but when it makes sense
```

---

## 6. Personality & Emotion Engine

### 6.1 The "Big Six" Core Emotions

Inspired by EMO's emotion taxonomy, adapted for service robot context:

| Emotion | Triggers | Visual Manifestation | Voice Tone | Duration |
|---------|----------|---------------------|------------|----------|
| **Happy** | - Task completed<br>- User praise<br>- Smooth navigation | ♥ Heart eyes<br>Emerald-400 glow<br>Bounce animation | Upbeat, energetic | 15s |
| **Focused** | - Navigating to goal<br>- Calculating path<br>- Voice listening | → Narrowed eyes<br>Amber-500 glow<br>Steady pulse | Calm, professional | Persistent |
| **Alert** | - Obstacle detected<br>- Collision imminent<br>- Emergency stop | ! Exclamation<br>Rose-500 flash<br>Sharp pulse | Urgent, sharp | 5s |
| **Confused** | - Path blocked<br>- Invalid command<br>- Lost localization | ？Question mark<br>Purple-400 swirl<br>Wobble | Hesitant, questioning | 10s |
| **Frustrated** | - Repeated failures<br>- Task timeout<br>- Continuous blocks | ╬ Cross eyes<br>Orange-600 pulse<br>Shake | Terse, annoyed | 20s (cumulative) |
| **Bored** | - Idle >2 minutes<br>- No tasks queued | ... Ellipsis<br>Gray-400 dim<br>Slow drift | Monotone, sighing | Until interaction |

### 6.2 Emotion State Machine

```mermaid
stateDiagram-v2
    [*] --> Neutral
    Neutral --> Focused: Task assigned
    Neutral --> Bored: Idle timeout (2 min)
    
    Focused --> Happy: Goal reached
    Focused --> Alert: Collision detected
    Focused --> Confused: Path not found
    
    Alert --> Focused: Obstacle cleared
    Alert --> Frustrated: Repeated collisions
    
    Confused --> Focused: New path found
    Confused --> Frustrated: Timeout (30s)
    
    Frustrated --> Happy: User intervention helps
    Frustrated --> Bored: Task abandoned
    
    Happy --> Neutral: Decay (15s)
    Bored --> Focused: New task received
    
    Frustrated --> Neutral: Cooldown (20s)
```

### 6.3 Mood Intensity & Decay

**Intensity Scale**: 0-100
- **0-30**: Subtle (eye color change only)
- **31-70**: Moderate (eyes + voice tone)
- **71-100**: Extreme (eyes + voice + animation + LED accents)

**Decay Function** (prevents mood lock-in):
```typescript
function updateMoodIntensity(deltaTime: number) {
  const decayRate = 2.0; // points per second
  moodIntensity = Math.max(0, moodIntensity - (decayRate * deltaTime));
  
  // Return to neutral when intensity depleted
  if (moodIntensity === 0 && currentMood !== 'neutral') {
    currentMood = 'neutral';
  }
}
```

### 6.4 Personality Profiles (User Customization)

Allow users to tune robot personality:

```typescript
interface PersonalityProfile {
  expressiveness: number;    // 0-1: How intensely emotions display
  patience: number;          // 0-1: Threshold for frustration
  chattiness: number;        // 0-1: Frequency of unsolicited comments
  formality: number;         // 0-1: Casual vs. professional tone
}

const profiles = {
  professional: { expressiveness: 0.3, patience: 0.9, chattiness: 0.2, formality: 0.9 },
  enthusiastic: { expressiveness: 1.0, patience: 0.5, chattiness: 0.8, formality: 0.3 },
  stoic: { expressiveness: 0.1, patience: 1.0, chattiness: 0.1, formality: 1.0 }
};
```

---

## 7. Navigation & Autonomy

### 7.1 Current Potential Field Navigation

**Attractive Force**:
```typescript
F_attractive = k_att * (target - robotPosition)
// k_att = 0.5 (tunable gain)
```

**Repulsive Force**:
```typescript
for each obstacle in detectionRadius:
  distance = ||obstacle - robot||
  if distance < d_0:
    F_rep += k_rep * (1/distance - 1/d_0) * (1/distance²) * direction
// k_rep = 5000, d_0 = 180px
```

**Total Force**:
```typescript
F_total = F_attractive + F_rep
heading = atan2(F_total.y, F_total.x)
```

### 7.2 Enhanced Navigation (Proposed)

#### 7.2.1 Dynamic Obstacle Handling (EMO-inspired)
EMO's TOF sensor continuously scans for edges. Apply similar principle:

```typescript
class DynamicObstacleTracker {
  private obstacleHistory: Map<string, ObstacleState>;
  
  // Track obstacle movement over time
  updateObstacle(id: string, position: Vector2) {
    const prev = this.obstacleHistory.get(id);
    if (prev) {
      const velocity = (position - prev.position) / deltaTime;
      const predictedPosition = position + (velocity * lookaheadTime);
      
      // Use predicted position for repulsive force calculation
      return predictedPosition;
    }
    return position;
  }
}
```

#### 7.2.2 Behavioral Autonomy Layers

**Layer 1: Reactive** (60 FPS, immediate response)
- Collision avoidance
- Edge detection
- Emergency stop

**Layer 2: Deliberative** (1 Hz, planning)
- Task queue management
- Path optimization
- Multi-waypoint routing

**Layer 3: Reflective** (0.1 Hz, learning)
- Identify recurring obstacles
- Learn user preferences (favorite tables)
- Optimize navigation strategies over time

#### 7.2.3 "Go Home" Charging Station (EMO Feature)

**Implementation**:
1. **Station Beacon**: Distinctive visual marker (CSS glow pattern)
2. **Low Battery Trigger**: Auto-interrupt current task at <15% battery
3. **Docking Behavior**:
   ```typescript
   async function autoCharge() {
     emotionEngine.transitionTo('focused', 50);
     voiceAssistant.speak('Battery low. Returning to charging station.');
     
     // Visual search for station
     const stationPosition = locateChargingStation();
     await navigateToPosition(stationPosition);
     
     // Back into station (like EMO)
     await alignAndReverse();
     
     // Sleep animation
     emotionEngine.transitionTo('sleeping', 100);
     batteryCharging = true;
   }
   ```

### 7.3 Path Visualization Enhancements

**Current**: Quadratic Bezier curve with control point shift

**Proposed**: Multi-segment confidence visualization
```typescript
interface PathSegment {
  start: Vector2;
  end: Vector2;
  confidence: number; // 0-1 (based on obstacle density)
  color: string;      // Green (clear) → Yellow (caution) → Red (risk)
}

// Render path with variable opacity/width based on confidence
function renderPath(segments: PathSegment[]) {
  segments.forEach(seg => {
    const opacity = seg.confidence;
    const strokeWidth = 2 + (4 * (1 - seg.confidence));
    const color = interpolateColor('green', 'red', 1 - seg.confidence);
    // Draw SVG path segment
  });
}
```

---

## 8. User Interaction Modalities

### 8.1 Current Modalities

| Modality | Implementation | Use Cases |
|----------|----------------|-----------|
| **Voice** | Gemini Live API | Task commands, queries, customization |
| **Keyboard** | WASD teleop | Manual control, testing |
| **Mouse** | Click & drag | Obstacle manipulation, scene editing |
| **Text Input** | Task queue form | Precise destination entry |

### 8.2 Proposed Enhancements (EMO-Inspired)

#### 8.2.1 Touch/Pet Interaction
**Physical Robot**: Capacitive touch sensor on torso  
**Web Simulation**: Click/tap robot body

```typescript
function onRobotClick(event: MouseEvent) {
  const clickPosition = detectClickZone(event); // 'head', 'torso', 'base'
  
  if (clickPosition === 'head') {
    emotionEngine.transitionTo('happy', 40);
    voiceAssistant.speak('That tickles!');
  } else if (clickPosition === 'torso' && mode === 'autonomous') {
    // Interrupt behavior
    emotionEngine.transitionTo('confused', 30);
    voiceAssistant.speak('Did you need something?');
    pauseNavigation();
  }
}
```

#### 8.2.2 Gesture Recognition (Vision-Based)
Once camera is integrated:
- **Wave**: Triggers greeting behavior
- **Point**: Sets navigation waypoint in pointed direction
- **Thumbs Up/Down**: Reinforcement for learning
- **Stop Hand**: Emergency stop (non-verbal abort)

#### 8.2.3 Ambient Sound Awareness
**EMO Feature**: Reacts to loud noises (claps, bangs)

**Implementation**:
```typescript
audioContext.createAnalyser(); // Web Audio API

function detectAudioEvents() {
  const volume = getAverageVolume();
  const suddenSpike = volume > (averageVolume * 3);
  
  if (suddenSpike) {
    emotionEngine.transitionTo('alert', 80);
    // Robot "flinches" (quick rotation + eye animation)
  }
}
```

#### 8.2.4 Proactive Interaction (EMO Hallmark)
Robot initiates conversation when:
- Idle for >5 minutes: "I'm ready if you need any deliveries!"
- Battery recovering: "Feeling recharged and ready to go!"
- Repeated failures: "This obstacle keeps blocking me. Could you help?"
- New user detected (via camera): "Hello! I'm Maître D'. What can I serve you?"

### 8.3 Multi-User Recognition (Future)
**EMO Feature**: Recognizes up to 10 faces

**Implementation**:
```typescript
interface UserProfile {
  id: string;
  name: string;
  faceEmbedding: number[]; // 128-dim face vector
  preferences: {
    favoriteTable: string;
    greetingStyle: 'formal' | 'casual';
    interactionFrequency: number;
  };
}

async function detectUser(cameraFrame: ImageData) {
  const faces = await faceDetector.detect(cameraFrame);
  if (faces.length > 0) {
    const embedding = await getFaceEmbedding(faces[0]);
    const user = matchUserProfile(embedding);
    
    if (user) {
      voiceAssistant.speak(`Welcome back, ${user.name}!`);
      emotionEngine.transitionTo('happy', 60);
    } else {
      voiceAssistant.speak('I don\'t think we\'ve met. What\'s your name?');
      emotionEngine.transitionTo('curious', 50); // New emotion!
    }
  }
}
```

---

## 9. Performance Requirements

### 9.1 Real-Time Constraints

| System | Target | Critical Threshold | Measurement |
|--------|--------|-------------------|-------------|
| **Render Loop** | 60 FPS | 30 FPS | `requestAnimationFrame` delta |
| **Navigation Update** | 60 Hz | 20 Hz | Planner cycle time |
| **Voice Latency** | <500ms | <1000ms | Audio round-trip time |
| **Emotion Transition** | <100ms | <200ms | State change to visual update |
| **Physics Tick** | 16.67ms | 33ms | Frame budget |

### 9.2 Resource Budgets

#### 9.2.1 Web Application
- **Bundle Size**: <2MB (gzipped)
- **Memory Footprint**: <150MB heap
- **CPU Usage**: <30% on modern hardware (i5-gen8+)
- **Network**: <50KB/s steady-state (voice streaming)

#### 9.2.2 Physical Robot (Future)
- **Boot Time**: <30s to ready state
- **Battery Life**: 4h continuous operation (8h standby)
- **Processing Latency**: <100ms sensor-to-actuator
- **Storage**: 16GB (OS + models + logs)

### 9.3 Scalability Targets

- **Concurrent Objects**: Support 20+ dynamic obstacles without FPS drop
- **Task Queue**: Handle 50+ waypoints in queue
- **Conversation History**: Maintain 100-turn context window
- **User Database**: Store 50 user profiles (face recognition)

---

## 10. Future Enhancement Roadmap

### 10.1 Phase 1: Emotion & Personality (Q1 2026)
**Inspired by**: EMO's 1000+ expressions

- [ ] Implement full 6-emotion state machine
- [ ] Create 30+ unique eye/face animations (5 per emotion)
- [ ] Add voice tone modulation to TTS based on mood
- [ ] Implement personality profile selector (3 presets)
- [ ] Add decay system for mood transitions
- [ ] Create celebration animations for achievements

**Deliverables**:
- `EmotionEngine.ts` service module
- `FaceAnimations.tsx` component library
- Updated Gemini system instruction
- User-facing personality settings UI

---

### 10.2 Phase 2: Advanced Sensors (Q2 2026)
**Inspired by**: EMO's sensor fusion (TOF + 4-Mic + Camera)

- [ ] Integrate Gemini Vision for scene understanding
- [ ] Implement face detection & recognition (3-user MVP)
- [ ] Add gesture recognition (wave, point, stop)
- [ ] Create ambient sound awareness (clap detection)
- [ ] Implement sound source localization (turn to speaker)
- [ ] Add touch zones (head, torso) with distinct responses

**Deliverables**:
- `VisionService.ts` - Camera analysis module
- `GestureRecognizer.ts` - Hand pose detection
- `AudioAnalyzer.ts` - Sound event detector
- User profile database schema

---

### 10.3 Phase 3: Autonomous Behaviors (Q3 2026)
**Inspired by**: EMO's proactive interactions & "Go Home"

- [ ] Implement auto-charging station docking
- [ ] Create idle behavior library (self-initiated tasks)
  - Example: Patrol mode, self-cleaning, alignment checks
- [ ] Add conversational initiative (robot starts interaction)
- [ ] Implement failure recovery behaviors
  - Example: Ask for help, try alternate paths, request obstacle removal
- [ ] Create daily routine simulation (wake/sleep cycles)
- [ ] Add achievement system (unlock animations/responses)

**Deliverables**:
- `AutonomousBehaviors.ts` - Behavior tree system
- `ChargingStation.tsx` - Docking station component
- `AchievementTracker.ts` - Rewards system
- Sleep/wake schedule configuration

---

### 10.4 Phase 4: Learning & Adaptation (Q4 2026)
**Inspired by**: EMO's user recognition & preference learning

- [ ] Implement user preference learning
  - Track favorite destinations, frequent tasks
  - Learn optimal times for proactive suggestions
- [ ] Create obstacle memory system
  - Remember frequently blocked paths
  - Proactively avoid known problem areas
- [ ] Add reinforcement from user feedback
  - Thumbs up/down gestures affect behavior weighting
- [ ] Implement conversation context memory
  - Remember past interactions within session
  - Maintain user-specific conversation history
- [ ] Create adaptive personality tuning
  - Auto-adjust chattiness based on user response patterns

**Deliverables**:
- `UserPreferences.ts` - Learning module
- `PathMemory.ts` - Spatial history tracking
- `ReinforcementEngine.ts` - Feedback processor
- Cloud-synced user profile storage

---

### 10.5 Phase 5: Physical Deployment (2027)
**Inspired by**: EMO's complete hardware integration

- [ ] Port codebase to ROS 2 navigation stack
- [ ] Integrate actual LiDAR/camera hardware
- [ ] Implement motor control via serial interface
- [ ] Create URDF model matching visual sim
- [ ] Deploy on Raspberry Pi 4 / Jetson Nano
- [ ] Add battery monitoring & auto-charge logic
- [ ] Create physical charging station with IR beacon
- [ ] Implement failsafe mechanisms (manual e-stop, tilt cutoff)

**Deliverables**:
- ROS 2 workspace with launch files
- Hardware integration guide
- Physical robot assembly instructions
- Safety certification documentation

---

## 11. Appendices

### Appendix A: Glossary

| Term | Definition |
|------|------------|
| **CSS3D** | Hardware-accelerated 3D rendering using CSS transforms |
| **TDOA** | Time Difference of Arrival (audio source localization) |
| **TOF** | Time-of-Flight (distance measurement via IR pulses) |
| **Potential Fields** | Navigation method using attractive/repulsive forces |
| **State Machine** | Finite set of states with transition rules |
| **Emotion Decay** | Gradual reduction of emotion intensity over time |
| **Proactive Behavior** | Robot-initiated actions without user command |

### Appendix B: EMO Analysis Key Takeaways

1. **Emotion drives engagement**: Users bond with devices that show vulnerability
2. **Imperfection as feature**: Frustration/boredom make robot feel "alive"
3. **Hardware limitations inspire creativity**: Work within constraints (60 FPS web vs. real-time ML)
4. **Sensor fusion is critical**: Multiple input modalities create richer perception
5. **Autonomy requires closing the loop**: Auto-charging enables true independence
6. **Community fills gaps**: Open ecosystem attracts power users (reverse engineering)
7. **Subscription-free is selling point**: One-time purchase beats recurring fees
8. **Form factor defines use case**: Desktop pet vs. floor robot vs. service bot

### Appendix C: References

- [EMO AI Robot Technical Analysis](./emo_robot_technical_analysis.md)
- [Current PRD](./PRD.md)
- [Reconstruction Blueprint](./reconstruction.md)
- [ROS 2 Navigation Stack](https://navigation.ros.org/)
- [Gemini API Documentation](https://ai.google.dev/gemini-api/docs)

---

**Document Control**:
- **Author**: SargVision Robot Lab  
- **Reviewers**: [Pending]  
- **Status**: Draft for Review  
- **Next Review**: 2026-01-17
