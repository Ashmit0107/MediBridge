'use client';
import { useState } from 'react';
import { FaPaperPlane, FaSpinner, FaTimes, FaStethoscope } from 'react-icons/fa';
// The import remains the same and still works perfectly.
import { getMedGptResponse, ChatMessage } from '@/chatmate/geminiService';

interface ChatbotModalProps {
  onClose: () => void;
}

export default function ChatbotModal({ onClose }: ChatbotModalProps) {
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage: ChatMessage = { role: 'user', content: input };
    const currentInput = input;
    
    setLoading(true);
    setInput('');
    setError('');
    setHistory(prev => [...prev, userMessage]);

    try {
      
      const responseText = await getMedGptResponse(history, currentInput);
      
      const modelMessage: ChatMessage = { role: 'model', content: responseText };
      setHistory(prev => [...prev, modelMessage]);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex justify-center items-end sm:items-center">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-xl w-full max-w-lg h-[80vh] flex flex-col">
        
        <div className="flex justify-between items-center p-4 border-b">
          <div className="flex items-center gap-3">
            <FaStethoscope className="text-blue-600" size={24} />
            <h2 className="text-xl font-bold text-gray-800">HealthBridge AI</h2>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 rounded-full hover:bg-gray-200 transition-colors"
            aria-label="Close chat"
          >
            <FaTimes />
          </button>
        </div>

        
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {history.length === 0 && (
            <div className="text-center text-gray-500 mt-8">
              <FaStethoscope className="mx-auto mb-2 text-gray-400" size={32} />
              <p>Hi! I'm HealthBridge AI. How can I assist with your health questions today?</p>
              <p className="text-sm mt-1">I provide information, not medical advice.</p>
            </div>
          )}
          
          {history.map((msg, index) => (
            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-3 rounded-2xl ${
                msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-gray-200 text-gray-800 rounded-bl-none'
              }`}>
                
                <div className="whitespace-pre-wrap">{msg.content}</div>
              </div>
            </div>
          ))}
          
          {loading && (
            <div className="flex justify-start">
              <div className="max-w-[80%] p-3 rounded-2xl bg-gray-200 text-gray-800 rounded-bl-none">
                <FaSpinner className="animate-spin" />
              </div>
            </div>
          )}
          
          {error && (
            <div className="text-center">
              <p className="text-red-500 text-sm bg-red-50 p-2 rounded">{error}</p>
            </div>
          )}
        </div>

        
        <div className="p-4 border-t">
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about symptoms, nutrition, wellness..."
              className="flex-1 px-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              onKeyPress={handleKeyPress}
              disabled={loading}
            />
            <button
              onClick={handleSendMessage}
              className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
              disabled={loading || !input.trim()}
              aria-label="Send message"
            >
              {loading ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}