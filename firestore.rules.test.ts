/**
 * Security Rules Verification Spec (Dirty Dozen Test Suite)
 * Verifies all 12 adversarial payloads against firestore.rules invariants.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: {
    uid: string | null;
    email?: string;
    email_verified?: boolean;
  } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated create on damage_reports',
    collectionPath: '/damage_reports/dmg-unauth',
    operation: 'create',
    auth: null,
    payload: { id: 'dmg-unauth', title: 'Fuga' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified admin email spoof attack',
    collectionPath: '/damage_reports/dmg-spoof-admin',
    operation: 'get',
    auth: {
      uid: 'spoof-uid',
      email: 'andeanasistente@gmail.com',
      email_verified: false,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Self-assigned admin role during user creation',
    collectionPath: '/users/user-123',
    operation: 'create',
    auth: { uid: 'user-123', email: 'worker@gmail.com', email_verified: true },
    payload: {
      uid: 'user-123',
      name: 'Atacante',
      role: 'admin',
      hierarchyLevel: 1,
      active: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Privilege escalation updating own user role',
    collectionPath: '/users/user-123',
    operation: 'update',
    auth: { uid: 'user-123', email: 'worker@gmail.com', email_verified: true },
    payload: { role: 'supervisor', hierarchyLevel: 2 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'PII blanket read on another user document',
    collectionPath: '/users/gerente-uid',
    operation: 'get',
    auth: { uid: 'user-123', email: 'worker@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Unfiltered list query scraping all damage_reports as operario',
    collectionPath: '/damage_reports',
    operation: 'list',
    auth: { uid: 'user-123', email: 'worker@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Identity spoofing setting reportedByUid to another user',
    collectionPath: '/damage_reports/dmg-impersonate',
    operation: 'create',
    auth: { uid: 'user-123', email: 'worker@gmail.com', email_verified: true },
    payload: {
      id: 'dmg-impersonate',
      reportedByUid: 'other-user-999',
      status: 'reportado',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Shadow ghost field injection on damage_reports create',
    collectionPath: '/damage_reports/dmg-ghost',
    operation: 'create',
    auth: { uid: 'user-123', email: 'worker@gmail.com', email_verified: true },
    payload: {
      id: 'dmg-ghost',
      reportedByUid: 'user-123',
      status: 'reportado',
      isVerifiedBypass: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Resource poisoning with oversized document ID',
    collectionPath: `/damage_reports/${'x'.repeat(300)}`,
    operation: 'create',
    auth: { uid: 'user-123', email: 'worker@gmail.com', email_verified: true },
    payload: { id: 'x'.repeat(300), reportedByUid: 'user-123' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Status shortcutting by operario to verificado',
    collectionPath: '/damage_reports/dmg-101',
    operation: 'update',
    auth: { uid: 'user-123', email: 'worker@gmail.com', email_verified: true },
    payload: { status: 'verificado' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Mutation after terminal verificado status by non-admin',
    collectionPath: '/damage_reports/dmg-verified',
    operation: 'update',
    auth: {
      uid: 'sup-uid',
      email: 'supervisor@andeanfruit.com',
      email_verified: true,
    },
    payload: { actualCost: 9999 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Orphaned history event without existing parent damage_report',
    collectionPath: '/damage_reports/nonexistent-parent/history/evt-1',
    operation: 'create',
    auth: { uid: 'user-123', email: 'worker@gmail.com', email_verified: true },
    payload: {
      id: 'evt-1',
      userUid: 'user-123',
      action: 'Fake event',
    },
    expected: 'PERMISSION_DENIED',
  },
];
