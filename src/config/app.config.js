export const APP_CONFIG = {
  name: 'BookLeaf Royalty',
  defaultTheme: 'light',
  logo: 'BookOpen',
  loginTitle: 'BookLeaf Royalty Portal',
  loginDescription: 'Secure access for authors and royalty administrators.',
  signupTitle: 'Create your BookLeaf account',
  signupDescription: 'Author accounts are provisioned by BookLeaf Publishing.',
  redirectAfterAuth: '/',
};

export const AUTH_PROFILES = [
  { name: 'Admin', description: 'Royalty administrators', isDefault: true, hasSignup: false },
  { name: 'Author', description: 'BookLeaf authors', isDefault: false, hasSignup: false },
];

export const GENERIC_AUTH = {
  allowSignup: false,
  requireEmailVerification: false,
};
