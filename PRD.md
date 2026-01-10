# Product Requirements Document: Maître D'

## 1. Project Vision
Maître D' is a next-generation robotics educational platform designed to simulate the deployment and operation of autonomous service robots (ROS 2). It transforms static URDF/Xacro tutorials into a living, conversational 3D sandbox.

## 2. Core Pillars
### 2.1 Conversational Autonomy (Voice First)
- **Engine**: Gemini 2.5 Native Audio (Live API).
- **Goal**: Allow users to interact with the robot's physical and logic state using natural language, bypassing complex CLI commands for common tasks.
- **Capabilities**: Delivery task management, emergency stops, and aesthetic customization (accent lighting).

### 2.2 Semantic Path & Telemetry Visualization
- **Dynamic HUD**: A real-time Technical Overlay (Heads-Up Display) mirroring high-end industrial robotics dashboards.
- **Visual Local Planner**: Rendering of "Forces" (Repulsion Vectors) and "Intent" (Bezier Path Overlay) to demystify black-box navigation algorithms.

### 2.3 Interactive Scene Logic
- **Real-time Disruption**: Drag-and-drop obstacle management to test the robustness of the local planner.
- **Dynamic Entities**: Simulated humans and other robots (Dynamic Obstacles) to create a "noisy" environment.

## 3. Functional Requirements
| Feature | Description | Requirement |
| :--- | :--- | :--- |
| **Voice Control** | Semantic Tool Calling | Must support `add_service_task`, `change_color`, and `nav_control`. |
| **Face Engine** | State-driven Morphing | Morph between `happy`, `alert`, `focused`, and `processing`. |
| **Telemetry HUD** | Real-time Dashboard | Display Battery Decay, Velocity, and Planner status. |
| **Local Planner** | Potential Fields | Calculate attractive/repulsive forces at 60fps. |
| **Path Overlay** | Glow-Path | SVG-based Bezier curve that swerves based on repulsion intensity. |
| **Scene Editor** | Runtime Drag-Drop | Enable interactive obstacle relocation to break/test navigation. |

## 4. Technical Constraints
- **Simulation**: Must run at 60fps using CSS3D (Preserve-3d) for maximum accessibility.
- **Audio**: Low-latency (sub-500ms) full-duplex voice interaction.
- **Framework**: React 19 with strict TypeScript typing.
- **AI**: Multi-modal orchestration (Pro for code, Flash for Real-time voice).

## 5. UX/UI Design Language
- **Theme**: Industrial Noir (Stone-950, Slate-900).
- **Accents**: High-visibility Amber-600 and user-defined Accent Colors.
- **Components**: Glassmorphic panels with 10px blur and 1px white/5 borders.