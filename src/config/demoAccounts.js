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

