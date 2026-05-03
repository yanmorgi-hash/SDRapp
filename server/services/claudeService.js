import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = 'claude-sonnet-4-20250514';
const SYSTEM = 'You are a B2B sales strategy expert. Respond with valid JSON only — no markdown fences, no prose outside the JSON structure.';

async function callClaude(content) {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    system: SYSTEM,
    messages: [{ role: 'user', content }],
  });
  const text = response.content[0].text.trim();
  return JSON.parse(text);
}

function requireKeys(obj, keys) {
  for (const key of keys) {
    if (!(key in obj)) throw new Error(`Missing key "${key}" in AI response`);
  }
}

export async function generateICPs({ textContent, images = [] }) {
  const content = [];

  for (const img of images) {
    content.push({
      type: 'image',
      source: { type: 'base64', media_type: img.mediaType, data: img.base64 },
    });
  }

  content.push({
    type: 'text',
    text: `You are analyzing product information to identify ideal customer profiles (ICPs).

Product description and materials:
"""
${textContent || 'See attached images.'}
"""

Generate between 2 and 4 distinct ICP hypotheses. Return a JSON array where each element matches this schema exactly:
{
  "name": "short descriptive ICP name",
  "industry": "industry or vertical",
  "companySize": "one of: SMB (1-99), Mid-Market (100-999), Enterprise (1000+)",
  "geography": "geographic focus or 'Global'",
  "painPoints": ["pain point 1", "pain point 2"],
  "rationale": "1-2 sentence explanation of why this ICP is a strong fit"
}

Return only the JSON array. No other text.`,
  });

  const result = await callClaude(content);
  if (!Array.isArray(result)) throw new Error('Expected JSON array from ICP generation');
  const required = ['name', 'industry', 'companySize', 'geography', 'painPoints', 'rationale'];
  result.forEach((icp) => requireKeys(icp, required));
  return result;
}

export async function generatePersonas(icp) {
  const result = await callClaude([{
    type: 'text',
    text: `You are helping a B2B sales team generate buyer personas for the following Ideal Customer Profile:

ICP Name: ${icp.name}
Industry: ${icp.industry}
Company Size: ${icp.companySize}
Geography: ${icp.geography}
Pain Points: ${(icp.painPoints || []).join(', ')}
Rationale: ${icp.rationale}

Generate between 2 and 5 distinct buyer personas representing real people inside companies that match this ICP. Return a JSON array where each element matches this schema exactly:
{
  "title": "job title",
  "seniority": "one of: C-Suite, VP / Director, Manager, Individual Contributor",
  "responsibilities": ["responsibility 1", "responsibility 2"],
  "goals": ["goal 1", "goal 2"],
  "painPoints": ["pain point 1", "pain point 2"],
  "channels": ["one or more of: email, LinkedIn, phone, events"]
}

Return only the JSON array. No other text.`,
  }]);

  if (!Array.isArray(result)) throw new Error('Expected JSON array from persona generation');
  const required = ['title', 'seniority', 'responsibilities', 'goals', 'painPoints', 'channels'];
  result.forEach((p) => requireKeys(p, required));
  return result;
}

export async function scoreAccountFit(account, icps) {
  const icpDetails = icps
    .map((icp) => `ICP: ${icp.name}\n  Industry: ${icp.industry}\n  Company Size: ${icp.companySize}\n  Pain Points: ${(icp.painPoints || []).join(', ')}`)
    .join('\n\n');

  const result = await callClaude([{
    type: 'text',
    text: `You are evaluating how well a target account matches a set of Ideal Customer Profiles (ICPs).

Account details:
- Company Name: ${account.companyName}
- Industry: ${account.industry}
- Company Size: ${account.companySize}
- Geography: ${account.geography || 'Not specified'}
- Notes: ${account.notes || 'None'}

Matching ICP(s):
${icpDetails}

Evaluate the fit and return a JSON object with exactly these fields:
{
  "fitScore": "one of: High, Medium, Low",
  "fitRationale": "one sentence explaining the score"
}

Return only the JSON object. No other text.`,
  }]);

  requireKeys(result, ['fitScore', 'fitRationale']);
  if (!['High', 'Medium', 'Low'].includes(result.fitScore)) throw new Error(`Invalid fitScore: ${result.fitScore}`);
  return result;
}

export async function suggestStakeholderRole(jobTitle, personas) {
  const personaList = personas
    .map((p) => `- ${p.title} (${p.seniority}): ${(p.painPoints || []).join(', ')}`)
    .join('\n');

  const result = await callClaude([{
    type: 'text',
    text: `You are a B2B sales expert helping classify a stakeholder's buying role.

Stakeholder job title: ${jobTitle}

Known buyer personas in our ICP library (for reference):
${personaList || 'None available'}

Based on the job title above, determine the most likely buying role and relevant pain points.

Return a JSON object with exactly these fields:
{
  "roleType": "one of: Decision Maker, Influencer, Champion, Blocker",
  "aiSuggestedPainPoints": ["pain point 1", "pain point 2"]
}

Return only the JSON object. No other text.`,
  }]);

  requireKeys(result, ['roleType', 'aiSuggestedPainPoints']);
  const validRoles = ['Decision Maker', 'Influencer', 'Champion', 'Blocker'];
  if (!validRoles.includes(result.roleType)) throw new Error(`Invalid roleType: ${result.roleType}`);
  return result;
}
