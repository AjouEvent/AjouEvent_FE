import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import TabBar from '../../components/layout/TabBar';

const faqs = [
  {
    category: '서비스 소개',
    items: [
      {
        q: '아주이벤트는 어떤 서비스인가요?',
        a: '아주대학교 곳곳의 공지사항을 한곳에서 모아 보고, 관심 있는 게시판과 키워드를 구독해 새 글 알림을 받는 서비스예요.',
      },
      {
        q: '로그인 없이도 이용할 수 있나요?',
        a: '공지사항 검색과 글 보기는 로그인 없이도 할 수 있어요. 찜, 구독, 알림은 로그인한 뒤에 쓸 수 있어요.',
      },
    ],
  },
  {
    category: '알림과 구독',
    items: [
      {
        q: '게시판 구독은 무엇인가요?',
        a: '학과, 장학, 학사처럼 공지가 올라오는 게시판 단위로 구독하는 기능이에요. 구독한 게시판에 새 글이 올라오면 알림을 보내 드려요.',
      },
      {
        q: '키워드 구독은 어떻게 동작하나요?',
        a: '게시판을 고르고 키워드를 등록하면, 그 게시판의 새 글 제목이나 본문에 키워드가 들어 있을 때 알림을 보내 드려요. 키워드는 한글 2글자 이상, 10개까지 등록할 수 있어요.',
      },
      {
        q: '알림이 오지 않아요.',
        a: '기기와 브라우저 설정에서 아주이벤트의 알림이 허용돼 있는지 확인해 주세요. 그다음 구독 화면에서 원하는 게시판이나 키워드를 구독하고 있는지, 게시판 알림이 "알림 없음"으로 돼 있지 않은지 확인해 주세요.',
      },
      {
        q: '알림을 너무 많이 받고 있어요.',
        a: '구독 화면에서 게시판의 "구독중" 버튼을 누르고 "알림 없음"을 고르면, 구독은 그대로 둔 채 알림만 끌 수 있어요. 필요 없는 게시판이나 키워드는 구독을 취소해도 돼요.',
      },
    ],
  },
  {
    category: '계정 관리',
    items: [
      {
        q: '회원정보(이름, 학과)를 바꾸고 싶어요.',
        a: '프로필 > 회원정보 수정에서 이름과 학과를 바꿀 수 있어요.',
      },
      {
        q: '비밀번호를 바꾸고 싶어요.',
        a: '아주이벤트는 Google 계정으로 로그인해요. 비밀번호는 Google 계정 설정에서 바꿀 수 있어요.',
      },
      {
        q: '회원 탈퇴는 어떻게 하나요?',
        a: '프로필 > 회원정보 수정 아래의 "회원 탈퇴하기"를 눌러 진행할 수 있어요. 탈퇴하기 전에 구독한 게시판과 키워드를 초기화하는 단계를 거쳐요.',
      },
    ],
  },
  {
    category: '기타',
    items: [
      {
        q: '오류를 발견했어요.',
        a: '프로필 > 피드백 / 오류 제보로 알려 주시면 빠르게 확인할게요.',
      },
      {
        q: '개발팀에 대해 알고 싶어요.',
        a: '프로필 > 팀소개에서 개발팀 노션 페이지를 볼 수 있어요. 개발 과정은 프로필 > 개발 기록에 정리해 두었어요.',
      },
    ],
  },
];

const FAQItem = ({ id, q, a }) => {
  const [open, setOpen] = useState(false);
  const panelId = `faq-${id}`;

  return (
    <li className="border-b border-line-subtle last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={panelId}
        className="w-full min-h-14 flex items-center justify-between gap-3 px-5 py-3.5 text-left bg-transparent border-none cursor-pointer hover:bg-canvas active:bg-fill-subtle transition-colors"
      >
        <span className="text-ink-body text-[16px] font-medium leading-snug break-keep">{q}</span>
        <ChevronRight
          className={`w-[18px] h-[18px] shrink-0 text-ink-faint transition-transform duration-200 ${open ? 'rotate-90' : ''}`}
          aria-hidden="true"
        />
      </button>
      <div id={panelId} hidden={!open} className="px-5 pb-4">
        <p className="m-0 rounded-xl bg-fill-subtle px-4 py-3 text-ink-sub text-sm leading-relaxed break-keep">{a}</p>
      </div>
    </li>
  );
};

const FAQPage = () => {
  return (
    <div className="flex flex-col min-h-[100dvh] bg-white pb-10">
      <TabBar Title="FAQ" />

      {faqs.map(({ category, items }) => (
        <section key={category} aria-labelledby={`faq-${category}`} className="border-b border-line-subtle">
          <h2 id={`faq-${category}`} className="m-0 px-5 pt-6 pb-2 text-sm font-bold text-ink-sub">
            {category}
          </h2>
          <ul className="list-none m-0 p-0">
            {items.map((item) => (
              <FAQItem key={item.q} id={`${category}-${item.q}`.replace(/\s/g, '')} q={item.q} a={item.a} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};

export default FAQPage;
