import { GoogleLogin } from '@react-oauth/google';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';

interface GoogleSignInButtonProps {
  label?: string;
  redirectTo?: string;
}

export default function GoogleSignInButton({
  label = 'Google Sign-In',
  redirectTo = '/dashboard',
}: GoogleSignInButtonProps) {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  if (!clientId) {
    return (
      <div className="p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg text-xs text-amber-700 dark:text-amber-400">
        <strong>{label}:</strong> Configure <code>VITE_GOOGLE_CLIENT_ID</code> in your <code>.env</code> to enable Google OAuth.
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <GoogleLogin
        onSuccess={async (credentialResponse) => {
          const idToken = credentialResponse.credential;
          if (!idToken) {
            toast.error('Google sign-in did not return a credential.');
            return;
          }
          try {
            await loginWithGoogle(idToken);
            toast.success('Signed in with Google!');
            navigate(redirectTo, { replace: true });
          } catch (err: unknown) {
            const msg =
              (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
              'Google sign-in failed. Please try again.';
            toast.error(msg);
          }
        }}
        onError={() => {
          toast.error('Google sign-in was cancelled or failed.');
        }}
        width="100%"
      />
    </div>
  );
}
