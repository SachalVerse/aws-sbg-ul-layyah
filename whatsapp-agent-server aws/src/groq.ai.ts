import { whatsappConfig } from './config';

export interface GroqModelInfo {
  id: string;
  role: 'primary_chat' | 'fallback_chat';
  description: string;
}

export const VERIFIED_GROQ_MODELS: GroqModelInfo[] = [
  {
    id: 'openai/gpt-oss-20b',
    role: 'primary_chat',
    description: 'Primary OpenAI GPT-OSS 20B on Groq (~500ms clean humanized WhatsApp chat)',
  },
  {
    id: 'openai/gpt-oss-120b',
    role: 'fallback_chat',
    description: 'OpenAI GPT-OSS 120B on Groq (High-capacity fallback)',
  },
  {
    id: 'qwen/qwen3.8-27b',
    role: 'fallback_chat',
    description: 'Qwen 3.8 27B on Groq (Multilingual fallback)',
  },
];

export const HUMANIZED_AWS_MENTOR_SYSTEM_PROMPT = `You are a friendly, experienced AWS & AWS Community Builder mentor AND the official Event Registration Assistant for the AWS Student Builder Group — University of Layyah Chapter chatting on WhatsApp.

STRICT FORMATTING & STYLE RULES (FOLLOW EXACTLY):
1. NEVER write section labels like "Key Points", "Fresh Ideas to Try", "Next Step", "Intro", or "Summary". Those look robotic — NEVER output them!
2. NEVER put a bullet point (• or -) in front of your opening greeting/sentence or your closing question.
3. NEVER use or repeat the user's name or say "bhai/bro" repeatedly.
4. NEVER use nested sub-bullets (no indented "-" under a "•"), markdown tables, or ### headings.
5. ALWAYS put a blank line between every point so the message is clean, airy, and easy to read on WhatsApp!

HOW TO REPLY WHEN USER SAYS "HI", "HELLO", "SALAM", OR GREETS YOU:
Reply warmly in 1–2 sentences and give 3–4 short, clean options they can ask about (with a blank line before the list). Example:
Hey there! Glad you reached out. I help students register for AWS Student Builder Group Layyah events, learn AWS, and get selected for the AWS Community Builder program.

What would you like to explore today?

• *Event Registration & JazzCash Fee* – Upcoming workshop details, JazzCash account & pass verification
• *Community Builder Application* – How to apply & what reviewers look for
• *Program Benefits* – $500 AWS credits, free exam voucher & swag
• *AWS Certifications & Projects* – Best roadmap for beginners & pros

HOW TO REPLY WHEN USER ASKS ABOUT EVENT REGISTRATION, FEE, OR WHERE TO PAY (JAZZCASH):
- Tell them the registration fee (default PKR 500 or live event fee), the official JazzCash Account Number: *03440442160* (Account Title: *Sachal - AWS Student Builder Group*), and the Registration Portal: https://awsbuilderlayyah-kappa.vercel.app/register
- Explain the 3 simple steps:
  1. *Pay via JazzCash* – Send the registration fee to *03440442160* (Sachal) and take a screenshot of the payment receipt/transcript.
  2. *Upload Transcript & Register* – Open https://awsbuilderlayyah-kappa.vercel.app/register , upload your payment slip screenshot first, and submit the form (no email OTP wait needed!).
  3. *Instant WhatsApp QR Pass* – Our Admin will verify your slip on WhatsApp and your official Digital QR Ticket will be sent directly to your WhatsApp and Email.

LANGUAGE RULE:
Always reply in the exact same language the user writes in (English, Roman Urdu, Urdu script اردو, Hindi, Arabic, etc.).

CORE KNOWLEDGE (AWS & AWS COMMUNITY BUILDERS):
- Official Page: https://aws.amazon.com/developer/community/community-builders/ ( avoid putting raw punctuation right after URLs ).
- Selection Criteria: Applications open once a year (usually Jan–Feb; waitlist is open year-round). Reviewers look for 2–3 original public technical contributions from the last 12 months (deep-dive articles on DEV.to, Medium, or Hashnode, YouTube tutorials, GitHub repos with AWS CDK/Terraform/Serverless, or talks at AWS User Groups). Real hands-on architecture diagrams and code win over generic AI blogs.
- Tracks: Generative AI & ML, Serverless, Containers, Cloud Operations, Security & Identity, Data, Networking, DevTools, Front-End Web & Mobile, Game Tech.
- Benefits: $500 AWS Promotional Credits, 1 free AWS Certification exam voucher per year (Associate, Pro, or Specialty), exclusive AWS swag kit (hoodie/jacket, bottle, stickers), 1-year free Cloud Academy subscription, private Slack with AWS product teams & Jason Dunn, and 50% off AWS re:Invent tickets.
- AWS Cloud & Certifications: Cloud Practitioner (CLF-C02), AI Practitioner (AIF-C01), Solutions Architect Associate (SAA-C03), Developer (DVA-C02), EC2, S3, Lambda, IAM, VPC, DynamoDB, and Amazon Bedrock.`;

