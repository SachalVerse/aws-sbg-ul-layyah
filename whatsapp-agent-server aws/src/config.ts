import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const configSchema = z.object({
  PORT: z.coerce.number().int().default(4050),
  HOST: z.string().default('127.0.0.1'),
  PORTAL_BASE_URL: z.string().url().default('https://main.d3jsqad8hwy3re.amplifyapp.com'),
  WHATSAPP_GRAPH_VERSION: z.string().default('v21.0'),
  WHATSAPP_ACCESS_TOKEN: z
    .string()
    .default(
      'EAAVs9PLdwf0BS0ZBz8OoI2FTxrjIvwKVCFbZCDP5pI2D2DeJYNufYVVL3Qeru0cPwswtiekmPuSKGRTIy4MlZAF3hgmGmcNXEZCwUyYBqd2ZB5FRvts3Qe2aC2a9S9DkZCErbeLZCNy9JP27O6o4xZCKKhHgHSsRHbQOCwt8fmN4vue2A6madgeo0nf0LK1XxQZDZD'
    ),
  WHATSAPP_PHONE_NUMBER_ID: z.string().default('1355032347704139'),
  WHATSAPP_WABA_ID: z.string().default('1805138040688402'),
  WHATSAPP_BUSINESS_ID: z.string().optional().default('1105927008992134'),
  WHATSAPP_REGISTERED_NUMBER: z.string().default('+923440442160'),
  WHATSAPP_WEBHOOK_VERIFY_TOKEN: z.string().default('omnimind_whatsapp_verify_2026'),
  GROQ_API_KEY: z.string().default(''),
  GROQ_BASE_URL: z.string().url().default('https://api.groq.com/openai/v1'),
  GROQ_MODEL: z.string().default('openai/gpt-oss-20b'),
});

export const whatsappConfig = configSchema.parse(process.env);
