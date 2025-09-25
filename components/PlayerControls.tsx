
import React from 'react';
import type { PlayerStatus } from '../types';
import { PlayIcon, PauseIcon, StopIcon } from './Icons';

interface PlayerControlsProps {
    status: PlayerStatus;
    voices: SpeechSynthesisVoice[];
    selectedVoice: SpeechSynthesisVoice | null;
    onVoiceChange: (voice: SpeechSynthesisVoice) => void;
    onPlayPause: () => void;
    onStop: () => void;
}

export const PlayerControls: React.FC<PlayerControlsProps> = ({
    status,
    voices,
    selectedVoice,
    onVoiceChange,
    onPlayPause,
    onStop
}) => {
    const handleVoiceSelect = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const voice = voices.find(v => v.voiceURI === event.target.value);
        if (voice) {
            onVoiceChange(voice);
        }
    };

    return (
        <footer className="flex items-center justify-between gap-4 p-4 bg-gray-900/70 border-t border-gray-700 backdrop-blur-sm sticky bottom-0">
            <div className="flex items-center gap-2">
                <button
                    onClick={onPlayPause}
                    className="p-3 bg-cyan-600 rounded-full text-white hover:bg-cyan-500 transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
                    title={status === 'playing' ? 'إيقاف مؤقت' : 'تشغيل'}
                    disabled={voices.length === 0}
                >
                    {status === 'playing' ? <PauseIcon /> : <PlayIcon />}
                </button>
                <button
                    onClick={onStop}
                    className="p-3 bg-gray-700 rounded-full text-white hover:bg-gray-600 transition-colors disabled:opacity-50"
                    title="إيقاف"
                    disabled={status === 'idle'}
                >
                    <StopIcon />
                </button>
            </div>
            <div className="flex-grow max-w-xs">
                <select
                    value={selectedVoice?.voiceURI || ''}
                    onChange={handleVoiceSelect}
                    className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    disabled={voices.length === 0}
                >
                    {voices.length > 0 ? (
                        voices.map(voice => (
                            <option key={voice.voiceURI} value={voice.voiceURI}>
                                {voice.name} ({voice.lang})
                            </option>
                        ))
                    ) : (
                        <option>جارٍ تحميل الأصوات...</option>
                    )}
                </select>
            </div>
        </footer>
    );
};
