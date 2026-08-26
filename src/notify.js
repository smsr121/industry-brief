// 발송 계층. 콘텐츠는 웹에만 두고, 여기서는 "업데이트됨" 알림과 링크만 보낸다.
// 본인 = 카카오톡 나에게 보내기 / 추가 인원 = 이메일.
import { SITE } from './config.js';

/**
 * 알림을 보낸다. 개별 채널 실패가 전체를 중단시키지 않는다.
 * @param {{date: string, categories: Array}} brief
 */
export async function notifyAll(brief) {
  const url = (process.env.SITE_URL || '').replace(/\/$/, '');
  if (!url) {
    console.warn('  ! SITE_URL이 없어 발송을 건너뜁니다.');
    return;
  }

  const headlines = brief.categories
    .flatMap((c) => c.items.map((i) => `· [${c.label}] ${i.headline}`))
    .slice(0, 6);

  const results = await Promise.allSettled([
    sendKakao(brief, url, headlines),
    sendEmail(brief, url, headlines),
  ]);

  results.forEach((r) => {
    if (r.status === 'rejected') console.warn(`  ! 발송 실패: ${r.reason?.message ?? r.reason}`);
  });
}

async function sendKakao(brief, url, headlines) {
  const restKey = process.env.KAKAO_REST_API_KEY;
  const refreshToken = process.env.KAKAO_REFRESH_TOKEN;
  // 이 앱은 "클라이언트 시크릿 사용"이 활성화되어 있어 토큰 재발급 시 반드시 필요하다.
  const clientSecret = process.env.KAKAO_CLIENT_SECRET;
  if (!restKey || !refreshToken) {
    console.log('  · 카카오 설정이 없어 건너뜁니다.');
    return;
  }

  const accessToken = await refreshKakaoToken(restKey, clientSecret, refreshToken);

  const template = {
    object_type: 'text',
    text: `📰 ${SITE.title} (${brief.date})\n\n${headlines.join('\n')}\n\n전체 내용은 링크에서 확인하세요.`,
    link: { web_url: url, mobile_web_url: url },
    button_title: '브리핑 열기',
  };

  const res = await fetch('https://kapi.kakao.com/v2/api/talk/memo/default/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ template_object: JSON.stringify(template) }),
  });

  if (!res.ok) {
    throw new Error(`카카오 발송 ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
  console.log('  · 카카오톡 발송 완료');
}

async function refreshKakaoToken(restKey, clientSecret, refreshToken) {
  const body = {
    grant_type: 'refresh_token',
    client_id: restKey,
    refresh_token: refreshToken,
  };
  if (clientSecret) body.client_secret = clientSecret;

  const res = await fetch('https://kauth.kakao.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(body),
  });

  if (!res.ok) {
    throw new Error(`카카오 토큰 갱신 ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
  const data = await res.json();
  if (!data.access_token) throw new Error('카카오 토큰 갱신 응답에 access_token이 없습니다.');
  return data.access_token;
}

async function sendEmail(brief, url, headlines) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_TO } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !MAIL_TO) {
    console.log('  · 이메일 설정이 없어 건너뜁니다.');
    return;
  }

  const { default: nodemailer } = await import('nodemailer');
  const port = Number(SMTP_PORT) || 465;

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  await transporter.sendMail({
    from: SMTP_USER,
    to: MAIL_TO.split(',').map((s) => s.trim()).filter(Boolean),
    subject: `[${SITE.title}] ${brief.date}`,
    text: `${headlines.join('\n')}\n\n전체 브리핑: ${url}`,
    html: `<div style="font-family:system-ui,sans-serif;line-height:1.7">
<h2 style="font-size:18px;font-weight:500;margin:0 0 12px">${SITE.title} · ${brief.date}</h2>
<ul style="padding-left:18px;margin:0 0 20px">${headlines.map((h) => `<li>${h.replace(/^· /, '')}</li>`).join('')}</ul>
<p style="margin:0"><a href="${url}" style="color:#533afd">전체 브리핑 열기 →</a></p>
</div>`,
  });

  console.log('  · 이메일 발송 완료');
}
