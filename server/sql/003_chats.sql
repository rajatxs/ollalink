CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DO $$
BEGIN
    -- Chats table
    CREATE TABLE IF NOT EXISTS "ollalink_chats" (
        "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        "name" VARCHAR(100) NOT NULL,
        "is_pinned" BOOLEAN DEFAULT FALSE,
        "is_public" BOOLEAN DEFAULT FALSE,
        "user_id" VARCHAR(225) REFERENCES "ollalink_users"("id") ON DELETE CASCADE,
        "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        "last_message_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    -- Indexes
    CREATE INDEX IF NOT EXISTS "ollalink_chats_name_idx" ON "ollalink_chats" ("name");
    CREATE INDEX IF NOT EXISTS "ollalink_chats_user_id_idx" ON "ollalink_chats" ("user_id");
    CREATE INDEX IF NOT EXISTS "ollalink_chats_is_pinned_idx" ON "ollalink_chats" ("is_pinned");
    CREATE INDEX IF NOT EXISTS "ollalink_chats_is_public_idx" ON "ollalink_chats" ("is_public");
    CREATE INDEX IF NOT EXISTS "ollalink_chats_last_message_at_idx" ON "ollalink_chats" ("last_message_at" DESC);
END$$;
