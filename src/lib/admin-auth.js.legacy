import { getDynamoDBClient } from './aws-clients';
import { GetItemCommand } from '@aws-sdk/client-dynamodb';
import { marshall, unmarshall } from '@aws-sdk/util-dynamodb';

const TABLE_NAME = 'LayyahSBG_Data';

export async function requireAdmin(AdminUserID) {
  if (!AdminUserID || typeof AdminUserID !== 'string') {
    return { allowed: false, error: 'AdminUserID is required' };
  }

  try {
    const client = getDynamoDBClient();
    const result = await client.send(
      new GetItemCommand({
        TableName: TABLE_NAME,
        Key: marshall({ PK: `USER#${AdminUserID}`, SK: 'PROFILE' }),
      })
    );

    if (!result.Item) {
      return { allowed: false, error: 'User profile not found' };
    }

    const profile = unmarshall(result.Item);

    if (profile.Role !== 'Admin') {
      return { allowed: false, error: 'Forbidden: Admin privileges required' };
    }

    return { allowed: true };
  } catch (err) {
    console.error('[Admin Auth Error]', err);
    return { allowed: false, error: 'Authorization check failed' };
  }
}
