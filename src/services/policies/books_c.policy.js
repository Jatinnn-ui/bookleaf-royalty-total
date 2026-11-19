export const select = (record, user) => Boolean(user);
export const insert = (record, user) => Boolean(user?.profile?.name === 'Admin_c');
export const update = (record, user) => Boolean(user?.profile?.name === 'Admin_c');
export const remove = (record, user) => Boolean(user?.profile?.name === 'Admin_c');
