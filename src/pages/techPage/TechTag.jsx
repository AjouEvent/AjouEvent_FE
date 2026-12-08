import React from 'react';
import { cn } from '../../lib/utils';

// APP 은 primary, Server 는 중립 회색으로 구분한다
export default function TechTag({ tag, className }) {
  return (
    <span
      className={cn(
        'inline-flex px-2 py-0.5 rounded-md text-xs font-bold',
        tag === 'APP' ? 'bg-primary-soft text-primary-ink' : 'bg-fill text-ink-sub',
        className,
      )}
    >
      {tag}
    </span>
  );
}
