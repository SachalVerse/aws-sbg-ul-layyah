import { WhatsAppCloudClient } from './whatsapp.client';
import { whatsappConfig } from './config';

async function runTokenDiagnostics() {
  console.log('====================================================================');
  console.log('🔍 Testing Meta WhatsApp Cloud API Token & Account Configuration...');
  console.log('====================================================================');
  console.log(`• Phone Number ID   : ${whatsappConfig.WHATSAPP_PHONE_NUMBER_ID}`);
  console.log(`• Messaging Acct ID : ${whatsappConfig.WHATSAPP_WABA_ID}`);
  console.log(`• Registered Number : ${whatsappConfig.WHATSAPP_REGISTERED_NUMBER}`);
  console.log(`• Graph API Version : ${whatsappConfig.WHATSAPP_GRAPH_VERSION}`);
  console.log('--------------------------------------------------------------------\n');

  const client = new WhatsAppCloudClient();

  // 1. Test Phone Number ID
  console.log('1️⃣  Checking Phone Number ID details...');
  const phoneRes = await client.verifyPhoneNumberDetails();
  console.log(`   HTTP Status: ${phoneRes.status}`);
  console.log('   Response:', JSON.stringify(phoneRes.data, null, 2));

  // 2. Test WABA ID Phone Numbers list
  console.log('\n2️⃣  Checking Messaging Account (WABA) Phone Numbers...');
  const wabaRes = await client.getWabaPhoneNumbers();
  console.log(`   HTTP Status: ${wabaRes.status}`);
  console.log('   Response:', JSON.stringify(wabaRes.data, null, 2));

  // 3. Test Webhook Subscriptions
  console.log('\n3️⃣  Checking WABA Webhook Subscribed Apps...');
  const subRes = await client.getSubscribedApps();
  console.log(`   HTTP Status: ${subRes.status}`);
  console.log('   Response:', JSON.stringify(subRes.data, null, 2));

  // 4. Attempt subscribing app to WABA Webhooks if not yet subscribed
  if (subRes.ok && (!subRes.data.data || subRes.data.data.length === 0)) {
    console.log('\n4️⃣  Subscribing App to WABA Webhooks...');
    const subscribeAction = await client.subscribeAppToWabaWebhooks();
    console.log(`   HTTP Status: ${subscribeAction.status}`);
    console.log('   Response:', JSON.stringify(subscribeAction.data, null, 2));
  }

  console.log('\n====================================================================');
  if (phoneRes.ok && wabaRes.ok) {
    console.log('✅ RESULT: WhatsApp Access Token, Phone Number ID, and WABA ID are WORKING!');
  } else {
    console.log('❌ RESULT: Token or Account check returned an error. See details above.');
    process.exitCode = 1;
  }
  console.log('====================================================================');
}

runTokenDiagnostics().catch((err) => {
  console.error('Fatal error during token test:', err);
  process.exit(1);
});