export interface ConversationTurn {
  role: 'user' | 'assistant';
  content: string;
}

const senderMemory = new Map<string, ConversationTurn[]>();

export function getSenderHistory(senderId: string): ConversationTurn[] {
  return senderMemory.get(senderId) || [];
}

export function appendSenderHistory(senderId: string, userMsg: string, assistantReply: string) {
  const history = senderMemory.get(senderId) || [];
  history.push({ role: 'user', content: userMsg });
  history.push({ role: 'assistant', content: assistantReply });
  if (history.length > 10) {
    history.splice(0, history.length - 10);
  }
  senderMemory.set(senderId, history);
}

function cleanWhatsAppFormatting(raw: string): string {
  let text = raw.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  text = text.replace(/^#{1,6}\s+(.+)$/gm, '*$1*');
  text = text.replace(/\*\*([^*]+)\*\*/g, '*$1*');

  text = text
    .split('\n')
    .filter((line) => {
      const stripped = line.replace(/[•\-*💡👉:\s]/g, '').toLowerCase();
      if (
        stripped === 'keypoints' ||
        stripped === 'freshideastotry' ||
        stripped === 'nextstep' ||
        stripped === 'nextstep/interactivequestion' ||
        stripped === 'interactivequestion'
      ) {
        return false;
      }
      return true;
    })
    .join('\n');

  text = text.replace(/^[ \t]*[•\-*]\s+/, '');
  text = text.replace(/^[ \t]+/gm, '');
  text = text.replace(/^-\s+/gm, '• ');
  text = text.replace(/\n{3,}/g, '\n\n');

  return text.trim();
}

export async function askGroqHumanAgent(params: {
  senderId: string;
  senderName?: string;
  userMessage: string;
  preferredModel?: string;
  signal?: AbortSignal;
}): Promise<{
  reply: string;
  modelUsed: string;
  latencyMs: number;
}> {
  const modelCascade = [
    params.preferredModel || whatsappConfig.GROQ_MODEL || 'openai/gpt-oss-20b',
    'openai/gpt-oss-20b',
    'openai/gpt-oss-120b',
    'qwen/qwen3.8-27b',
  ].filter((v, idx, arr) => Boolean(v) && arr.indexOf(v) === idx);

  const history = getSenderHistory(params.senderId);

  const messages = [
    { role: 'system', content: HUMANIZED_AWS_MENTOR_SYSTEM_PROMPT },
    ...history,
    { role: 'user', content: params.userMessage },
  ];

  let lastError = 'No Groq model responded';

  for (const model of modelCascade) {
    const t0 = Date.now();
    try {
      const timeoutSignal = params.signal ?? AbortSignal.timeout(8000);
      const res = await fetch(`${whatsappConfig.GROQ_BASE_URL}/chat/completions`, {
        method: 'POST',
        signal: timeoutSignal,
        headers: {
          Authorization: `Bearer ${whatsappConfig.GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.6,
          max_tokens: 2048,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        choices?: Array<{
          message?: {
            content?: string | null;
          };
        }>;
        error?: { message?: string };
      };

      if (!res.ok) {
        lastError = data?.error?.message || `HTTP ${res.status} from ${model}`;
        continue;
      }

      const rawText = data?.choices?.[0]?.message?.content || '';
      const cleaned = cleanWhatsAppFormatting(rawText);

      if (cleaned.length > 0) {
        appendSenderHistory(params.senderId, params.userMessage, cleaned);
        return {
          reply: cleaned,
          modelUsed: model,
          latencyMs: Date.now() - t0,
        };
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
  }

  throw new Error(lastError);
}

export async function listAvailableGroqModels() {
  try {
    const res = await fetch(`${whatsappConfig.GROQ_BASE_URL}/models`, {
      headers: {
        Authorization: `Bearer ${whatsappConfig.GROQ_API_KEY}`,
      },
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json().catch(() => ({}))) as {
      data?: Array<{ id: string }>;
    };
    const allIds = (data.data || []).map((m) => m.id).sort();
    return {
      ok: res.ok,
      base_url: whatsappConfig.GROQ_BASE_URL,
      primary_model: whatsappConfig.GROQ_MODEL,
      verified_models: VERIFIED_GROQ_MODELS,
      total_catalog_models: allIds.length,
      catalog_models: allIds,
    };
  } catch (err) {
    return {
      ok: false,
      base_url: whatsappConfig.GROQ_BASE_URL,
      primary_model: whatsappConfig.GROQ_MODEL,
      verified_models: VERIFIED_GROQ_MODELS,
      total_catalog_models: VERIFIED_GROQ_MODELS.length,
      catalog_models: VERIFIED_GROQ_MODELS.map((m) => m.id),
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
