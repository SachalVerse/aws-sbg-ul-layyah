import { Pool } from 'pg';

// AWS RDS PostgreSQL (ap-south-1). Keeps the original `sql` tagged-template API.
let _pool: Pool | null = null;

function getPool(): Pool {
  if (_pool) return _pool;
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) throw new Error('Database is not configured (DATABASE_URL missing).');
  _pool = new Pool({
    connectionString: dbUrl,
    ssl: { rejectUnauthorized: false },
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });
  return _pool;
}

/** Lazy query object: awaitable, and composable as a fragment inside another sql`` template. */
class SqlQuery implements PromiseLike<any[]> {
  constructor(public strings: readonly string[], public values: any[]) {}

  build(offset = 0): { text: string; params: any[] } {
    let text = '';
    const params: any[] = [];
    this.strings.forEach((s, i) => {
      text += s;
      if (i < this.values.length) {
        const v = this.values[i];
        if (v instanceof SqlQuery) {
          const inner = v.build(offset + params.length);
          text += inner.text;
          params.push(...inner.params);
        } else {
          params.push(v);
          text += `$${offset + params.length}`;
        }
      }
    });
    return { text, params };
  }

  private run(): Promise<any[]> {
    const { text, params } = this.build();
    return getPool().query(text, params).then((r) => r.rows);
  }

  then<T1 = any[], T2 = never>(
    onfulfilled?: ((value: any[]) => T1 | PromiseLike<T1>) | null,
    onrejected?: ((reason: any) => T2 | PromiseLike<T2>) | null
  ): Promise<T1 | T2> {
    return this.run().then(onfulfilled, onrejected);
  }

  catch<T = never>(onrejected?: ((reason: any) => T | PromiseLike<T>) | null): Promise<any[] | T> {
    return this.run().catch(onrejected);
  }

  finally(onfinally?: (() => void) | null): Promise<any[]> {
    return this.run().finally(onfinally);
  }
}

type SqlFn = {
  (strings: TemplateStringsArray, ...values: any[]): any;
  (text: string, params?: any[]): Promise<any[]>;
  query: (text: string, params?: any[]) => Promise<any[]>;
};

const sql = ((textOrStrings: any, ...values: any[]) => {
  if (Array.isArray(textOrStrings) && (textOrStrings as any).raw) {
    return new SqlQuery(textOrStrings as readonly string[], values);
  }
  const params = (values.length > 0 ? values[0] : []) || [];
  return getPool().query(textOrStrings as string, params).then((r) => r.rows);
}) as SqlFn;

sql.query = (text: string, params: any[] = []) => getPool().query(text, params).then((r) => r.rows);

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
