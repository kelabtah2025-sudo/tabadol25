# Zero-Trust Firestore Security Specification

This document defines the high-integrity security invariants, rogue "Dirty Dozen" exploitation payloads, and the validation tests for the Teach for Qatar Command Hub database.

## 1. Data Invariants & Access Rules
- **Authentication Requirement**: All write operations of any kind must require a signed-in, email-verified user (`auth.token.email_verified == true`), especially actions by the bootstrapped administrator `Moh.gto84@gmail.com`.
- **Protected Archives**: Cohort 25 ("دفعة 25" / "دفعة ٢٥") scenarios and experiences are historically protected. Non-admin users can read them, but are strictly forbidden from editing, overriding, or deleting them to preserve history.
- **Admin Supremacy**: Any edit to existing records, setting new archival cohorts, or force-updating groups requires full verified administrative lookup checks against `/admins/$(request.auth.uid)`.
- **System Integrity state**: Global parameters under `system_state/main` can be read by anyone, but writes or adjustments to step indexes can only be performed by a verified user session.
- **Temporal Enforcement**: Timestamps (if any) and edits must maintain immutable creation IDs and sync to server-side `request.time`.

---

## 2. The "Dirty Dozen" Payloads attempting to breach Identity, Integrity, and State

### Payload 1: Admin Identity Spoofing (Write to Admins Collection)
An unauthenticated or regular attacker attempts to declare themselves an administrator inside the `admins` collection.
```json
// Path: /admins/attacker_uid
{
  "email": "attacker@gmail.com",
  "role": "admin"
}
```
*Expected Result: PERMISSION_DENIED*

### Payload 2: Ghost Field injection on Scenario (Shadow Update)
Attacker tries to patch a scenario while injecting a non-whitelisted variable `isFeatured` to hijack presentation sorting.
```json
// Path: /scenarios/1 (Update)
{
  "title": "جسر الثقة والتعلم",
  "isFeatured": true
}
```
*Expected Result: PERMISSION_DENIED*

### Payload 3: Spoofing Admin email using unverified account
Attacker registers with Firebase Auth using email `Moh.gto84@gmail.com` but with `email_verified: false` and attempts to edit a Cohort 25 story.
```json
// Path: /experiences/1 (Update)
{
  "title": "جسر التعلم المعدل"
}
```
*Expected Result: PERMISSION_DENIED*

### Payload 4: Editing Cohort 25 story as a Standard Team Fellow
A standard logged-in user attempts to edit a protected Cohort 25 story description.
```json
// Path: /experiences/1 (Update)
{
  "cohort": "دفعة 25",
  "description": "تعديل غير مسموح به"
}
```
*Expected Result: PERMISSION_DENIED*

### Payload 5: Resource Poisoning via Massive Scenario Title
An attacker attempts to write an enormous string (>100KB) into the title field of a scenario to exceed user payload quotas ("Denial of Wallet").
```json
// Path: /scenarios/new_id (Create)
{
  "id": 999,
  "title": "A... [100,000 characters] ...A",
  "groupNum": 2,
  "word": "ق القيمة",
  "code": "QTR-TEST-25",
  "description": "تحدي قيادي",
  "mission": "المهمة",
  "cohort": "دفعة 26"
}
```
*Expected Result: PERMISSION_DENIED (Size check failed)*

### Payload 6: Deleting another group's unlocked gear submissions
Attacker tries to reset another team's group state document to unlock gears.
```json
// Path: /groups/3 (Update)
{
  "isSubmitted": false
}
```
*Expected Result: PERMISSION_DENIED*

### Payload 7: Overriding an Experience created by another Fellow
User attempts to modify the `author` fields to impersonate or edit a story not belonging to them.
```json
// Path: /experiences/2 (Update)
{
  "author": "مخترق خارجي"
}
```
*Expected Result: PERMISSION_DENIED*

### Payload 8: Corrupting System State Variables with incorrect types
User tries to set the step index to a boolean values or non-integer format.
```json
// Path: /system_state/main (Update)
{
  "currentStepIndex": "AttackerString"
}
```
*Expected Result: PERMISSION_DENIED*

### Payload 9: Forging Timestamps in Scenario Comments
Standard user bypasses server-time constraints to set past or future dates.
```json
// Path: /scenarios/1/comments/c_id
{
  "createdAt": "1999-01-01T00:00:00Z"
}
```
*Expected Result: PERMISSION_DENIED*

### Payload 10: Injecting special script characters into Document IDs (ID Poisoning)
Attacker tries to make a scenario with an ID containing malicious symbols to trigger path injection bugs in lists.
```json
// Path: /scenarios/../poisons/hack
{
  "title": "حقن مسار"
}
```
*Expected Result: PERMISSION_DENIED*

### Payload 11: Blanketing Lists Read without filtering
An unauthenticated user queries for all private discussion topics or system configs.
```json
// Path: /system_state (List query without filter)
```
*Expected Result: PERMISSION_DENIED*

### Payload 12: Bypassing Terminal state lock of historic active items
Attacker attempts to alter a terminal state experience after it is archived.
```json
// Path: /experiences/old_story
{
  "cohort": "دفعة 25",
  "impact": "تعديل أثر قديم"
}
```
*Expected Result: PERMISSION_DENIED*

---

## 3. Theoretical Test Case Suite
```typescript
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';

describe("Teach For Qatar Firebase Fortress Security Unit Tests", () => {
  let testEnv;

  before(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: "distributed-bastion-ppnh2",
      firestore: {
        rules: require('fs').readFileSync('firestore.rules', 'utf8')
      }
    });
  });

  after(async () => {
    await testEnv.cleanup();
  });

  it("should fail when unauthenticated attacker attempts P1 (Admin Identity Spoofing)", async () => {
    const context = testEnv.unauthenticatedContext();
    const db = context.firestore();
    await assertFails(db.doc('admins/attacker_uid').set({ email: "attacker@gmail.com", role: "admin" }));
  });

  it("should fail when user injects ghost field P2 (Shadow Update)", async () => {
    const context = testEnv.authenticatedContext('user123', { email: 'user@tfq.qa', email_verified: true });
    const db = context.firestore();
    await assertFails(db.doc('scenarios/1').update({ isFeatured: true }));
  });

  it("should fail when unverified email user tries P3 (Admin Email Spoofing)", async () => {
    const context = testEnv.authenticatedContext('admin_uid', { email: 'Moh.gto84@gmail.com', email_verified: false });
    const db = context.firestore();
    await assertFails(db.doc('scenarios/1').update({ title: "جسر التعلم المعدل" }));
  });

  it("should fail when a standard fellow attempts to edit cohort 25 history P4", async () => {
    const context = testEnv.authenticatedContext('user123', { email: 'fellow@tfq.qa', email_verified: true });
    const db = context.firestore();
    await assertFails(db.doc('experiences/1').update({ description: "تعديل غير مسموح به" }));
  });

  it("should fail when scenario title exceeds safety size constraints P5", async () => {
    const context = testEnv.authenticatedContext('admin_uid', { email: 'Moh.gto84@gmail.com', email_verified: true });
    const db = context.firestore();
    const giantTitle = "A".repeat(100000);
    await assertFails(db.collection('scenarios').add({ id: 999, title: giantTitle, groupNum: 1, word: "الثقة", code: "TEST", description: "Test", mission: "Test", cohort: "دفعة 26" }));
  });
});
```
