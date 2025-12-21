CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DO $$
BEGIN
    -- User Reports table
    CREATE TABLE IF NOT EXISTS "ollalink_user_reports" (
        "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        "sid" INT GENERATED ALWAYS AS IDENTITY,
        "section" VARCHAR(20) NOT NULL,
        "reason" VARCHAR(225) NOT NULL,
        "notes" TEXT,
        "is_resolved" BOOLEAN DEFAULT FALSE,
        "ref_id" UUID,
        "user_id" VARCHAR(225) REFERENCES "ollalink_users"("id") ON DELETE SET NULL,
        "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    -- Indexes
    CREATE INDEX IF NOT EXISTS "ollalink_user_reports_sid_idx" ON "ollalink_user_reports" ("sid");
    CREATE INDEX IF NOT EXISTS "ollalink_user_reports_section_idx" ON "ollalink_user_reports" ("section");
    CREATE INDEX IF NOT EXISTS "ollalink_user_reports_user_id_idx" ON "ollalink_user_reports" ("user_id");
    CREATE INDEX IF NOT EXISTS "ollalink_user_reports_created_at_idx" ON "ollalink_user_reports" ("created_at" DESC);
END$$;
