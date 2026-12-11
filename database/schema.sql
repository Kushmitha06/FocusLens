
CREATE DATABASE IF NOT EXISTS focuslens
CHARACTER SET utf8mb4;

USE focuslens;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS study_sessions (
    id CHAR(36) NOT NULL,
    user_id INT NOT NULL,
    subject VARCHAR(100) NOT NULL,
    topic VARCHAR(100),
    planned_minutes INT NOT NULL,
    started_at_ms BIGINT NOT NULL,
    ended_at_ms BIGINT NOT NULL,
    focus_ms BIGINT NOT NULL,
    distraction_ms BIGINT NOT NULL,
    total_ms BIGINT NOT NULL,
    focus_score DECIMAL(5,1),

    PRIMARY KEY (user_id, id),

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS distractions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    session_id CHAR(36) NOT NULL,
    category VARCHAR(50) NOT NULL,
    started_at_ms BIGINT NOT NULL,
    duration_ms BIGINT NOT NULL,

    FOREIGN KEY (user_id, session_id)
        REFERENCES study_sessions(user_id, id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS weekly_goals (
    user_id INT PRIMARY KEY,
    target_hours INT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

SHOW TABLES;
