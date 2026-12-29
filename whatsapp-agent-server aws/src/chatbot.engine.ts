import { askGroqHumanAgent } from './groq.ai';

export interface IncomingWhatsAppMessage {
  from: string;
  name?: string;
  messageId: string;
  type: string;
  text: string;
  timestamp: string;
}

export interface ChatbotLogEntry {
  id: string;
  from: string;
  senderName: string;
  incomingText: string;
  replyText: string;
  aiModel?: string;
  deliveryStatus: 'sent' | 'failed';
  deliveryError?: string;
  timestamp: string;
}

const recentChatLogs: ChatbotLogEntry[] = [];

export function recordChatLog(entry: ChatbotLogEntry) {
  recentChatLogs.unshift(entry);
  if (recentChatLogs.length > 50) {
    recentChatLogs.length = 50;
  }
}

export function getRecentChatLogs(): ChatbotLogEntry[] {
  return recentChatLogs;
}

/**
 * Generates an interactive, humanized bullet-point WhatsApp reply using Groq (`openai/gpt-oss-20b`).
 * Does NOT repeat the user's name and guides users on AWS & AWS Community Builders in any language.
 */
export async function generateChatbotReply(msg: IncomingWhatsAppMessage): Promise<string> {
  const rawText = (msg.text || '').trim();

  // If the user sent a voice note, sticker, or media without text
  if (msg.type !== 'text' && !rawText) {
    return (
      `I noticed you sent a ${msg.type}! Drop a quick text message about what you'd like to explore:\n\n` +
      `• *AWS Community Builder Application*: Step-by-step selection guide & content ideas\n` +
      `• *Program Perks*: $500 AWS credits, free exam voucher & swag details\n` +
      `• *AWS Cloud & Certifications*: Project ideas & learning roadmap\n\n` +
      `👉 *Which of these would you like to start with?*`
    );
  }

  try {
    const groqResult = await askGroqHumanAgent({
      senderId: msg.from,
      userMessage: rawText,
    });
    if (groqResult.reply && groqResult.reply.trim().length > 0) {
      return groqResult.reply;
    }
  } catch (err) {
    console.warn('⚠️ [Groq AI note]:', err instanceof Error ? err.message : err);
  }

  // Clean bullet-point fallback if network hiccups
  return (
    `Here is a quick guide to getting started with the *AWS Community Builders Program*:\n\n` +
    `• *Join the Official Waitlist*: Apply at https://aws.amazon.com/developer/community/community-builders/\n` +
    `• *Prepare 2–3 Public Contributions*: Share original technical blogs (DEV.to / Medium), YouTube tutorials, or GitHub AWS repos.\n` +
    `• *Program Perks*: Get *$500 AWS Credits*, *1 Free Certification Voucher/year*, *AWS Swag*, and *Cloud Academy* access.\n\n` +
    `💡 *Fresh Ideas to Try*:\n` +
    `• Build a serverless API with *AWS Lambda + API Gateway + DynamoDB* and write a step-by-step blog with an architecture diagram.\n` +
    `• Create a short tutorial on building a RAG chatbot with *Amazon Bedrock*.\n\n` +
    `👉 *Would you like 3 more project ideas or help choosing your application track?*`
  );
}
