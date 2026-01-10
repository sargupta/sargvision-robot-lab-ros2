// Helper snippet to manually add mood indicator to HUD
// Insert this into App.tsx around line 368 after the velocity/plan grid closing </div>

{/* NEW: Emotion Status Indicator */ }
<div className="pt-4 border-t border-white/5">
    <div className="flex justify-between items-center mb-2">
        <span className={`text-[8px] font-black uppercase tracking-widest ${isColliding ? 'text-white/70' : 'text-stone-600'}`}>
            Mood State
        </span>
        <span className={`px-2 py-1 rounded text-[9px] font-bold mood-badge mood-${modernMood}`}>
            {modernMood.toUpperCase()}
        </span>
    </div>
    <div className="intensity-bar">
        <div
            className={`intensity-fill ${modernMood === 'happy' ? 'bg-emerald-400' :
                    modernMood === 'frustrated' ? 'bg-orange-600' :
                        modernMood === 'confused' ? 'bg-purple-400' :
                            modernMood === 'alert' ? 'bg-rose-500' :
                                modernMood === 'bored' ? 'bg-gray-400' :
                                    modernMood === 'focused' ? 'bg-amber-500' :
                                        'bg-slate-300'
                }`}
            style={{ width: `${moodIntensity}%` }}
        />
    </div>
    <p className="text-[8px] text-stone-600 mt-1 text-right">
        {moodIntensity.toFixed(0)}% Intensity
    </p>
</div>

// Enhanced renderEye function (replace existing around line 311)
const renderEye = (mood: RobotMood = 'neutral') => {
    // Check modern moods first
    if (modernMood === 'confused') {
        return (
            <div className="text-purple-400 font-black text-6xl animate-sway" style={{ opacity: (moodIntensity / 100) + 0.3 }}>
                ？
            </div>
        );
    }

    if (modernMood === 'frustrated') {
        return (
            <div className="text-orange-600 font-black text-6xl animate-shake" style={{ opacity: (moodIntensity / 100) + 0.3 }}>
                ╬
            </div>
        );
    }

    if (modernMood === 'bored') {
        return (
            <div className="text-gray-400 font-medium text-4xl opacity-50">
                ...
            </div>
        );
    }

    // Fall back to legacy mood rendering
    switch (mood) {
        case 'happy':
            return (
                <div className="animate-bounce">
                    <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-[12] stroke-linecap-round" style={{ stroke: config.accentColor }}>
                        <path d="M20,60 Q50,20 80,60" />
                        <path d="M20,60 Q50,100 80,60" className="opacity-30" />
                    </svg>
                </div>
            );
        case 'alert':
            return <div className="text-rose-500 font-black text-6xl animate-pulse">!</div>;
        case 'processing':
            return <div className="w-12 h-12 rounded-full border-[6px] border-t-transparent animate-spin" style={{ borderColor: config.accentColor }}></div>;
        case 'focused':
            return <div className="w-16 h-3 bg-stone-900 rounded-full border-2 border-white/20 relative overflow-hidden"><div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-full" style={{ backgroundColor: config.accentColor }}></div></div>;
        default:
            return (
                <div className="w-10 h-10 rounded-full bg-stone-900 border-2 border-white/5 overflow-hidden">
                    <div className="w-6 h-6 rounded-full shadow-[0_0_20px_white] transition-transform duration-200" style={{ backgroundColor: config.accentColor, transform: `translate(${eyeFocus.x}px, ${eyeFocus.y}px)` }}></div>
                </div>
            );
    }
};
