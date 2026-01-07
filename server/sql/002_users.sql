CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DO $$
BEGIN
    -- Users table
    CREATE TABLE IF NOT EXISTS "ollalink_users" (
        "id" VARCHAR(225) PRIMARY KEY,
        "is_enabled" BOOLEAN DEFAULT TRUE,
        "first_name" VARCHAR(30),
        "last_name" VARCHAR(30),
        "image_url" TEXT,
        "email" VARCHAR(255),
        "created_at" TIMESTAMP DEFAULT NOW(),
        "updated_at" TIMESTAMP DEFAULT NOW()
    );

    -- Indexes
    CREATE INDEX IF NOT EXISTS "ollalink_users_email_idx" ON "ollalink_users" ("email");

    -- Trigger to update updated_at column
    CREATE OR REPLACE TRIGGER update_ollalink_users_updated_at
    BEFORE UPDATE ON "ollalink_users"
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
END$$;
