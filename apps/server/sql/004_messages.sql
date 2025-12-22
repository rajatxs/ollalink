CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DO $$
BEGIN
    -- Messages table
    CREATE TABLE IF NOT EXISTS "ollalink_messages" (
        "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        "type" VARCHAR(20) DEFAULT 'text',
        "role" VARCHAR(20) DEFAULT 'user',
        "status" VARCHAR(20) DEFAULT 'pending',
        "position" SMALLINT DEFAULT 0,
        "model_id" VARCHAR(30) NOT NULL REFERENCES "ollalink_models"("id"),
        "chat_id" UUID NOT NULL REFERENCES "ollalink_chats"("id") ON DELETE CASCADE,
        "user_id" VARCHAR(225) REFERENCES "ollalink_users"("id"),
        "reply_of" UUID REFERENCES "ollalink_messages"("id") on DELETE SET NULL,
        "content" TEXT NOT NULL,
        "token_count" INTEGER DEFAULT 0,
        "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    -- Indexes
    CREATE INDEX IF NOT EXISTS "ollalink_messages_chat_id_idx" ON "ollalink_messages" ("chat_id");
    CREATE INDEX IF NOT EXISTS "ollalink_messages_user_id_idx" ON "ollalink_messages" ("user_id");
    CREATE INDEX IF NOT EXISTS "ollalink_messages_reply_of_idx" ON "ollalink_messages" ("reply_of");
    CREATE INDEX IF NOT EXISTS "ollalink_messages_position_idx" ON "ollalink_messages" ("position" DESC);
    CREATE INDEX IF NOT EXISTS "ollalink_messages_created_at_idx" ON "ollalink_messages" ("created_at" DESC);
END$$;
