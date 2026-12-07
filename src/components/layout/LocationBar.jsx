import React from 'react';

/** 탭 화면(검색·찜·구독·프로필)의 제목 줄. 오른쪽에 화면별 버튼을 둘 수 있다 */
const LocationBar = ({ location, RightComponent }) => {
  return (
    <header className="w-full flex items-center justify-between gap-3 px-5 pt-6 pb-3 bg-white">
      <h1 className="m-0 text-ink text-[22px] font-bold tracking-tight leading-tight">{location}</h1>
      {RightComponent}
    </header>
  );
};

export default LocationBar;
