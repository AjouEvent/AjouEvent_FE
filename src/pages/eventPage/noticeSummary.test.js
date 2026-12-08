import { extractFields, findDeadline, deadlineLabel } from './noticeSummary';

const NOW = new Date(2026, 11, 8, 15, 0);

describe('extractFields', () => {
  it('글머리표가 붙은 "이름: 값" 줄을 순서대로 읽는다', () => {
    const lines = ['소개 문장입니다.', '- 장소: 팔달관 409호', '- 일시: 2026년 12월 27일 ~ 28일', '○ 지원 대상 : 재학생'];
    expect(extractFields(lines)).toEqual([
      { key: 'when', label: '일시', value: '2026년 12월 27일 ~ 28일' },
      { key: 'where', label: '장소', value: '팔달관 409호' },
      { key: 'who', label: '대상', value: '재학생' },
    ]);
  });

  it('모르는 이름과 URL 은 무시한다', () => {
    expect(extractFields(['https://ajou.ac.kr', '비고: 없음'])).toEqual([]);
  });
});

describe('findDeadline', () => {
  it('제목의 (~12/20) 를 마감일로 읽는다', () => {
    const d = findDeadline('해커톤 참가자 모집 (~12/20)', [], '2026-12-02T10:35:00', NOW);
    expect(d.daysLeft).toBe(12);
  });

  it('본문의 "12월 20일까지" 를 읽는다', () => {
    const d = findDeadline('모집', ['참가 신청은 12월 20일까지 받습니다.'], '2026-12-02T10:35:00', NOW);
    expect(d.daysLeft).toBe(12);
  });

  it('연말 글의 1월 마감은 다음 해로 본다', () => {
    const d = findDeadline('신청 (~1/5)', [], '2026-12-02T10:35:00', NOW);
    expect(d.date.getFullYear()).toBe(2027);
  });

  it('본문의 행사 기간 끝날은 마감으로 읽지 않는다', () => {
    expect(findDeadline('해커톤 개최', ['- 일시: 12/18 ~ 12/20'], '2026-12-02', NOW)).toBeNull();
    expect(findDeadline('해커톤 모집', ['- 신청기간: 12/1 ~ 12/15'], '2026-12-02', NOW).daysLeft).toBe(7);
  });

  it('마감일이 없으면 null', () => {
    expect(findDeadline('도서관 운영 안내', ['평일 9시~18시'], '2026-12-02', NOW)).toBeNull();
  });
});

it('deadlineLabel', () => {
  expect(deadlineLabel(3)).toBe('D-3');
  expect(deadlineLabel(0)).toBe('오늘 마감');
  expect(deadlineLabel(-1)).toBe('마감');
});
