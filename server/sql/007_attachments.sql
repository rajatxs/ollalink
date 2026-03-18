CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DO $$
BEGIN
    -- Create "attachment_storage_type" enum if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM pg_type t 
        JOIN pg_namespace n ON n.oid = t.typnamespace 
        WHERE t.typname = 'attachment_storage_type' AND n.nspname = 'public';
    ) THEN
        CREATE TYPE attachment_storage_type AS ENUM ('database', 'disk');
    END IF;

    -- Chat attachments
    CREATE TABLE IF NOT EXISTS "attachments" (
        "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

        -- References
        "user_id" VARCHAR(225) NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "chat_id" UUID NOT NULL REFERENCES "chats"("id") ON DELETE CASCADE,
        -- Nullable: populated once the user sends the message
        "message_id" UUID REFERENCES "messages"("id") ON DELETE SET NULL,

        -- File metadata
        "file_name" VARCHAR(255) NOT NULL,
        "mime_type" VARCHAR(100) NOT NULL, -- e.g. "text/plain", "text/x-python"
        "size" INTEGER DEFAULT 0, -- File size in bytes
        "language" VARCHAR(50), -- detected/inferred language, e.g. "python", "javascript"

        -- Storge type
        "storage_type" attachment_storage_type DEFAULT 'database',

        -- Include the actual text content or file path if the file is larger than 1 MB
        "content" TEXT NOT NULL,

        -- Timestamps
        "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    -- Indexes
    CREATE INDEX IF NOT EXISTS "idx_attachments_user_id" ON "attachments" ("user_id");
    CREATE INDEX IF NOT EXISTS "idx_attachments_chat_id" ON "attachments" ("chat_id");
    CREATE INDEX IF NOT EXISTS "idx_attachments_message_id" ON "attachments" ("message_id");
    CREATE INDEX IF NOT EXISTS "idx_attachments_created_at" ON "attachments" ("created_at" DESC);

    -- Comments
    COMMENT ON TABLE attachments IS 'Chat file attachments';
    COMMENT ON COLUMN attachments.id IS 'Unique identifier for the attachment';
    COMMENT ON COLUMN attachments.user_id IS 'User who uploaded the file';
    COMMENT ON COLUMN attachments.chat_id IS 'Chat to which the file is attached';
    COMMENT ON COLUMN attachments.message_id IS 'Populated once the user sends the message';
    COMMENT ON COLUMN attachments.file_name IS 'Original file name';
    COMMENT ON COLUMN attachments.mime_type IS 'File MIME type, e.g. "text/plain", "text/markdown", "application/json"';
    COMMENT ON COLUMN attachments.size IS 'File size in bytes';
    COMMENT ON COLUMN attachments.language IS 'Detected/inferred language, e.g. "python", "javascript"';
    COMMENT ON COLUMN attachments.storage_type IS 'Storage type, e.g. "database", "disk"';
    COMMENT ON COLUMN attachments.content IS 'File content';
    COMMENT ON COLUMN attachments.created_at IS 'Timestamp of when the file was uploaded';
    COMMENT ON INDEX attachments_pkey IS 'Primary key for attachments';
    COMMENT ON INDEX idx_attachments_user_id IS 'Index for user_id';
    COMMENT ON INDEX idx_attachments_chat_id IS 'Index for chat_id';
    COMMENT ON INDEX idx_attachments_message_id IS 'Index for message_id';
    COMMENT ON INDEX idx_attachments_created_at IS 'Index for created_at';
END$$;
