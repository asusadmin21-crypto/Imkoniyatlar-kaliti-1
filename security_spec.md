# Security Specification & Payload TDD

## 1. Data Invariants
1. Regular learners can read and write only their own `/users/{userId}` document and cannot escalate `role` to `'admin'`.
2. `/testResults/{resultId}` records are immutable once created by a verified user (`uid == request.auth.uid`), and readable only by the owner or verified Admin.
3. Only a verified Admin (`asusadmin21@gmail.com` or an entry in `/admins/{uid}`) can `list` all `/users`, `list` all `/testResults`, reset learner results, or manage `/curriculumUpdates`.
4. `/forumPosts/{postId}` requires verified sign-in to create (`authorUid == request.auth.uid`) and allows deletion only by the post author or Admin.
5. PII (`email`) in `/users/{userId}` and `/testResults/{resultId}` is never readable by non-owning students.

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated read on `/users/{uid}` -> DENIED
2. Student A `get` or `list` on `/users/{studentB}` -> DENIED
3. Student self-escalation `create` `/users/{uid}` with `role: "admin"` -> DENIED
4. Student `update` `/users/{uid}` modifying `role` -> DENIED
5. Student `update` `/users/{uid}` with ghost field `isVerified: true` -> DENIED
6. Student `create` `/testResults/{id}` with `uid` belonging to another user -> DENIED
7. Student `update` or `delete` `/testResults/{id}` to alter their score -> DENIED
8. Student `create` `/curriculumUpdates/{id}` -> DENIED
9. Unverified email spoofing admin email (`email_verified: false`) -> DENIED
10. Document ID poisoning (`userId` > 128 chars or containing `$`) -> DENIED
11. Client-forged timestamp (`createdAt` != `request.time`) -> DENIED
12. Oversized array (`completedLessons.size() > 150`) -> DENIED
