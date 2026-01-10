# Maître D' - Technical Reference Guide

## 🚀 Quick Start
1. **Launch**: Click **"Launch Sim"** in the sidebar.
2. **Voice**: Tap the **Microphone** to initialize the Gemini 2.5 Native Audio session.
3. **Teleop**: Use **W/A/S/D** for manual control, or type a destination in the **Order Queue**.

## 🧠 Advanced Simulation Logic

### 1. Potential Field Navigation
The robot calculates its movement vector based on the sum of two primary forces:
- **Attractive Force ($F_{att}$)**: A linear vector pointing towards the goal. $F_{att} = k_{att} \cdot (\text{target} - \text{robot})$.
- **Repulsive Force ($F_{rep}$)**: Calculated for every obstacle within the 180px detection radius.
  - Formula: $F_{rep} = \sum \left( k_{rep} \cdot (\frac{1}{\text{dist}} - \frac{1}{d_0}) \cdot \frac{1}{\text{dist}^2} \cdot \vec{n} \right)$
  - Where $d_0$ is the 180px sensing threshold and $\vec{n}$ is the unit vector from obstacle to robot.

### 2. Visual Telemetry System
- **Path Glow**: An SVG overlay projected onto the 3D floor. It uses a **Quadratic Bezier Curve** where the control point is shifted by the cumulative `avoidanceForce`, showing exactly how the robot *intends* to swerve.
- **Divergence Lines**: Red dashed vectors appear between the robot and nearby obstacles, visualizing the active Repulsive Forces ($F_{rep}$).

### 3. Face & Expressiveness Engine
The robot's mood is an emergent property of the simulation state:
| Mood | Condition | Visual Indicator |
| :--- | :--- | :--- |
| `happy` | Arrival at goal | Morphing Heart eyes (SVG Bezier Path) |
| `alert` | Collision detected | Pulsing Exclamation marks (Rose-500) |
| `focused` | Rerouting active | Narrowed horizontal "slits" for precision |
| `processing` | Voice session active | Spinning circular arcs (Accent Color) |
| `neutral` | Idle / Manual | Dynamic eye focus following mouse/target |

## 🗣 Voice Command Manifest
The Gemini Live API is configured with a rich tool-set. Try these commands:
- **Navigation**: "Go to Table 10", "Abort current task", "Clear the queue".
- **Customization**: "Change your eyes to neon purple", "Set your lights to emerald green".
- **Interrogation**: "What is your current battery level?", "How many tasks are remaining?".

## 🛠 Developer Customization
Constants for the physics engine and UI can be adjusted in `App.tsx` and `constants.tsx`:
- `detectionRadius`: Adjusts how early the robot sees obstacles.
- `speed` / `turnSpeed`: Fine-tunes the differential drive behavior.
- `baseWidth` / `torsoHeight`: Directly updates the 3D model and the corresponding URDF/Xacro output.

## 🐧 Linux / ROS 2 Deployment (Digital Twin)

To run Maître D' as a **Digital Twin** (React Brain driving Gazebo Body), follow these steps on a Linux machine with ROS 2 (Humble/Iron/Jazzy) installed.

### 1. Prerequisites
- **ROS 2**: Humble, Iron, or Jazzy
- **Gazebo**: Gazebo Classic or Gazebo Sim
- **Node.js**: v18+
- **rosbridge_suite**: `sudo apt install ros-<distro>-rosbridge-suite`

### 2. Workspace Setup
Run the included setup script to generate the ROS 2 package structure:
```bash
chmod +x setup_workspace.sh
./setup_workspace.sh
```
This will create a `ros2_ws`, build the `waiter_robot` package, and source the environment.

### 3. Launch Simulation
Open a terminal and run:
```bash
# Source the workspace
source ros2_ws/install/setup.bash

# Launch Robot + Gazebo + ROS Bridge
ros2 launch waiter_robot spawn_robot.launch.py
```
*You should see Gazebo open with the Maître D' robot spawned.*

### 4. Connect the Brain
In a separate terminal, start the web application:
```bash
npm install
npm run dev
```
Open `http://localhost:5173`. The HUD should show **"ROS CONNECTED"** (or similar status), and the virtual robot position will sync with Gazebo. Voice commands will now drive the physics simulation!

---

## 🏗 System Architecture
1. **React State**: Centralized `RobotConfig` manages physical and logical state.
2. **ROS Bridge Service**: WebSocket connection (`ws://localhost:9090`) bridging React to ROS 2.
3. **CSS3D Engine**: Uses `transform-style: preserve-3d` for high-performance 3D rendering in the DOM.
4. **Gemini Live Bridge**: WebSocket-based full-duplex audio stream via `@google/genai`.
5. **SVG Telemetry Overlay**: Synchronized 2D projection layer for navigation vectors.