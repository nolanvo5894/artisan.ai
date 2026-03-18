const BASE_URL = 'https://api.digitalocean.com/v2/gen-ai/knowledge_bases';

export async function createKnowledgeBase(name: string, catalogData: string): Promise<string | null> {
  const apiToken = process.env.DO_API_TOKEN;
  if (!apiToken) {
    console.warn('DO_API_TOKEN not set, skipping KB creation');
    return null;
  }

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiToken}`,
  };

  try {
    // Step 1: Create KB
    const createRes = await fetch(BASE_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name,
        embedding_model: 'gte-large',
        region: 'tor1',
      }),
    });

    if (!createRes.ok) {
      console.error('Failed to create KB:', createRes.status, await createRes.text());
      return null;
    }

    const { knowledge_base } = await createRes.json();
    const kbId = knowledge_base.uuid;

    // Step 2: Upload catalog data as inline text
    const uploadRes = await fetch(`${BASE_URL}/${kbId}/data_sources`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        data_source: {
          type: 'inline_text',
          config: {
            name: 'catalog',
            content: catalogData,
          },
        },
      }),
    });

    if (!uploadRes.ok) {
      console.error('Failed to upload catalog:', uploadRes.status, await uploadRes.text());
    }

    // Step 3: Trigger indexing
    const indexRes = await fetch(`${BASE_URL}/${kbId}/index`, {
      method: 'POST',
      headers,
    });

    if (!indexRes.ok) {
      console.error('Failed to trigger indexing:', await indexRes.text());
    }

    return kbId;
  } catch (err) {
    console.error('KB creation error:', err);
    return null;
  }
}
