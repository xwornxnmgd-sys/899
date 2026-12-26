import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanString,
  computeInquiryStats,
  filterInquiries,
  filterRanks,
  ID_PATTERN,
  isValidUrlOrEmpty,
  slugifyDocId,
  sortAnnouncements,
  validateInquiryDraft,
  validateRankInput,
} from './validation';
import { DEFAULT_PORTAL_SETTINGS, DEFAULT_RANKS } from '../data/defaults';
import type { Announcement, Inquiry } from '../types/portal';

test('validateInquiryDraft rejects empty required fields', () => {
  const errors = validateInquiryDraft(
    {
      playerName: '',
      robloxName: '',
      discordHandle: '',
      rankId: '',
      unitId: '',
      categoryId: '',
      subject: '',
      details: 'สั้น',
    },
    DEFAULT_PORTAL_SETTINGS,
  );
  assert.ok(errors.playerName);
  assert.ok(errors.robloxName);
  assert.ok(errors.subject);
  assert.ok(errors.details);
});

test('validateInquiryDraft accepts valid Roblox roleplay submission', () => {
  const errors = validateInquiryDraft(
    {
      playerName: 'ต้นข้าว',
      robloxName: 'TonKhao_RBX',
      discordHandle: 'tonkhao#001',
      rankId: 'rank_pvt',
      unitId: 'unit_academy',
      categoryId: 'cat_general',
      subject: 'สอบถามเวลาฝึกวันเสาร์',
      details: 'อยากทราบว่าวันเสาร์เริ่มเข้าค่ายฝึกกี่โมงครับ',
    },
    DEFAULT_PORTAL_SETTINGS,
  );
  assert.deepEqual(errors, {});
});

test('validateInquiryDraft respects admin toggle requireRobloxName = false', () => {
  const errors = validateInquiryDraft(
    {
      playerName: 'มีนา',
      robloxName: '',
      discordHandle: '',
      rankId: '',
      unitId: '',
      categoryId: '',
      subject: 'ขอสอบถามเรื่องยศ',
      details: 'ถ้าเพิ่งเข้าแมพครั้งแรกต้องเริ่มจากยศไหนครับ',
    },
    { ...DEFAULT_PORTAL_SETTINGS, requireRobloxName: false },
  );
  assert.equal(errors.robloxName, undefined);
});

test('validateRankInput checks bounds and empty values', () => {
  assert.ok(validateRankInput({ name: '', shortCode: 'PVT', sortOrder: 10 }));
  assert.ok(validateRankInput({ name: 'พลทหาร', shortCode: 'PVT', sortOrder: 1500 }));
  assert.equal(
    validateRankInput({ name: 'ร้อยตรีพิเศษ', shortCode: '2LT+', sortOrder: 65 }),
    null,
  );
});

test('filterRanks filters by tier and search query sorted by sortOrder', () => {
  const officers = filterRanks(DEFAULT_RANKS, 'ร้อย', 'officer');
  assert.equal(officers.length, 3);
  assert.equal(officers[0].shortCode, '2LT');
  assert.equal(officers[2].shortCode, 'CPT');
});

test('filterInquiries and computeInquiryStats work accurately', () => {
  const items: Inquiry[] = [
    {
      id: '1',
      userId: 'u1',
      playerName: 'บอส',
      robloxName: 'BossTH',
      rankName: 'สิบเอก',
      subject: 'ขอยศจ่า',
      details: 'เข้าร่วมฝึกครบ 3 ครั้งแล้วครับ',
      status: 'pending',
      priority: 'normal',
    },
    {
      id: '2',
      userId: 'u2',
      playerName: 'แพร',
      robloxName: 'PearPlay',
      rankName: 'พลทหาร',
      subject: 'แจ้งบั๊กประตูค่าย',
      details: 'ประตูหน้าค่ายเปิดไม่ได้',
      status: 'resolved',
      priority: 'high',
    },
  ];

  const stats = computeInquiryStats(items);
  assert.equal(stats.total, 2);
  assert.equal(stats.pending, 1);
  assert.equal(stats.resolved, 1);

  assert.equal(filterInquiries(items, 'ประตู', 'all').length, 1);
  assert.equal(filterInquiries(items, '', 'pending').length, 1);
});

test('sortAnnouncements pins pinned items first then newest', () => {
  const anns: Announcement[] = [
    {
      id: 'a',
      title: 'เก่าแต่ปักหมุด',
      body: 'x',
      tag: 't',
      pinned: true,
      authorName: 'admin',
      createdAt: '2026-01-01T00:00:00Z',
    },
    {
      id: 'b',
      title: 'ใหม่ไม่ปักหมุด',
      body: 'x',
      tag: 't',
      pinned: false,
      authorName: 'admin',
      createdAt: '2026-12-01T00:00:00Z',
    },
  ];
  const sorted = sortAnnouncements(anns);
  assert.equal(sorted[0].id, 'a');
});

test('slugifyDocId produces safe Firestore IDs and URL validator blocks javascript:', () => {
  const id = slugifyDocId('rank', 'General Star!! 99');
  assert.match(id, ID_PATTERN);
  assert.equal(isValidUrlOrEmpty('javascript:alert(1)'), false);
  assert.equal(isValidUrlOrEmpty('https://www.roblox.com/games/123'), true);
  assert.equal(isValidUrlOrEmpty(''), true);
  assert.equal(cleanString('  hello  ', 3), 'hel');
});
