import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Mic, Send, Square } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (content: string, type?: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSendMessage, disabled }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recordingIntervalRef = useRef<NodeJS.Timeout>();

  const handleSendMessage = () => {
    if (!message.trim() || disabled) return;
    
    onSendMessage(message.trim());
    setMessage('');
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    
    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  };

  const startRecording = async () => {
    try {
      // Request microphone permission
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      setIsRecording(true);
      setRecordingTime(0);
      
      // Start recording timer
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

      // Note: For a full implementation, you would use MediaRecorder API here
      // This is a simplified version that just shows the UI
      
      // Stop the stream (we're not actually recording in this demo)
      stream.getTracks().forEach(track => track.stop());
      
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('ไม่สามารถเข้าถึงไมโครโฟนได้ กรุณาตรวจสอบการอนุญาต');
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
    }
    
    // In a real implementation, you would process the recorded audio here
    // For now, we'll just send a mock voice message
    if (recordingTime > 0) {
      onSendMessage(`ข้อความเสียง (${Math.floor(recordingTime / 60)}:${(recordingTime % 60).toString().padStart(2, '0')})`, 'voice');
    }
    
    setRecordingTime(0);
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const formatRecordingTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="border-t border-border bg-background p-4">
      <div className="flex items-end space-x-3">
        {/* Voice Record Button */}
        <Button
          variant={isRecording ? "destructive" : "ghost"}
          size="icon"
          onClick={toggleRecording}
          disabled={disabled}
          className="flex-shrink-0"
          data-testid="button-voice-record"
        >
          {isRecording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </Button>
        
        {/* Message Input */}
        <div className="flex-1 relative">
          <Textarea
            ref={textareaRef}
            placeholder="พิมพ์ข้อความ..."
            value={message}
            onChange={handleTextareaChange}
            onKeyPress={handleKeyPress}
            disabled={disabled || isRecording}
            className="resize-none min-h-[48px] max-h-32"
            rows={1}
            data-testid="input-message"
          />
        </div>
        
        {/* Send Button */}
        <Button
          onClick={handleSendMessage}
          disabled={disabled || !message.trim() || isRecording}
          size="icon"
          className="flex-shrink-0"
          data-testid="button-send-message"
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
      
      {/* Voice Recording Indicator */}
      {isRecording && (
        <div className="mt-3 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-destructive rounded-full animate-pulse"></div>
            <span className="text-sm text-destructive">กำลังบันทึกเสียง...</span>
            <span className="text-sm text-destructive font-mono" data-testid="text-recording-time">
              {formatRecordingTime(recordingTime)}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={stopRecording}
              className="ml-auto text-destructive hover:text-destructive"
              data-testid="button-stop-recording"
            >
              <Square className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
