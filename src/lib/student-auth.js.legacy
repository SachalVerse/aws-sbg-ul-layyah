import { getDynamoDBClient } from './aws-clients';
import { GetItemCommand, DeleteItemCommand } from '@aws-sdk/client-dynamodb';
import { unmarshall } from '@aws-sdk/util-dynamodb';

const TABLE_NAME = 'LayyahSBG_Data';

export async function getCurrentUser(sessionToken) {
  if (!sessionToken) return null;

  try {
    const client = getDynamoDBClient();
    const result = await client.send(
      new GetItemCommand({
        TableName: TABLE_NAME,
        Key: { PK: { S: `SESSION#${sessionToken}` }, SK: { S: 'STUDENT' } },
      })
    );

    if (!result.Item) return null;

    const session = unmarshall(result.Item);
    if (new Date(session.ExpiresAt) < new Date()) {
      await client.send(new DeleteItemCommand({
        TableName: TABLE_NAME,
        Key: { PK: { S: `SESSION#${sessionToken}` }, SK: { S: 'STUDENT' } },
      }));
      return null;
    }

    const profileResult = await client.send(
      new GetItemCommand({
        TableName: TABLE_NAME,
        Key: { PK: { S: `USER#${session.UserID}` }, SK: { S: 'PROFILE' } },
      })
    );

    if (!profileResult.Item) return null;

    const profile = unmarshall(profileResult.Item);
    return {
      UserID: session.UserID,
      Email: session.Email,
      FullName: profile.FullName,
      University: profile.University,
      Department: profile.Department,
      YearOfStudy: profile.YearOfStudy,
      Role: profile.Role,
    };
  } catch {
    return null;
  }
}
