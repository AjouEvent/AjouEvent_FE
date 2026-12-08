import React from 'react';
import TabBar from '../components/layout/TabBar';

export default function GuidePage() {
  return (
    <div className="flex flex-col items-center bg-white w-full min-h-[100dvh] overflow-auto">
      <TabBar Title="사용 가이드" />
      <img alt="안드로이드에서 홈 화면에 아주이벤트를 추가하는 방법" src={`${process.env.PUBLIC_URL}/image/installAndriod.svg`} />
      <img alt="iPhone에서 홈 화면에 아주이벤트를 추가하는 방법" src={`${process.env.PUBLIC_URL}/image/installIOS.svg`} />
      <hr className="w-full" />
    </div>
  );
}
