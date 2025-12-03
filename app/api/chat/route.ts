// app/api/chat/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getPersona } from '@/lib/personas/config';
import { supabaseAdmin } from '@/lib/supabase/admin'; 
import type { PersonaType } from '@/types';

export const runtime = 'nodejs';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function POST(req: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      console.error('GEMINI_API_KEY is not set');
      return NextResponse.json(
        { error: 'API Key not configured' },
        { status: 500 }
      );
    }

    const { messages, persona, conversationId } = await req.json() as {
      messages: ChatMessage[];
      persona: PersonaType;
      conversationId: string;
    };

    if (!messages || !persona || !conversationId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const personaConfig = getPersona(persona);
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.0-flash',
      generationConfig: {
        temperature: 0.9,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 2048,
      },
    });

    const history = messages.slice(0, -1).map((msg) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    }));

    const chat = model.startChat({
      history: [
        {
          role: 'user',
          parts: [{ text: personaConfig.systemPrompt }],
        },
        {
          role: 'model',
          parts: [{ text: 'Compris ! Je suis prêt à vous aider.' }],
        },
        ...history,
      ],
    });

    const lastMessage = messages[messages.length - 1].content;

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const result = await chat.sendMessageStream(lastMessage);
          
          let fullText = '';
          let tokenCount = 0;
          const startTime = Date.now();

          for await (const chunk of result.stream) {
            const chunkText = chunk.text();
            fullText += chunkText;
            
            tokenCount = Math.floor(fullText.length / 4);
            const elapsedSeconds = (Date.now() - startTime) / 1000;
            const tokensPerSecond = elapsedSeconds > 0 ? tokenCount / elapsedSeconds : 0;

            const data = {
              content: chunkText,
              tokensPerSecond: Math.round(tokensPerSecond * 100) / 100,
              done: false,
            };

            controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
          }

          const finalTokensPerSecond = tokenCount / ((Date.now() - startTime) / 1000);
          
          
          try {
            const { data, error } = await supabaseAdmin
              .from('messages')
              .insert({
                conversation_id: conversationId,
                role: 'assistant',
                content: fullText,
                tokens_per_second: Math.round(finalTokensPerSecond * 100) / 100,
              })
              .select()
              .single();

            if (error) {
              console.error('DB save error:', error);
            } else {
              console.log('Message saved successfully');
            }
          } catch (dbError) {
            console.error('DB save error:', dbError);
          }

          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ 
              done: true, 
              tokensPerSecond: Math.round(finalTokensPerSecond * 100) / 100 
            })}\n\n`)
          );
          
          controller.close();
        } catch (error) {
          console.error('Streaming error:', error);
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ 
              error: errorMessage,
              done: true 
            })}\n\n`)
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error) {
    console.error('Chat API Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}