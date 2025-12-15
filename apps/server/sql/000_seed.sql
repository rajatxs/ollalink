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
