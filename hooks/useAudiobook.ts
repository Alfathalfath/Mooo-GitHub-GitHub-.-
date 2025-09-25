
import { useState, useEffect, useCallback, useRef } from 'react';
import type { PlayerStatus } from '../types';

export const useAudiobook = () => {
    const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
    const [status, setStatus] = useState<PlayerStatus>('idle');
    const [currentSentenceIndex, setCurrentSentenceIndex] = useState<number>(0);

    const sentencesRef = useRef<string[]>([]);
    const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

    useEffect(() => {
        const loadVoices = () => {
            const availableVoices = window.speechSynthesis.getVoices();
            if (availableVoices.length > 0) {
                setVoices(availableVoices);
            }
        };
        loadVoices();
        window.speechSynthesis.onvoiceschanged = loadVoices;
        
        return () => {
            window.speechSynthesis.onvoiceschanged = null;
            window.speechSynthesis.cancel();
        };
    }, []);

    const play = useCallback((sentences: string[], startIndex: number, voice: SpeechSynthesisVoice | null) => {
        if (sentences.length === 0 || !voice) {
            setStatus('idle');
            return;
        }

        sentencesRef.current = sentences;
        voiceRef.current = voice;

        if (status === 'paused' && startIndex === currentSentenceIndex) {
            window.speechSynthesis.resume();
            setStatus('playing');
            return;
        }

        window.speechSynthesis.cancel();

        const speakRecursive = (index: number) => {
            if (index >= sentencesRef.current.length) {
                setStatus('idle');
                setCurrentSentenceIndex(0);
                return;
            }

            setCurrentSentenceIndex(index);
            const utterance = new SpeechSynthesisUtterance(sentencesRef.current[index]);
            utterance.voice = voiceRef.current;
            utterance.rate = 1; 
            utterance.pitch = 1;

            utterance.onend = () => {
                if (status !== 'idle') {
                     speakRecursive(index + 1);
                }
            };
            utterance.onerror = (event) => {
                console.error("Speech synthesis error:", event.error);
                setStatus('idle');
            };
            
            utteranceRef.current = utterance;
            window.speechSynthesis.speak(utterance);
        };

        setStatus('playing');
        speakRecursive(startIndex);
    }, [status, currentSentenceIndex]);
    
    const pause = useCallback(() => {
        if (status === 'playing') {
            window.speechSynthesis.pause();
            setStatus('paused');
        }
    }, [status]);
    
    const stop = useCallback(() => {
        window.speechSynthesis.cancel();
        setStatus('idle');
        setCurrentSentenceIndex(0);
    }, []);

    const seek = useCallback((index: number) => {
        setCurrentSentenceIndex(index);
    }, []);

    return { voices, status, currentSentenceIndex, play, pause, stop, seek };
};
