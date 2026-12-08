import React from 'react';
import { CalendarDays, Clock, Gift, MapPin, Phone, PenLine, Users } from 'lucide-react';
import { cn } from '../../lib/utils';
import { deadlineLabel } from './noticeSummary';

const ICONS = { when: CalendarDays, where: MapPin, who: Users, apply: PenLine, benefit: Gift, contact: Phone };

const formatDeadline = (date) =>
  `${date.getMonth() + 1}월 ${date.getDate()}일 (${'일월화수목금토'[date.getDay()]})`;

export function DeadlineChip({ deadline, className }) {
  if (!deadline) return null;
  const { daysLeft } = deadline;
  return (
    <span
      aria-label={daysLeft < 0 ? '마감됨' : daysLeft === 0 ? '오늘 마감' : `마감까지 ${daysLeft}일 남음`}
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold tabular-nums',
        daysLeft < 0 && 'bg-fill text-ink-body',
        daysLeft >= 0 && daysLeft <= 3 && 'bg-danger-soft text-danger-ink',
        daysLeft > 3 && 'bg-primary-soft text-primary-pressed',
        className,
      )}
    >
      {deadlineLabel(daysLeft)}
    </span>
  );
}

// 본문에서 뽑은 일시·장소·대상·마감을 한 장의 카드로 보여 준다
export default function EventSummary({ fields, deadline }) {
  if (fields.length === 0 && !deadline) return null;

  return (
    <section aria-label="핵심 정보" className="mt-5 rounded-2xl bg-fill-subtle px-4 py-1">
      <dl className="m-0 divide-y divide-line-subtle">
        {deadline && (
          <div className="flex items-center gap-3 py-3">
            <dt className="flex items-center gap-2 w-[68px] shrink-0 text-sm text-ink-body">
              <Clock className="w-4 h-4 text-ink-mute" strokeWidth={1.75} aria-hidden="true" />
              마감
            </dt>
            <dd className="m-0 flex items-center gap-2 min-w-0 text-sm font-semibold text-ink">
              {formatDeadline(deadline.date)}
              <DeadlineChip deadline={deadline} />
            </dd>
          </div>
        )}
        {fields.map(({ key, label, value }) => {
          const Icon = ICONS[key];
          return (
            <div key={key} className="flex items-start gap-3 py-3">
              <dt className="flex items-center gap-2 w-[68px] shrink-0 text-sm text-ink-body">
                <Icon className="w-4 h-4 text-ink-mute" strokeWidth={1.75} aria-hidden="true" />
                {label}
              </dt>
              <dd className="m-0 min-w-0 text-sm font-medium text-ink-body break-keep [overflow-wrap:anywhere]">
                {value}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
