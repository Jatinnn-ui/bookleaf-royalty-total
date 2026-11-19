export const PROFILE_PERMISSIONS = {
  Admin_c: { authors_c: 'Full', books_c: 'Full' },
  Author_c: { authors_c: 'Read', books_c: 'Read' },
};

export function getProfileMeta(profile) {
  return { name: profile, label: profile === 'Admin_c' ? 'Admin' : 'Author' };
}

export function getTableAccess(profile, table) {
  return PROFILE_PERMISSIONS[profile]?.[table] || 'Inaccessible';
}

export function getFieldAccess() {
  return 'Read';
}
