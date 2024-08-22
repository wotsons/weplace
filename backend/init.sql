CREATE DATABASE IF NOT EXISTS weplacedb;

USE weplacedb;

CREATE TABLE places (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_user VARCHAR(255) NOT NULL,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(50) NOT NULL,
    guests INT NOT NULL,
    rooms INT NOT NULL,
    bathrooms INT NOT NULL,
    garage BOOLEAN NOT NULL DEFAULT FALSE,
    value DECIMAL(10, 2) NOT NULL,
    description TEXT,
    gender_preference ENUM('any', 'male', 'female') DEFAULT 'any',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

SELECT * from places;

ALTER TABLE places
ADD COLUMN image_url VARCHAR(255);