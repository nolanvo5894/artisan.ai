/**
 * Script to create a Gradient Knowledge Base and upload bakery data files.
 *
 * Usage:
 *   npx tsx scripts/setup-kb.ts
 *
 * Prerequisites:
 *   - DO_API_TOKEN set in .env.local
 *
 * This script:
 *   1. Creates a knowledge base with gte-large embedding model
 *   2. Uploads the data files as a data source
 *   3. Triggers indexing
 *   4. Prints the KB_UUID to add to .env.local
 */

import fs from 'fs';
import path from 'path';

const API_TOKEN = process.env.DO_API_TOKEN;
const BASE_URL = 'https://api.digitalocean.com/v2/gen-ai/knowledge_bases';

if (!API_TOKEN) {
  console.error('Error: DO_API_TOKEN is required. Set it in .env.local and load it.');
  process.exit(1);
}

const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${API_TOKEN}`,
};

async function main() {
  console.log('Creating knowledge base...');

  // Step 1: Create KB
  const createRes = await fetch(BASE_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      name: 'Sweet Gradient Bakery Catalog',
      embedding_model: 'gte-large',
      region: 'tor1',
    }),
  });

  if (!createRes.ok) {
    const err = await createRes.text();
    console.error('Failed to create KB:', createRes.status, err);
    process.exit(1);
  }

  const { knowledge_base } = await createRes.json();
  const kbId = knowledge_base.uuid;
  console.log(`Knowledge base created: ${kbId}`);

  // Step 2: Upload data files
  const dataDir = path.join(process.cwd(), 'data');
  const files = fs.readdirSync(dataDir);

  for (const file of files) {
    const filePath = path.join(dataDir, file);
    const content = fs.readFileSync(filePath, 'utf-8');

    console.log(`Uploading ${file}...`);
    const uploadRes = await fetch(`${BASE_URL}/${kbId}/data_sources`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        data_source: {
          type: 'inline_text',
          config: {
            name: file,
            content: content,
          },
        },
      }),
    });

    if (!uploadRes.ok) {
      const err = await uploadRes.text();
      console.error(`Failed to upload ${file}:`, uploadRes.status, err);
    } else {
      console.log(`  Uploaded ${file}`);
    }
  }

  // Step 3: Trigger indexing
  console.log('Triggering indexing...');
  const indexRes = await fetch(`${BASE_URL}/${kbId}/index`, {
    method: 'POST',
    headers,
  });

  if (!indexRes.ok) {
    console.error('Failed to trigger indexing:', await indexRes.text());
  } else {
    console.log('Indexing triggered.');
  }

  console.log('\n=== DONE ===');
  console.log(`Add this to your .env.local:\n  KB_UUID=${kbId}`);
}

main().catch(console.error);
