
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { TUTORIAL_STEPS, generateXacro } from './constants';
import { CodeBlock } from './components/CodeBlock';
import { AIAssistant } from './components/AIAssistant';
import { RobotConfig } from './types';

const SimulationPreview: React.FC<{ config: RobotConfig }> = ({ config }) => {
  const [pos, setPos] = useState({ x: 0, y: 0, heading: 0 });
  const [isLidarActive, setIsLidarActive] = useState(true);
  const [isDropped, setIsDropped] = useState(false);
  const [keys, setKeys] = useState<Set<string>>(new Set());

  // Teleop Logic
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => setKeys(prev => new Set(prev).add(e.key.toLowerCase()));
    const handleKeyUp = (e: KeyboardEvent) => setKeys(prev => {
      const next = new Set(prev);
      next.delete(e.key.toLowerCase());
      return next;
    });

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setPos(prev => {
        let { x, y, heading } = prev;
        const speed = 2;
        const turnSpeed = 3;

        if (keys.has('w')) {
          x += Math.cos((heading * Math.PI) / 180) * speed;
          y += Math.sin((heading * Math.PI) / 180) * speed;
        }
        if (keys.has('s')) {
          x -= Math.cos((heading * Math.PI) / 180) * speed;
          y -= Math.sin((heading * Math.PI) / 180) * speed;
        }
        if (keys.has('a')) heading -= turnSpeed;
        if (keys.has('d')) heading += turnSpeed;

        return { x, y, heading };
      });
    }, 16);
    return () => clearInterval(timer);
  }, [keys]);

  return (
    <div className="relative w-full h-[650px] bg-[#020617] rounded-[3rem] overflow-hidden border border-slate-800 flex items-center justify-center perspective-[2000px] shadow-2xl group">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-500/5 via-transparent to-transparent"></div>

      {/* Infinite Grid Floor */}
      <div className="absolute inset-0 transition-transform duration-75 ease-linear" 
           style={{ 
             backgroundImage: 'linear-gradient(#4f46e5 1px, transparent 1px), linear-gradient(90deg, #4f46e5 1px, transparent 1px)',
             backgroundSize: '60px 60px',
             transform: `rotateX(75deg) translateY(${200 + pos.y}px) translateX(${pos.x}px) translateZ(-150px)`,
             transformOrigin: 'center center',
             opacity: 0.15
           }}>
      </div>

      {/* ASSEMBLY STAGE / ROBOT */}
      <div className="relative preserve-3d transition-all duration-500" 
           style={{ 
             transform: `rotateX(-15deg) rotateY(${45}deg) translateY(${isDropped ? 0 : -300}px)`,
             transition: isDropped ? 'transform 0.8s cubic-bezier(0.47, 0, 0.74, 0.71)' : 'none'
           }}>
        
        {/* ROTATION WRAPPER FOR TELEOP */}
        <div className="preserve-3d" style={{ transform: `rotateY(${pos.heading}deg)` }}>
          
          {/* CHASSIS MODULE */}
          <div className="relative preserve-3d" style={{ 
            width: `${config.chassisLength * 200}px`, 
            height: `${config.chassisHeight * 200}px`,
          }}>
            {/* Main Chassis Box */}
            <div className="absolute inset-0 preserve-3d">
              <div className="absolute inset-0 border border-white/20 shadow-[inset_0_0_20px_rgba(255,255,255,0.1)]" style={{ backgroundColor: config.primaryColor, transform: `translateZ(${config.chassisWidth * 100}px)` }}></div>
              <div className="absolute inset-0 border border-white/20" style={{ backgroundColor: config.primaryColor, transform: `translateZ(${-config.chassisWidth * 100}px) rotateY(180deg)` }}></div>
              <div className="absolute inset-0 border border-white/20" style={{ 
                backgroundColor: config.primaryColor, 
                width: `${config.chassisWidth * 200}px`,
                left: '50%',
                transform: `translateX(-50%) rotateY(90deg) translateZ(${config.chassisLength * 100}px)` 
              }}></div>
              <div className="absolute inset-0 border border-white/20" style={{ 
                backgroundColor: config.primaryColor, 
                width: `${config.chassisWidth * 200}px`,
                left: '50%',
                transform: `translateX(-50%) rotateY(-90deg) translateZ(${config.chassisLength * 100}px)` 
              }}></div>
              {/* TOP PLATE */}
              <div className="absolute inset-0 border border-white/20 overflow-hidden" style={{ 
                backgroundColor: config.secondaryColor, 
                height: `${config.chassisWidth * 200}px`,
                top: '50%',
                transform: `translateY(-50%) rotateX(90deg) translateZ(${config.chassisHeight * 100}px)` 
              }}>
                <div className="w-full h-full bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(255,255,255,0.05)_10px,rgba(255,255,255,0.05)_20px)]"></div>
              </div>
            </div>

            {/* SENSOR MAST SYSTEM */}
            <div className="absolute preserve-3d" style={{ left: '80%', bottom: '100%', transform: 'translateX(-50%)' }}>
              <div className="relative preserve-3d bg-slate-700 border border-slate-600" style={{ width: `${config.mastWidth * 100}px`, height: `${config.mastHeight * 100}px` }}>
                 <div className="absolute bottom-full left-1/2 -translate-x-1/2 preserve-3d bg-slate-800 border border-slate-500" style={{ width: `${config.mastWidth * 70}px`, height: `${config.mastHeight * 80}px`, transform: 'translateZ(2px)' }}>
                   {/* Rotating Lidar */}
                   <div className={`absolute bottom-full left-1/2 -translate-x-1/2 w-12 h-6 bg-slate-950 rounded-lg border border-indigo-500 flex items-center justify-center ${config.lidarRotation ? 'animate-[spin_1s_linear_infinite]' : ''}`}>
                      {isLidarActive && (
                        <div className="absolute inset-0 overflow-hidden rounded-lg">
                          <div className="w-full h-1 bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,1)]"></div>
                        </div>
                      )}
                      <div className="w-1 h-full bg-indigo-500/50"></div>
                   </div>
                 </div>
              </div>
            </div>

            {/* WHEELS (Rotating) */}
            {[
              { x: '15%', z: config.chassisWidth * 100 + 15 },
              { x: '15%', z: -(config.chassisWidth * 100 + 15) },
              { x: '85%', z: config.chassisWidth * 100 + 15 },
              { x: '85%', z: -(config.chassisWidth * 100 + 15) },
            ].map((w, i) => (
              <div key={i} className="absolute rounded-full border-[4px] border-slate-900 bg-slate-950 overflow-hidden" style={{ 
                width: `${config.wheelRadius * 400}px`,
                height: `${config.wheelRadius * 400}px`,
                left: w.x,
                top: '80%',
                transform: `translateX(-50%) translateZ(${w.z}px) rotateY(90deg) rotateX(${keys.has('w') || keys.has('s') ? (keys.has('w') ? -pos.x : pos.x) : 0}deg)`
              }}>
                <div className="w-full h-1 bg-slate-800 absolute top-1/2 -translate-y-1/2"></div>
                <div className="h-full w-1 bg-slate-800 absolute left-1/2 -translate-x-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* HUD OVERLAYS */}
      <div className="absolute top-10 left-10 flex flex-col gap-4 pointer-events-none">
        <div className="glass px-6 py-4 rounded-3xl border-l-4 border-indigo-500 shadow-2xl">
          <p className="text-[10px] text-indigo-400 uppercase tracking-[0.2em] font-black mb-1">Telemetry Stream</p>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1 font-mono text-[11px]">
            <span className="text-slate-500">POS_X:</span><span className="text-white text-right">{pos.x.toFixed(1)}</span>
            <span className="text-slate-500">POS_Y:</span><span className="text-white text-right">{pos.y.toFixed(1)}</span>
            <span className="text-slate-500">HDG:</span><span className="text-white text-right">{pos.heading.toFixed(0)}°</span>
            <span className="text-slate-500">SPD:</span><span className="text-white text-right">{keys.size > 0 ? '1.2 m/s' : '0.0 m/s'}</span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-10 left-10 flex gap-4">
        <div className="glass px-6 py-4 rounded-3xl border border-slate-800 flex items-center gap-6">
          <div className="flex flex-col gap-1">
             <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Controls</span>
             <div className="flex gap-2">
                {['W', 'A', 'S', 'D'].map(k => (
                  <div key={k} className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs border ${keys.has(k.toLowerCase()) ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-slate-900 border-slate-700 text-slate-500'}`}>
                    {k}
                  </div>
                ))}
             </div>
          </div>
          <div className="h-10 w-px bg-slate-800"></div>
          <button 
            onClick={() => setIsDropped(!isDropped)}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isDropped ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-green-500/10 text-green-500 border border-green-500/20'}`}
          >
            {isDropped ? 'Reset Physics' : 'Drop Test'}
          </button>
        </div>
      </div>

      <div className="absolute bottom-10 right-10">
        <div className="glass p-2 rounded-2xl border border-slate-800 flex items-center gap-2">
           <button 
             onClick={() => setIsLidarActive(!isLidarActive)}
             className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isLidarActive ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-500'}`}
           >
             {isLidarActive ? 'Lidar: ON' : 'Lidar: OFF'}
           </button>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [activeStepId, setActiveStepId] = useState(TUTORIAL_STEPS[0].id);
  const [viewMode, setViewMode] = useState<'tutorial' | 'preview'>('tutorial');
  const [robotConfig, setRobotConfig] = useState<RobotConfig>({
    chassisWidth: 0.5,
    chassisLength: 0.8,
    chassisHeight: 0.2,
    wheelRadius: 0.12,
    wheelWidth: 0.08,
    mastHeight: 0.4,
    mastWidth: 0.04,
    lidarRotation: true,
    payloadModules: 2,
    primaryColor: '#1e293b',
    secondaryColor: '#4f46e5',
    accentColor: '#ec4899'
  });

  const activeStep = useMemo(() => {
    const step = TUTORIAL_STEPS.find(s => s.id === activeStepId) || TUTORIAL_STEPS[0];
    if (step.id === 'urdf') {
      return { ...step, code: generateXacro(robotConfig) };
    }
    return step;
  }, [activeStepId, robotConfig]);

  const updateConfig = (key: keyof RobotConfig, val: any) => {
    setRobotConfig(prev => ({ ...prev, [key]: val }));
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#020617] text-slate-200 antialiased selection:bg-indigo-500/30">
      <style>{`
        .preserve-3d { transform-style: preserve-3d; }
        @keyframes spin {
          0% { transform: rotateZ(0deg); }
          100% { transform: rotateZ(360deg); }
        }
        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #6366f1;
          cursor: pointer;
          border: 4px solid #1e1b4b;
        }
      `}</style>

      {/* Sidebar */}
      <aside className="w-full md:w-80 border-r border-slate-800/50 flex flex-col h-screen sticky top-0 bg-[#020617]/80 backdrop-blur-2xl z-40">
        <div className="p-8 border-b border-slate-800/50">
          <div className="flex items-center gap-4 text-indigo-500 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-800 flex items-center justify-center shadow-xl shadow-indigo-500/20">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter text-white leading-none">ROBOT LAB</h1>
              <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest">ROS2 Sim Hub</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-8 px-5">
          <div className="space-y-3">
            {TUTORIAL_STEPS.map((step, idx) => (
              <button
                key={step.id}
                onClick={() => { setActiveStepId(step.id); setViewMode('tutorial'); }}
                className={`w-full group flex items-center gap-4 px-5 py-4 rounded-[1.25rem] transition-all duration-500 border-2 ${
                  activeStepId === step.id 
                  ? 'bg-indigo-600/10 border-indigo-500/50 text-white shadow-2xl shadow-indigo-500/10' 
                  : 'bg-transparent border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-900/50'
                }`}
              >
                <div className={`flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs transition-all duration-500 ${
                  activeStepId === step.id ? 'bg-indigo-500 text-white scale-110 shadow-lg' : 'bg-slate-800 text-slate-500'
                }`}>
                  {idx + 1}
                </div>
                <span className="text-sm font-bold tracking-tight">{step.title.split('. ')[1]}</span>
              </button>
            ))}
          </div>
        </nav>

        <div className="p-8 border-t border-slate-800/50">
          <button 
            onClick={() => setViewMode(v => v === 'tutorial' ? 'preview' : 'tutorial')}
            className={`w-full py-5 rounded-2xl flex items-center justify-center gap-4 text-xs font-black uppercase tracking-[0.2em] transition-all duration-500 ${
              viewMode === 'preview' 
              ? 'bg-slate-800 text-red-500 border-2 border-red-500/20 shadow-xl' 
              : 'bg-indigo-600 text-white shadow-2xl shadow-indigo-600/30 hover:scale-[1.05] active:scale-95'
            }`}
          >
            {viewMode === 'preview' ? 'Exit Simulator' : 'Enter 3D Sandbox'}
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-1 overflow-y-auto bg-slate-950 relative">
        <div className="max-w-6xl mx-auto px-10 py-20">
          {viewMode === 'preview' ? (
            <div className="space-y-12 animate-in fade-in zoom-in-95 duration-700">
               <div className="flex flex-col gap-2">
                  <h2 className="text-6xl font-black text-white tracking-tighter">SIMULATION SANDBOX</h2>
                  <p className="text-slate-500 text-lg max-w-2xl font-medium">
                    Test your robot's kinematic configuration. Use <span className="text-indigo-400 font-bold">WASD</span> to drive and verify clearances.
                  </p>
               </div>
               
               <SimulationPreview config={robotConfig} />
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="glass p-8 rounded-[2rem] border border-slate-800/50">
                    <h4 className="text-white font-black text-sm uppercase tracking-widest mb-4">Physics Properties</h4>
                    <div className="space-y-3 font-mono text-xs text-slate-400">
                      <div className="flex justify-between"><span>Gravity Vector:</span><span className="text-indigo-400">[0, 0, -9.81]</span></div>
                      <div className="flex justify-between"><span>Friction (Mu):</span><span className="text-indigo-400">0.8</span></div>
                      <div className="flex justify-between"><span>Integration:</span><span className="text-indigo-400">Step (16ms)</span></div>
                    </div>
                  </div>
                  <div className="glass p-8 rounded-[2rem] border border-slate-800/50">
                    <h4 className="text-white font-black text-sm uppercase tracking-widest mb-4">Live Sensors</h4>
                    <div className="space-y-3 font-mono text-xs text-slate-400">
                      <div className="flex justify-between"><span>Laser Scanner:</span><span className="text-green-400">STREAMING</span></div>
                      <div className="flex justify-between"><span>Wheel Odom:</span><span className="text-green-400">ACTIVE</span></div>
                      <div className="flex justify-between"><span>IMU (Est):</span><span className="text-green-400">NOMINAL</span></div>
                    </div>
                  </div>
               </div>
            </div>
          ) : (
            <div className="space-y-16">
              <header className="space-y-6">
                <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-widest">
                  {activeStep.title.split('. ')[0]}
                </div>
                <h2 className="text-7xl font-black text-white tracking-tighter leading-[0.9]">{activeStep.title.split('. ')[1]}</h2>
                <p className="text-2xl text-slate-400 leading-relaxed max-w-4xl font-medium">{activeStep.description}</p>
              </header>

              {activeStepId === 'urdf' && (
                <div className="bg-slate-900/40 rounded-[3.5rem] p-12 border border-slate-800/50 backdrop-blur-3xl">
                   <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                    <div className="space-y-10">
                       <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Robot Dimensions</h4>
                       <div className="space-y-8">
                         {[
                           {id: 'chassisWidth', label: 'Width (Y)', min: 0.3, max: 1.0, step: 0.05},
                           {id: 'chassisLength', label: 'Length (X)', min: 0.4, max: 1.2, step: 0.05},
                           {id: 'chassisHeight', label: 'Height (Z)', min: 0.05, max: 0.3, step: 0.01}
                         ].map(ctrl => (
                           <div key={ctrl.id}>
                              <div className="flex justify-between text-[11px] font-bold mb-4">
                                <span className="text-slate-500 uppercase">{ctrl.label}</span>
                                <span className="text-indigo-400">{(robotConfig as any)[ctrl.id]}m</span>
                              </div>
                              <input type="range" min={ctrl.min} max={ctrl.max} step={ctrl.step} value={(robotConfig as any)[ctrl.id]} onChange={e => updateConfig(ctrl.id as any, parseFloat(e.target.value))} className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500" />
                           </div>
                         ))}
                       </div>
                    </div>
                    <div className="space-y-10">
                       <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Visual Branding</h4>
                       <div className="grid grid-cols-3 gap-4">
                          {['#1e293b', '#ef4444', '#10b981', '#f59e0b', '#ec4899', '#6366f1'].map(c => (
                            <button 
                              key={c} 
                              onClick={() => updateConfig('primaryColor', c)} 
                              className={`h-14 rounded-2xl border-2 transition-all ${robotConfig.primaryColor === c ? 'border-white scale-110 shadow-lg' : 'border-transparent'}`} 
                              style={{ backgroundColor: c }} 
                            />
                          ))}
                       </div>
                       <button onClick={() => setViewMode('preview')} className="w-full py-5 rounded-2xl bg-indigo-600/10 border border-indigo-500/30 text-indigo-400 font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all">
                         Test Configuration in Sandbox
                       </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
                {activeStep.command && (
                  <div className="space-y-6">
                    <h3 className="text-xs font-black text-slate-600 uppercase tracking-[0.4em]">Execution Sequence</h3>
                    <CodeBlock code={activeStep.command} language="bash" />
                  </div>
                )}
                {activeStep.code && (
                  <div className="space-y-6">
                    <h3 className="text-xs font-black text-slate-600 uppercase tracking-[0.4em]">Resource Definition</h3>
                    <CodeBlock 
                      code={activeStep.code} 
                      language={activeStep.language} 
                      fileName={activeStep.fileName} 
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-20 border-t border-slate-900">
                <button
                  disabled={activeStepId === TUTORIAL_STEPS[0].id}
                  onClick={() => setActiveStepId(TUTORIAL_STEPS[TUTORIAL_STEPS.findIndex(s => s.id === activeStepId) - 1].id)}
                  className="px-10 py-5 rounded-[2rem] border-2 border-slate-800 text-slate-500 font-black uppercase tracking-widest hover:text-white hover:bg-slate-900 disabled:opacity-20 transition-all flex items-center gap-4"
                >
                  Back
                </button>
                <button
                  disabled={activeStepId === TUTORIAL_STEPS[TUTORIAL_STEPS.length - 1].id}
                  onClick={() => setActiveStepId(TUTORIAL_STEPS[TUTORIAL_STEPS.findIndex(s => s.id === activeStepId) + 1].id)}
                  className="px-12 py-5 rounded-[2rem] bg-indigo-600 text-white font-black uppercase tracking-[0.2em] hover:bg-indigo-500 active:scale-95 transition-all shadow-2xl disabled:opacity-20 flex items-center gap-4"
                >
                  Proceed
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <AIAssistant />
    </div>
  );
};

export default App;
