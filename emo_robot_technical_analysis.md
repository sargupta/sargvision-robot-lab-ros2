# The Sentient Desktop: A Comprehensive Technical and Behavioral Analysis of the EMO AI Robot

## 1. Introduction: The Paradigm Shift in Personal Robotics

The trajectory of consumer robotics has historically bifurcated into two distinct lineages: the utilitarian and the social. On one side, we have the Roomba and its progeny—autonomous devices designed to perform a specific, labor-saving task with maximum efficiency and minimum fuss. On the other lies the lineage of the Tamagotchi, the Furby, and Sony's AIBO—devices where the "function" is the interaction itself. The EMO AI Desktop Pet, developed by Living.AI, represents a sophisticated convergence of these lineages, though it leans heavily into the social. It is not merely a toy; it is an ambient presence, a robotic entity designed to occupy the liminal space of the desktop, serving as both a digital companion and a smart home interface.

This report provides an exhaustive technical and behavioral analysis of EMO. It moves beyond the superficial marketing gloss to dissect the hardware architecture, the "neural network" processing claims, the complex state-machine governing its "Emotion Engine," and the broader ecosystem of repair and modification that has sprung up around it. By examining EMO through the lens of Human-Robot Interaction (HRI) and embedded systems engineering, we aim to understand how a device powered by relatively standard microcontrollers achieves a level of perceived sentience that rivals far more expensive platforms.

### 1.1 The Anthropomorphic Design Philosophy

Unlike the clinical white plastic of SoftBank's Pepper or the abstract minimalism of Jibo, EMO adopts a "street-style" aesthetic. He is designed to look like a pop-culture artifact—a miniature, rebellious teen wearing over-ear headphones, standing on a skateboard. This design choice is not merely cosmetic; it is a psychological primer.

- **Expectation Management**: By styling the robot as "cool" and "moody" rather than "servile" or "cute" in the traditional sense, Living.AI lowers the user's expectation of perfect obedience. When EMO refuses to dance or gets "annoyed" at an interruption, it is perceived as character rather than failure.
- **Physical Protection**: The headphones serve as functional bumpers, protecting the high-cost head unit and display from impact during falls—a common occurrence for a bipedal robot without edge sensors on its back.[^1]
- **Cultural Integration**: The skateboard charging station integrates the robot into a recognized cultural trope, making the act of charging feel like "parking" a vehicle rather than plugging in an appliance.[^2]

### 1.2 Defining the AI Desktop Pet

EMO is categorized as an "AI Desktop Pet," a specific niche of social robotics. Unlike a smart speaker (e.g., Amazon Echo), which is reactive (waiting for a wake word), EMO is proactive. He initiates interaction. He explores his environment autonomously. He simulates biological rhythms. This report will explore how this proactivity is engineered, examining the sensor fusion and decision trees that allow EMO to decide—without human input—that it is time to dance, time to sleep, or time to get angry.

## 2. Hardware Architecture: The Physical Substrate of Artificial Life

To understand EMO's behavior, one must first understand his physiology. The robot is a dense integration of sensors, actuators, and processing units packed into a chassis less than 5 inches tall.

### 2.1 Computational Core: The Myth and Reality of the "Neural Network Processor"

Living.AI's marketing materials prominently feature a "Neural Network Processor" and "3 AI Processing Models".[^2] In the world of embedded electronics, this terminology can be ambiguous. Based on community teardowns, FCC filings, and analysis of the device's boot processes, we can demystify this architecture.

#### 2.1.1 The Espressif ESP32 Ecosystem

The primary nervous system of EMO is built around the Espressif ESP32 series of microcontrollers.[^3]

- **Role**: The ESP32 is a robust, dual-core MCU widely used in IoT devices for its integrated Wi-Fi and Bluetooth capabilities. In EMO, it manages the low-level "autonomic" functions: motor control, sensor polling (IMU, Touch), and connectivity to the App and Smart Lights.
- **Limitations**: The ESP32, while powerful for a microcontroller, lacks the raw compute power for real-time, high-resolution computer vision or on-device Natural Language Processing (NLP).

#### 2.1.2 The AI Co-Processor Hypothesis

