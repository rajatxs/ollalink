CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DO $$
BEGIN
    -- Memories table
    CREATE TABLE IF NOT EXISTS "ollalink_memories" (
        "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        "role" VARCHAR(20) DEFAULT 'user',
        "content" TEXT NOT NULL,
        "user_id" VARCHAR(225) NOT NULL REFERENCES "ollalink_users"("id") ON DELETE CASCADE,
        "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    -- Indexes
    CREATE INDEX IF NOT EXISTS "ollalink_memories_user_id_idx" ON "ollalink_memories" ("user_id");
    CREATE INDEX IF NOT EXISTS "ollalink_memories_created_at_idx" ON "ollalink_memories" ("created_at" DESC);
END$$;
