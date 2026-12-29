import { S3Client } from '@aws-sdk/client-s3';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { CognitoIdentityProviderClient } from '@aws-sdk/client-cognito-identity-provider';
import { SESClient } from '@aws-sdk/client-ses';

const isLocal = process.env.IS_LOCAL_EMULATION === 'true';
const region = process.env.NEXT_PUBLIC_AWS_REGION || 'us-east-1';

function localConfig() {
  if (!isLocal) return {};
  return {
    endpoint: process.env.LOCAL_AWS_ENDPOINT || 'http://localhost:4566',
    credentials: {
      accessKeyId: process.env.MOCK_ACCESS_KEY_ID || 'mock_key',
      secretAccessKey: process.env.MOCK_SECRET_ACCESS_KEY || 'mock_secret',
    },
    region,
  };
}

let s3Client;
let dynamoClient;
let cognitoClient;
let sesClient;

export function getS3Client() {
  if (!s3Client) {
    s3Client = new S3Client({
      ...localConfig(),
      region,
      forcePathStyle: isLocal,
    });
  }
  return s3Client;
}

export function getDynamoDBClient() {
  if (!dynamoClient) {
    dynamoClient = new DynamoDBClient({
      ...localConfig(),
      region,
    });
  }
  return dynamoClient;
}

export function getCognitoClient() {
  if (!cognitoClient) {
    cognitoClient = new CognitoIdentityProviderClient({
      ...localConfig(),
      region,
    });
  }
  return cognitoClient;
}

export function getSESClient() {
  if (!sesClient) {
    sesClient = new SESClient({
      ...localConfig(),
      region,
    });
  }
  return sesClient;
}
