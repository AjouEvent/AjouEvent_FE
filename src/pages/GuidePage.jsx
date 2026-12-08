import React, { useState } from 'react';
import { Bell, Info } from 'lucide-react';
import TabBar from '../components/layout/TabBar';
import SegmentedTabs from '../components/SegmentedTabs';

/* ---------- 단계 내용 ---------- */

const GUIDES = {
  android: {
    tabLabel: 'Android',
    badge: 'Play 스토어 설치 없이',
    sections: [
      {
        browser: 'Chrome',
        steps: [
          {
            text: '주소창 오른쪽의 **더 보기(⋮)** 버튼을 눌러요.',
            img: 'android-chrome-1',
          },
          {
            text: '**홈 화면에 추가** 또는 **앱 설치**를 눌러 설치해요.',
            img: 'android-chrome-2',
          },
        ],
      },
      {
        browser: '삼성 인터넷',
        steps: [
          {
            text: '주소창 오른쪽의 **설치(↓)** 버튼을 눌러요. 버튼이 없으면 다음 단계로 넘어가요.',
            img: 'android-samsung-1',
          },
          {
            text: '화면 아래 오른쪽의 **메뉴(≡)**를 누르고 **현재 페이지 추가**를 눌러요.',
            img: 'android-samsung-2',
          },
          {
            text: '추가할 곳으로 **홈 화면**을 골라요.',
            img: 'android-samsung-3',
          },
        ],
      },
    ],
  },
  ios: {
    tabLabel: 'iPhone',
    badge: '앱스토어 설치 없이',
    note: 'iPhone은 홈 화면에 추가한 아주이벤트에서만 푸시 알림을 받을 수 있어요. iOS 16.4 이상이 필요해요.',
    sections: [
      {
        browser: 'Safari · Chrome',
        steps: [
          {
            text: '**공유** 버튼을 눌러요. Safari는 화면 아래, Chrome은 주소창 오른쪽에 있어요.',
            img: 'ios-1',
          },
          {
            text: '목록에서 **홈 화면에 추가**를 골라요.',
            img: 'ios-2',
          },
        ],
      },
    ],
  },
};

const FINISH_STEPS = [
  { text: '홈 화면에 생긴 **아주이벤트**를 눌러 열어요.', img: 'finish-1' },
  { text: '처음 열 때 나오는 알림 요청에서 **허용**을 눌러요.', img: 'finish-2' },
];

/* ---------- 화면 ---------- */

const INLINE_BOLD = /(\*\*[^*]+\*\*)/g;

function StepText({ text }) {
  return (
    <p className="m-0 text-[16px] text-ink-body leading-relaxed break-keep">
      {text.split(INLINE_BOLD).map((part, i) =>
        part.startsWith('**') ? (
          <strong key={i} className="font-bold text-ink">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
    </p>
  );
}

function StepList({ steps, start = 1 }) {
  return (
    <ol className="list-none m-0 p-0 flex flex-col gap-3">
      {steps.map((step, i) => (
        <li key={step.text} className="rounded-2xl bg-fill-subtle p-4">
          <div className="flex items-start gap-3">
            <span className="shrink-0 w-7 h-7 rounded-full bg-primary-soft text-primary-ink text-sm font-bold flex items-center justify-center tabular-nums">
              {start + i}
            </span>
            <div className="pt-0.5">
              <StepText text={step.text} />
            </div>
          </div>
          <img
            src={`${process.env.PUBLIC_URL}/image/guide/${step.img}.png`}
            alt=""
            width={640}
            height={380}
            loading="lazy"
            className="mt-3 w-full h-auto rounded-xl"
          />
        </li>
      ))}
    </ol>
  );
}

const isIOS = () => /iPhone|iPad|iPod/i.test(window.navigator.userAgent);

export default function GuidePage() {
  // 쓰는 기기에 맞는 안내를 먼저 보여 준다
  const [platform, setPlatform] = useState(() => (isIOS() ? 'ios' : 'android'));
  const guide = GUIDES[platform];
  const lastStepCount = Math.max(...guide.sections.map((s) => s.steps.length));

  return (
    <div className="flex flex-col min-h-[100dvh] bg-white pb-10">
      <TabBar Title="사용 가이드" />

      <div className="px-5 pt-6 pb-2">
        <span className="inline-flex px-2.5 py-1 rounded-full bg-primary-soft text-primary-ink text-xs font-bold">
          {guide.badge}
        </span>
        <h2 className="m-0 mt-3 text-[22px] font-bold text-ink tracking-tight break-keep">
          홈 화면에 아주이벤트를 추가해요
        </h2>
        <p className="m-0 mt-1.5 text-sm text-ink-sub leading-relaxed break-keep">
          홈 화면에 추가하면 앱처럼 바로 열 수 있고, 새 공지 알림도 받을 수 있어요.
        </p>
      </div>

      <SegmentedTabs
        label="기기 종류"
        value={platform}
        onChange={setPlatform}
        tabs={Object.entries(GUIDES).map(([key, g]) => ({ key, label: g.tabLabel }))}
      />

      <div className="px-5 pt-2 flex flex-col gap-8">
        {guide.note && (
          <div className="flex gap-2.5 rounded-xl bg-primary-soft px-4 py-3.5">
            <Info className="w-5 h-5 shrink-0 mt-0.5 text-primary-ink" aria-hidden="true" />
            <p className="m-0 text-[15px] text-ink-body leading-relaxed break-keep">{guide.note}</p>
          </div>
        )}

        {guide.sections.map((section) => (
          <section key={section.browser} aria-labelledby={`guide-${section.browser}`}>
            <h3 id={`guide-${section.browser}`} className="m-0 mb-3 text-[17px] font-bold text-ink tracking-tight">
              {section.browser}
            </h3>
            <StepList steps={section.steps} />
          </section>
        ))}

        <section aria-labelledby="guide-finish">
          <h3 id="guide-finish" className="m-0 mb-3 flex items-center gap-1.5 text-[17px] font-bold text-ink tracking-tight">
            <Bell className="w-[18px] h-[18px] text-primary-ink" aria-hidden="true" />
            추가한 뒤에
          </h3>
          <StepList steps={FINISH_STEPS} start={lastStepCount + 1} />
        </section>
      </div>
    </div>
  );
}
