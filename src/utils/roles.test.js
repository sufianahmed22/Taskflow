import { describe, it, expect } from 'vitest';
import { roleChoices, roleOptionsFor } from './roles';

describe('invite and role choices', () => {
  it('the Owner may give Member or Admin, never Owner', () => {
    expect(roleChoices('owner')).toEqual(['member', 'admin']);
  });
  it('an Admin may give Member only; everyone else nothing', () => {
    expect(roleChoices('admin')).toEqual(['member']);
    expect(roleChoices('member')).toEqual([]);
    expect(roleChoices(undefined)).toEqual([]);
  });
  it('the current role is listed but disabled when the viewer cannot give it', () => {
    expect(roleOptionsFor('admin', 'admin')).toEqual([{ value: 'member', disabled: false }, { value: 'admin', disabled: true }]);
    expect(roleOptionsFor('owner', 'member')).toEqual([{ value: 'member', disabled: false }, { value: 'admin', disabled: false }]);
  });
});
