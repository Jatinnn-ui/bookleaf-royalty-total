export const APP_CONFIG = {
  name: 'BookLeaf Royalty',
  tagline: 'India’s Best Self',
  emoji: '📚',
  icon: 'BookOpen',
  defaultTheme: 'light',
  defaultLoginRoute: '/admin/login',
};

export const AUTH_PROFILES = [
  {
    key: 'admin',
    name: 'Admin_c',
    label: 'Admin',
    profileSlug: 'admin',
    redirectAfterAuth: '/',
    hasSignup: false,
    reportsTo: null,
    authPage: {
      loginTitle: 'BookLeaf Admin Portal',
      signupTitle: 'Admin access',
      loginDescription: 'Manage authors, books, royalties, and summary workflows.',
      signupDescription: 'Admin accounts are provisioned by BookLeaf.',
    },
    altLinksLeadIn: 'Looking for the author portal?',
    altLinks: [{ href: '/author/login', label: 'Sign in as an Author' }],
  },
  {
    key: 'author',
    name: 'Author_c',
    label: 'Author',
    profileSlug: 'author',
    redirectAfterAuth: '/',
    hasSignup: false,
    reportsTo: 'admin',
    authPage: {
      loginTitle: 'BookLeaf Author Portal',
      signupTitle: 'Author access',
      loginDescription: 'View your books, sales, and royalty balance.',
      signupDescription: 'Author accounts are provisioned by BookLeaf.',
    },
    altLinksLeadIn: 'Looking for the admin portal?',
    altLinks: [{ href: '/admin/login', label: 'Sign in as Admin' }],
  },
];

export const GENERIC_AUTH = {
  loginTitle: 'Welcome back',
  signupTitle: 'Create account',
  loginDescription: 'Sign in to BookLeaf Royalty.',
  signupDescription: 'Accounts are provisioned by BookLeaf.',
  redirectAfterAuth: '/',
};
