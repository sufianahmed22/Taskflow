// Settings for the quick-fill cards on the login page.
// VITE_SHOW_DEMO_ACCOUNTS=true  -> always show them
// VITE_SHOW_DEMO_ACCOUNTS=false -> never show them
// not set                       -> shown while developing and testing, hidden in a production build
export const demoAccountsEnabled = () => {
  const flag = String(import.meta.env.VITE_SHOW_DEMO_ACCOUNTS ?? '').toLowerCase();
  if (flag === 'true') return true;
  if (flag === 'false') return false;
  return !import.meta.env.PROD;
};

// The Site Owner's email is not a secret, so it may help fill the box. The PASSWORD never lives in the browser code.
export const siteOwnerEmailHint = () => String(import.meta.env.VITE_SITE_OWNER_EMAIL || '').trim();