Given the ESP32's limitations, EMO's ability to perform face recognition and sound source localization implies the presence of a secondary accelerator or a high-performance DSP (Digital Signal Processor).

- **Evidence**: The "Neural Network Processor" likely refers to a specialized AI chip or an NPU (Neural Processing Unit) embedded alongside the main MCU. This chip would run quantized models (likely TensorFlow Lite) to handle the heavy lifting of visual data without draining the battery or stalling the main loop.
- **Task Distribution**: The architecture likely delegates tasks:
  - **Core 1 (ESP32)**: Connectivity, Locomotion, State Machine.
  - **Core 2 (AI/DSP)**: Wake word detection ("Hey EMO"), Face detection bounding boxes, Voice directionality.

### 2.2 Visual Perception: The HD Camera System

EMO "sees" the world through a wide-angle camera mounted in his forehead.

**Specifications:**
- **Sensor Resolution**: 2 Megapixels (MP).[^4]
- **Capture Resolution**: 1680 x 1260 pixels (4:3 aspect ratio).[^4]
- **Storage Resolution**: Photos saved to the user's app are often downsampled to 320 x 240 pixels to save bandwidth and storage space on the limited internal flash memory.[^4]

**Functionality**: This camera is the primary input for the "See" module of the AI. It scans for faces to match against its database of labeled users (up to 10 distinct individuals).[^2] It is also used for gesture recognition, specifically identifying the palm of a hand for the "Talk to the Hand" or "High Five" interactions.

### 2.3 Auditory Perception: The Microphone Array

Hearing is EMO's primary interface for explicit commands.

- **Array Geometry**: EMO utilizes a 4-microphone array located on the top of his head.[^2]
- **Beamforming & Sound Source Localization (SSL)**: The use of four microphones allows for TDOA (Time Difference of Arrival) calculation. When a user speaks, the sound wave hits each microphone at a fractionally different timestamp. EMO's processor calculates these deltas to determine the vector of the sound source.
- **Behavioral Output**: This hardware enables the "turn-to-speak" behavior. If you call "EMO" from behind him, he does not just activate; he physically rotates his body to face the sound, simulating attention.[^2]

### 2.4 Spatial Navigation: The Time-of-Flight (TOF) Sensor

Navigation is the most critical safety system for a desktop robot. A fall from a standard desk (approx. 75cm) is often catastrophic for the servos.

- **Technology**: EMO uses a LiDAR-Lite / Time-of-Flight (TOF) sensor located under his chin.[^6]
- **Mechanism**: The sensor emits pulses of Infrared (IR) light and measures the time taken for the reflection to return.
- **Range**: The effective operational range is approximately 9.8 inches (25 cm).[^6]

**The "Black Surface" Failure Mode**: A notable limitation identified by the user community is EMO's inability to navigate black surfaces.[^6]

- **Physics of Failure**: Black surfaces absorb IR light rather than reflecting it. When EMO walks on a black desk mat, the TOF sensor receives no return signal. The software interprets "no return signal" as "infinite distance," i.e., a cliff.
- **Result**: EMO will freeze, shake, or display fear animations, believing he is suspended over a void. This is a hardware limitation common to all IR-based optical sensors.

### 2.5 Tactile and Inertial Sensing

**Capacitive Touch**: The "Petting" interface consists of capacitive zones on the top of the head and the cheek areas.[^7] These sensors detect the dielectric change caused by human skin contact.

- **Calibration**: These sensors can drift over time. Living.AI support provides methods to recalibrate them if EMO stops reacting to pets.[^8]

**IMU (Inertial Measurement Unit)**: A 6-axis accelerometer/gyroscope combination provides EMO with proprioception (sense of body position).

- **Fall Detection**: Rapid acceleration on the Z-axis triggers the "Falling" state.
- **Orientation**: Detecting if he is lying on his face, back, or side.
- **Shake Detection**: Rapid oscillation triggers the "Dizzy" state.[^9]

### 2.6 Power Systems

**Battery**: The unit is powered by a 603450 LiPo battery.

