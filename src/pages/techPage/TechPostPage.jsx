import React, { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FileQuestion, ChevronRight } from 'lucide-react';
import TabBar from '../../components/layout/TabBar';
import StateMessage from '../../components/StateMessage';
import { buttonVariants } from '../../components/ui/button';
import TechTag from './TechTag';
import TechContent from './TechContent';
import { TECH_POSTS, findTechPost, formatTechDate } from './posts';

const TechPostPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const post = findTechPost(slug);

  // 다른 글로 넘어가면 맨 위부터 읽게 한다
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const handleBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate('/tech');
  };

  if (!post) {
    return (
      <div className="flex flex-col min-h-[100dvh] bg-white">
        <TabBar Title="개발 기록" onBack={handleBack} />
        <StateMessage
          className="flex-1"
          icon={FileQuestion}
          title="글을 찾을 수 없어요"
          description="주소가 바뀌었거나 지워진 글이에요. 목록에서 다시 골라 주세요."
          action={
            <Link to="/tech" className={buttonVariants({ variant: 'secondary', size: 'sm' }) + ' no-underline'}>
              개발 기록 목록으로
            </Link>
          }
        />
      </div>
    );
  }

  // 같은 분류의 다른 글을 이어 읽게 한다
  const related = TECH_POSTS.filter((p) => p.tag === post.tag && p.slug !== post.slug);

  return (
    <div className="flex flex-col min-h-[100dvh] bg-white">
      <TabBar Title="개발 기록" onBack={handleBack} />

      <article className="px-5 pt-6 pb-10">
        <div className="flex items-center gap-2 mb-3">
          <TechTag tag={post.tag} />
          <time dateTime={post.date} className="text-[14px] text-ink-sub tabular-nums">
            {formatTechDate(post.date)}
          </time>
        </div>
        <h2 className="m-0 text-ink text-[24px] font-bold leading-[1.4] tracking-tight break-keep">
          {post.title}
          {post.subtitle && (
            <span className="block mt-1 text-[18px] font-semibold text-primary-ink leading-[1.45]">{post.subtitle}</span>
          )}
        </h2>
        <p className="m-0 mt-3 text-[16px] text-ink-sub leading-[1.7] break-keep">{post.description}</p>
        {post.keywords?.length > 0 && (
          <ul className="list-none m-0 mt-4 p-0 flex flex-wrap gap-1.5" aria-label="다루는 기술">
            {post.keywords.map((keyword) => (
              <li key={keyword} className="px-2 py-0.5 rounded-md bg-fill text-xs text-ink-sub font-semibold">
                {keyword}
              </li>
            ))}
          </ul>
        )}

        <div className="h-px bg-line-subtle my-6" />

        <TechContent blocks={post.blocks} />
      </article>

      {related.length > 0 && (
        <nav aria-label={`다른 ${post.tag} 글`} className="border-t border-line-subtle pt-6 pb-10">
          <p className="m-0 px-5 mb-2 text-[17px] font-bold text-ink tracking-tight">다른 {post.tag} 글</p>
          <ul className="list-none m-0 p-0">
            {related.map((p) => (
              <li key={p.slug}>
                <Link
                  to={`/tech/${p.slug}`}
                  className="flex items-center gap-3 px-5 py-3.5 no-underline hover:bg-canvas active:bg-fill-subtle transition-colors"
                >
                  <span className="flex-1 min-w-0 break-keep">
                    <span className="block text-[15px] font-semibold text-ink-body leading-snug">{p.title}</span>
                    {p.subtitle && <span className="block mt-0.5 text-sm text-ink-sub leading-snug">{p.subtitle}</span>}
                  </span>
                  <ChevronRight className="w-[18px] h-[18px] shrink-0 text-ink-faint" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
};

export default TechPostPage;
