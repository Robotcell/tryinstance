/**
 * Standalone Verification Script for Email Connectors
 * Usage:
 *   npx tsx scripts/test-email-connectors.ts <provider> <apiKey> [apiEndpoint] [listId] [testEmail]
 *
 * Example:
 *   npx tsx scripts/test-email-connectors.ts klaviyo pk_live_12345
 *   npx tsx scripts/test-email-connectors.ts mailchimp 1234567890-us20
 *   npx tsx scripts/test-email-connectors.ts kit kit_secret_12345
 */

import { EmailGatewayService, encryptApiKey, decryptApiKey } from '../packages/email-connectors/src';
import { EmailProviderKey } from '../packages/types/src';

async function main() {
  console.log('====================================================');
  console.log('   Ponytail / Instance Email Connectors Verification');
  console.log('====================================================\n');

  const args = process.argv.slice(2);
  const providerKey = (args[0] || process.env.PROVIDER || 'klaviyo').toLowerCase() as EmailProviderKey;
  const apiKey = args[1] || process.env.API_KEY || '';
  const apiEndpoint = args[2] || process.env.API_ENDPOINT || null;
  const listId = args[3] || process.env.LIST_ID || '';
  const testEmail = args[4] || process.env.TEST_EMAIL || 'test-lead@example.com';

  console.log(`[Configuration]`);
  console.log(`  Provider:     ${providerKey}`);
  console.log(`  API Key:      ${apiKey ? `${apiKey.slice(0, 4)}...${apiKey.slice(-4)}` : '(none provided)'}`);
  if (apiEndpoint) console.log(`  API Endpoint: ${apiEndpoint}`);
  console.log(`  Test Email:   ${testEmail}\n`);

  if (!apiKey) {
    console.log('[!] Notice: No API key provided.');
    console.log('    To test with live credentials, run:');
    console.log(`    npx tsx scripts/test-email-connectors.ts ${providerKey} <YOUR_API_KEY> [ENDPOINT]\n`);
    console.log('Testing encryption & decryption subsystem...');
    const sample = 'test_secret_api_key_1234567890';
    const enc = encryptApiKey(sample);
    const dec = decryptApiKey(enc);
    if (dec === sample) {
      console.log('  [PASS] AES-256-GCM encryption/decryption round-trip verified successfully.\n');
    } else {
      console.error('  [FAIL] Crypto mismatch.');
      process.exit(1);
    }
    console.log('Crypto verification passed. Ready for live API credentials.');
    return;
  }

  // 1. Ping / Test Connection
  console.log(`[Step 1/3] Pinging ${providerKey} live API...`);
  const pingResult = await EmailGatewayService.testConnection(providerKey, apiKey, apiEndpoint);
  if (!pingResult.success) {
    console.error(`  [FAIL] Connection failed: ${pingResult.error}`);
    process.exit(1);
  }
  console.log(`  [PASS] Connection verified! (Latency: ${pingResult.latencyMs || 0}ms)\n`);

  // 2. Fetch Remote Lists
  console.log(`[Step 2/3] Fetching remote lists & tags from ${providerKey}...`);
  const lists = await EmailGatewayService.fetchAudiences(providerKey, apiKey, apiEndpoint);
  console.log(`  Found ${lists.length} remote list(s)/tag(s):`);
  lists.slice(0, 10).forEach((l, idx) => {
    console.log(`    ${idx + 1}. [${l.type || 'list'}] ${l.name} (ID: ${l.id})`);
  });
  console.log('');

  const targetListId = listId || (lists.length > 0 ? lists[0].id : '');

  // 3. Dispatch Test Lead
  console.log(`[Step 3/3] Pushing test subscriber (${testEmail}) to ${providerKey}...`);
  const encKey = encryptApiKey(apiKey);
  const dispatchResult = await EmailGatewayService.dispatchLead({
    providerKey,
    encryptedApiKey: encKey,
    apiEndpoint,
    listId: targetListId,
    payload: {
      email: testEmail,
      firstName: 'Antigravity',
      lastName: 'Verifier',
      username: 'ponytail_test',
      tags: ['verification_lead'],
    },
  });

  if (!dispatchResult.success) {
    console.error(`  [FAIL] Failed to dispatch test lead: ${dispatchResult.error}`);
    process.exit(1);
  }

  console.log(`  [PASS] Test lead pushed successfully!`);
  if (dispatchResult.providerContactId) {
    console.log(`  Remote Contact ID: ${dispatchResult.providerContactId}`);
  }
  console.log('\n====================================================');
  console.log('  ALL CHECKS PASSED: Ticket 1 is verified and live!');
  console.log('====================================================\n');
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
