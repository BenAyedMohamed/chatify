'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useConversations } from '@/hooks/useConversations';
import { useChatStore } from '@/store/chatStore';
import { conversationQueries, messageQueries } from '@/lib/supabase/queries';
import PersonaSelector from '@/components/personas/PersonaSelector';
import ChatInterface from '@/components/chat/ChatInterface';
import { LogOut, MessageSquare, Plus, Trash2, Menu, X } from 'lucide-react';
import { motion } from 'framer-motion';
import type { PersonaType } from '@/types';

export default function ChatPage() {
  const router = useRouter();
  const { user, loading: authLoading, signOut } = useAuth();
  const { conversations, createConversation, deleteConversation } = useConversations(user?.id);
  const {
    currentPersona,
    currentConversation,
    setPersona,
    setConversation,
    setMessages,
    reset,
  } = useChatStore();
  const [showPersonaSelector, setShowPersonaSelector] = useState(!currentPersona);
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, authLoading, router]);

  const handlePersonaSelect = async (persona: PersonaType) => {
    setPersona(persona);
    
    // Créer une nouvelle conversation
    const newConv = await createConversation(persona);
    setConversation(newConv);
    setMessages([]);
    setShowPersonaSelector(false);
  };

  const handleNewChat = () => {
    reset();
    setShowPersonaSelector(true);
    setIsSidebarOpen(false);
  };

  //  FONCTION POUR CHARGER UNE CONVERSATION EXISTANTE
  const handleSelectConversation = async (conversationId: string) => {
    setLoadingConversation(true);
    try {
      // Charger la conversation avec ses messages
      const convWithMessages = await conversationQueries.getById(conversationId);
      
      if (convWithMessages) {
        setPersona(convWithMessages.persona as PersonaType);
        setConversation(convWithMessages);
        setMessages(convWithMessages.messages || []);
        setShowPersonaSelector(false);
        setIsSidebarOpen(false);
      }
    } catch (error) {
      console.error('Error loading conversation:', error);
      alert('Erreur lors du chargement de la conversation');
    } finally {
      setLoadingConversation(false);
    }
  };

  const handleDeleteConversation = async (conversationId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!confirm('Supprimer cette conversation ?')) return;
    
    try {
      await deleteConversation(conversationId);
      
      // Si c'est la conversation active, réinitialiser
      if (currentConversation?.id === conversationId) {
        reset();
        setShowPersonaSelector(true);
      }
    } catch (error) {
      console.error('Error deleting conversation:', error);
      alert('Erreur lors de la suppression');
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="h-screen flex flex-col md:flex-row">
      {/* Bouton Menu Mobile */}
      <button
        onClick={() => setIsSidebarOpen(true)}
        className="md:hidden fixed top-4 left-4 z-40 p-2 white text-black rounded-lg shadow-lg"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Overlay pour mobile */}
      {isSidebarOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed md:static inset-y-0 left-0 z-50
          w-64 bg-gray-900 text-white flex flex-col
          transform transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        <div className="p-4 border-b border-gray-700 flex items-center justify-between">
          <div className="flex-1">
            <h1 className="text-xl font-bold">Chat Personas</h1>
            <p className="text-sm text-gray-400 truncate">{user.email}</p>
          </div>
          {/* Bouton fermer (mobile uniquement) */}
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden p-2 hover:bg-gray-800 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <button
          onClick={handleNewChat}
          className="m-4 flex items-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition"
        >
          <Plus className="w-5 h-5" />
          Nouvelle conversation
        </button>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {loadingConversation && (
            <div className="text-center text-gray-400 text-sm">
              Chargement...
            </div>
          )}
          
          {conversations.map((conv) => (
            <div
              key={conv.id}
              className={`relative group rounded-lg transition ${
                currentConversation?.id === conv.id
                  ? 'bg-blue-600'
                  : 'hover:bg-gray-800'
              }`}
            >
              <button
                onClick={() => handleSelectConversation(conv.id)}
                disabled={loadingConversation}
                className="w-full text-left p-3 pr-10"
              >
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm truncate">{conv.title}</span>
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  {conv.persona === 'jack' ? ' Jack' : ' Michelle'}
                </div>
              </button>
              
              {/* Bouton supprimer */}
              <button
                onClick={(e) => handleDeleteConversation(conv.id, e)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 opacity-0 group-hover:opacity-100 hover:bg-red-600 rounded transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <button
          onClick={handleSignOut}
          className="m-4 flex items-center gap-2 px-4 py-3 bg-red-600 hover:bg-red-700 rounded-lg transition"
        >
          <LogOut className="w-5 h-5" />
          Déconnexion
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col bg-gray-50">
        {showPersonaSelector ? (
          <div className="flex-1 flex items-center justify-center p-4 md:p-8">
            <div className="w-full max-w-4xl">
              <h2 className="text-3xl font-bold text-center mb-8 text-gray-900">
                Choisissez votre assistant IA
              </h2>
              <PersonaSelector
                onSelect={handlePersonaSelect}
                selectedPersona={currentPersona}
              />
            </div>
          </div>
        ) : (
          <ChatInterface />
        )}
      </div>
    </div>
  );
}