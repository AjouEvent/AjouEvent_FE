import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { STORAGE_KEYS } from '../../constants/appConstants';
import { oauthLogin } from '../../services/api/user';

const LoginSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleLogin = async () => {
      const params = new URLSearchParams(location.search);
      const authorizationCode = params.get('code');

      if (authorizationCode) {
        const fcmToken = localStorage.getItem(STORAGE_KEYS.FCM_TOKEN);
        const redirectUri = window.location.origin + '/loginSuccess';

        const loginData = {
          authorizationCode: authorizationCode,
          fcmToken: fcmToken,
          redirectUri: redirectUri,
        };

        try {
          const response = await oauthLogin(loginData);

          if (response.status === 200) {
            const { id, accessToken, email, name, major, isNewMember } = response.data;

            localStorage.setItem(STORAGE_KEYS.USER_ID, id);
            localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
            localStorage.setItem(STORAGE_KEYS.EMAIL, email);
            localStorage.setItem(STORAGE_KEYS.NAME, name);
            localStorage.setItem(STORAGE_KEYS.MAJOR, major);

            toast.success('로그인했어요');

            if (isNewMember) {
              navigate('/privacy-agreement');
            } else {
              navigate('/');
            }
          }
        } catch (error) {
          if (error.response) {
            if (error.response.status === 400) {
              console.error('잘못된 인가 코드:', error.response.data);
              toast.error('로그인하지 못했어요', { description: error.response.data?.message });
            } else {
              console.error('응답 에러:', error.response.data);
              toast.warning(error.response.data?.message ?? '로그인 중 문제가 생겼어요.');
            }
            navigate('/login');
          } else if (error.request) {
            console.error('응답 없음:', error.request);
            toast.warning('서버가 응답하지 않아요. 잠시 뒤 다시 시도해 주세요.');
            navigate('/login');
          } else {
            console.error('요청 설정 에러:', error.message);
            toast.warning('로그인 요청을 보내지 못했어요.');
            navigate('/login');
          }
        }
      } else {
        console.error('Missing URL parameters');
        toast.warning('로그인 정보가 없어요. 다시 로그인해 주세요.');
        navigate('/login');
      }
    };

    handleLogin();
  }, [location, navigate]);

  return (
    <div className="w-full min-h-[100dvh] flex justify-center items-center text-ink text-[26px] font-bold">
      로그인 중
      <div className="w-[20%] h-auto flex justify-center items-center">
        <img src="Spinner.gif" alt="loading" className="w-1/2 h-1/2" />
      </div>
    </div>
  );
};

export default LoginSuccess;
