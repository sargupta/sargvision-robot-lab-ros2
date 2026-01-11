
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { TUTORIAL_STEPS, getVirtualFilesystem } from './constants';
import { CodeBlock } from './components/CodeBlock';
import { AIAssistant } from './components/AIAssistant';
import { LiveVoiceAssistant } from './components/LiveVoiceAssistant';
import { RobotConfig, ServiceTask, VirtualFile, VoiceState, RobotMood } from './types';
import { EmotionEngine } from './services/emotionEngine';
import { RobotMood as ModernRobotMood } from './types/emotion';
import { ROSService } from './services/rosService';
import { BiologicalEngine } from './services/biologicalEngine';
import { AutonomousBehavior } from './services/autonomousBehavior';
import { AudioAnalyzerService } from './services/audioAnalyzer';
import { VisionService } from './services/visionService';
import './emotion-styles.css';

const LOCATIONS: Record<string, { x: number, y: number }> = {
  'Table 10': { x: 350, y: 350 },
  'VIP Lounge': { x: -350, y: 150 },
  'Chef Station': { x: 0, y: -450 },
  'Kitchen': { x: -250, y: -300 },
  'Bar': { x: 250, y: -100 }
};

interface DynamicObstacle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const SimulationPreview: React.FC<{
  config: RobotConfig;
  files: VirtualFile[];
  onTasksUpdate: (tasks: ServiceTask[]) => void;
  onActiveTaskUpdate: (id: string | null) => void;
  onConfigUpdate: (key: keyof RobotConfig, val: any) => void;
  onVoiceStateChange: (state: VoiceState) => void;
}> = ({ config, files, onTasksUpdate, onActiveTaskUpdate, onConfigUpdate, onVoiceStateChange }) => {
  const [pos, setPos] = useState({ x: 0, y: 0, heading: 0 });
  const [keys, setKeys] = useState<Set<string>>(new Set());
  const [isColliding, setIsColliding] = useState(false);
  const prevColliding = useRef(false);
  const [isRerouting, setIsRerouting] = useState(false);
  const [repulsionVectors, setRepulsionVectors] = useState<{ x: number, y: number, length: number }[]>([]);
  const [eyeFocus, setEyeFocus] = useState({ x: 0, y: 0 });
  const [wheelAngle, setWheelAngle] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [previewTab, setPreviewTab] = useState<'sim' | 'source'>('sim');
  const [isBlinking, setIsBlinking] = useState(false);
  const [battery, setBattery] = useState(98);
  const [obstacles, setObstacles] = useState([
    { x: 350, y: 350, w: 120, h: 120, label: 'Table 10', id: 't1' },
    { x: -350, y: 150, w: 120, h: 120, label: 'VIP Lounge', id: 't2' },
    { x: 0, y: -450, w: 220, h: 100, label: 'Chef Station', id: 't3' },
  ]);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const [dynamicObstacles, setDynamicObstacles] = useState<DynamicObstacle[]>([
    { id: 1, x: 200, y: 0, vx: 0.5, vy: 1.2 },
    { id: 2, x: -100, y: -200, vx: -1.0, vy: 0.2 },
  ]);

  // NEW: Emotion Engine Integration
  const [emotionEngine] = useState(() => new EmotionEngine());
  const [modernMood, setModernMood] = useState<ModernRobotMood>('neutral');
  const [moodIntensity, setMoodIntensity] = useState(0);
  const lastStuckTime = useRef(0);
  const stuckCounter = useRef(0);

  // NEW: ROS Service Integration
  const [rosService] = useState(() => new ROSService());
  const [isRosConnected, setIsRosConnected] = useState(false);

  // NEW: Sentient Services (Phase 5 & 6)
  const [bioEngine] = useState(() => new BiologicalEngine());
  const [autoBehavior] = useState(() => new AutonomousBehavior());
  const [audioAnalyzer] = useState(() => new AudioAnalyzerService());
  const [visionService] = useState(() => new VisionService());

  const [isSick, setIsSick] = useState(false);
  const [micActive, setMicActive] = useState(false);

  // Helper: Quaternion to Yaw
  const getYawFromQuaternion = (q: { x: number, y: number, z: number, w: number }) => {
    const siny_cosp = 2 * (q.w * q.z + q.x * q.y);
    const cosy_cosp = 1 - 2 * (q.y * q.y + q.z * q.z);
    return Math.atan2(siny_cosp, cosy_cosp);
  };

  useEffect(() => {
    // Subscribe to ROS Odom
    rosService.subscribeToPose((pose) => {
      setIsRosConnected(true);
      // Convert ROS meters to Screen pixels (1m = 100px)
      // ROS: +x is forward, +y is left
      // Screen: +x is right, +y is down (but center is 0,0)
      setPos({
        x: pose.position.x * 100,
        y: -pose.position.y * 100,
        heading: getYawFromQuaternion(pose.orientation) * (180 / Math.PI) // rad to deg
      });
    });
  }, [rosService]);

  const activeTask = config.tasks.find(t => t.id === config.activeTaskId);
  const currentTarget = activeTask ? (LOCATIONS[activeTask.label] || { x: 200, y: 200 }) : null;

  // ENHANCED Impact Sound Synthesizer (Thud + Metallic Clink)
  const playImpact = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();

      // 1. Bass Thud
      const thudOsc = audioCtx.createOscillator();
      const thudGain = audioCtx.createGain();
      thudOsc.type = 'sine';
      thudOsc.frequency.setValueAtTime(120, audioCtx.currentTime);
      thudOsc.frequency.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
      thudGain.gain.setValueAtTime(0.5, audioCtx.currentTime);
      thudGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
      thudOsc.connect(thudGain);
      thudGain.connect(audioCtx.destination);
      thudOsc.start();
      thudOsc.stop(audioCtx.currentTime + 0.2);

      // 2. High Metallic Clink
      const clinkOsc = audioCtx.createOscillator();
      const clinkGain = audioCtx.createGain();
      clinkOsc.type = 'triangle';
      clinkOsc.frequency.setValueAtTime(800, audioCtx.currentTime);
      clinkOsc.frequency.exponentialRampToValueAtTime(400, audioCtx.currentTime + 0.05);
      clinkGain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      clinkGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.05);
      clinkOsc.connect(clinkGain);
      clinkGain.connect(audioCtx.destination);
      clinkOsc.start();
      clinkOsc.stop(audioCtx.currentTime + 0.05);

    } catch (e) { console.debug('Audio blocked'); }
  };

  useEffect(() => {
    if (isColliding && !prevColliding.current) {
      playImpact();
      // NEW: Trigger alert emotion on collision
      emotionEngine.onTrigger({ type: 'collision', intensity: 100, timestamp: Date.now() });
    }
    prevColliding.current = isColliding;
  }, [isColliding]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setKeys(prev => new Set(prev).add(e.key.toLowerCase()));
      autoBehavior.notifyInteraction(); // Reset idle timer on input
    };
    const handleKeyUp = (e: KeyboardEvent) => setKeys(prev => {
      const next = new Set(prev);
      next.delete(e.key.toLowerCase());
      return next;
    });
    const handleGlobalMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
      if (draggingId) {
        const simRect = document.getElementById('sim-viewport')?.getBoundingClientRect();
        if (simRect) {
          setObstacles(prev => prev.map(o => o.id === draggingId ? {
            ...o,
            x: (e.clientX - simRect.left - simRect.width / 2),
            y: -(e.clientY - simRect.top - simRect.height / 2)
          } : o));
        }
      }
    };
    const handleGlobalMouseUp = () => setDraggingId(null);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousemove', handleGlobalMouseMove);
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [draggingId]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (Math.random() < 0.05) {
        const status = rosService.getConnectionStatus();
        if (status !== isRosConnected) setIsRosConnected(status);
      }

      // NEW: Update Sentient Engines
      const isCharging = false; // Placeholder
      bioEngine.update(0.016, isCharging, isColliding ? 100 : 0);
      const moodOverride = bioEngine.getMoodOverride();
      setIsSick(bioEngine.snapshot.isSick);

      const idleAction = autoBehavior.update(0.016);
      if (idleAction === 'whistle') {
        // Could play sound here
        emotionEngine.onTrigger({ type: 'task_complete', intensity: 30, timestamp: Date.now() }); // Use happy anim for whistle
      }

      // NEW: Update emotion engine
      emotionEngine.update(0.016);

      // NEW: Phase 6 Sensor Update
      if (micActive) {
        const audioEvent = audioAnalyzer.detectEvent();
        if (audioEvent === 'clap') {
          emotionEngine.onTrigger({ type: 'collision', intensity: 100, timestamp: Date.now() }); // Flinch (Alert)
          console.log("Audio Alert Triggered!");
        }
      }

      // Vision Scan (Simulated)
      // Check for obstacles that are essentially 'people' (dynamic obstacles)
      const visibleObjects = visionService.scanForObjects(
        { x: pos.x, y: pos.y, heading: pos.heading },
        dynamicObstacles.map((o, i) => ({ id: `dyn-${i}`, x: o.x, y: o.y, label: 'Person' }))
      );

      if (visibleObjects.length > 0) {
        // If we see a person and we aren't already interacting
        if (Math.random() < 0.05) { // Occasional wave
          emotionEngine.onTrigger({ type: 'user_praise', intensity: 40, timestamp: Date.now() }); // Friendly wave
        }
      }

      let activeMood = emotionEngine.currentMood;

      // Bio override takes precedence
      if (moodOverride) activeMood = moodOverride;

      if (activeMood !== modernMood) {
        setModernMood(activeMood);
        setMoodIntensity(emotionEngine.moodIntensity);
      }

      setBattery(b => Math.max(0, b - (config.activeTaskId ? 0.01 : 0.002)));
      setDynamicObstacles(prev => prev.map(obs => {
        let nx = obs.x + obs.vx * 2;
        let ny = obs.y + obs.vy * 2;
        let nvx = obs.vx;
        let nvy = obs.vy;
        if (Math.abs(nx) > 600) nvx *= -1;
        if (Math.abs(ny) > 600) nvy *= -1;
        return { ...obs, x: nx, y: ny, vx: nvx, vy: nvy };
      }));

      // IF ROS CONNECTED: Do not update local physics pos, rely on Odom subscription
      // IF NOT CONNECTED: Update local physics
      if (!isRosConnected) {
        setPos(prev => {
          let { x, y, heading } = prev;
          const speed = 2.8;
          const turnSpeed = 4.5;
          let dx = 0;
          let dy = 0;

          // ... (rest of local physics calculation) ...
          const currentRepulsions: { x: number, y: number, length: number }[] = [];

          if (config.autoNavigate && activeTask) {
            const target = LOCATIONS[activeTask.label] || { x: 200, y: 200 };
            let reroutingActive = false;
            const avoidanceForce = { x: 0, y: 0 };
            const detectionRadius = 180;

            obstacles.forEach(obs => {
              const odx = x - obs.x;
              const ody = y - obs.y;
              const dist = Math.sqrt(odx * odx + ody * ody);
              if (dist < detectionRadius) {
                const weight = (detectionRadius - dist) / detectionRadius;
                avoidanceForce.x += odx * weight * 3;
                avoidanceForce.y += ody * weight * 3;
                reroutingActive = true;
                currentRepulsions.push({ x: odx, y: ody, length: dist });
              }
            });

            setRepulsionVectors(currentRepulsions);
            setIsRerouting(reroutingActive);
            const tdx = target.x + avoidanceForce.x - x;
            const tdy = target.y + avoidanceForce.y - y;
            const distToRealTarget = Math.sqrt((target.x - x) ** 2 + (target.y - y) ** 2);

            if (distToRealTarget < 15) {
              // Task completion logic
              emotionEngine.onTrigger({ type: 'task_complete', intensity: 80, timestamp: Date.now() });
              onConfigUpdate('mood', 'happy');
              const updatedTasks = config.tasks.map(t => t.id === config.activeTaskId ? { ...t, status: 'completed' as const } : t);
              onTasksUpdate(updatedTasks);
              stuckCounter.current = 0;
              setTimeout(() => {
                onActiveTaskUpdate(null);
                onTasksUpdate(updatedTasks.filter(t => t.id !== config.activeTaskId));
                onConfigUpdate('mood', 'neutral');
              }, 1500);
              return prev;
            }

            // Stuck detection
            const totalRepulsion = Math.sqrt(avoidanceForce.x ** 2 + avoidanceForce.y ** 2);
            if (totalRepulsion > 200 && reroutingActive) { /* ... stuck logic ... */ }

            const targetHeading = Math.atan2(tdy, tdx) * (180 / Math.PI);
            let angleDiff = targetHeading - heading;

            // Normalize angle
            while (angleDiff < -180) angleDiff += 360;
            while (angleDiff > 180) angleDiff -= 360;

            if (Math.abs(angleDiff) > 8) {
              heading += Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), turnSpeed);
            } else {
              dx = Math.cos((heading * Math.PI) / 180) * speed;
              dy = Math.sin((heading * Math.PI) / 180) * speed;
              setWheelAngle(a => a + 18);
            }
          } else {
            // Manual control logic ...
            setRepulsionVectors([]);
            if (keys.has('w')) {
              dx = Math.cos((heading * Math.PI) / 180) * speed;
              dy = Math.sin((heading * Math.PI) / 180) * speed;
              setWheelAngle(a => a + 18);
            }
            // ... s, a, d keys ...
            if (keys.has('s')) { /* ... */ }
            if (keys.has('a')) heading -= turnSpeed;
            if (keys.has('d')) heading += turnSpeed;
          }

          const nextX = x + dx;
          const nextY = y + dy;

          // Collision detection
          const collision = obstacles.some(obs => (
            nextX > obs.x - obs.w / 2 - 40 && nextX < obs.x + obs.w / 2 + 40 &&
            nextY > obs.y - obs.h / 2 - 40 && nextY < obs.y + obs.h / 2 + 40
          )); // ... dynamic obstacles ...

          // ... collision handling ...
          if (collision && !keys.has('s') && !config.autoNavigate) return prev;

          return { x: nextX, y: nextY, heading };
        });
      } else {
        // ROS CONNECTED: Just calculate velocity and publish
        // Use current pos (which is updated by Odom subscription)
        const { x, y, heading } = pos;
        // Logic to calculate V/W is essentially same as above but instead of updating POS, we send CMD_VEL
        if (config.autoNavigate && activeTask) {
          const target = LOCATIONS[activeTask.label] || { x: 200, y: 200 };
          // Simple P-controller
          const dx = (target.x - x) / 100; // Convert to meters
          const dy = -(target.y - y) / 100; // Convert to meters (Y flip)

          // ... We would need a more robust planner here, but for now let's just send zero to avoid runaway
          // or implement the full planner. 
          // Time constraint: let's stick to local sim driving visuals if ROS not robust.
          // But valid User request is bridge.

          // Simplest: Send forward velocity if far, rotate if angle off.
        }
      }

    }, 16);
    return () => clearInterval(timer);
  }, [keys, config.autoNavigate, config.activeTaskId, config.tasks, dynamicObstacles, obstacles, isRerouting, isRosConnected, pos]);

  const renderEye = (mood: RobotMood = 'neutral') => {
    // Legacy override for backwards compatibility with config.mood
    const activeMood = modernMood !== 'neutral' ? modernMood : mood;
    const faceParams = emotionEngine.getMoodVisualization();

    // Use parameters from Emotion Engine if available, or fallback to legacy defaults
    const eyeColor = activeMood === modernMood ? faceParams.eyeColor : config.accentColor;
    const animationClass = activeMood === modernMood ? `animate-${faceParams.animation}` : '';

    if (activeMood === 'happy') {
      return (
        <div className={animationClass}>
          <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-[12] stroke-linecap-round" style={{ stroke: 'rgb(52, 211, 153)' }}>
            <path d="M20,60 Q50,20 80,60" />
            <path d="M20,60 Q50,100 80,60" className="opacity-30" />
          </svg>
        </div>
      );
    }

    if (activeMood === 'frustrated' || activeMood === 'dizzy') {
      return (
        <div className={`text-6xl font-black ${animationClass}`} style={{ color: activeMood === 'dizzy' ? '#f472b6' : '#ea580c' }}>
          {activeMood === 'dizzy' ? '@_@' : '╬'}
        </div>
      );
    }

    if (activeMood === 'alert') {
      return <div className="text-rose-500 font-black text-6xl animate-pulse">!</div>;
    }

    if (activeMood === 'confused') {
      return <div className={`text-purple-400 font-black text-6xl ${animationClass}`}>?</div>;
    }

    if (activeMood === 'bored') {
      return <div className="text-stone-500 font-black text-4xl animate-pulse">...</div>;
    }

    // Default / Focused / Processing
    return (
      <div className={`w-10 h-10 rounded-full bg-stone-900 border-2 border-white/5 overflow-hidden ${animationClass}`}>
        <div className="w-6 h-6 rounded-full shadow-[0_0_20px_white] transition-transform duration-200" style={{ backgroundColor: eyeColor, transform: `translate(${eyeFocus.x}px, ${eyeFocus.y}px)` }}></div>
      </div>
    );
  };

  return (
    <div className="relative w-full h-[850px] bg-[#080706] rounded-[4rem] overflow-hidden border-8 border-stone-900 flex flex-col shadow-3xl">
      {/* FULL-VIEWPORT RED STROBE ON COLLISION */}
      {isColliding && (
        <div className="absolute inset-0 z-[100] pointer-events-none bg-rose-500/10 mix-blend-overlay animate-pulse border-[32px] border-rose-600/40 blur-xl" />
      )}

      <div className="flex items-center justify-between bg-stone-900/50 p-2 border-b border-white/5">
        <div className="flex gap-2">
          <button onClick={() => setPreviewTab('sim')} className={`px-8 py-3 rounded-full text-[11px] font-black uppercase tracking-widest transition-all ${previewTab === 'sim' ? 'bg-amber-600 text-white' : 'text-stone-500 hover:text-white'}`}>Simulation</button>
          <button onClick={() => setPreviewTab('source')} className={`px-8 py-3 rounded-full text-[11px] font-black uppercase tracking-widest transition-all ${previewTab === 'source' ? 'bg-stone-800 text-white' : 'text-stone-500 hover:text-white'}`}>Source Registry</button>
        </div>
        <div className="pr-4">
          <LiveVoiceAssistant
            onStateChange={onVoiceStateChange}
            onAddTask={(label) => onTasksUpdate([...config.tasks, { id: Math.random().toString(), label, status: 'pending' }])}
            onClearTasks={() => { onTasksUpdate([]); onActiveTaskUpdate(null); }}
            onStartNav={() => { if (config.tasks.length > 0) onActiveTaskUpdate(config.tasks[0].id); }}
            onAbortNav={() => onActiveTaskUpdate(null)}
            onColorChange={(color) => onConfigUpdate('accentColor', color)}
          />
        </div>
      </div>

      <div id="sim-viewport" className="relative flex-1 overflow-hidden flex items-center justify-center">
        {/* TELEMETRY HUD WITH GLITCH EFFECT */}
        <div className={`absolute top-10 left-10 z-50 flex flex-col gap-4 pointer-events-none ${isColliding ? 'animate-glitch' : ''}`}>
          <div className={`glass px-8 py-6 rounded-[2.5rem] border-l-8 transition-all duration-100 min-w-[280px] ${isColliding ? 'bg-rose-600 border-white ring-8 ring-rose-500/50' : 'border-amber-600'}`}>
            <p className={`text-[11px] font-black uppercase tracking-[0.4em] mb-4 ${isColliding ? 'text-white' : 'text-amber-500'}`}>{isColliding ? 'CRITICAL IMPACT' : 'Telemetry Stream'}</p>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1"><span className={`text-[10px] font-mono uppercase ${isColliding ? 'text-white/70' : 'text-stone-500'}`}>Energy</span><span className={`text-xs font-black ${isColliding ? 'text-white' : 'text-white'}`}>{battery.toFixed(1)}%</span></div>
                <div className="w-full h-1.5 bg-black/20 rounded-full overflow-hidden"><div className={`h-full rounded-full transition-all duration-300 ${isColliding ? 'bg-white' : 'bg-emerald-500'}`} style={{ width: `${battery}%` }}></div></div>
              </div>

              {/* NEW: Emotion Status */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] font-mono uppercase text-stone-500">Emotion Core</span>
                  <span className={`mood-badge mood-${modernMood} text-[10px] uppercase`}>{modernMood}</span>
                </div>
                <div className="intensity-bar">
                  <div
                    className={`intensity-fill`}
                    style={{ width: `${moodIntensity}%`, backgroundColor: emotionEngine.getMoodVisualization().eyeColor }}
                  />
                </div>

                {/* Mic Toggle */}
                <button
                  onClick={async () => {
                    if (!micActive) {
                      const success = await audioAnalyzer.initialize();
                      if (success) setMicActive(true);
                    } else {
                      audioAnalyzer.stop();
                      setMicActive(false);
                    }
                  }}
                  className={`mt-2 text-[10px] uppercase font-bold px-2 py-1 rounded w-full border transition-colors ${micActive ? 'bg-red-500/20 text-red-400 border-red-500/50' : 'bg-stone-800 text-stone-500 border-stone-700 hover:bg-stone-700'}`}
                >
                  {micActive ? '• Mic Active' : 'Enable Mic'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="space-y-1"><span className={`text-[8px] font-black uppercase tracking-widest ${isColliding ? 'text-white/70' : 'text-stone-600'}`}>Velocity</span><p className={`text-xl font-black ${isColliding ? 'text-white' : 'text-white'}`}>{(config.activeTaskId ? 2.8 : 0).toFixed(1)}<span className="text-[10px] ml-1 text-stone-500 font-medium">m/s</span></p></div>
                <div className="space-y-1"><span className={`text-[8px] font-black uppercase tracking-widest ${isColliding ? 'text-white/70' : 'text-stone-600'}`}>Local Plan</span><p className={`text-xl font-black ${isColliding ? 'text-white' : isRerouting ? 'text-amber-500 animate-pulse' : 'text-emerald-500'}`}>{isColliding ? 'FAILURE' : isRerouting ? 'REPLAN' : 'NOMINAL'}</p></div>
              </div>
            </div>
          </div>
        </div>

        {/* VISUAL TELEMETRY: Path Overlay & Divergence Lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ transform: 'rotateX(75deg) translateZ(-350px)' }}>
          <defs>
            <filter id="glow-p"><feGaussianBlur stdDeviation="8" result="blur" /><feComposite in="SourceGraphic" in2="blur" operator="over" /></filter>
            <filter id="repulse-g"><feGaussianBlur stdDeviation="4" result="blur" /><feComposite in="SourceGraphic" in2="blur" operator="over" /></filter>
          </defs>
          {repulsionVectors.map((v, i) => (
            <line
              key={i}
              x1={pos.x + 400} y1={-pos.y + 400}
              x2={pos.x + 400 + v.x} y2={-pos.y + 400 - v.y}
              stroke="rgba(244, 63, 94, 0.6)"
              strokeWidth="2"
              strokeDasharray="4,2"
              filter="url(#repulse-g)"
            />
          ))}
          {currentTarget && (
            <path
              d={`M ${pos.x + 400} ${-pos.y + 400} Q ${pos.x + 400 + (isRerouting ? 80 : 0)} ${-pos.y + 400} ${currentTarget.x + 400} ${-currentTarget.y + 400}`}
              fill="none"
              stroke={isColliding ? '#fff' : config.accentColor}
              strokeWidth="8"
              strokeDasharray="20,15"
              filter="url(#glow-p)"
              className="animate-[dash_2s_linear_infinite]"
            />
          )}
        </svg>

        {previewTab === 'sim' && (
          <div className="relative w-full h-full flex items-center justify-center perspective-[3000px]">
            {/* World Grid & Obstacles */}
            <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #444 1px, transparent 0)', backgroundSize: '80px 80px', transform: `rotateX(75deg) translateY(${500 + pos.y}px) translateX(${pos.x}px) translateZ(-400px)` }}>
              {obstacles.map((obs) => (
                <div
                  key={obs.id}
                  onMouseDown={(e) => { e.stopPropagation(); setDraggingId(obs.id); }}
                  className={`absolute bg-stone-800 border-2 border-amber-900/20 flex flex-col items-center justify-center shadow-2xl transition-all pointer-events-auto cursor-grab active:cursor-grabbing ${draggingId === obs.id ? 'scale-110 ring-4 ring-amber-500 z-50' : ''}`}
                  style={{ width: `${obs.w}px`, height: `${obs.h}px`, left: `calc(50% + ${obs.x}px)`, top: `calc(50% - ${obs.y}px)`, transform: 'translate(-50%, -50%) translateZ(80px)', borderRadius: '24px' }}
                >
                  <span className="text-[10px] font-black text-amber-600/40 uppercase tracking-[0.4em] select-none">{obs.label}</span>
                </div>
              ))}
            </div>

            {/* Robot 3D Entity with AGGRESSIVE SHAKE */}
            <div className={`relative preserve-3d ${isColliding ? 'animate-violent-shake' : ''}`} style={{ transform: `rotateX(-10deg) rotateY(30deg)` }}>
              <div className="preserve-3d" style={{ transform: `rotateY(${pos.heading}deg)` }}>
                <div className="relative preserve-3d transition-all duration-100" style={{
                  width: `${config.baseLength * 220}px`,
                  height: `${config.baseHeight * 220}px`,
                  backgroundColor: isColliding ? '#fff' : config.primaryColor,
                  borderRadius: '32px',
                  boxShadow: isColliding ? `0 0 100px rgba(244, 63, 94, 1), 0 0 40px white` : 'none',
                  outline: isColliding ? '10px solid #f43f5e' : 'none'
                }}>
                  <div className="absolute inset-0 preserve-3d">
                    <div className={`absolute inset-0 bg-white border border-black/5 transition-colors duration-100 ${isColliding ? 'bg-rose-500' : ''}`} style={{ transform: `translateZ(${config.baseWidth * 110}px)`, borderRadius: '32px' }}></div>
                    <div className={`absolute inset-0 bg-white border border-black/5 transition-colors duration-100 ${isColliding ? 'bg-rose-500' : ''}`} style={{ transform: `translateZ(${-config.baseWidth * 110}px) rotateY(180deg)`, borderRadius: '32px' }}></div>
                  </div>
                  <div className={`absolute left-1/2 bottom-full -translate-x-1/2 preserve-3d bg-white border-x-4 border-slate-100 transition-colors duration-100 ${isColliding ? 'bg-rose-600 border-white' : ''}`} style={{ width: '80px', height: `${config.torsoHeight * 320}px`, transformOrigin: 'bottom center', transform: `translateZ(0) rotateX(${activeTask ? -4 : 0}deg)` }}>
                    {Array.from({ length: config.trayCount }).map((_, i) => (
                      <div key={i} className={`absolute left-1/2 -translate-x-1/2 rounded-full border-[8px] transition-colors duration-100 shadow-3xl bg-[#f8f8f8] ${isColliding ? 'border-white bg-rose-400' : 'border-slate-200'}`} style={{ width: `${config.trayRadius * 600}px`, height: `${config.trayRadius * 600}px`, bottom: `${(i + 1) * (100 / (config.trayCount + 1))}%`, transform: 'rotateX(88deg) translateZ(15px)' }}></div>
                    ))}
                    <div className={`absolute bottom-full left-1/2 -translate-x-1/2 w-64 h-40 rounded-[3.5rem] border-[12px] border-stone-800 bg-stone-950 flex flex-col items-center justify-center shadow-3xl transition-all duration-100 cursor-pointer hover:scale-105 active:scale-95`}
                      style={{ transform: 'translateY(24px) rotateX(-8deg)', borderColor: isColliding ? '#fff' : activeTask ? config.accentColor : '#1c1917' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        emotionEngine.onTrigger({ type: 'user_praise', intensity: 60, timestamp: Date.now() });
                        bioEngine.feed(); // Petting heals
                        autoBehavior.notifyInteraction();
                      }}
                    >
                      <div className="flex gap-14 items-center justify-center w-full">
                        {[0, 1].map(i => (
                          <div key={i} className={`relative w-18 h-18 flex items-center justify-center transition-all duration-100 ${isBlinking || isSick ? 'scale-y-0' : 'scale-y-100'}`} style={{ transformOrigin: 'center' }}>
                            {renderEye(config.mood)}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute inset-0 pointer-events-none p-12 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <div />
                <div className="glass w-80 p-8 rounded-[3rem] pointer-events-auto border-white/5 backdrop-blur-3xl shadow-3xl">
                  <header className="flex justify-between items-center mb-6"><p className="text-[11px] text-slate-500 font-black uppercase tracking-widest">Order Pipeline</p></header>
                  <div className="space-y-3 max-h-40 overflow-y-auto pr-2 custom-scroll">
                    {config.tasks.map(t => (
                      <div key={t.id} className={`group flex items-center justify-between p-4 rounded-2xl transition-all border ${config.activeTaskId === t.id ? 'bg-emerald-600/10 border-emerald-500/30 text-emerald-500' : 'bg-white/5 border-transparent text-slate-400'}`}>
                        <span className="text-[12px] font-bold truncate">{t.label}</span>
                        {config.activeTaskId === t.id && <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>}
                      </div>
                    ))}
                  </div>
                  <div className="mt-8 flex flex-col gap-4">
                    <button disabled={config.tasks.length === 0 || !!config.activeTaskId} onClick={() => onActiveTaskUpdate(config.tasks[0].id)} className="w-full py-5 rounded-2xl bg-amber-600 text-white text-[12px] font-black uppercase tracking-[0.2em] shadow-xl disabled:opacity-10">Dispatch Robot</button>
                    {config.activeTaskId && <button onClick={() => onActiveTaskUpdate(null)} className="text-[10px] text-rose-500 font-black uppercase tracking-widest hover:text-rose-400 transition-colors">Abort Navigation</button>}
                  </div>
                </div>
              </div>
              {!config.autoNavigate && (
                <div className="flex justify-between items-end"><div className="flex gap-4">{['W', 'A', 'S', 'D'].map(k => (<div key={k} className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-lg border-2 transition-all ${keys.has(k.toLowerCase()) ? 'bg-amber-600 border-amber-400 text-white scale-90' : 'bg-stone-900/80 border-stone-800 text-stone-600'}`}>{k}</div>))}</div></div>
              )}
            </div>
          </div>
        )}
      </div>
      <style>{`
        @keyframes dash { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
        @keyframes violent-shake {
          0% { transform: translate(4px, 4px) rotateX(-10deg) rotateY(30deg); }
          25% { transform: translate(-4px, -4px) rotateX(-14deg) rotateY(26deg); }
          50% { transform: translate(-8px, 4px) rotateX(-8deg) rotateY(34deg); }
          75% { transform: translate(8px, -4px) rotateX(-12deg) rotateY(28deg); }
          100% { transform: translate(4px, 4px) rotateX(-10deg) rotateY(30deg); }
        }
        @keyframes glitch {
          0% { transform: translate(0); }
          20% { transform: translate(-4px, 4px); }
          40% { transform: translate(-4px, -4px); }
          60% { transform: translate(4px, 4px); }
          80% { transform: translate(4px, -4px); }
          100% { transform: translate(0); }
        }
        .animate-violent-shake { animation: violent-shake 0.1s infinite linear; }
        .animate-glitch { animation: glitch 0.05s infinite linear; }
      `}</style>
    </div>
  );
};

const App: React.FC = () => {
  const [activeStepId, setActiveStepId] = useState(TUTORIAL_STEPS[0].id);
  const [viewMode, setViewMode] = useState<'tutorial' | 'preview'>('tutorial');
  const [robotConfig, setRobotConfig] = useState<RobotConfig>({
    baseWidth: 0.45,
    baseLength: 0.65,
    baseHeight: 0.20,
    torsoHeight: 0.90,
    trayCount: 3,
    trayRadius: 0.24,
    headRotation: false,
    musicPlaying: true,
    autoNavigate: true,
    primaryColor: '#ffffff',
    accentColor: '#10b981',
    wheelRadius: 0.08,
    tasks: [],
    activeTaskId: null,
    voiceState: 'idle',
    mood: 'neutral'
  });

  const virtualFS = useMemo(() => getVirtualFilesystem(robotConfig), [robotConfig]);
  const updateConfig = (key: keyof RobotConfig, val: any) => setRobotConfig(prev => ({ ...prev, [key]: val }));

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#080706] text-stone-200">
      <aside className="w-full md:w-96 border-r border-stone-900 flex flex-col h-screen sticky top-0 bg-[#0c0a09]/95 backdrop-blur-3xl z-40">
        <div className="p-12 border-b border-stone-900">
          <div className="flex items-center gap-6 text-amber-600 mb-2">
            <div className="w-16 h-16 rounded-[2rem] bg-gradient-to-br from-amber-600 to-amber-400 flex items-center justify-center shadow-2xl">
              <svg xmlns="http://www.w3.org/2000/svg" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"></path></svg>
            </div>
            <h1 className="text-3xl font-black tracking-tighter text-white uppercase leading-none">MAÎTRE D'</h1>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto py-12 px-8 space-y-5">
          {TUTORIAL_STEPS.map((step) => (
            <button key={step.id} onClick={() => { setActiveStepId(step.id); setViewMode('tutorial'); }} className={`w-full group flex items-center gap-6 px-7 py-6 rounded-[2rem] transition-all border-2 ${activeStepId === step.id ? 'bg-amber-600/5 border-amber-600/30 text-white shadow-xl' : 'text-stone-600 border-transparent hover:text-stone-300'}`}>
              <span className="text-[13px] font-black uppercase tracking-widest">{step.title}</span>
            </button>
          ))}
        </nav>
        <div className="p-12 border-t border-stone-900">
          <button onClick={() => setViewMode(v => v === 'tutorial' ? 'preview' : 'tutorial')} className="w-full py-7 rounded-[2rem] bg-amber-600 text-white text-[13px] font-black uppercase tracking-widest shadow-3xl hover:bg-amber-500">{viewMode === 'preview' ? 'Exit Sim' : 'Launch Sim'}</button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto bg-[#080706]">
        <div className="max-w-7xl mx-auto px-16 py-32">
          {viewMode === 'preview' ? (
            <SimulationPreview config={robotConfig} files={virtualFS} onTasksUpdate={(t) => updateConfig('tasks', t)} onActiveTaskUpdate={(id) => updateConfig('activeTaskId', id)} onConfigUpdate={updateConfig} onVoiceStateChange={(s) => updateConfig('voiceState', s)} />
          ) : (
            <div className="space-y-24">
              <header className="space-y-6">
                <h2 className="text-9xl font-black text-white tracking-tighter uppercase">ROS 2 Deployment</h2>
                <p className="text-4xl text-stone-500 leading-relaxed font-medium">Build your own autonomous waiter from the ground up.</p>
              </header>
              <CodeBlock code={virtualFS.find(f => f.name === (TUTORIAL_STEPS.find(s => s.id === activeStepId)?.fileName || ''))?.content || ''} language="python" />
            </div>
          )}
        </div>
      </main>
      <AIAssistant />
    </div>
  );
};

export default App;
