import { config } from "../config.js";
import { ImageGenerationError } from "../middleware/error.js";

const ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent";

export interface GeneratedImage {
  bytes: Buffer;
  mimeType: string;
}

interface GeminiInlineData {
  mimeType?: string;
  data?: string;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ inlineData?: GeminiInlineData }> };
  }>;
}

function truncate(s: string, max: number): string {
  return s.length <= max ? s : s.slice(0, max) + "...";
}

export async function generate(
  prompt: string,
  signal?: AbortSignal,
): Promise<GeneratedImage> {
  const apiKey = config.gemini.apiKey;

  if (!apiKey) {
    throw new ImageGenerationError(
      500,
      "Gemini API key is not configured. Set Gemini__ApiKey (env) or Gemini:ApiKey (config).",
    );
  }

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
  };

  const res = await fetch(`${ENDPOINT}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });

  const body = await res.text();

  if (!res.ok) {
    if (
      res.status === 401 ||
      res.status === 403 ||
      (res.status === 400 && body.toUpperCase().includes("API_KEY"))
    ) {
      throw new ImageGenerationError(
        401,
        "Gemini API key is invalid or lacks permission for the image model.",
      );
    }

    throw new ImageGenerationError(
      502,
      `Gemini API request failed (${res.status}): ${truncate(body, 300)}`,
    );
  }

  let parsed: GeminiResponse;
  try {
    parsed = JSON.parse(body) as GeminiResponse;
  } catch (ex) {
    throw new ImageGenerationError(
      502,
      `Could not parse Gemini response: ${(ex as Error).message}`,
    );
  }

  const inline = parsed.candidates
    ?.flatMap((c) => c.content?.parts ?? [])
    .map((p) => p.inlineData)
    .find((d) => d && d.data);

  if (!inline || !inline.data) {
    throw new ImageGenerationError(
      502,
      "Gemini response did not contain an image.",
    );
  }

  return {
    bytes: Buffer.from(inline.data, "base64"),
    mimeType: inline.mimeType ?? "image/png",
  };
}
