import type { ProposalOption, Business } from './db';

const BASE_URL = 'https://inference.do-ai.run/v1/async-invoke';

export async function generateImage(prompt: string): Promise<string | null> {
  const apiKey = process.env.MODEL_ACCESS_KEY;
  if (!apiKey) {
    return null;
  }

  try {
    // Submit async job
    const submitRes = await fetch(BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model_id: 'fal-ai/flux/schnell',
        input: {
          prompt,
          output_format: 'jpeg',
          num_inference_steps: 4,
          num_images: 1,
          enable_safety_checker: true,
        },
      }),
    });

    if (!submitRes.ok) {
      console.error('Image gen submit failed:', submitRes.status, await submitRes.text());
      return null;
    }

    const { request_id } = await submitRes.json();

    // Poll for completion (max ~30s)
    const maxAttempts = 30;
    for (let i = 0; i < maxAttempts; i++) {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const statusRes = await fetch(`${BASE_URL}/${request_id}/status`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
      });

      if (!statusRes.ok) continue;

      const statusData = await statusRes.json();
      const status = statusData.status?.toLowerCase();

      if (status === 'completed') {
        const images = statusData.output?.images ?? statusData.result?.images;
        if (images && images.length > 0) {
          return images[0].url ?? null;
        }
        return null;
      }

      if (status === 'failed') {
        console.error('Image gen failed:', statusData);
        return null;
      }
    }

    console.error('Image gen timed out for request:', request_id);
    return null;
  } catch (err) {
    console.error('Image gen error:', err);
    return null;
  }
}

export async function generateProposalImages(
  proposals: ProposalOption[],
  business: Business
): Promise<(string | null)[]> {
  const prompts = proposals.map((opt) => {
    const detailsStr = Object.entries(opt.details)
      .map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`)
      .join(', ');
    return `Professional product photo of a ${business.business_type} ${opt.name}: ${opt.description}. Details: ${detailsStr}. Complete white background, high quality, studio lighting, appealing presentation.`;
  });

  const results = await Promise.allSettled(
    prompts.map((p) => generateImage(p))
  );

  return results.map((r) => (r.status === 'fulfilled' ? r.value : null));
}
