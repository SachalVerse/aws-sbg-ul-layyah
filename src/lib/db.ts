import { neon, neonConfig } from '@neondatabase/serverless';
import https from 'https';

// Configure robust IPv4 fetch for serverless neon connection in environments with unreachable IPv6
if (typeof window === 'undefined' && neonConfig) {
  neonConfig.fetchFunction = (url: string | URL, options: any = {}) => {
    return new Promise((resolve, reject) => {
      const parsed = typeof url === 'string' ? new URL(url) : url;
      const req = https.request(
        {
          protocol: parsed.protocol,
          hostname: parsed.hostname,
          port: parsed.port || 443,
          path: parsed.pathname + parsed.search,
          method: options.method || 'GET',
          headers: options.headers || {},
          family: 4,
        },
        (res) => {
          const chunks: Buffer[] = [];
          res.on('data', (c) => chunks.push(c));
          res.on('end', () => {
            const bodyText = Buffer.concat(chunks).toString('utf-8');
            resolve({
              ok: (res.statusCode ?? 500) >= 200 && (res.statusCode ?? 500) < 300,
              status: res.statusCode,
              statusText: res.statusMessage,
              headers: new Headers(res.headers as any),
              text: async () => bodyText,
              json: async () => JSON.parse(bodyText),
            } as any);
          });
        }
      );
      req.on('error', reject);
      if (options.body) req.write(options.body);
      req.end();
    });
  };
}

let _sql: any = null;

function getSql() {
  if (!_sql) {
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) {
      throw new Error('No database connection string was provided to `neon()`. Check DATABASE_URL in .env.local');
    }
    _sql = neon(dbUrl);
  }
  return _sql;
}

type SqlFn = {
  (strings: TemplateStringsArray, ...values: any[]): Promise<any[]>;
  (text: string, params?: any[]): Promise<any[]>;
};

const sql: SqlFn = ((textOrStrings: any, ...values: any[]) => {
  const _neon = getSql();
  if (Array.isArray(textOrStrings) && (textOrStrings as any).raw) {
    return _neon(textOrStrings as unknown as TemplateStringsArray, ...values);
  }
  const params = values.length > 0 ? values[0] : undefined;
  return _neon.query(textOrStrings, params);
}) as SqlFn;

export default sql;

export const TABLES = {
  users: 'users',
  sessions: 'sessions',
  events: 'events',
  rsvps: 'rsvps',
  event_registrations: 'event_registrations',
  event_tickets: 'event_tickets',
  attendance_records: 'attendance_records',
  email_verifications: 'email_verifications',
  event_scanner_assignments: 'event_scanner_assignments',
  audit_logs: 'audit_logs',
  news: 'news',
  hero_slides: 'hero_slides',
  contact_messages: 'contact_messages',
  image_overrides: 'image_overrides',
  portfolio_projects: 'portfolio_projects',
  team_members: 'team_members',
  learning_paths: 'learning_paths',
  site_content: 'site_content',
} as const;
