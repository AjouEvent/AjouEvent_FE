import React from 'react';
import { cn } from '../lib/utils';

/**
 * 목록이 비었거나, 불러오지 못했거나, 로그인이 필요할 때 보여 주는 안내.
 * 무엇이 일어났는지(title)와 다음에 할 일(description, action)을 함께 전달한다.
 */
export default function StateMessage({ icon: Icon, title, description, action, className }) {
  return (
    <div
      role="status"
      className={cn(
        'flex flex-col items-center justify-center w-full px-8 py-14 text-center',
        className,
      )}
    >
      {Icon && (
        <div className="w-14 h-14 mb-4 rounded-full bg-fill flex items-center justify-center">
          <Icon className="w-6 h-6 text-ink-mute" strokeWidth={1.75} aria-hidden="true" />
        </div>
      )}
      <p className="m-0 text-[16px] font-semibold text-ink-body">{title}</p>
      {description && (
        <p className="m-0 mt-1.5 text-sm text-ink-sub leading-relaxed break-keep">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
