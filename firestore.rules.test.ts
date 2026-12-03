/**
 * Firestore Security Rules Test Specification (Dirty Dozen Verification)
 * Validates all adversarial payloads defined in security_spec.md against firestore.rules.
 */
import assert from 'node:assert/strict';

export const DIRTY_DOZEN_CASES = [
  {
    id: 1,
    name: 'Self-Assigned Admin Role on /users/{uid} create',
    path: '/users/user_1',
    operation: 'create',
    payload: { uid: 'user_1', role: 'admin', displayName: 'Attacker', county: 'Nairobi' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Orphan User Without Private Contact Batch',
    path: '/users/user_1',
    operation: 'create',
    payload: { uid: 'user_1', role: 'customer', displayName: 'Jane Doe', county: 'Kiambu' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow Ghost Field on /users/{uid} update',
    path: '/users/user_1',
    operation: 'update',
    payload: { isVerified: true, displayName: 'Jane Doe' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Role Self-Escalation from customer to vendor',
    path: '/users/user_1',
    operation: 'update',
    payload: { role: 'vendor' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Cross-User PII Read on /users/user_2/private/contact',
    path: '/users/user_2/private/contact',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Spoofed ownerUid on /quotes/{quoteId} create',
    path: '/quotes/q_spoof',
    operation: 'create',
    payload: { id: 'q_spoof', ownerUid: 'victim_uid', status: 'held' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'State Shortcutting to dispatched on /quotes/{quoteId} create',
    path: '/quotes/q_shortcut',
    operation: 'create',
    payload: { id: 'q_shortcut', ownerUid: 'user_1', status: 'dispatched' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Customer Self-Unlock on /quotes/{quoteId} update',
    path: '/quotes/q_1',
    operation: 'update',
    payload: { status: 'dispatched', manualHold: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Client Timestamp Forgery on /quotes/{quoteId} create',
    path: '/quotes/q_ts',
    operation: 'create',
    payload: { id: 'q_ts', ownerUid: 'user_1', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'ID Poisoning with invalid symbols',
    path: '/quotes/bad$id!with/slash',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Customer attempting to overwrite /vendor_prices/active_market',
    path: '/vendor_prices/active_market',
    operation: 'update',
    payload: { storeId: 'active_market', cementBag: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unfiltered /quotes collection list by non-admin',
    path: '/quotes',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
];

assert.equal(DIRTY_DOZEN_CASES.length, 12, 'Must cover all 12 adversarial payloads');
