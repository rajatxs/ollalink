-- Seed models for testing
INSERT INTO ollalink_models 
(id, name, family, size) VALUES 
('llama3.2:3b', 'Llama 3.2', 'llama', 3.00), 
('gemma3:4.3b', 'Gemma 3', 'gemma3', 4.30);

-- Sample users for testing
INSERT INTO ollalink_users 
(id, email, first_name, last_name) VALUES 
('user_001', 'john.doe@example.com', 'John', 'Doe'),
('user_002', 'jane.smith@example.com', 'Jane', 'Smith'),
('user_003', 'bob.wilson@example.com', 'Bob', 'Wilson'),
('user_004', 'alice.brown@example.com', 'Alice', 'Brown'),
('user_005', 'charlie.johnson@example.com', 'Charlie', 'Johnson');

-- Sample chats
INSERT INTO ollalink_chats 
(id, name, is_pinned, is_public, user_id) VALUES 
('00000000-0000-0000-0000-000000000001', 'General Discussion', false, false, 'user_001'),
('00000000-0000-0000-0000-000000000002', 'Project Ideas', true, true, 'user_002'),
('00000000-0000-0000-0000-000000000003', 'Random Thoughts', false, false, 'user_003'),
('00000000-0000-0000-0000-000000000004', 'Work Notes', false, false, 'user_004'),
('00000000-0000-0000-0000-000000000005', 'Personal Thoughts', false, false, 'user_005');

-- Keep updated_at in sync automatically
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updated_at" = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';
