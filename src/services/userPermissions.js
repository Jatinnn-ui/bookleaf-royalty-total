export const PROFILE_PERMISSIONS = {
  Admin: {
    authors: { read: true, create: true, update: true, delete: true },
    books: { read: true, create: true, update: true, delete: true },
  },
  Author: {
    authors: { read: true, create: false, update: false, delete: false },
    books: { read: true, create: false, update: false, delete: false },
  },
};

export function can(profile, entity, action) {
  return Boolean(PROFILE_PERMISSIONS[profile]?.[entity]?.[action]);
}
