import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';

// Google's script is only downloaded on the sign-in and sign-up screens, not on every page of the site
export default function GoogleSignInButton(props) {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'dummy-google-client-id';
  return (
    <GoogleOAuthProvider clientId={clientId}>
      <GoogleLogin {...props} />
    </GoogleOAuthProvider>
  );
}
