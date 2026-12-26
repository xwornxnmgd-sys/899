# Security Specification (`security_spec.md`)

## 1. Data Invariants
1. **Default Deny**: Unmatched Firestore paths are denied for both reads and writes.
2. **Admin Authorization**: Admins are identified strictly by verified bootstrapped email (`xwornxnmgd@gmail.com` with `email_verified == true`) or membership in `/admins/{request.auth.uid}`. Client-provided claims or profile fields are never trusted.
3. **Public Catalog, Private Submissions**:
   - `settings/portal`, `ranks`, `units`, `categories`, and `announcements` contain non-PII game configuration and are publicly readable (`get`/`list`), writable only by verified admins.
   - `inquiries` contain player contact records (`playerName`, `robloxName`, `discordHandle`, `subject`, `details`). Reading, listing, updating, and deleting are strictly scoped to the owning `userId` or an admin.
4. **Inquiry Lifecycle & Immutability**:
   - On creation, `userId == request.auth.uid`, `status == 'pending'`, `priority == 'normal'`, `adminReply == ''`, `adminNote == ''`, `createdAt == request.time`, and `updatedAt == request.time`.
   - Owners may edit only their own `pending` inquiries on allowed content fields; once `resolved` or `rejected`, only an admin can mutate the document (terminal state lock).
   - `userId` and `createdAt` are immortal fields after creation.
5. **No Shadow Fields / Bounded Strings**: Every entity enforces `hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update, strict type checks, `.size()` bounds on every string, and `isValidId()` on single-document path IDs.

## 2. The "Dirty Dozen" Malicious Payloads
1. **Identity Spoofing on Create**: User `alice` sends `POST /inquiries` with `userId: "bob"` -> MUST be denied.
2. **Self-Elevation to Admin Status on Create**: User `alice` sends `POST /inquiries` with `status: "resolved"` -> MUST be denied.
3. **Shadow Field Injection**: User `alice` adds `isVerified: true` to `/inquiries/{id}` -> MUST be denied by `hasOnly`.
4. **Unverified Admin Email Spoof**: Token has `email: "xwornxnmgd@gmail.com"` with `email_verified: false` writing `/settings/portal` -> MUST be denied.
5. **Self-Promotion in `/admins`**: Non-admin user tries to create `/admins/{myUid}` -> MUST be denied.
6. **Reading Another Player's Inquiry**: User `alice` requests `get /inquiries/{bobInquiryId}` -> MUST be denied.
7. **Unscoped List Scraping**: User `alice` queries `list /inquiries` without `where('userId', '==', 'alice')` -> MUST be denied.
8. **Owner Editing Admin Reply**: User `alice` updates `adminReply` or `status` on her own pending inquiry -> MUST be denied.
9. **Mutating Terminal Inquiry**: User `alice` updates `details` on her own inquiry after `status == 'resolved'` -> MUST be denied.
10. **ID Poisoning**: Creating `/ranks/{1500-char-junk-id}` or ID with spaces/slashes -> MUST be denied by `isValidId`.
11. **Value Poisoning / Size Overflow**: Sending 5000-character `subject` or non-string `details` -> MUST be denied by `isValidInquiry`.
12. **Client Timestamp Forgery**: Creating `/inquiries/{id}` with fake past `createdAt` instead of `request.time` -> MUST be denied.
