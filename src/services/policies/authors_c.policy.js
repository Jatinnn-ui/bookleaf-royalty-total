export const select = (record, user) => Boolean(user);
export const insert = (record, user) => user?.profile === 'Admin_c';
export const update = (record, user) => user?.profile === 'Admin_c';
export const remove = (record, user) => user?.profile === 'Admin_c';
