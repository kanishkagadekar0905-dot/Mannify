interface VercelLikeRequest {
  method?: string;
}

interface VercelLikeResponse {
  status: (code: number) => VercelLikeResponse;
  json: (payload: unknown) => void;
}

export default function handler(
  _req: VercelLikeRequest,
  res: VercelLikeResponse
) {
  res.status(200).json({
    ok: true,
    ttsConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
}
