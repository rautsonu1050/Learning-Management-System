import { useCallback, useState } from 'react';
import { agentService } from '@/services/agentService';

export function useAgentChat() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const sendMessage = useCallback(
    async (rawText) => {
      const text = rawText.trim();
      if (!text || isLoading) return;

      setError('');
      const userMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: text,
      };

      const historyPayload = messages
        .slice(-6)
        .map(({ role, content }) => ({ role, content }));

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);

      try {
        const data = await agentService.sendMessage({
          message: text,
          history: historyPayload,
        });

        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            content: data.reply,
          },
        ]);
      } catch (err) {
        setError(err.message || 'Could not reach EduLearn Assistant. Please try again.');
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, messages]
  );

  const clearChat = useCallback(() => {
    setMessages([]);
    setError('');
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearChat,
  };
}