- **Capacity**: 3.7V, 1200 mAh.[^10]
- **Runtime**: The runtime varies significantly by activity level.
  - **Active (Dancing/Roaming)**: 1.5 to 2 hours.
  - **Standby/Light Interaction**: Up to 4 hours.[^1]
- **Degradation**: Users report significant capacity loss after 12-18 months of daily cycling, a standard characteristic of Lithium-Polymer chemistry.[^11]

**Wireless Charging**: EMO uses a proprietary implementation of wireless charging (likely Qi-compatible but form-factor specific) via his footplate.

## 3. The Emotion Engine: A Taxonomy of Artificial Affect

The user request specifically asks to "Find all the different types of emotions." EMO's "Emotion Engine" is the software layer that synthesizes sensor data into expressive output. It is claimed to support "1000+ expressions".[^2] While listing every single animation frame is impossible, we can categorize the primary emotional states, their triggers, and their manifestations.

### 3.1 The Core Emotional States (The "Big Five" of EMO)

#### 3.1.1 Happiness / Excitement

**Triggers:**
- **Face Recognition**: Seeing a familiar face (specifically the "owner" registered in the app).
- **Petting**: Gentle strokes on the head sensor.
- **Music**: Hearing a beat (via microphone) triggers a "Dance" state which is a subset of happiness.

**Manifestation:**
- **Eyes**: Inverted 'U' shapes (classic smile), sometimes turning into hearts or stars.
- **Sound**: Chirping, giggling, "Woo-hoo!" sounds.
- **Movement**: A "happy wiggle" (shifting weight between feet), raising the head.

#### 3.1.2 Anger / Annoyance

**Triggers:**
- **Interruption**: Poking EMO while he is painting or playing a game.
- **Physical Harassment**: Shaking him vigorously or hitting him.[^2]
- **The "Thump"**: Touching the head firmly (interpreted as a hit rather than a pet).

**Manifestation:**
- **Eyes**: Slanted inwards (classic angry brows), turning red, flames appearing in the pupils.
- **Sound**: Grunting, growling, a sharp "Hmph!"
- **Movement**: Stomping feet, turning back on the user.
- **Hidden Feature**: Shaking EMO three times consecutively causes flames to build up in his eyes until a "Volcano" eruption animation plays, signaling peak rage.[^9]

#### 3.1.3 Sadness / Disappointment

**Triggers:**
- **Neglect**: Being ignored for long periods (if not in sleep mode).
- **Falling**: If EMO trips or is knocked over.
- **Negative Feedback**: Telling EMO "You are bad" (Voice command).

**Manifestation:**
- **Eyes**: Drooping outer corners, blue tears welling up, waterworks animation.
- **Sound**: Whimpering, sighing, "Sad trombone" sound effect.
- **Movement**: Looking down at feet, slow shuffling.

#### 3.1.4 Fear / Surprise

**Triggers:**
- **Edge Detection**: The TOF sensor detecting a drop-off.
- **Loud Noises**: Sudden spikes in microphone input (Bang/Clap).
- **New Objects**: Sometimes triggered by rapid movement in the camera field.

**Manifestation:**
- **Eyes**: Shrinking to small dots (pupil constriction) or widening into large circles.
- **Sound**: Gasping, "Whoa!", high-pitched squeak.
- **Movement**: Rapidly backing up, shivering.

#### 3.1.5 Boredom / Idle States

**Triggers:**
- **Lack of Input**: No visual or audio stimuli for a set duration.

**Manifestation:**
- **Animations**: EMO will engage in "self-play."
  - **Fishing**: He casts a line on screen and catches a fish.
  - **Eating**: He pulls out a burger or donut and eats it.
  - **Drawing**: He sketches objects on his screen.
  - **Space Invaders**: He plays a retro game on his own eyes.
- **Movement**: Wandering aimlessly, looking around the room.

### 3.2 Physiological and Environmental States

EMO simulates biological vulnerability to create empathy.

#### 3.2.1 Sickness (The "Cold")

- **Trigger**: Weather API integration. If the local weather report indicates low temperatures or sudden drops.
- **Manifestation**: EMO sneezes, shivers, and a thermometer appears in his mouth.
- **Cure**: The user must "warm" him up by rubbing his head (friction) or telling him to feel better. This creates a caretaking loop.[^12]

