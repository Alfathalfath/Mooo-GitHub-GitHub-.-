
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useAudiobook } from './hooks/useAudiobook';
import type { Book } from './types';
import { FileUploadScreen } from './components/FileUploadScreen';
import { Reader } from './components/Reader';

const App: React.FC = () => {
    const [book, setBook] = useState<Book | null>(null);
    const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);

    const { 
        voices, 
        status, 
        currentSentenceIndex, 
        play, 
        pause, 
        stop,
        seek
    } = useAudiobook();
    
    const sentences = useMemo(() => {
        if (!book?.content) return [];
        // Split by sentences, keeping punctuation. Filter out empty strings.
        return book.content.match(/[^.!?]+[.!?]*/g)?.filter(s => s.trim().length > 0) || [];
    }, [book]);

    // Load book from localStorage on initial mount
    useEffect(() => {
        try {
            const savedBook = localStorage.getItem('audiobook-book');
            const savedPosition = localStorage.getItem('audiobook-position');
            
            if (savedBook) {
                const parsedBook: Book = JSON.parse(savedBook);
                setBook(parsedBook);
                if (savedPosition) {
                    seek(parseInt(savedPosition, 10));
                }
            }
        } catch (error) {
            console.error("Failed to load book from local storage:", error);
            localStorage.removeItem('audiobook-book');
            localStorage.removeItem('audiobook-position');
        }
    }, [seek]);

    // Save reading position to localStorage
    useEffect(() => {
        if (book) {
            localStorage.setItem('audiobook-position', currentSentenceIndex.toString());
        }
    }, [currentSentenceIndex, book]);

    // Set a default voice, preferring Arabic
    useEffect(() => {
        if (voices.length > 0 && !selectedVoice) {
            const arabicVoice = voices.find(v => v.lang.startsWith('ar')) || voices.find(v => v.lang.startsWith('en')) || voices[0];
            setSelectedVoice(arabicVoice);
        }
    }, [voices, selectedVoice]);

    const handleFileSelect = useCallback((title: string, content: string) => {
        const newBook = { title, content };
        setBook(newBook);
        seek(0);
        localStorage.setItem('audiobook-book', JSON.stringify(newBook));
        localStorage.setItem('audiobook-position', '0');
    }, [seek]);

    const handlePlayPause = useCallback(() => {
        if (status === 'playing') {
            pause();
        } else {
            play(sentences, currentSentenceIndex, selectedVoice);
        }
    }, [status, play, pause, sentences, currentSentenceIndex, selectedVoice]);

    const handleStop = useCallback(() => {
        stop();
    }, [stop]);

    const handleSeek = (index: number) => {
        seek(index);
        // If it was playing, restart from the new position
        if (status === 'playing' || status === 'paused') {
            play(sentences, index, selectedVoice);
        }
    };
    
    const clearBook = () => {
        stop();
        setBook(null);
        seek(0);
        localStorage.removeItem('audiobook-book');
        localStorage.removeItem('audiobook-position');
    }

    return (
        <div className="bg-gray-900 text-gray-200 min-h-screen w-full flex flex-col items-center justify-center p-4 selection:bg-cyan-500/20">
            {book ? (
                <Reader
                    book={book}
                    sentences={sentences}
                    currentSentenceIndex={currentSentenceIndex}
                    status={status}
                    voices={voices}
                    selectedVoice={selectedVoice}
                    onVoiceChange={setSelectedVoice}
                    onPlayPause={handlePlayPause}
                    onStop={handleStop}
                    onSeek={handleSeek}
                    onClearBook={clearBook}
                />
            ) : (
                <FileUploadScreen onFileSelect={handleFileSelect} />
            )}
        </div>
    );
};

export default App;
