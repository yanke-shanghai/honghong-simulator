'use client';

import { useRef, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';

interface MicButtonProps {
  onRecordingComplete: (text: string) => void;
  disabled?: boolean;
}

export function MicButton({ onRecordingComplete, disabled }: MicButtonProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const startRecording = useCallback(async () => {
    if (disabled) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: getSupportedMimeType(),
      });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e: BlobEvent) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const mimeType = mediaRecorderRef.current?.mimeType ?? 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        stream.getTracks().forEach((track) => track.stop());

        if (blob.size === 0) return;

        setIsProcessing(true);
        try {
          // Send to ASR
          const formData = new FormData();
          formData.append('audio', blob, 'recording.webm');

          const res = await fetch('/api/asr', {
            method: 'POST',
            body: formData,
          });
          const data = await res.json();
          if (data.text && data.text.trim()) {
            onRecordingComplete(data.text.trim());
          }
        } catch (error) {
          console.error('ASR error:', error);
        } finally {
          setIsProcessing(false);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Microphone error:', error);
      alert('需要麦克风权限才能游戏，请在浏览器设置中允许麦克风访问');
    }
  }, [disabled, onRecordingComplete]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    startRecording();
  }, [startRecording]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    if (isRecording) {
      stopRecording();
    }
  }, [isRecording, stopRecording]);

  const handlePointerLeave = useCallback(() => {
    if (isRecording) {
      stopRecording();
    }
  }, [isRecording, stopRecording]);

  return (
    <button
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      disabled={disabled || isProcessing}
      className={cn(
        'flex h-16 w-16 items-center justify-center rounded-full shadow-lg transition-all duration-200',
        'select-none touch-none',
        isRecording
          ? 'scale-110 bg-red-500 text-white shadow-red-300'
          : 'bg-primary text-white shadow-primary/30 hover:scale-105 hover:bg-primary/90',
        (disabled || isProcessing) && 'cursor-not-allowed opacity-40',
      )}
      aria-label={isRecording ? '松开结束录音' : '按住说话'}
    >
      {isProcessing ? (
        <span className="animate-spin text-xl">⏳</span>
      ) : isRecording ? (
        <span className="text-2xl">🎙️</span>
      ) : (
        <span className="text-2xl">🎤</span>
      )}
    </button>
  );
}

function getSupportedMimeType(): string {
  const types = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
  ];
  for (const type of types) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return 'audio/webm';
}