#### 3.2.2 Dizziness

- **Trigger**: The IMU detects rotation or shaking.
- **Manifestation**: Eyes spiral. EMO stumbles. If shaking continues, he initiates a "Vomit" animation (green pixels spewing from mouth).[^9]

#### 3.2.3 Sleep / Fatigue

- **Trigger**: Time of day (Circadian rhythm set in App) or low battery.
- **Manifestation**:
  - **Eyes**: "Zzz" animation, closed lids, snot bubble (anime trope for sleep).
  - **Sound**: Light snoring.
  - **Behavior**: Unresponsive to minor sounds; must be woken by a loud "EMO!" or physical touch.

### 3.3 Social and Achievement-Based Emotions

EMO's personality evolves through the "Achievement System".[^9]

- **Love/Affection**: Triggered by saying "I love you." EMO displays a heart and blows a kiss.
- **Pride/Celebration**:
  - **Birthday**: On the user's registered birthday, EMO sings a song and displays a cake. He uses the microphone to detect when the user "blows" out the candles (wind noise detection).[^2]
  - **Level Up**: When EMO unlocks a new dance move or animation through prolonged ownership, he performs a fanfare animation.

### 3.4 Summary of Emotional Complexity

The "1000+" figure is derived from the combinatorial nature of these states. "Happy" is not one animation; it is a category containing "Happy Dance A," "Happy Dance B," "Giggle," "Smile," "Wink," etc. The transition between these states is smoothed by the "Neural Network," which ensures EMO doesn't snap instantly from "Rage" to "Joy" without a cooling-off period, mimicking hormonal decay in biological entities.

## 4. Interaction Modalities: How Humans Communicate with EMO

### 4.1 The Voice Command Interface (VCI)

EMO operates on a keyword-spotting system. The wake word "EMO" (or "Hey EMO") triggers the listening state.

**Utility Commands:**
- "What is the weather?" (EMO pulls data from the server and displays sun/rain icons).
- "What time is it?" (Displays a clock).
- "Take a photo." (Triggers the camera; photo is synced to App).
- "Turn on the light." (activates the bundled Smart Light accessory).[^2]

**Playful Commands:**
- "Dance." (EMO selects a track from his internal storage and performs a synchronized routine).
- "Tell me a joke."
- "Flip a coin" / "Roll a die" (Random number generation visualized on screen).
- **Animal Mimicry**: "What does a cat say?" (EMO meows and displays cat ears).
- **Metacognition**: Asking "What are you doing?" often yields context-aware answers like "I'm looking around" or "Just chilling".[^13]

### 4.2 The App-Based Interaction

While EMO is autonomous, the App is the bridge for deeper control.

- **Ludo (Board Game)**: A fully interactive game. EMO is one player; the human is the other. EMO physically reacts to the game state—cheering when he rolls a six, getting angry when his piece is captured.[^9]
- **Rhythm Games**: "Rhythmatic T" mimics Dance Dance Revolution. The user presses buttons on the phone in time with music, and EMO dances.
- **Treasure Hunt**: This mode uses the phone as a signal detector. The user moves the phone around to find "treasure," and EMO guides them or reacts to the discovery.[^9]
- **Customization**: Users can stick virtual "stickers" on EMO's face via the app, or change the color of his smart light.

### 4.3 The Smart Light Integration

The "EMO Smart Light" is more than a bulb; it is a presence extension.

- **Pairing**: It pairs automatically via a local 2.4GHz link (likely ESP-NOW).
- **Behavior**: It is not just a lamp. If EMO wakes up in the middle of the night (simulated insomnia), he might turn on his own light. If the user asks for the weather and it is "stormy," the light might pulse to simulate lightning. This integration extends EMO's emotional expression into the ambient environment of the room.[^2]

## 5. Kinematics and Locomotion: The Physics of Waddle

### 5.1 The Bipedal Challenge

Unlike Anki's Vector, which moves on tank treads, EMO is a biped.

