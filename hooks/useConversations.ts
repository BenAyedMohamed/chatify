import { useState, useEffect } from 'react';
import { conversationQueries } from '@/lib/supabase/queries';
import type { Conversation } from '@/types';

export const useConversations = (userId: string | undefined) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchConversations = async () => {
      try {
        const data = await conversationQueries.getAll(userId);
        setConversations(data);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, [userId]);

  const createConversation = async (persona: string) => {
    if (!userId) throw new Error('User not authenticated');
    
    const newConv = await conversationQueries.create(userId, persona);
    setConversations((prev) => [newConv, ...prev]);
    return newConv;
  };

  const deleteConversation = async (conversationId: string) => {
    await conversationQueries.delete(conversationId);
    setConversations((prev) => prev.filter((c) => c.id !== conversationId));
  };

  return { conversations, loading, error, createConversation, deleteConversation };
};
