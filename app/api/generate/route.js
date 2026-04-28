import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(request) {
  try {
    const { prompt, mode } = await request.json();

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return Response.json({ error: 'Prompt is required.' }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return Response.json(
        {
          error:
            'GEMINI_API_KEY is not set. Create a .env.local file in the project root with GEMINI_API_KEY=your_key and restart `npm run dev`.',
        },
        { status: 500 }
      );
    }

    const sanitized = prompt.trim().slice(0, 500);

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

    // Models to try in order. First successful one wins. Override with GEMINI_MODEL.
    const candidates = process.env.GEMINI_MODEL
      ? [process.env.GEMINI_MODEL]
      : ['gemini-1.5-flash', 'gemini-1.5-flash-8b', 'gemini-2.0-flash', 'gemini-flash-latest'];

    const explainPrompt = `You are a regex expert. The user wants you to explain this existing regex: "${sanitized}"

The input may be in the form /pattern/flags or just a bare pattern. Parse out the pattern and flags, then explain.

Respond ONLY with a valid JSON object, no markdown, no explanation outside the JSON:
{
  "regex": "the regex pattern without surrounding slashes",
  "flags": "any flags from the input, empty string if none",
  "parts": [
    { "token": "the part of pattern", "color": "one of: anchor|group|class|quant|literal|special|flag", "description": "plain english explanation of what this part does" }
  ],
  "summary": "one sentence plain english summary of what this regex matches"
}

Rules:
- parts must cover every meaningful piece of the regex in left-to-right order
- color must be one of the exact strings: anchor, group, class, quant, literal, special, flag
- keep descriptions short and practical (under 12 words)
- preserve the exact pattern from the input — do NOT modify or "improve" it`;

    const generatePrompt = `You are a regex expert. The user wants a regex that does: "${sanitized}"

Respond ONLY with a valid JSON object, no markdown, no explanation outside the JSON:
{
  "regex": "the regex pattern without surrounding slashes",
  "flags": "gi or g or i or m etc, empty string if none needed",
  "parts": [
    { "token": "the part of pattern", "color": "one of: anchor|group|class|quant|literal|special|flag", "description": "plain english explanation of what this part does" }
  ],
  "summary": "one sentence plain english summary of what this regex does"
}

Rules:
- parts must cover every piece of the regex
- color must be one of the exact strings: anchor, group, class, quant, literal, special, flag
- keep descriptions short and practical (under 12 words)
- flags should only be what makes sense for the use case`;

    const systemPrompt = mode === 'explain' ? explainPrompt : generatePrompt;

    let raw = null;
    let lastErr = null;
    for (const name of candidates) {
      try {
        const model = genAI.getGenerativeModel({ model: name });
        const result = await model.generateContent(systemPrompt);
        raw = result.response.text();
        break;
      } catch (e) {
        lastErr = e;
        // Only retry on quota/rate-limit errors. Bail on auth/other errors.
        const msg = (e?.message || '').toLowerCase();
        if (!msg.includes('429') && !msg.includes('quota') && !msg.includes('rate')) {
          throw e;
        }
      }
    }

    if (raw === null) {
      throw lastErr || new Error('All Gemini models exceeded their quota.');
    }

    const cleaned = raw.replace(/```json|```/g, '').trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return Response.json({ error: 'Failed to parse AI response.' }, { status: 500 });
      }
      parsed = JSON.parse(jsonMatch[0]);
    }

    if (!parsed.regex || !Array.isArray(parsed.parts)) {
      return Response.json({ error: 'Invalid AI response structure.' }, { status: 500 });
    }

    return Response.json(parsed);
  } catch (err) {
    console.error('Generate error:', err);
    return Response.json(
      { error: err?.message || 'Internal server error.' },
      { status: 500 }
    );
  }
}
