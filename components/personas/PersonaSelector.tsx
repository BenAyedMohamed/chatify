'use client';

import { motion } from 'framer-motion';
import { PERSONAS } from '@/lib/personas/config';
import type { PersonaType } from '@/types';

interface PersonaSelectorProps {
  onSelect: (persona: PersonaType) => void;
  selectedPersona?: PersonaType | null;
}

export default function PersonaSelector({ onSelect, selectedPersona }: PersonaSelectorProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto p-6">
      {Object.values(PERSONAS).map((persona) => {
        const isSelected = selectedPersona === persona.id;
        
        return (
          <motion.button
            key={persona.id}
            onClick={() => onSelect(persona.id)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`relative overflow-hidden rounded-2xl p-8 text-left transition-all ${
              isSelected
                ? 'ring-4 ring-offset-2'
                : 'hover:shadow-2xl'
            }`}
            style={{
              ['--ring-color' as any]: isSelected ? persona.color : 'transparent',
            }}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${persona.bgGradient} opacity-10`} />
            
            <div className="relative z-10">
              <div className="text-6xl mb-4">{persona.avatar}</div>
              
              <h3 className="text-2xl font-bold mb-2" style={{ color: persona.color }}>
                {persona.name}
              </h3>
              
              <p className="text-sm font-medium text-gray-600 mb-3">
                {persona.title}
              </p>
              
              <p className="text-gray-700 leading-relaxed">
                {persona.description}
              </p>

              {isSelected && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 flex items-center gap-2 text-sm font-medium"
                  style={{ color: persona.color }}
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Sélectionné
                </motion.div>
              )}
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}