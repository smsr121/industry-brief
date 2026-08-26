// LLM 호출 추상화 계층.
// PRD 설계 원칙: 요약/해석 생성 로직은 이 파일의 함수만 경유한다.
// 모델을 Gemini에서 Claude 등으로 바꿀 때 이 파일만 수정하면 된다.

// gemini-2.0-flash는 단종됨(2026) — API가 안내한 후속 모델로 교체.
const GEMINI_MODEL = 'gemini-3.6-flash';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

/**
 * 프롬프트를 보내고 JSON 응답을 파싱해서 돌려준다.
 * @param {string} prompt
 * @param {object} [options]
 * @param {number} [options.retries] 실패 시 재시도 횟수
 * @returns {Promise<any>} 파싱된 JSON
 */
export async function generateJSON(prompt, { retries = 2 } = {}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY가 설정되지 않았습니다.');

  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(`${GEMINI_ENDPOINT}?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
            responseMimeType: 'application/json',
          },
        }),
      });

      if (!res.ok) {
        const body = await res.text();
        throw new Error(`Gemini API ${res.status}: ${body.slice(0, 300)}`);
      }

      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('Gemini 응답에서 텍스트를 찾지 못했습니다.');

      return JSON.parse(stripCodeFence(text));
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await sleep(1000 * (attempt + 1));
      }
    }
  }
  throw lastError;
}

// 모델이 ```json ... ``` 으로 감싸는 경우가 있어 방어적으로 벗겨낸다.
function stripCodeFence(text) {
  const trimmed = text.trim();
  const fence = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/);
  return fence ? fence[1] : trimmed;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
