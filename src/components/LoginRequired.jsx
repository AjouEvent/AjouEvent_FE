import React from 'react';
import { Link } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import StateMessage from './StateMessage';
import { buttonVariants } from './ui/button';

/** 로그인해야 쓸 수 있는 화면에서, 무엇을 할 수 있는지와 로그인 버튼을 함께 보여 준다 */
export default function LoginRequired({ description }) {
  return (
    <StateMessage
      className="min-h-[100dvh] pb-24"
      icon={LogIn}
      title="로그인이 필요해요"
      description={description}
      action={
        <Link to="/login" className={buttonVariants({ size: 'default' }) + ' no-underline px-8'}>
          로그인
        </Link>
      }
    />
  );
}
