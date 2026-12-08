// 공지사항 본문에서 "- 일시: …" 같은 줄과 마감일을 뽑아 상세 화면 요약에 쓴다.
// 형식이 맞지 않는 글은 빈 결과를 돌려주고, 화면은 요약 없이 본문만 보여 준다.

const FIELDS = [
  { key: 'when', label: '일시', names: ['일시', '일정', '행사일', '행사일시', '날짜', '교육일시', '운영기간', '기간'] },
  { key: 'where', label: '장소', names: ['장소', '위치', '행사장소', '교육장소'] },
  { key: 'who', label: '대상', names: ['대상', '지원대상', '신청대상', '참가대상', '모집대상', '자격', '지원자격', '신청자격'] },
  { key: 'apply', label: '신청', names: ['신청기간', '접수기간', '모집기간', '신청방법', '접수방법', '신청', '접수'] },
  { key: 'benefit', label: '혜택', names: ['혜택', '상금', '시상', '지원내용', '장학금액', '활동혜택'] },
  { key: 'contact', label: '문의', names: ['문의', '문의처', '연락처', '담당'] },
];

const NAME_TO_FIELD = new Map(FIELDS.flatMap((f) => f.names.map((n) => [n, f])));

// 줄 앞의 글머리표·번호를 건너뛰고 "이름: 값" 을 읽는다
const LINE = /^\s*(?:[-•·*▶▷○●■□◎※]|\d{1,2}[.)]|[①-⑳])?\s*([가-힣 ]{1,12}?)\s*[:：]\s*(.+?)\s*$/;

export function extractFields(lines) {
  const found = new Map();
  for (const line of lines) {
    const m = LINE.exec(line);
    if (!m) continue;
    const field = NAME_TO_FIELD.get(m[1].replace(/\s+/g, ''));
    if (field && !found.has(field.key)) found.set(field.key, { label: field.label, value: m[2] });
  }
  return FIELDS.filter((f) => found.has(f.key)).map((f) => ({ key: f.key, ...found.get(f.key) }));
}

const DEADLINE_PATTERNS = [
  /~\s*(?:(\d{4})\s*[./-]\s*)?(\d{1,2})\s*[./]\s*(\d{1,2})/, // (~12/20), ~ 2026. 12. 20.
  /(?:(\d{4})\s*년\s*)?(\d{1,2})\s*월\s*(\d{1,2})\s*일[^가-힣\n]{0,12}까지/, // 12월 20일(금)까지
  /(?:(\d{4})\s*[./-]\s*)?(\d{1,2})\s*[./]\s*(\d{1,2})\.?\s*(?:\([^)]*\))?\s*(?:\d{1,2}:\d{2})?\s*까지/, // 12. 20.(금) 18:00까지
];

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// 본문에서 "~ 12/20" 은 행사 기간의 끝일 수도 있어서, 신청·접수 같은 말이 있는 줄에서만 마감으로 읽는다
const APPLY_WORDS = /신청|접수|모집|마감|제출/;

// 제목을 먼저, 그다음 본문을 본다. 연도가 없으면 글을 올린 날짜 기준으로 정한다.
export function findDeadline(title, lines, createdAt, now = new Date()) {
  const posted = createdAt ? new Date(createdAt) : now;
  if (Number.isNaN(posted.getTime())) return null;
  const texts = [title || '', ...lines];
  for (let t = 0; t < texts.length; t++) {
    const text = texts[t];
    for (const re of DEADLINE_PATTERNS) {
      if (re === DEADLINE_PATTERNS[0] && t > 0 && !APPLY_WORDS.test(text)) continue;
      const m = re.exec(text);
      if (!m) continue;
      const month = Number(m[2]);
      const day = Number(m[3]);
      if (month < 1 || month > 12 || day < 1 || day > 31) continue;
      let date = new Date(m[1] ? Number(m[1]) : posted.getFullYear(), month - 1, day);
      // 12월 글에 "1/5 까지" 가 나오면 다음 해로 본다
      if (!m[1] && date < startOfDay(posted) - 60 * 864e5) date = new Date(date.getFullYear() + 1, month - 1, day);
      const daysLeft = Math.round((startOfDay(date) - startOfDay(now)) / 864e5);
      return { date, daysLeft };
    }
  }
  return null;
}

export function deadlineLabel(daysLeft) {
  if (daysLeft < 0) return '마감';
  if (daysLeft === 0) return '오늘 마감';
  return `D-${daysLeft}`;
}
