CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DO $$
BEGIN
    -- Memories table
    CREATE TABLE IF NOT EXISTS "memories" (
        "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        "role" VARCHAR(20) DEFAULT 'user',
        "content" TEXT NOT NULL,
        "user_id" VARCHAR(225) NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    -- Indexes
    CREATE INDEX IF NOT EXISTS "memories_user_id_idx" ON "memories" ("user_id");
    CREATE INDEX IF NOT EXISTS "memories_created_at_idx" ON "memories" ("created_at" DESC);
END$$;
