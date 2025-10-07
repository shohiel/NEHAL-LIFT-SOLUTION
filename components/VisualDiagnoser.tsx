import { GoogleGenAI, LiveServerMessage, Modality, Blob } from '@google/genai';
import React, { useState, useRef, useEffect } from 'react';
import VideoIcon from './icons/VideoIcon';

// --- Helper Functions for Audio/Base64 --- //

function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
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
}

function createBlob(data: Float32Array): Blob {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}

const blobToBase64 = (blob: globalThis.Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result.split(',')[1]);
            } else {
                reject(new Error('Failed to convert blob to base64'));
            }
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
};


// --- Component --- //

type SessionStatus = 'IDLE' | 'CONNECTING' | 'LIVE' | 'ENDED' | 'ERROR';

const VisualDiagnoser: React.FC = () => {
    const [status, setStatus] = useState<SessionStatus>('IDLE');
    const [transcript, setTranscript] = useState<{ speaker: 'user' | 'model', text: string }[]>([]);
    const [error, setError] = useState<string | null>(null);

    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const sessionPromiseRef = useRef<Promise<any> | null>(null);
    const frameIntervalRef = useRef<number | null>(null);
    
    // Audio playback refs
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const nextStartTimeRef = useRef<number>(0);
    const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

    useEffect(() => {
        // Initialize output audio context once
        if (!outputAudioContextRef.current) {
            outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        // Cleanup on unmount
        return () => stopSession();
    }, []);

    const startSession = async () => {
        setStatus('CONNECTING');
        setError(null);
        setTranscript([]);
        
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
            mediaStreamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }

            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
            sessionPromiseRef.current = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                callbacks: {
                    onopen: () => {
                        setStatus('LIVE');
                        
                        // --- Audio Input Streaming ---
                        const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
                        const source = inputAudioContext.createMediaStreamSource(stream);
                        const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
                        scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                            const pcmBlob = createBlob(inputData);
                            sessionPromiseRef.current?.then((session) => {
                                session.sendRealtimeInput({ media: pcmBlob });
                            });
                        };
                        source.connect(scriptProcessor);
                        scriptProcessor.connect(inputAudioContext.destination);

                        // --- Video Input Streaming ---
                        const videoEl = videoRef.current;
                        const canvasEl = canvasRef.current;
                        if (!videoEl || !canvasEl) return;
                        const ctx = canvasEl.getContext('2d');
                        if (!ctx) return;
                        frameIntervalRef.current = window.setInterval(() => {
                            canvasEl.width = videoEl.videoWidth;
                            canvasEl.height = videoEl.videoHeight;
                            ctx.drawImage(videoEl, 0, 0, videoEl.videoWidth, videoEl.videoHeight);
                            canvasEl.toBlob(async (blob) => {
                                if (blob) {
                                    const base64Data = await blobToBase64(blob);
                                    sessionPromiseRef.current?.then((session) => {
                                        session.sendRealtimeInput({ media: { data: base64Data, mimeType: 'image/jpeg' } });
                                    });
                                }
                            }, 'image/jpeg', 0.8);
                        }, 1000); // Send a frame every second
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        // --- Transcription Handling ---
                        if (message.serverContent?.inputTranscription) {
                            setTranscript(prev => {
                                const last = prev[prev.length - 1];
                                if (last?.speaker === 'user') {
                                    return [...prev.slice(0, -1), { speaker: 'user', text: last.text + message.serverContent.inputTranscription.text }];
                                }
                                return [...prev, { speaker: 'user', text: message.serverContent.inputTranscription.text }];
                            });
                        }
                         if (message.serverContent?.outputTranscription) {
                            setTranscript(prev => {
                                const last = prev[prev.length - 1];
                                if (last?.speaker === 'model') {
                                    return [...prev.slice(0, -1), { speaker: 'model', text: last.text + message.serverContent.outputTranscription.text }];
                                }
                                return [...prev, { speaker: 'model', text: message.serverContent.outputTranscription.text }];
                            });
                        }
                        
                        // --- Audio Output Handling ---
                        const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData.data;
                        if (audioData && outputAudioContextRef.current) {
                            const ctx = outputAudioContextRef.current;
                            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
                            const audioBuffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
                            const source = ctx.createBufferSource();
                            source.buffer = audioBuffer;
                            source.connect(ctx.destination);
                            source.addEventListener('ended', () => audioSourcesRef.current.delete(source));
                            source.start(nextStartTimeRef.current);
                            nextStartTimeRef.current += audioBuffer.duration;
                            audioSourcesRef.current.add(source);
                        }
                    },
                    onerror: (e: ErrorEvent) => {
                        console.error('Session error:', e);
                        setError('A connection error occurred. Please try again.');
                        setStatus('ERROR');
                    },
                    onclose: () => {
                       // This can be triggered by server.
                    },
                },
                config: {
                    responseModalities: [Modality.AUDIO],
                    inputAudioTranscription: {},
                    outputAudioTranscription: {},
                    systemInstruction: 'You are a friendly, expert lift technician AI for Nehal Elevation Solution. Guide the user to show you the problem with their camera. Ask clarifying questions and provide safe, clear advice. You can see the video frames they send. Never suggest DIY repairs.',
                },
            });
        } catch (err) {
            console.error('Failed to start session:', err);
            setError('Could not access camera or microphone. Please check your browser permissions.');
            setStatus('ERROR');
        }
    };

    const stopSession = () => {
        if (sessionPromiseRef.current) {
            sessionPromiseRef.current.then(session => session.close());
            sessionPromiseRef.current = null;
        }
        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach(track => track.stop());
            mediaStreamRef.current = null;
        }
        if (frameIntervalRef.current) {
            clearInterval(frameIntervalRef.current);
            frameIntervalRef.current = null;
        }
        audioSourcesRef.current.forEach(source => source.stop());
        audioSourcesRef.current.clear();
        nextStartTimeRef.current = 0;
        setStatus('ENDED');
    };

    return (
        <div className="max-w-4xl mx-auto p-8 rounded-lg shadow-2xl bg-gradient-to-br from-indigo-800 to-gray-900 text-white">
            <div className="flex items-center mb-6">
                <VideoIcon />
                <h2 className="text-3xl font-bold ml-3">Live Visual & Audio Diagnoser</h2>
            </div>
            <p className="mb-6 text-indigo-200">
                Start a live session to show and describe the lift problem to our AI assistant for real-time guidance.
            </p>

            <div className="bg-black rounded-lg overflow-hidden relative aspect-video">
                <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover"></video>
                <canvas ref={canvasRef} className="hidden"></canvas>
                {status === 'IDLE' && <div className="absolute inset-0 bg-black/70 flex items-center justify-center"><p className="text-gray-400">Camera feed will appear here</p></div>}
                {status === 'LIVE' && <div className="absolute top-2 right-2 bg-red-600 text-white px-3 py-1 text-sm font-bold rounded-full animate-pulse">LIVE</div>}
            </div>
            
            <div className="mt-6">
                {status !== 'CONNECTING' && status !== 'LIVE' ? (
                    <button onClick={startSession} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition-colors">Start Live Session</button>
                ) : (
                    <button onClick={stopSession} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition-colors">End Live Session</button>
                )}
                 {status === 'CONNECTING' && <p className="text-center mt-2 text-indigo-200">Connecting to AI assistant...</p>}
            </div>

            {error && <div className="mt-6 p-4 bg-red-500/50 border border-red-400 text-white rounded-md">{error}</div>}
             {status === 'ENDED' && <div className="mt-6 p-4 bg-blue-500/50 border border-blue-400 text-white rounded-md">Session has ended.</div>}


            <div className="mt-8">
                <h3 className="text-xl font-semibold mb-2">Conversation Transcript</h3>
                <div className="bg-black/30 p-4 rounded-lg h-48 overflow-y-auto space-y-2">
                    {transcript.length === 0 && <p className="text-gray-400">Transcript will appear here...</p>}
                    {transcript.map((entry, index) => (
                        <div key={index} className={`flex ${entry.speaker === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`p-2 rounded-lg max-w-xs ${entry.speaker === 'user' ? 'bg-blue-600' : 'bg-gray-600'}`}>
                                <p className="text-sm">
                                  <span className="font-bold block capitalize">{entry.speaker}:</span>
                                  {entry.text}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default VisualDiagnoser;