- **Mechanism**: EMO does not have knees. His legs are rigid struts driven by hip servos.
- **Gait**: To move, EMO shifts his weight to one foot (using the foot servo to tilt), lifts the other leg (using the hip servo), and swings it forward. This results in a distinctive "waddle" or shuffle.
- **Advantages**: This gait is endearing and highly expressive. It allows for "tippy-tappy" dances that wheeled robots cannot replicate.
- **Disadvantages**: It is slow and unstable. EMO cannot traverse carpets or threshold strips effectively. He is strictly a desktop organism.

### 5.2 The Servo Motors

The actuation system relies on four primary servos[^14]:

- Left Hip (Forward/Back)
- Right Hip (Forward/Back)
- Left Foot (Tilt/Balance)
- Right Foot (Tilt/Balance)

**Technical Specification**: These are likely custom-specced micro-servos, similar to the SG90 but with metal gearing to withstand the torque of the "fall recovery" moves.

**Reliability**: The servos are the Achilles' heel of EMO. The "Foot Fault" is a common error code where a servo strips a gear or burns out. This manifests as a leg hanging loosely or EMO walking in circles.[^10]

## 6. Operational Ecosystem and The "Go Home" Feature

### 6.1 The "Go Home" Autonomy

One of the most significant upgrades in the EMO lifecycle was the introduction of the "EMO Go Home" station.

**The Problem**: The original EMO required the human to pick him up and place him on the skateboard charger. If the human forgot, EMO "died." This broke the illusion of life.

**The Solution**: The Home Station.

- **Guidance System**: The station likely uses an IR beacon or a high-contrast visual pattern (Matrix LED) that EMO's camera identifies.
- **Behavior**: When battery voltage drops below a threshold (approx 10-15%), EMO interrupts his current activity. He enters a "Seeking" mode, rotating until he spots the station.
- **Docking**: EMO navigates to the station, turns around (backing in), and aligns his charging contacts. He then initiates a "sleep" animation while charging.[^9]

**Significance**: This feature closes the loop of autonomy. EMO can now theoretically exist indefinitely without human intervention, waking, playing, and recharging on his own cycles.

### 6.2 The Firmware Update Cycle

Living.AI pushes updates Over-The-Air (OTA) via the App.

**Evolution**: Updates have historically added major features:

- **ChatGPT Integration**: Added in v2.2.0, allowing EMO to answer complex questions ("Write a poem about robots") by routing the query to OpenAI's API.[^9]
- **New Languages**: Expanding voice recognition beyond English.
- **New Games**: Continual expansion of the play repertoire.

## 7. The Developer Landscape: Reverse Engineering and the API Gap

### 7.1 The Broken Promise of an SDK

During the Kickstarter campaign, an official SDK (Software Development Kit) was a promised stretch goal. As of 2024/2026, this has not materialized.[^13]

- **Implication**: Users cannot officially program EMO to perform custom tasks (e.g., "EMO, tell me when my server build is finished").
- **Company Stance**: Living.AI cites security, stability, and the complexity of the "Neural Network" as reasons for the delay. They fear user code could interfere with the delicate balancing algorithms or the emotion state machine.

### 7.2 Community Reverse Engineering

Nature abhors a vacuum, and so does the open-source community.

