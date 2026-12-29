import {
  GetCommand,
  PutCommand,
  ScanCommand,
  DeleteCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { docClient } from '@/src/lib/aws-native';

export const DYNAMO_TABLES = {
  users: 'awslayah_users',
  sessions: 'awslayah_sessions',
  events: 'awslayah_events',
  rsvps: 'awslayah_rsvps',
  event_registrations: 'awslayah_event_registrations',
  event_tickets: 'awslayah_event_tickets',
  attendance_records: 'awslayah_attendance_records',
  email_verifications: 'awslayah_email_verifications',
  event_scanner_assignments: 'awslayah_event_scanner_assignments',
  audit_logs: 'awslayah_audit_logs',
  news: 'awslayah_news',
  hero_slides: 'awslayah_hero_slides',
  contact_messages: 'awslayah_contact_messages',
  image_overrides: 'awslayah_image_overrides',
  portfolio_projects: 'awslayah_portfolio_projects',
  team_members: 'awslayah_team_members',
  learning_paths: 'awslayah_learning_paths',
  site_content: 'awslayah_site_content',
} as const;

export type DynamoTableKey = keyof typeof DYNAMO_TABLES;

export async function getItem<T = Record<string, any>>(
  table: DynamoTableKey,
  id: string
): Promise<T | null> {
  const res = await docClient.send(
    new GetCommand({
      TableName: DYNAMO_TABLES[table],
      Key: { id },
    })
  );
  return (res.Item as T) || null;
}

export async function putItem<T extends { id: string }>(
  table: DynamoTableKey,
  item: T
): Promise<T> {
  await docClient.send(
    new PutCommand({
      TableName: DYNAMO_TABLES[table],
      Item: item,
    })
  );
  return item;
}

export async function listItems<T = Record<string, any>>(
  table: DynamoTableKey
): Promise<T[]> {
  const res = await docClient.send(
    new ScanCommand({
      TableName: DYNAMO_TABLES[table],
    })
  );
  return (res.Items as T[]) || [];
}

export async function deleteItem(table: DynamoTableKey, id: string): Promise<void> {
  await docClient.send(
    new DeleteCommand({
      TableName: DYNAMO_TABLES[table],
      Key: { id },
    })
  );
}

/**
 * Optimistic locking for multi-admin conflict prevention:
 * Ensures only ONE admin can approve/reject a Pending registration.
 */
export async function transitionRegistrationStatus(params: {
  regId: string;
  newStatus: 'Approved' | 'Rejected';
  adminId: string;
  adminName?: string;
  reason?: string;
}): Promise<{ ok: boolean; conflict?: boolean; item?: Record<string, any> }> {
  try {
    const res = await docClient.send(
      new UpdateCommand({
        TableName: DYNAMO_TABLES.event_registrations,
        Key: { id: params.regId },
        UpdateExpression:
          'SET approval_status = :newStatus, reviewed_by = :adminId, reviewed_by_name = :adminName, reviewed_at = :now, review_note = :reason',
        ConditionExpression: 'approval_status = :pending',
        ExpressionAttributeValues: {
          ':newStatus': params.newStatus,
          ':pending': 'Pending',
          ':adminId': params.adminId,
          ':adminName': params.adminName || params.adminId,
          ':now': new Date().toISOString(),
          ':reason': params.reason || '',
        },
        ReturnValues: 'ALL_NEW',
      })
    );
    return { ok: true, item: res.Attributes };
  } catch (err: any) {
    if (err?.name === 'ConditionalCheckFailedException') {
      return { ok: false, conflict: true };
    }
    throw err;
  }
}
