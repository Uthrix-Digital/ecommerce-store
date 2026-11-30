-- Move the auth tables from the Auth.js shape to Better Auth's core schema
-- (plus the admin plugin's fields).
--
-- Auth.js ran with JWT sessions and the Credentials provider only, so it
-- never wrote Session, Account or VerificationToken rows. Clearing them is
-- safe and lets the new NOT NULL columns be added without defaults.
-- Passwords live on "User"."password" and are copied into credential
-- Account rows below.

DELETE FROM "Session";
DELETE FROM "Account";

-- Account: composite (provider, providerAccountId) key -> uuid id
ALTER TABLE "Account" DROP CONSTRAINT "Account_pkey",
DROP COLUMN "access_token",
DROP COLUMN "expires_at",
DROP COLUMN "id_token",
DROP COLUMN "provider",
DROP COLUMN "providerAccountId",
DROP COLUMN "refresh_token",
DROP COLUMN "session_state",
DROP COLUMN "token_type",
DROP COLUMN "type",
ADD COLUMN     "accessToken" TEXT,
ADD COLUMN     "accessTokenExpiresAt" TIMESTAMP(6),
ADD COLUMN     "accountId" TEXT NOT NULL,
ADD COLUMN     "id" UUID NOT NULL DEFAULT gen_random_uuid(),
ADD COLUMN     "idToken" TEXT,
ADD COLUMN     "password" TEXT,
ADD COLUMN     "providerId" TEXT NOT NULL,
ADD COLUMN     "refreshToken" TEXT,
ADD COLUMN     "refreshTokenExpiresAt" TIMESTAMP(6),
ADD CONSTRAINT "Account_pkey" PRIMARY KEY ("id");

-- Session: sessionToken key -> uuid id + unique token
ALTER TABLE "Session" DROP CONSTRAINT "Session_pkey",
DROP COLUMN "expires",
DROP COLUMN "sessionToken",
ADD COLUMN     "expiresAt" TIMESTAMP(6) NOT NULL,
ADD COLUMN     "id" UUID NOT NULL DEFAULT gen_random_uuid(),
ADD COLUMN     "impersonatedBy" TEXT,
ADD COLUMN     "ipAddress" TEXT,
ADD COLUMN     "token" TEXT NOT NULL,
ADD COLUMN     "userAgent" TEXT,
ADD CONSTRAINT "Session_pkey" PRIMARY KEY ("id");

-- User: admin plugin fields
ALTER TABLE "User" ADD COLUMN     "banExpires" TIMESTAMP(6),
ADD COLUMN     "banReason" TEXT,
ADD COLUMN     "banned" BOOLEAN DEFAULT false;

-- User.emailVerified: timestamp -> boolean, converted in place
-- (a set timestamp means verified) instead of dropping the column.
ALTER TABLE "User"
ALTER COLUMN "emailVerified" TYPE BOOLEAN USING ("emailVerified" IS NOT NULL),
ALTER COLUMN "emailVerified" SET DEFAULT false,
ALTER COLUMN "emailVerified" SET NOT NULL;

-- VerificationToken -> Verification (never used: no email provider)
DROP TABLE "VerificationToken";

CREATE TABLE "Verification" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(6) NOT NULL,
    "createdAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Verification_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Verification_identifier_idx" ON "Verification"("identifier");
CREATE INDEX "Account_userId_idx" ON "Account"("userId");
CREATE UNIQUE INDEX "Account_providerId_accountId_key" ON "Account"("providerId", "accountId");
CREATE UNIQUE INDEX "Session_token_key" ON "Session"("token");
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- Give every password user the credential Account row Better Auth signs in
-- with. The hash is still the legacy HMAC format; Better Auth's custom
-- password.verify accepts it and re-hashes on sign-in.
INSERT INTO "Account" ("accountId", "providerId", "userId", "password", "updatedAt")
SELECT u."id"::text, 'credential', u."id", u."password", CURRENT_TIMESTAMP
FROM "User" u
WHERE u."password" IS NOT NULL;
