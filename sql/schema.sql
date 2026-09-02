CREATE EXTENSION IF NOT EXISTS pgcrypto;


CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    email VARCHAR(255)
        UNIQUE
        NOT NULL,

    password_hash TEXT
        NOT NULL,

    is_admin BOOLEAN
        NOT NULL
        DEFAULT FALSE,

    is_blocked BOOLEAN
        NOT NULL
        DEFAULT FALSE,

    created_at TIMESTAMPTZ
        NOT NULL
        DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS folders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID
        NOT NULL
        REFERENCES users(id)
        ON DELETE CASCADE,

    name VARCHAR(255)
        NOT NULL,

    created_at TIMESTAMPTZ
        NOT NULL
        DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID
        NOT NULL
        REFERENCES users(id)
        ON DELETE CASCADE,

    folder_id UUID
        REFERENCES folders(id)
        ON DELETE SET NULL,

    name VARCHAR(255)
        NOT NULL,

    storage_key TEXT
        NOT NULL
        UNIQUE,

    mime_type VARCHAR(100),

    size BIGINT
        NOT NULL,

    created_at TIMESTAMPTZ
        NOT NULL
        DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL
        DEFAULT NOW()
);


CREATE INDEX IF NOT EXISTS idx_documents_user_id
ON documents(user_id);


CREATE INDEX IF NOT EXISTS idx_documents_folder_id
ON documents(folder_id);


CREATE INDEX IF NOT EXISTS idx_folders_user_id
ON folders(user_id);


CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID
        NOT NULL
        REFERENCES users(id)
        ON DELETE CASCADE,

    token_hash TEXT
        NOT NULL
        UNIQUE,

    expires_at TIMESTAMPTZ
        NOT NULL,

    used BOOLEAN
        NOT NULL
        DEFAULT FALSE,

    created_at TIMESTAMPTZ
        NOT NULL
        DEFAULT NOW()
);


CREATE INDEX IF NOT EXISTS idx_reset_tokens_hash
ON password_reset_tokens(token_hash);


CREATE INDEX IF NOT EXISTS idx_reset_tokens_user
ON password_reset_tokens(user_id);