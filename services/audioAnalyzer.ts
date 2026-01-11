
export class AudioAnalyzerService {
    private audioContext: AudioContext | null = null;
    private analyser: AnalyserNode | null = null;
    private dataArray: Uint8Array | null = null;
    private source: MediaStreamAudioSourceNode | null = null;
    private isListening: boolean = false;

    // Configuration
    private readonly CLAP_THRESHOLD = 200; // 0-255 scale
    private readonly COOLDOWN_MS = 1000;
    private lastTriggerTime: number = 0;

    async initialize(): Promise<boolean> {
        try {
            this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 256;
            this.source = this.audioContext.createMediaStreamSource(stream);
            this.source.connect(this.analyser);

            this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
            this.isListening = true;
            console.log('[AudioAnalyzer] Microphone connected successfully.');
            return true;
        } catch (e) {
            console.error('[AudioAnalyzer] Microphone access denied or failed:', e);
            return false;
        }
    }

    // Returns 'clap' if a loud noise is detected, null otherwise
    detectEvent(): 'clap' | null {
        if (!this.isListening || !this.analyser || !this.dataArray) return null;

        const now = Date.now();
        if (now - this.lastTriggerTime < this.COOLDOWN_MS) return null;

        this.analyser.getByteFrequencyData(this.dataArray as any);

        // Calculate average volume
        let sum = 0;
        for (let i = 0; i < this.dataArray.length; i++) {
            sum += this.dataArray[i];
        }
        const average = sum / this.dataArray.length;

        // Detect sudden spike (simple clap detection)
        // We look for high frequency content or just overall volume spike
        // For simplicity: Max volume in array > threshold
        const maxVol = Math.max(...Array.from(this.dataArray));

        if (maxVol > this.CLAP_THRESHOLD) {
            this.lastTriggerTime = now;
            console.log(`[AudioAnalyzer] Loud noise detected! Vol: ${maxVol}`);
            return 'clap';
        }

        return null;
    }

    stop() {
        if (this.source) {
            this.source.disconnect();
            this.source.mediaStream.getTracks().forEach(track => track.stop());
        }
        if (this.audioContext && this.audioContext.state !== 'closed') {
            this.audioContext.close();
        }
        this.isListening = false;
    }
}
