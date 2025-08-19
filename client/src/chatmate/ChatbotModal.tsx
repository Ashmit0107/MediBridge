'use client';
import { useState, useRef, useEffect } from 'react';

import { FaPaperPlane, FaSpinner, FaTimes, FaStethoscope, FaArrowLeft, FaPencilAlt, FaSyncAlt } from 'react-icons/fa';

import { getMedGptResponse, ChatMessage } from '@/chatmate/geminiService';

interface ChatbotModalProps {
  onClose: () => void;
}

export default function ChatbotModal({ onClose }: ChatbotModalProps) {
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [history, loading]);

  const handleSendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage: ChatMessage = { role: 'user', content: input };
    const currentInput = input;
    const newHistory = [...history, userMessage];
    
    setLoading(true);
    setInput('');
    setError('');
    setHistory(newHistory);

    try {
      const responseText = await getMedGptResponse(history, currentInput);
      const modelMessage: ChatMessage = { role: 'model', content: responseText };
      setHistory(prev => [...prev, modelMessage]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
      setError(errorMessage);
      setHistory(prev => prev.slice(0, -1)); 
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

  const handleEditMessage = (indexToEdit: number) => {
    const messageToEdit = history[indexToEdit];
    if (messageToEdit.role !== 'user') return;

    setInput(messageToEdit.content);
    setHistory(prev => prev.slice(0, indexToEdit));
    inputRef.current?.focus();
  };

  
  const handleRegenerate = async (indexToRegenerate: number) => {
    if (loading) return;

    
    const historyForApi = history.slice(0, indexToRegenerate);
    const userPromptMessage = history[indexToRegenerate - 1];

    if (!userPromptMessage || userPromptMessage.role !== 'user') return;

    setLoading(true);
    setError('');
    
    setHistory(prev => {
        const tempHistory = [...prev];
        tempHistory[indexToRegenerate].content = '...';
        return tempHistory;
    });

    try {
      
      const responseText = await getMedGptResponse(history.slice(0, indexToRegenerate -1), userPromptMessage.content);
      const newModelMessage: ChatMessage = { role: 'model', content: responseText };

      
      setHistory(prev => {
        const updatedHistory = [...prev];
        updatedHistory[indexToRegenerate] = newModelMessage;
        return updatedHistory;
      });

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
      setError(errorMessage);
      
      setHistory(prev => {
          const restoredHistory = [...prev];
          restoredHistory[indexToRegenerate] = history[indexToRegenerate];
          return restoredHistory;
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex justify-center items-end sm:items-center">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-xl w-full max-w-lg h-[80vh] flex flex-col">
        
        <div className="flex justify-between items-center p-4 border-b">
          <div className="flex items-center gap-3">
            <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200 transition-colors" aria-label="Go back">
              <FaArrowLeft className="text-gray-600"/>
            </button>
            <FaStethoscope className="text-blue-600" size={24} />
            <h2 className="text-xl font-bold text-gray-800">HealthBridge AI</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200 transition-colors" aria-label="Close chat">
            <FaTimes className="text-gray-600"/>
          </button>
        </div>
        
        <div ref={chatContainerRef} className="flex-1 p-4 overflow-y-auto space-y-4">
          {history.length === 0 && (
            <div className="text-center text-gray-500 mt-8">
              <FaStethoscope className="mx-auto mb-2 text-gray-400" size={32} />
              <p>Hi! I'm HealthBridge AI. How can I assist with your health questions today?</p>
              <p className="text-sm mt-1">I provide information, not medical advice.</p>
            </div>
          )}
          
          {history.map((msg, index) => (
            <div key={index} className={`flex items-end gap-2 group ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              
              {msg.role === 'user' && (
                <button 
                  onClick={() => handleEditMessage(index)}
                  className="p-2 rounded-full text-gray-400 hover:bg-gray-200 hover:text-gray-600 transition-all invisible group-hover:visible"
                  aria-label="Edit message"
                  disabled={loading} 
                >
                  <FaPencilAlt size={14} />
                </button>
              )}

              <div className={`max-w-[80%] p-3 rounded-2xl ${
                msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-gray-200 text-gray-800 rounded-bl-none'
              }`}>
                <div className="whitespace-pre-wrap">{msg.content}</div>
              </div>

              
              {msg.role === 'model' && (
                  <button
                    onClick={() => handleRegenerate(index)}
                    className="p-2 rounded-full text-gray-400 hover:bg-gray-200 hover:text-gray-600 transition-all invisible group-hover:visible"
                    aria-label="Regenerate response"
                    disabled={loading} 
                  >
                    <FaSyncAlt size={14} />
                  </button>
              )}
            </div>
          ))}
          
          {loading && history.length > 0 && history[history.length - 1].role === 'user' && (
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
              ref={inputRef} 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about symptoms, nutrition, wellness..."
              className="flex-1 px-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              onKeyPress={handleKeyPress}
              disabled={loading}
            />
            <button
              onClick={handleSendMessage}
              className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
              disabled={loading || !input.trim()}
              aria-label="Send message"
            >
              <FaPaperPlane />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}