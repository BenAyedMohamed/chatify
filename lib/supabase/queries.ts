import { createClient } from './client';
import type { Conversation, Message } from '@/types';

export const conversationQueries = {
  // Créer une nouvelle conversation
  async create(userId: string, persona: string) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('conversations')
      .insert({
        user_id: userId,
        persona,
        title: `Nouvelle conversation avec ${persona === 'jack' ? 'Jack' : 'Michelle'}`
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Récupérer toutes les conversations d'un utilisateur
  async getAll(userId: string) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });
    
    if (error) throw error;
    return data as Conversation[];
  },

  // Récupérer une conversation avec ses messages
  async getById(conversationId: string) {
    const supabase = createClient();
    const { data: conversation, error: convError } = await supabase
      .from('conversations')
      .select('*')
      .eq('id', conversationId)
      .single();
    
    if (convError) throw convError;

    const { data: messages, error: msgError } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });
    
    if (msgError) throw msgError;

    return { ...conversation, messages } as Conversation & { messages: Message[] };
  },

  // Mettre à jour le titre
  async updateTitle(conversationId: string, title: string) {
    const supabase = createClient();
    const { error } = await supabase
      .from('conversations')
      .update({ title, updated_at: new Date().toISOString() })
      .eq('id', conversationId);
    
    if (error) throw error;
  },

  // Supprimer une conversation
  async delete(conversationId: string) {
    const supabase = createClient();
    const { error } = await supabase
      .from('conversations')
      .delete()
      .eq('id', conversationId);
    
    if (error) throw error;
  }
};

export const messageQueries = {
  // Sauvegarder un message
  async create(message: Omit<Message, 'id' | 'created_at'>) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('messages')
      .insert(message)
      .select()
      .single();
    
    if (error) throw error;
    return data as Message;
  },

  // Récupérer les messages d'une conversation
  async getByConversation(conversationId: string) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return data as Message[];
  }
};