
import React, { useRef, useEffect } from 'react';
import type { Book, PlayerStatus } from '../types';
import { PlayerControls } from './PlayerControls';

interface ReaderProps {
    book: Book;
    sentences: string[];
    currentSentenceIndex: number;
    status: PlayerStatus;
    voices: SpeechSynthesisVoice[];
    selectedVoice: SpeechSynthesisVoice | null;
    onVoiceChange: (voice: SpeechSynthesisVoice) => void;
    onPlayPause: () => void;
    onStop: () => void;
    onSeek: (index: number) => void;
    onClearBook: () => void;
}

export const Reader: React.FC<ReaderProps> = ({
    book,
    sentences,
    currentSentenceIndex,
    status,
    voices,
    selectedVoice,
    onVoiceChange,
    onPlayPause,
    onStop,
    onSeek,
    onClearBook
}) => {
    const activeSentenceRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        activeSentenceRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
    }, [currentSentenceIndex]);

    return (
        <div className="w-full h-screen max-w-4xl flex flex-col bg-gray-800/50 rounded-lg shadow-lg overflow-hidden">
            <header className="flex items-center justify-between p-4 bg-gray-900/70 border-b border-gray-700 backdrop-blur-sm">
                <h1 className="text-2xl font-bold truncate text-cyan-300" title={book.title}>{book.title}</h1>
                <button
                    onClick={onClearBook}
                    className="px-4 py-2 text-sm bg-red-600 rounded-md hover:bg-red-500 transition-colors"
                >
                    رفع كتاب آخر
                </button>
            </header>
            
            <main className="flex-grow p-6 md:p-8 overflow-y-auto text-xl leading-relaxed text-gray-300 font-serif">
                {sentences.map((sentence, index) => (
                    <span
                        key={index}
                        ref={index === currentSentenceIndex ? activeSentenceRef : null}
                        onClick={() => onSeek(index)}
                        className={`cursor-pointer transition-all duration-300 ease-in-out p-1 rounded-md ${
                            index === currentSentenceIndex 
                                ? 'bg-cyan-500/30 text-cyan-100' 
                                : 'hover:bg-gray-700/50'
                        }`}
                    >
                        {sentence}
                    </span>
                ))}
            </main>
            
            <PlayerControls
                status={status}
                voices={voices}
                selectedVoice={selectedVoice}
                onVoiceChange={onVoiceChange}
                onPlayPause={onPlayPause}
                onStop={onStop}
            />
        </div>
    );
};
