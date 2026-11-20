import { createPermissions } from '@/services/permissions';

const PROFILES = ['Admin_c', 'Author_c'];

const TABLE_PERMISSIONS = {
  Admin_c: {
    authors_c: { canRead: true, canCreate: true, canUpdate: true, canDelete: true },
    books_c: { canRead: true, canCreate: true, canUpdate: true, canDelete: true },
    notification_logs_c: { canRead: true, canCreate: true, canUpdate: true, canDelete: true },
  },
  Author_c: {
    authors_c: { canRead: true, canCreate: false, canUpdate: false, canDelete: false },
    books_c: { canRead: true, canCreate: false, canUpdate: false, canDelete: false },
    notification_logs_c: { canRead: false, canCreate: false, canUpdate: false, canDelete: false },
  },
};

export const { getProfileMeta, getTableAccess, getFieldAccess } = createPermissions(PROFILES, TABLE_PERMISSIONS);
