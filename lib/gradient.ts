import OpenAI from 'openai';
import { buildSystemPrompt, buildConfigPrompt } from './prompts';
import type { ProposalOption, Business, BusinessConfig } from './db';

const llm = new OpenAI({
  baseURL: 'https://inference.do-ai.run/v1/',
  apiKey: process.env.MODEL_ACCESS_KEY,
});

export async function retrieveContext(query: string, business: Business): Promise<string> {
  const kbUuid = business.kb_uuid;

  // If business has a KB, try to retrieve from it
  if (kbUuid) {
    try {
      const res = await fetch(`https://kbaas.do-ai.run/v1/${kbUuid}/retrieve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.DO_API_TOKEN}`,
        },
        body: JSON.stringify({ query, num_results: 8, alpha: 0.6 }),
      });

      if (res.ok) {
        const data = await res.json();
        return data.results.map((r: { text_content: string }) => r.text_content).join('\n\n');
      }
      console.error('KB retrieve failed:', res.status, await res.text());
    } catch (err) {
      console.error('KB retrieve error:', err);
    }
  }

  // Fallback: use business catalog_data if available
  if (business.catalog_data) {
    return business.catalog_data;
  }

  // Last resort: load local data files (for the demo bakery)
  const fs = await import('fs/promises');
  const path = await import('path');
  const dataDir = path.join(process.cwd(), 'data');
  try {
    const files = ['menu-catalog.json', 'flavors.md', 'design-trends.md', 'pricing-rules.md', 'add-ons.md'];
    const contents = await Promise.all(
      files.map(f => fs.readFile(path.join(dataDir, f), 'utf-8'))
    );
    return contents.join('\n\n---\n\n');
  } catch {
    return '';
  }
}

export async function generateProposals(customerMessage: string, context: string, business: Business): Promise<ProposalOption[]> {
  const systemPrompt = buildSystemPrompt(business);

  const resp = await llm.chat.completions.create({
    model: 'openai-gpt-oss-120b',
    messages: [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: `Customer request: "${customerMessage}"\n\nCatalog, pricing & service info:\n${context}`,
      },
    ],
    temperature: 0.8,
  });

  const content = resp.choices[0].message.content || '[]';

  // Try to parse, handling possible markdown code fences
  let cleaned = content.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }

  try {
    const proposals = JSON.parse(cleaned);
    if (Array.isArray(proposals) && proposals.length > 0) {
      return proposals.slice(0, 3);
    }
    throw new Error('Invalid proposals format');
  } catch (e) {
    console.error('Failed to parse LLM response:', e, '\nRaw:', content);
    throw new Error('Failed to generate proposals. Please try again.');
  }
}

export async function generateBusinessConfig(name: string, businessType: string, description: string): Promise<BusinessConfig> {
  const prompt = buildConfigPrompt(name, businessType, description);

  const resp = await llm.chat.completions.create({
    model: 'openai-gpt-oss-120b',
    messages: [
      { role: 'system', content: 'You are a helpful assistant that returns only valid JSON.' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.7,
  });

  const content = resp.choices[0].message.content || '{}';

  let cleaned = content.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }

  try {
    const config = JSON.parse(cleaned);
    // Validate required fields with fallbacks
    return {
      emoji: config.emoji || '✨',
      tagline: config.tagline || `Tell us about your dream ${businessType.toLowerCase()} project`,
      primary_color: config.primary_color || 'blue',
      proposal_noun: config.proposal_noun || 'proposal',
      suggestion_chips: Array.isArray(config.suggestion_chips) ? config.suggestion_chips : [],
      item_noun: config.item_noun || 'item',
    };
  } catch (e) {
    console.error('Failed to parse config response:', e, '\nRaw:', content);
    // Return sensible defaults
    return {
      emoji: '✨',
      tagline: `Tell us about your dream ${businessType.toLowerCase()} project`,
      primary_color: 'blue',
      proposal_noun: 'proposal',
      suggestion_chips: [],
      item_noun: 'item',
    };
  }
}
