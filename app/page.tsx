// app/page.tsx
'use client';

import { motion } from 'framer-motion';
import { MessageSquare, Shield, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            Chatbot Multi-Personas
          </h1>
          <p className="text-xl text-gray-700 mb-8 max-w-2xl mx-auto">
            Discutez avec Jack, votre coach sportif, ou Michelle, votre styliste personnelle.
            Une IA adaptée à vos besoins.
          </p>
          
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => router.push('/auth/signup')}
              className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-medium rounded-xl hover:shadow-2xl transform hover:scale-105 transition"
            >
              Commencer gratuitement
            </button>
            <button
              onClick={() => router.push('/auth/login')}
              className="px-8 py-4 bg-white text-gray-900 font-medium rounded-xl hover:shadow-xl transform hover:scale-105 transition border border-gray-200"
            >
              Se connecter
            </button>
          </div>
        </motion.div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto mb-16">
          <FeatureCard
            icon={<MessageSquare className="w-8 h-8" />}
            title="Conversations Intelligentes"
            description="Streaming en temps réel avec Gemini AI pour des réponses rapides et naturelles"
            color="from-blue-500 to-cyan-500"
          />
          <FeatureCard
            icon={<Shield className="w-8 h-8" />}
            title="Sécurisé & Privé"
            description="Authentification robuste avec Supabase et stockage sécurisé de vos conversations"
            color="from-purple-500 to-pink-500"
          />
          <FeatureCard
            icon={<Zap className="w-8 h-8" />}
            title="Performance Optimale"
            description="Métriques en temps réel et interface responsive pour une expérience fluide"
            color="from-pink-500 to-orange-500"
          />
        </div>

        {/* Personas Preview */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="max-w-4xl mx-auto"
        >
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-900">
            Rencontrez vos assistants IA
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <PersonaPreview
              emoji=""
              name="Jack"
              role="Coach Sportif"
              gradient="from-blue-500 to-cyan-500"
              description="Expert en fitness, nutrition et performance"
            />
            <PersonaPreview
              emoji=""
              name="Michelle"
              role="Styliste Mode"
              gradient="from-pink-500 to-purple-500"
              description="Conseillère en style et tendances fashion"
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
}

function FeatureCard({ icon, title, description, color }: FeatureCardProps) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-2xl p-6 shadow-lg"
    >
      <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-white mb-4`}>
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-2 text-gray-900">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </motion.div>
  );
}

interface PersonaPreviewProps {
  emoji: string;
  name: string;
  role: string;
  gradient: string;
  description: string;
}

function PersonaPreview({ emoji, name, role, gradient, description }: PersonaPreviewProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="bg-white rounded-2xl p-6 shadow-xl"
    >
      <div className="text-6xl mb-4">{emoji}</div>
      <h3 className={`text-2xl font-bold mb-1 bg-gradient-to-r ${gradient} bg-clip-text text-transparent`}>
        {name}
      </h3>
      <p className="text-sm font-medium text-gray-600 mb-2">{role}</p>
      <p className="text-gray-700">{description}</p>
    </motion.div>
  );
}