import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import NavigationBar from '../../components/layout/NavigationBar';
import LocationBar from '../../components/layout/LocationBar';
import { clearAuth } from '../../utils/auth';
import { getUserInfo, logout } from '../../services/api/user';
import { toast } from 'sonner';
import { STORAGE_KEYS } from '../../constants/appConstants';
import { Avatar, AvatarFallback, AvatarImage } from '../../components/ui/avatar';
import { User, ChevronRight } from 'lucide-react';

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
    toast.success('로그아웃했어요');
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
    <div className="flex flex-col min-h-[100dvh] bg-fill-subtle pb-20">
      <LocationBar
        location="프로필"
        RightComponent={
          <button
            type="button"
            onClick={handleLogoutBtnClick}
            className="h-9 px-3 text-sm font-semibold text-ink-sub bg-transparent hover:bg-fill active:bg-fill-strong border-none rounded-lg cursor-pointer transition-colors"
          >
            로그아웃
          </button>
        }
      />

      <div className="bg-white px-5 pt-3 pb-6">
        <div className="flex items-center gap-4">
          <Avatar className="w-[60px] h-[60px] flex-shrink-0">
            <AvatarImage src={user.profileImage} alt={user.name} />
            <AvatarFallback>
              <User className="w-7 h-7 text-white" />
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-ink font-bold text-[17px] m-0 mb-0.5 tracking-tight">{user.name || '-'}</p>
            <p className="text-ink-sub text-sm m-0 mb-0.5 truncate">{user.major || '-'}</p>
            <p className="text-ink-mute text-[13px] m-0 truncate">{user.email || '-'}</p>
          </div>
        </div>
      </div>

      <nav aria-label="프로필 메뉴" className="mt-2 bg-white">
        <ul className="list-none m-0 p-0">
          {menuItems.map(({ label, onClick }, idx) => (
            <li key={label} className={idx < menuItems.length - 1 ? 'border-b border-line-subtle' : ''}>
              <button
                type="button"
                onClick={onClick}
                className="w-full h-14 px-5 flex justify-between items-center bg-transparent border-none cursor-pointer text-left hover:bg-canvas active:bg-fill-subtle transition-colors"
              >
                <span className="text-ink-body text-[15px] font-medium">{label}</span>
                <ChevronRight className="w-[18px] h-[18px] text-ink-faint" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <NavigationBar />
    </div>
  );
};

export default MyPage;
