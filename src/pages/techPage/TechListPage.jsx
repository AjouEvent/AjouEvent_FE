import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import TabBar from '../../components/layout/TabBar';
import SegmentedTabs from '../../components/SegmentedTabs';
import TechTag from './TechTag';
import { TECH_POSTS, TECH_TAGS, formatTechDate } from './posts';

const ALL = 'all';

const TechListPage = () => {
  // 고른 탭을 주소에 남겨, 글을 읽고 돌아와도 같은 탭이 보이게 한다
  const [searchParams, setSearchParams] = useSearchParams();
  const tag = TECH_TAGS.includes(searchParams.get('tag')) ? searchParams.get('tag') : ALL;
  const posts = tag === ALL ? TECH_POSTS : TECH_POSTS.filter((post) => post.tag === tag);

  const handleTagChange = (next) => {
    setSearchParams(next === ALL ? {} : { tag: next }, { replace: true });
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-white pb-10">
      <TabBar Title="개발 기록" />

      <div className="px-5 pt-6 pb-2">
        <h2 className="m-0 text-[22px] font-bold text-ink tracking-tight">아주이벤트를 만든 기록</h2>
        <p className="m-0 mt-1.5 text-sm text-ink-sub leading-relaxed break-keep">
          앱과 서버를 만들며 부딪힌 문제와, 직접 재서 고른 해결 방법을 적었어요.
        </p>
      </div>

      <SegmentedTabs
        label="글 분류"
        value={tag}
        onChange={handleTagChange}
        tabs={[
          { key: ALL, label: '전체' },
          ...TECH_TAGS.map((t) => ({ key: t, label: t })),
        ]}
      />

      <ul className="list-none m-0 p-0 mt-1 border-t border-line-subtle">
        {posts.map((post) => (
          <li key={post.slug} className="border-b border-line-subtle">
            <Link
              to={`/tech/${post.slug}`}
              className="block px-5 py-5 no-underline hover:bg-canvas active:bg-fill-subtle transition-colors"
            >
              <div className="flex items-center gap-2 mb-2">
                <TechTag tag={post.tag} />
                <time dateTime={post.date} className="text-xs text-ink-mute tabular-nums">
                  {formatTechDate(post.date)}
                </time>
              </div>
              <p className="m-0 text-[17px] font-bold text-ink leading-[1.45] tracking-tight break-keep">
                {post.title}
              </p>
              {post.subtitle && (
                <p className="m-0 mt-0.5 text-[15px] font-semibold text-primary-ink leading-[1.45] break-keep">
                  {post.subtitle}
                </p>
              )}
              <p className="m-0 mt-2 text-sm text-ink-sub leading-relaxed break-keep line-clamp-2">
                {post.description}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TechListPage;
