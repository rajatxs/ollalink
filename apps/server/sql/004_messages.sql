CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DO $$
BEGIN
    -- Messages table
    CREATE TABLE IF NOT EXISTS "ollalink_messages" (
        "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        "type" VARCHAR(24) DEFAULT 'text',
        "role" VARCHAR(24) DEFAULT 'user',
        "model_id" VARCHAR(30) NOT NULL REFERENCES "ollalink_models"("id"),
        "chat_id" UUID NOT NULL REFERENCES "ollalink_chats"("id"),
        "user_id" VARCHAR(225) REFERENCES "ollalink_users"("id"),
        "content" TEXT NOT NULL,
        "token_count" INTEGER DEFAULT 0,
        "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    -- Indexes
    CREATE INDEX IF NOT EXISTS "ollalink_messages_chat_id_idx" ON "ollalink_messages" ("chat_id");
    CREATE INDEX IF NOT EXISTS "ollalink_messages_user_id_idx" ON "ollalink_messages" ("user_id");
    CREATE INDEX IF NOT EXISTS "ollalink_messages_created_at_idx" ON "ollalink_messages" ("created_at" DESC);
END$$;
