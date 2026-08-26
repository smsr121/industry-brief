# 산업별 취준생 뉴스 브리핑 툴

매일 아침 8시, 6개 산업의 그날 핵심 변화를 "무슨 일 / 왜 중요한가"로 정리해 웹에 올리고 카카오톡으로 링크를 보냅니다.

기획 배경과 확정 사항은 [PRD.md](PRD.md)를 참고하세요.

## 지금 바로 화면 보기

API 키 없이 목업 데이터로 화면을 확인할 수 있습니다.

```bash
npm install
npm run generate:offline
node scripts/serve.js
```

브라우저에서 http://localhost:4321 을 엽니다.

## 실제로 돌리기 위한 준비

### 1. 네이버 뉴스 API (필수)

2026년부터 검색 API가 예전 "개발자센터"에서 **네이버클라우드의 API HUB**로 이전됐습니다. (여전히 무료, 월 77.5만 건)

1. https://www.ncloud.com/product/applicationService/naverApiHub 접속
2. "이용하기"로 **네이버클라우드 플랫폼 계정** 가입/로그인 (기존 네이버 계정과 별개, 휴대폰 인증 필요)
3. HUB 콘솔에서 **Application 생성** → 검색 API 중 **뉴스** 선택
4. 발급되는 **Client ID / Client Secret**을 복사 (예전 개발자센터 키와는 다른 키입니다)

### 2. Google Gemini API (필수, 무료)

1. https://aistudio.google.com/apikey 접속
2. **Create API key** 클릭 후 키 복사

### 3. 카카오톡 나에게 보내기 (선택)

1. https://developers.kakao.com/console/app 에서 애플리케이션 추가
2. **앱 > 플랫폼 키**에서 **REST API 키** 복사
   - 같은 화면에 **"클라이언트 시크릿"**이 기본 활성화(ON)되어 있습니다 — 그 코드도 복사해두세요 (`KAKAO_CLIENT_SECRET`). 비활성화하면 이 값은 필요 없습니다.
   - 이 화면의 **"카카오 로그인 리다이렉트 URI"**에 `https://localhost` 등록
3. **제품 설정 > 카카오 로그인**에서 활성화 ON
4. **동의항목**에서 `카카오톡 메시지 전송(talk_message)`을 **"선택 동의"**로 설정 (필수 동의는 이 항목에 없습니다. "이용 중 동의"로 하면 아래 인가 절차로는 권한이 실제로 부여되지 않으니 반드시 "선택 동의"로 하세요)
5. 아래 주소를 브라우저에 붙여넣어 인가 코드를 받습니다 (`{REST_API_KEY}` 교체)

   ```
   https://kauth.kakao.com/oauth/authorize?client_id={REST_API_KEY}&redirect_uri=https://localhost&response_type=code&scope=talk_message
   ```

6. 동의 화면에서 "카카오톡 메시지 전송" 체크 후 진행하면 `https://localhost/?code=...`로 이동합니다 (연결 에러 페이지가 떠도 정상). 주소창의 `code=` 뒷부분을 복사해서, **받자마자 바로** 아래를 실행하면 `refresh_token`이 나옵니다 (코드 유효시간이 짧습니다)

   ```bash
   curl -X POST "https://kauth.kakao.com/oauth/token" -d "grant_type=authorization_code" -d "client_id={REST_API_KEY}" -d "client_secret={CLIENT_SECRET}" -d "redirect_uri=https://localhost" -d "code={받은_코드}"
   ```

   응답의 `scope`가 `"talk_message"`로 나오는지 꼭 확인하세요. 비어있다면 4번의 동의 단계를 다시 확인하세요.

> refresh token은 약 2개월마다 갱신됩니다. 발송이 멈추면 5~6번을 다시 하세요.

### 4. 이메일 (선택 — 지인에게도 보낼 때)

Gmail 기준으로 [앱 비밀번호](https://myaccount.google.com/apppasswords)를 발급받아 `SMTP_PASS`에 넣고, `MAIL_TO`에 받는 사람 주소를 쉼표로 구분해 적습니다.

### 5. 환경 변수 파일 만들기

```bash
cp .env.example .env
```

`.env`를 열어 위에서 받은 값을 채웁니다.

## 로컬에서 실행

```bash
npm run generate
```

수집 → 선별·요약 → 저장 → 웹 생성 → 발송까지 한 번에 실행됩니다.
(`npm run build`는 Vercel 배포용으로 남겨둔, 아무 것도 하지 않는 명령입니다 — Vercel은 `public/` 폴더를 그대로 서빙만 하면 되기 때문입니다.)
발송 없이 확인만 하려면:

```bash
node src/index.js --no-notify
```

## 배포 (매일 자동 실행)

### Vercel — 웹 호스팅

1. 이 폴더를 GitHub **비공개 저장소**로 올립니다
2. https://vercel.com 에서 **Add New → Project**로 그 저장소를 가져옵니다
3. 설정은 건드릴 필요 없습니다 (`vercel.json`이 `public/` 폴더를 배포하도록 지정해 둠)
4. 배포된 주소를 복사해 둡니다

### GitHub Actions — 매일 오전 8시 실행

저장소의 **Settings → Secrets and variables → Actions**에서 다음을 등록합니다.

| 이름 | 값 |
| --- | --- |
| `NAVER_CLIENT_ID` | 네이버 Client ID |
| `NAVER_CLIENT_SECRET` | 네이버 Client Secret |
| `GEMINI_API_KEY` | Gemini API 키 |
| `SITE_URL` | Vercel 배포 주소 |
| `KAKAO_REST_API_KEY` | 카카오 REST API 키 (선택) |
| `KAKAO_CLIENT_SECRET` | 카카오 클라이언트 시크릿 (선택, 활성화한 경우 필수) |
| `KAKAO_REFRESH_TOKEN` | 카카오 refresh token (선택) |
| `SMTP_HOST` `SMTP_PORT` `SMTP_USER` `SMTP_PASS` `MAIL_TO` | 이메일 발송용 (선택) |

등록 후 **Actions** 탭에서 `매일 브리핑 생성` → **Run workflow**로 즉시 한 번 실행해 확인할 수 있습니다.

## 구조

```
src/
  config.js      카테고리 6개 + 검색 키워드 + 상수
  collect.js     네이버 뉴스 API 수집
  llm.js         LLM 호출 추상화 (모델 교체 시 이 파일만 수정)
  summarize.js   핵심 변화 2건 선별 + 해석 생성
  render.js      정적 HTML 생성
  notify.js      카카오톡 · 이메일 발송
  index.js       파이프라인 진입점
data/            YYYY-MM-DD.json 아카이브
public/          배포되는 정적 사이트
```

### 자주 바꾸게 될 곳

- **카테고리·검색 키워드**: `src/config.js`의 `CATEGORIES`
- **선별 기준·요약 말투**: `src/summarize.js`의 `buildPrompt()`
- **화면 디자인**: `src/render.js`의 `STYLES`
- **LLM 교체**: `src/llm.js`의 `generateJSON()` 한 곳만 수정하면 됩니다

## 조작 방법

| 동작 | 마우스/터치 | 키보드 |
| --- | --- | --- |
| 다른 산업 보기 | 좌우 화살표 버튼 · 좌우 스와이프 | `←` `→` |
| 같은 산업의 다른 소식 | 카드 위아래 띠 · 상하 스와이프 | `↑` `↓` |
| 자세히 보기 | 카드 탭 | `Enter` |
