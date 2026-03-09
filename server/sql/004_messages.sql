CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DO $$
BEGIN
    -- Create message_role enum if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM pg_type t 
        JOIN pg_namespace n ON n.oid = t.typnamespace 
        WHERE t.typname = 'message_role' AND n.nspname = 'public'
    ) THEN
        CREATE TYPE message_role AS ENUM ('system', 'user', 'assistant', 'tool', 'data');
    END IF;

    -- Messages table
    CREATE TABLE IF NOT EXISTS "messages" (
        "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        "model_id" VARCHAR(30) NOT NULL REFERENCES "models"("id") ON DELETE SET NULL,
        "reply_of" UUID REFERENCES "messages"("id") on DELETE SET NULL,
        "chat_id" UUID NOT NULL REFERENCES "chats"("id") ON DELETE CASCADE,
        "user_id" VARCHAR(225) REFERENCES "users"("id") ON DELETE CASCADE,

        "role" message_role DEFAULT 'user',
        "content" TEXT,
        "parts" JSONB DEFAULT '[]'::JSONB,
        "position" SMALLINT DEFAULT 0,

        -- Additional metadata
        "token_count" INTEGER DEFAULT 0,
        "finish_reason" VARCHAR(50),
        "metadata" JSONB DEFAULT '{}'::JSONB,

        -- Timestamps
        "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    -- Indexes
    CREATE INDEX IF NOT EXISTS "messages_reply_of_idx" ON "messages" ("reply_of");
    CREATE INDEX IF NOT EXISTS "messages_chat_id_idx" ON "messages" ("chat_id");
    CREATE INDEX IF NOT EXISTS "messages_user_id_idx" ON "messages" ("user_id");
    CREATE INDEX IF NOT EXISTS "messages_position_idx" ON "messages" ("position" DESC);
    CREATE INDEX IF NOT EXISTS "messages_created_at_idx" ON "messages" ("created_at" DESC);
END$$;
