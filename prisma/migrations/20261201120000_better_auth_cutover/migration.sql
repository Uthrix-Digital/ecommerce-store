-- Better Auth cutover: sign-in now reads credential Account rows, so the
-- password on "User" goes away.

-- Credential rows for anyone who signed up on Auth.js after the schema
-- migration (20261130180000_better_auth_schema) created the first batch.
INSERT INTO "Account" ("accountId", "providerId", "userId", "password", "updatedAt")
SELECT u."id"::text, 'credential', u."id", u."password", CURRENT_TIMESTAMP
FROM "User" u
WHERE u."password" IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM "Account" a
    WHERE a."userId" = u."id" AND a."providerId" = 'credential'
  );

-- Email verification is now required to sign in. Accounts created before
-- that rule count as verified, so nobody is locked out.
UPDATE "User" SET "emailVerified" = true WHERE "emailVerified" = false;

ALTER TABLE "User" DROP COLUMN "password";
