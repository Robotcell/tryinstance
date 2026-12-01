import { describe, it, expect } from 'vitest';
import { ROLES, canManageTeam, canInviteUsers, isOwner, isAdminOrOwner } from './roles';

describe('web roles helpers', () => {
  it('enforces OWNER and ADMIN permissions', () => {
    expect(isOwner(ROLES.OWNER)).toBe(true);
    expect(isOwner(ROLES.ADMIN)).toBe(false);

    expect(isAdminOrOwner(ROLES.OWNER)).toBe(true);
    expect(isAdminOrOwner(ROLES.ADMIN)).toBe(true);
    expect(isAdminOrOwner(ROLES.MAINTAINER)).toBe(false);
    expect(isAdminOrOwner(ROLES.VIEWER)).toBe(false);

    expect(canManageTeam(ROLES.ADMIN)).toBe(true);
    expect(canManageTeam(ROLES.MAINTAINER)).toBe(false);
    expect(canInviteUsers(ROLES.OWNER)).toBe(true);
    expect(canInviteUsers(ROLES.VIEWER)).toBe(false);
  });
});
