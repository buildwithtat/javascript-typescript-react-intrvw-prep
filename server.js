import 'dotenv/config';
import express from 'express';

const app = express();
const port = Number(process.env.API_PORT || 8787);
const githubRepo = 'ajayduraisamy/java-complete-roadmap';
const githubRawBase =
  'https://raw.githubusercontent.com/ajayduraisamy/java-complete-roadmap/main';
const githubApiBase = `https://api.github.com/repos/${githubRepo}/contents`;
const sourceCache = new Map();

app.use(express.json({ limit: '2mb' }));

function githubHeaders() {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'Java-Roadmap-Chatbot' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return headers;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchSource(sourcePath) {
  if (!sourcePath) return '';
  if (sourceCache.has(sourcePath)) return sourceCache.get(sourcePath);

  const encodedPath = sourcePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  let markdown = '';
  try {
    const response = await fetchWithTimeout(`${githubApiBase}/${encodedPath}?ref=main`, {
      headers: githubHeaders(),
    });
    if (response.ok) {
      const data = await response.json();
      if (typeof data.download_url === 'string') {
        const rawResponse = await fetchWithTimeout(data.download_url);
        if (rawResponse.ok) markdown = await rawResponse.text();
      }
    }
  } catch {
    markdown = '';
  }

  if (!markdown) {
    const rawResponse = await fetchWithTimeout(`${githubRawBase}/${encodedPath}`);
    if (rawResponse.ok) markdown = await rawResponse.text();
  }

  const limited = markdown.slice(0, 16000);
  sourceCache.set(sourcePath, limited);
  return limited;
}

function cleanText(value) {
  return value
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function createFallbackAnswer(message, topic, source) {
  const request = message.toLowerCase();
  const lines = source
    .split(/\r?\n/)
    .map(cleanText)
    .filter((line) => line.length > 45)
    .slice(0, 8);

  const sourceSummary = lines.length
    ? lines.join('\n\n')
    : `This topic belongs to the Java Complete Roadmap and should be studied through its theory, examples, interview questions, exercises, and coding challenges.`;

  if (/diagram|flowchart|architecture|draw|visual/i.test(request)) {
    return `## ${topic.title || 'Study topic'}

Here is a study flow for **${topic.title || 'this topic'}**:

\`\`\`mermaid
flowchart TD
    A[Study the concept] --> B[Understand theory]
    B --> C[Review the Java syntax]
    C --> D[Run a simple example]
    D --> E[Study a real-world example]
    E --> F[Attempt the exercises]
    F --> G[Answer interview questions]
\`\`\`

### Source-grounded explanation

${sourceSummary.slice(0, 2200)}

### Interview takeaway
Use the diagram to explain the concept from fundamentals to implementation, then discuss trade-offs and failure cases.`;
  }

  return `## ${topic.title || 'Study answer'}

${sourceSummary.slice(0, 3600)}

### How to study this topic
1. Read the introduction and real-world analogy.
2. Trace the syntax and execution flow.
3. Type the simple example and run it.
4. Modify the intermediate example.
5. Explain the advanced example and trade-offs aloud.

### Interview answer structure
- Define the concept in one sentence.
- Explain why it is used.
- Show one Java or Spring example.
- Mention common mistakes.
- Compare alternatives or edge cases.`;
}

async function createAiAnswer(message, topic, source) {
  if (!process.env.AI_API_KEY) return null;

  const apiUrl =
    process.env.AI_API_URL ||
    'https://api.openai.com/v1/chat/completions';
  const model = process.env.AI_MODEL || 'gpt-4o-mini';
  const prompt = `You are a Java interview tutor.
Answer only using the supplied roadmap content when it is relevant.
When the user asks for a diagram or architecture, include a valid Mermaid block starting with \`\`\`mermaid.
Keep answers beginner-friendly, detailed enough for study, and clearly separate theory, example, trade-offs, and interview takeaway.

Current module: ${topic.module || 'Java'}
Current topic: ${topic.title || 'Unknown'}

Roadmap source:
${source.slice(0, 16000)}

User question:
${message}`;

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.AI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'system',
          content:
            'Return practical study explanations. Use valid GitHub-style Markdown and Mermaid flowcharts when requested.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.2,
    }),
  });

  if (!response.ok) {
    throw new Error(`AI provider returned ${response.status}`);
  }
  const data = await response.json();
  return data.choices?.[0]?.message?.content || null;
}

app.get('/api/chat/status', (_request, response) => {
  response.json({
    aiEnabled: Boolean(process.env.AI_API_KEY),
    githubAuthenticated: Boolean(process.env.GITHUB_TOKEN),
  });
});

app.post('/api/chat', async (request, response) => {
  const message = String(request.body?.message || '').trim();
  const topic = request.body?.topic || {};
  const sourcePath = String(request.body?.sourcePath || '').trim();

  if (!message) {
    response.status(400).json({ error: 'A chat message is required.' });
    return;
  }
  if (message.length > 2000) {
    response.status(400).json({ error: 'Messages must be 2000 characters or fewer.' });
    return;
  }

  try {
    const source = await fetchSource(sourcePath);
    let answer = null;
    try {
      answer = await createAiAnswer(message, topic, source);
    } catch (error) {
      console.error(error);
    }
    response.json({
      answer: answer || createFallbackAnswer(message, topic, source),
      sourcePath,
      aiEnabled: Boolean(process.env.AI_API_KEY),
    });
  } catch (error) {
    console.error(error);
    response.status(502).json({
      error: 'The roadmap source could not be loaded. Please try again.',
    });
  }
});

app.listen(port, () => {
  console.log(`Java roadmap chat API listening on http://localhost:${port}`);
});
