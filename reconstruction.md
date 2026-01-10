# Reconstruction Blueprint: Maître D'

This document serves as the master reference for recreating the Maître D' application, including all AI prompts, technical configurations, and feature specifications.

## 1. AI Integration & Configuration

### 1.1 Gemini Live API (Native Audio)
**Model**: `gemini-2.5-flash-native-audio-preview-12-2025`
**Modality**: `AUDIO`
**Voice**: `Zephyr` (PCM 24kHz Mono Output, 16kHz Mono Input)

**System Instruction Prompt**:
> "You are 'Maitre D', a specialized ROS 2 autonomous waiter robot. You take verbal orders and control your own physical configuration. Use tools to manage service tasks and visual indicators. Confirm actions with short, helpful, robotic responses. Your goal is to serve customers by managing the delivery queue."

**Toolbox (Function Declarations)**:
- `add_service_task(label: string)`: Appends a delivery destination to the queue.
- `change_accent_color(hexColor: string)`: Updates the robot's light scheme dynamically.
- `start_navigation()`: Triggers autonomous mode for the first task in queue.
- `abort_navigation()`: Immediate emergency stop of the planner.
- `clear_all_tasks()`: Wipes the entire service registry.

### 1.2 Technical Assistant Chat
**Model**: `gemini-3-pro-preview`
**Instruction**:
> "You are an expert ROS 2 and Robotics Engineer. Help the user spawn robots in Gazebo. Provide clear code snippets in Python, URDF, or Bash. Focus on ROS 2 Humble/Iron/Jazzy conventions."

## 2. Feature Specifications

### 2.1 Visual Telemetry & Path Overlay
- **Primary Path**: Rendered via SVG using a Quadratic Bezier curve. The curve's control point adjusts based on the local planner's swerve intensity.
- **Repulsion Vectors**: When the robot's local sensors (collision radius) detect an obstacle, red dashed divergence lines are rendered from the robot's center towards the detected obstacle, visualizing the mathematical "push" from the potential field.

### 2.2 Face Engine Moods
The robot's facial state is an enum `RobotMood`:
- **Happy**: Rendered as heart shapes (Bezier paths) when a task is completed.
- **Alert**: Rendered as exclamation pulses when a collision is detected.
- **Focused/Narrow**: Rendered as thin horizontal slits when the planner is actively rerouting around an obstacle.
- **Processing**: Rendered as spinning arcs during active voice recognition.
- **Neutral**: Default eye focus state that follows the user's mouse or the current target.

### 2.3 Local Planner Logic (Potential Fields)
- **Attractive Field**: Calculated as a linear pull towards the current target location.
- **Repulsive Field**: Calculated using an inverse-square law for all obstacles within a 180-unit radius.
- **Heading Calculation**: The robot's rotation is updated via `Math.atan2` applied to the resultant force vector.

### 2.4 Scene Management
- **Drag-and-Drop**: Obstacles (Tables/Stations) are interactive entities. Clicking initiates a `draggingId` state that translates browser mouse coordinates into the 3D grid system, allowing real-time testing of the path planner.

## 3. UI/UX Design Palette
- **Primary**: `Amber-600` (Telemetry & Buttons)
- **Background**: `Slate-950` / `Stone-950`
- **Accent**: User-definable via Voice (Default: `Emerald-500`)
- **Typography**: Inter (UI) and Fira Code (Technical Snippets)