import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Loader from '../components/common/Loader';
import { useAuth } from '../hooks/useAuth';
import { exchangeOAuthCode } from '../api/authApi';

export default function OAuthCallbackPage() {
  const [params] = useSearchParams();
  const { completeOAuth } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function completeLogin() {
      try {
        const code = params.get('code');
        if (!code) throw new Error('Missing Google login response');
        const response = await exchangeOAuthCode(code);
        if (!active) return;
        completeOAuth(response.data.accessToken, response.data.user);
        navigate('/dashboard', { replace: true });
      } catch {
        if (active) navigate('/login?oauth=failed', { replace: true });
      }
    }
    completeLogin();
    return () => { active = false; };
  }, [completeOAuth, navigate, params]);

  return <div className="min-h-screen bg-paper text-ink"><Loader label="Completing Google sign in" /></div>;
}
