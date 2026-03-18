const BASE_URL = 'https://api.digitalocean.com/v2/gen-ai/knowledge_bases';

function getHeaders() {
  const apiToken = process.env.DO_API_TOKEN;
  if (!apiToken) return null;
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiToken}`,
  };
}

export async function listDataSources(kbUuid: string): Promise<{ uuid: string; name: string }[]> {
  const headers = getHeaders();
  if (!headers) return [];

  try {
    const res = await fetch(`${BASE_URL}/${kbUuid}/data_sources`, { headers });
    if (!res.ok) {
      console.error('Failed to list data sources:', res.status, await res.text());
      return [];
    }
    const data = await res.json();
    return (data.data_sources || []).map((ds: { uuid: string; name: string }) => ({
      uuid: ds.uuid,
      name: ds.name,
    }));
  } catch (err) {
    console.error('List data sources error:', err);
    return [];
  }
}

export async function deleteDataSource(kbUuid: string, dsUuid: string): Promise<boolean> {
  const headers = getHeaders();
  if (!headers) return false;

  try {
    const res = await fetch(`${BASE_URL}/${kbUuid}/data_sources/${dsUuid}`, {
      method: 'DELETE',
      headers,
    });
    if (!res.ok) {
      console.error('Failed to delete data source:', res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error('Delete data source error:', err);
    return false;
  }
}

export async function updateKnowledgeBase(kbUuid: string, newCatalogData: string): Promise<boolean> {
  const headers = getHeaders();
  if (!headers) return false;

  try {
    // Step 1: List existing data sources
    const sources = await listDataSources(kbUuid);

    // Step 2: Delete all existing data sources
    for (const ds of sources) {
      await deleteDataSource(kbUuid, ds.uuid);
    }

    // Step 3: Upload new catalog data as inline text
    const uploadRes = await fetch(`${BASE_URL}/${kbUuid}/data_sources`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        data_source: {
          type: 'inline_text',
          config: {
            name: 'catalog',
            content: newCatalogData,
          },
        },
      }),
    });

    if (!uploadRes.ok) {
      console.error('Failed to upload new catalog:', uploadRes.status, await uploadRes.text());
      return false;
    }

    // Step 4: Trigger re-index
    const indexRes = await fetch(`${BASE_URL}/${kbUuid}/index`, {
      method: 'POST',
      headers,
    });

    if (!indexRes.ok) {
      console.error('Failed to trigger re-indexing:', await indexRes.text());
    }

    return true;
  } catch (err) {
    console.error('Update KB error:', err);
    return false;
  }
}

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
