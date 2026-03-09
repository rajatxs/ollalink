CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DO $$
BEGIN
    -- Ollama Models table
    CREATE TABLE IF NOT EXISTS "models" (
        "id" VARCHAR(30) PRIMARY KEY,
        "is_enabled" BOOLEAN DEFAULT TRUE,
        "name" VARCHAR(30),
        "family" VARCHAR(30),
        "provider" VARCHAR(30),

        -- Model parameter size in billions
        "size" NUMERIC(5, 2),

        "features" JSONB DEFAULT '[]'::JSONB,
        "settings" JSONB DEFAULT '{}'::JSONB,

        -- Timestamps
        "created_at" TIMESTAMP DEFAULT NOW()
    );

    -- Indexes 
    CREATE INDEX IF NOT EXISTS "models_name_idx" ON "models" ("name");
    CREATE INDEX IF NOT EXISTS "models_size_idx" ON "models" ("size");
END$$;