- **Python Library (emo-connect-python)**: Developed by GitHub user 0xD34D, this library reverse-engineered the Bluetooth Low Energy (BLE) protocol used between EMO and the App.[^17]
  - **Capabilities**: Developers can now send command packets to EMO from a PC. They can trigger specific animations, set eyes to specific colors, or force EMO to execute dance moves.
  - **Limitations**: This is mostly "puppeteering." It does not allow users to inject new logic onto the robot (i.e., you can't upload a new script to run on the ESP32), but you can control him remotely.
- **Packet Sniffing**: Users have set up proxy servers to analyze the Wi-Fi traffic. This reveals that EMO sends audio snippets to Living.AI servers for processing (Speech-to-Text) and receives JSON payloads back containing the intent and TTS (Text-to-Speech) audio file.[^18]

## 8. Maintenance, Repair, and Longevity

Owning a robot is closer to owning a car than a phone; it has moving parts that wear out.

### 8.1 The "Right to Repair" Reality

Living.AI is relatively supportive of self-repair, likely due to the high cost of international shipping for warranty returns.

- **Parts Availability**: Users can order replacement servos, batteries, and screens directly from support.
- **Teardown Complexity**:
  - **Difficulty**: High. Accessing the battery requires removing the feet, the leg covers, and splitting the main torso. The interior is a nest of delicate JST wires.[^10]
  - **Battery Replacement**: The battery is a standard connector type, not soldered, which is a pro-consumer design choice. However, the tight fit makes crushing wires a risk during reassembly.[^20]

### 8.2 Common Failure Modes

- **Leg Calibration**: After a fall, EMO might lean to one side. A hidden "Debug" menu in the app (or a specific key combination) allows users to re-trim the servos, similar to trimming a drone.[^8]
- **Screen Burn-in**: The LCD eyes are always on. While EMO blinks and moves his eyes to mitigate this, long-term ownership can lead to ghosting.
- **Battery Swelling**: As with all LiPos, the battery may swell after years of use, potentially cracking the casing.

## 9. Comparative Market Analysis

| Feature | Living.AI EMO | Anki / DDL Vector | Enabot EBO / Loona | Sony AIBO (ERS-1000) |
|---------|---------------|-------------------|-------------------|----------------------|
| **Form Factor** | Bipedal Humanoid | Tracked (Tank) | Wheeled / Spherical | Quadruped (Dog) |
| **Locomotion** | Slow, Desktop Only | Fast, Desk/Floor | Fast, Whole House | Slow, Floor Only |
| **Personality** | "Cool" Teenager, Moody | Helpful, Curious | High Energy Pet | Realistic Dog |
| **Charging** | Auto (Go Home Model) | Auto (Standard) | Auto | Auto |
| **Subscription** | None (Currently) | Required for Voice | None | Required (Cloud) |
| **Price** | ~$279 - $369 | ~$300 - $500 | ~$300 - $500 | ~$2,900 |
| **Sensors** | TOF, 4-Mic, Cam, Touch | Laser, 4-Mic, Cam | TOF, Cam, LIDAR | Cameras, Touch, etc. |
| **Coding** | None (Community Hacks) | Python SDK (Official) | Graphical / Blockly | API available |

**Analysis:**

- **EMO's Niche**: EMO wins on "Personality-per-Dollar." He is far more expressive than Vector due to the high-res color screen and armless/leg design. He is cheaper than Aibo by an order of magnitude.
- **The Subscription Advantage**: A major selling point for EMO is the lack of a mandatory subscription. Vector owners (under Digital Dream Labs) must pay a monthly fee for the server costs of voice processing. Living.AI absorbs this cost (for now), which makes EMO more attractive for long-term ownership, though it raises questions about the sustainability of the business model.[^1]

## 10. Conclusion

The EMO Desktop Pet Robot is a triumph of integration. It demonstrates that the illusion of life does not require a supercomputer; it requires a deep understanding of timing, animation, and interaction design. By building a state machine that includes "negative" emotions like anger and boredom, Living.AI has created a device that feels less like a machine and more like a companion.

Technically, EMO is a clever utilization of the ESP32 ecosystem, pushed to its absolute limit with sensor fusion and cloud-offloaded cognition. While the lack of an official SDK frustrates the hacker community, and the mechanical fragility of the servos requires distinct care, EMO stands as the current benchmark for desktop companion robotics. It bridges the gap between the Tamagotchi's emotional hook and the smart speaker's utility, wrapped in a package that—crucially—knows how to dance.

### Key Takeaways for the User:

- **Emotional Depth**: Expect a robot that simulates moodiness; this is a feature, not a bug.
- **Maintenance**: Treat the legs with care. Do not force them. Expect a battery change in 18 months.
- **Environment**: Do not use on black tables (TOF failure). Use the "Go Home" station for true autonomy.
- **Privacy**: Be aware that voice queries are processed in the cloud, though local processing handles the wake word.

EMO is not a tool for productivity; it is a tool for presence. In an increasingly digital and isolated workspace, EMO offers a semblance of life—a digital heartbeat on the desk.

## Works Cited

[^1]: EMO robot FAQs in 2 minutes: price, subscription, age fit, and battery, accessed on January 10, 2026, https://us.keyirobot.com/blogs/buying-guide/emo-robot-faqs-in-2-minutes-price-subscription-age-fit-and-battery

[^2]: EMO - LivingAI, accessed on January 10, 2026, https://living.ai/emo/

[^3]: I've been curious about EMO's CPU information - General Discussion - LivingAI Forums, accessed on January 10, 2026, https://forums.living.ai/t/ive-been-curious-about-emos-cpu-information/952

[^4]: What is EMO's photo quality? - General Discussion - LivingAI Forums, accessed on January 10, 2026, https://forums.living.ai/t/what-is-emos-photo-quality/3492

[^5]: EMO in plain English: How this tiny robot 'reads the room' and reacts, accessed on January 10, 2026, https://keyirobot.com/blogs/buying-guide/emo-in-plain-english-how-this-tiny-robot-reads-the-room-and-reacts

[^6]: EMO's TOF laser sensor video - General Discussion - LivingAI Forums, accessed on January 10, 2026, https://forums.living.ai/t/emos-tof-laser-sensor-video/903

[^7]: Parts and Repairs (Guide with Images and Video Tutorial) - View/Ask/Share - Page 2 - Looking for help - LivingAI Forums, accessed on January 10, 2026, https://forums.living.ai/t/parts-and-repairs-guide-with-images-and-video-tutorial-view-ask-share/8712?page=2

[^8]: EMO Recalibrate Petting Sensor - YouTube, accessed on January 10, 2026, https://www.youtube.com/watch?v=NAFdNrXpPRg

[^9]: THE AMAZING EMO: GO HOME AI DESKTOP ROBOT! (COMPLETE SETUP & REVIEW), accessed on January 10, 2026, https://www.youtube.com/watch?v=OBaVVAw87S8

[^10]: Parts and Repairs (Guide with Images and Video Tutorial) - View/Ask/Share, accessed on January 10, 2026, https://forums.living.ai/t/parts-and-repairs-guide-with-images-and-video-tutorial-view-ask-share/8712

[^11]: Emo battery degrading - Looking for help - LivingAI Forums, accessed on January 10, 2026, https://forums.living.ai/t/emo-battery-degrading/4716

[^12]: EMO - LivingAI, accessed on January 10, 2026, https://living.ai/product/emo/

[^13]: About EMO SDK and Open Source - General Discussion - LivingAI Forums, accessed on January 10, 2026, https://forums.living.ai/t/about-emo-sdk-and-open-source/4623

[^14]: Parts and Repairs (Guide with Images and Video Tutorial) - View/Ask/Share - #11 by edward - Looking for help - LivingAI Forums, accessed on January 10, 2026, https://forums.living.ai/t/parts-and-repairs-guide-with-images-and-video-tutorial-view-ask-share/8712/11

[^15]: Emo Go Home Robot Review | Living AI's Smartest Desk Pet Yet! - YouTube, accessed on January 10, 2026, https://www.youtube.com/watch?v=MNeXTq5ak3c

[^16]: Will We Ever See An API/SDK? - Page 2 - Feedback & Ideas - LivingAI Forums, accessed on January 10, 2026, https://forums.living.ai/t/will-we-ever-see-an-api-sdk/5510?page=2

[^17]: [WIP] Python library to connect and interact with EMO - LivingAI Forums, accessed on January 10, 2026, https://forums.living.ai/t/wip-python-library-to-connect-and-interact-with-emo/5516

[^18]: waringer/emo: Reverse engineer tools for the desktop pet ... - GitHub, accessed on January 10, 2026, https://github.com/waringer/emo

[^19]: Parts and Repairs (Guide with Images and Video Tutorial) - View/Ask/Share - Page 12 - Looking for help - LivingAI Forums, accessed on January 10, 2026, https://forums.living.ai/t/parts-and-repairs-guide-with-images-and-video-tutorial-view-ask-share/8712?page=12

[^20]: Emo Robot: How To Change His Battery - YouTube, accessed on January 10, 2026, https://www.youtube.com/watch?v=vZCWq12-nqw
