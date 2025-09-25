
import React, { useRef } from 'react';
import { UploadIcon } from './Icons';

interface FileUploadScreenProps {
    onFileSelect: (title: string, content: string) => void;
}

export const FileUploadScreen: React.FC<FileUploadScreenProps> = ({ onFileSelect }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && file.type === 'text/plain') {
            const reader = new FileReader();
            reader.onload = (e) => {
                const content = e.target?.result as string;
                onFileSelect(file.name, content);
            };
            reader.readAsText(file);
        } else {
            alert('الرجاء اختيار ملف نصي فقط (.txt)');
        }
    };
    
    const handleClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="w-full max-w-2xl text-center flex flex-col items-center justify-center p-8 bg-gray-800 rounded-2xl shadow-2xl border border-gray-700">
            <h1 className="text-4xl font-bold text-cyan-400 mb-2">قارئ الكتب الصوتي</h1>
            <p className="text-lg text-gray-400 mb-8">ارفع ملف كتابك النصي (.txt) وابدأ الاستماع فورًا.</p>
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".txt"
                className="hidden"
            />
            <button
                onClick={handleClick}
                className="flex items-center gap-3 px-8 py-4 bg-cyan-600 text-white font-bold text-xl rounded-lg hover:bg-cyan-500 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-cyan-400/50"
            >
                <UploadIcon />
                <span>اختر ملفًا</span>
            </button>
        </div>
    );
};
