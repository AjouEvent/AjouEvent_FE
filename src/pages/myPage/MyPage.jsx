import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import NavigationBar from '../../components/layout/NavigationBar';
import LocationBar from '../../components/layout/LocationBar';
import { clearAuth } from '../../utils/auth';
import { getUserInfo, logout } from '../../services/api/user';
import { toast } from 'sonner';
import { STORAGE_KEYS } from '../../constants/appConstants';
import { Avatar, AvatarFallback, AvatarImage } from '../../components/ui/avatar';
import { User } from 'lucide-react';

const MyPage = () => {
  const [user, setUser] = useState({});
  const navigate = useNavigate();
  const accessToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);

  useEffect(() => {
    if (!accessToken) {
      navigate('/login');
      return;
    }
    const fetchUserInfo = async () => {
      try {
        const response = await getUserInfo();
        setUser(response.data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchUserInfo();
  }, [accessToken, navigate]);

  const handleEditClick = () => navigate('/profile-modification', { state: { user } });

  const handleFAQClick = () => navigate('/faq');

  const handleVersionClick = () => navigate('/version');

  const handleFeedBackClick = () => {
    window.open(
      'https://forms.gle/oDqj1sEgtjfLHzWJ9',
      '_blank',
    );
  };

  const handleTeamInfoClick = () => {
    window.open(
      'https://lumbar-node-b36.notion.site/ajouevent-com-371a76ffc9a1808bbda6e58d2c9defca?source=copy_link',
      '_blank',
    );
  };

  const handleLogoutBtnClick = async (e) => {
    e.preventDefault();
    try {
      await logout();
    } catch {
      // 서버 오류여도 클라이언트 측 인증 정보는 제거
    }
    clearAuth();
    toast.success('로그아웃 성공', { description: '로그아웃 했습니다.' });
    navigate('/login');
  };

  const menuItems = [
    { label: '회원정보 수정', onClick: handleEditClick },
    { label: 'FAQ', onClick: handleFAQClick },
    { label: '버전 & 히스토리', onClick: handleVersionClick },
    { label: '피드백 / 오류 제보', onClick: handleFeedBackClick },
    { label: '팀소개', onClick: handleTeamInfoClick },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-fill-subtle pb-20">
      <div className="flex bg-white">
        <LocationBar  location="프로필"  />
        <div className="flex items-center justify-end bg-white px-5">
          <button
            onClick={handleLogoutBtnClick}
            className="flex items-center justify-center bg-fill hover:bg-fill-strong active:bg-fill-strong rounded-xl px-3.5 py-2 mt-2 text-ink-sub text-xs font-semibold transition-colors border-0 cursor-pointer whitespace-nowrap"
            >
            로그아웃
          </button>
        </div>
      </div>

      <div className="bg-white px-5 pt-6 pb-5 border-b border-line-subtle">
        <div className="flex items-center gap-4">
          <Avatar className="w-[60px] h-[60px] shadow-md flex-shrink-0">
            <AvatarImage src={user.profileImage} alt={user.name} />
            <AvatarFallback>
              <User className="w-7 h-7 text-white" />
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-ink font-bold text-[17px] m-0 mb-0.5 tracking-tight">{user.name || '-'}</p>
            <p className="text-ink-sub text-sm m-0 mb-0.5 truncate">{user.major || '-'}</p>
            <p className="text-ink-faint text-xs m-0 truncate">{user.email || '-'}</p>
          </div>
        </div>
      </div>

      <div className="mt-2 bg-white overflow-hidden border-t border-b border-line-subtle">
        <ul className="list-none m-0 p-0">
          {menuItems.map(({ label, onClick }, idx) => (
            <li
              key={label}
              onClick={onClick}
              className={`px-5 py-4 flex justify-between items-center cursor-pointer hover:bg-canvas active:bg-fill-subtle transition-colors ${
                idx < menuItems.length - 1 ? 'border-b border-line-subtle' : ''
              }`}
            >
              <span className="text-ink-body text-sm font-medium">{label}</span>
              <span className="text-ink-faint text-lg font-light">›</span>
            </li>
          ))}
        </ul>
      </div>
      <NavigationBar />
    </div>
  );
};

export default MyPage;
