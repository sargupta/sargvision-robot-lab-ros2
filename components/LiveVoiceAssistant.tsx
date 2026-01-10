
import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Type } from '@google/genai';
import { VoiceState, ServiceTask } from '../types';

interface LiveVoiceAssistantProps {
  onStateChange: (state: VoiceState) => void;
  onAddTask: (label: string) => void;
  onClearTasks: () => void;
  onStartNav: () => void;
  onAbortNav: () => void;
  onColorChange: (color: string) => void;
}

export const LiveVoiceAssistant: React.FC<LiveVoiceAssistantProps> = ({ 
  onStateChange, 
  onAddTask, 
  onClearTasks,
  onStartNav,
  onAbortNav,
  onColorChange
}) => {
  const [active, setActive] = useState(false);
  const sessionRef = useRef<any>(null);
  const audioContextInRef = useRef<AudioContext | null>(null);
  const audioContextOutRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const encode = (bytes: Uint8Array) => {
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number) => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const startSession = async () => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      audioContextInRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      audioContextOutRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setActive(true);
            onStateChange('idle');
            const source = audioContextInRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = audioContextInRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextInRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.toolCall) {
              for (const fc of message.toolCall.functionCalls) {
                let result = "Done";
                if (fc.name === 'add_service_task') {
                  onAddTask((fc.args as any).label);
                } else if (fc.name === 'clear_all_tasks') {
                  onClearTasks();
                } else if (fc.name === 'change_accent_color') {
                  onColorChange((fc.args as any).hexColor);
                  result = `Color changed to ${(fc.args as any).hexColor}`;
                } else if (fc.name === 'start_navigation') {
                  onStartNav();
                } else if (fc.name === 'abort_navigation') {
                  onAbortNav();
                }
                sessionPromise.then(session => session.sendToolResponse({
                  functionResponses: { id: fc.id, name: fc.name, response: { result } }
                }));
              }
            }

            if (message.serverContent?.modelTurn?.parts[0]?.inlineData?.data) {
              onStateChange('speaking');
              const base64 = message.serverContent.modelTurn.parts[0].inlineData.data;
              const ctx = audioContextOutRef.current!;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const buffer = await decodeAudioData(decode(base64), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              source.onended = () => {
                sourcesRef.current.delete(source);
                if (sourcesRef.current.size === 0) onStateChange('idle');
              };
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
            }
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
          tools: [{
            functionDeclarations: [
              { name: 'add_service_task', description: 'Add a new delivery task.', parameters: { type: Type.OBJECT, properties: { label: { type: Type.STRING } }, required: ['label'] } },
              { name: 'clear_all_tasks', description: 'Clear queue.', parameters: { type: Type.OBJECT, properties: {} } },
              { name: 'start_navigation', description: 'Start navigation.', parameters: { type: Type.OBJECT, properties: {} } },
              { name: 'abort_navigation', description: 'Emergency stop.', parameters: { type: Type.OBJECT, properties: {} } },
              { name: 'change_accent_color', description: 'Change the robot light color.', parameters: { type: Type.OBJECT, properties: { hexColor: { type: Type.STRING, description: 'Hex color string e.g. #ff0000' } }, required: ['hexColor'] } }
            ]
          }],
          systemInstruction: "You are 'Maitre D', a specialized ROS 2 autonomous waiter robot. You take verbal orders and control your own physical configuration. Confirm actions with a helpful, robotic tone."
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error('Live API Error:', err);
    }
  };

  const stopSession = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    setActive(false);
    onStateChange('idle');
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <button onClick={active ? stopSession : startSession} className={`w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-lg ${active ? 'bg-rose-500' : 'bg-amber-500'}`}>
        {active ? <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><rect x="6" y="6" width="12" height="12"/></svg> : <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/></svg>}
      </button>
      <span className="text-[9px] font-black uppercase text-stone-500">{active ? 'Voice Active' : 'Start Voice'}</span>
    </div>
  );
};
