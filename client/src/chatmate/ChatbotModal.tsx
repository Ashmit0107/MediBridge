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
    <div className="fixed inset-0 bg-gradient-to-br from-blue-100 via-white to-blue-200 bg-opacity-80 z-50 flex justify-center items-end sm:items-center">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full max-w-lg h-[80vh] flex flex-col border-2 border-blue-200">
        {/* Header */}
        <div className="flex justify-between items-center p-5 bg-gradient-to-r from-blue-600 to-blue-400 rounded-t-3xl border-b-2 border-blue-200 shadow">
          <div className="flex items-center gap-3">
            <button onClick={onClose} className="p-2 rounded-full hover:bg-blue-500/30 transition-colors" aria-label="Go back">
              <FaArrowLeft className="text-white"/>
            </button>
            <FaStethoscope className="text-white" size={26} />
            <h2 className="text-2xl font-bold text-white tracking-wide drop-shadow">HealthBridge AI</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-blue-500/30 transition-colors" aria-label="Close chat">
            <FaTimes className="text-white"/>
          </button>
        </div>

        {/* Chat Area */}
        <div ref={chatContainerRef} className="flex-1 p-5 overflow-y-auto space-y-5 bg-blue-50/40">
          {history.length === 0 && (
            <div className="text-center text-blue-500 mt-8">
              <FaStethoscope className="mx-auto mb-2 text-blue-400" size={36} />
              <p className="font-semibold">Hi! I'm HealthBridge AI. How can I assist with your health questions today?</p>
              <p className="text-sm mt-1">I provide information, not medical advice.</p>
            </div>
          )}

          {history.map((msg, index) => (
            <div key={index} className={`flex items-end gap-2 group ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'user' && (
                <button 
                  onClick={() => handleEditMessage(index)}
                  className="p-2 rounded-full text-blue-400 hover:bg-blue-100 hover:text-blue-600 transition-all invisible group-hover:visible"
                  aria-label="Edit message"
                  disabled={loading} 
                >
                  <FaPencilAlt size={15} />
                </button>
              )}

              <div className={`max-w-[80%] p-4 rounded-2xl shadow-md ${
                msg.role === 'user' 
                ? 'bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-br-none' 
                : 'bg-white text-blue-900 border border-blue-100 rounded-bl-none'
              }`}>
                {msg.role === 'model' ? (
                  <div className="whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: msg.content }} />
                ) : (
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                )}
              </div>

              {msg.role === 'model' && (
                  <button
                    onClick={() => handleRegenerate(index)}
                    className="p-2 rounded-full text-blue-400 hover:bg-blue-100 hover:text-blue-600 transition-all invisible group-hover:visible"
                    aria-label="Regenerate response"
                    disabled={loading} 
                  >
                    <FaSyncAlt size={15} />
                  </button>
              )}
            </div>
          ))}

          {loading && history.length > 0 && history[history.length - 1].role === 'user' && (
            <div className="flex justify-start">
              <div className="max-w-[80%] p-4 rounded-2xl bg-white text-blue-900 border border-blue-100 rounded-bl-none shadow-md">
                <FaSpinner className="animate-spin text-blue-400" />
              </div>
            </div>
          )}

          {error && (
            <div className="text-center">
              <p className="text-red-500 text-sm bg-red-50 p-2 rounded shadow">{error}</p>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-5 border-t-2 border-blue-200 bg-white rounded-b-3xl">
          <div className="flex items-center space-x-3">
            <input
              ref={inputRef} 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about symptoms, nutrition, wellness..."
              className="flex-1 px-5 py-3 border-2 border-blue-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent text-blue-900 bg-blue-50/60 shadow"
              onKeyPress={handleKeyPress}
              disabled={loading}
            />
            <button
              onClick={handleSendMessage}
              className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-full flex items-center justify-center hover:from-blue-600 hover:to-blue-800 disabled:bg-blue-300 transition-colors shadow"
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