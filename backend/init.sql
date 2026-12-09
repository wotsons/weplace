CREATE DATABASE IF NOT EXISTS weplacedb;

USE weplacedb;

CREATE TABLE places (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_user VARCHAR(255) NOT NULL,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(50) NOT NULL,
    image_url VARCHAR(255),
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


INSERT INTO places (id_user, address, city, state, image_url, guests, rooms, bathrooms, garage, value, description, gender_preference, created_at, updated_at) VALUES
('user_3', 'Rua 179, Bairro 40', 'São Paulo', 'CE', NULL, 5, 1, 3, TRUE, 729.27, 'Descrição do imóvel 1.', 'any', '2025-01-17 21:39:43', '2025-02-16 21:39:43'),
('user_10', 'Rua 14, Bairro 9', 'Belo Horizonte', 'SP', NULL, 9, 4, 2, TRUE, 273.1, 'Descrição do imóvel 2.', 'male', '2025-02-21 21:39:43', '2025-03-08 21:39:43'),
('user_6', 'Rua 175, Bairro 41', 'Recife', 'RJ', NULL, 2, 1, 1, TRUE, 1363.79, 'Descrição do imóvel 3.', 'female', '2025-01-05 21:39:43', '2025-01-21 21:39:43'),
('user_8', 'Rua 106, Bairro 23', 'Salvador', 'PR', NULL, 8, 4, 1, FALSE, 1705.76, 'Descrição do imóvel 4.', 'male', '2024-07-25 21:39:43', '2024-08-03 21:39:43'),
('user_9', 'Rua 101, Bairro 25', 'São Paulo', 'BA', NULL, 2, 2, 2, TRUE, 1451.86, 'Descrição do imóvel 5.', 'female', '2024-05-26 21:39:43', '2024-06-13 21:39:43'),
('user_8', 'Rua 19, Bairro 17', 'São Paulo', 'DF', NULL, 3, 1, 1, FALSE, 1230.44, 'Descrição do imóvel 6.', 'any', '2025-01-06 21:39:43', '2025-01-20 21:39:43'),
('user_8', 'Rua 192, Bairro 26', 'Brasília', 'CE', NULL, 5, 5, 3, TRUE, 840.66, 'Descrição do imóvel 7.', 'male', '2025-01-22 21:39:43', '2025-02-21 21:39:43'),
('user_1', 'Rua 47, Bairro 48', 'Recife', 'MG', NULL, 8, 2, 2, FALSE, 308.72, 'Descrição do imóvel 8.', 'any', '2024-04-08 21:39:43', '2024-05-03 21:39:43'),
('user_7', 'Rua 27, Bairro 43', 'Recife', 'SP', NULL, 7, 5, 1, TRUE, 1836.54, 'Descrição do imóvel 9.', 'male', '2025-02-23 21:39:43', '2025-03-11 21:39:43'),
('user_4', 'Rua 158, Bairro 26', 'Salvador', 'SP', NULL, 6, 1, 1, TRUE, 601.37, 'Descrição do imóvel 10.', 'male', '2024-06-02 21:39:43', '2024-06-23 21:39:43'),
('user_10', 'Rua 138, Bairro 38', 'Rio de Janeiro', 'CE', NULL, 10, 4, 3, TRUE, 302.62, 'Descrição do imóvel 11.', 'any', '2024-06-15 21:39:43', '2024-07-08 21:39:43'),
('user_4', 'Rua 76, Bairro 32', 'Rio de Janeiro', 'BA', NULL, 8, 4, 2, FALSE, 527.77, 'Descrição do imóvel 12.', 'any', '2024-09-04 21:39:43', '2024-10-01 21:39:43'),
('user_2', 'Rua 192, Bairro 21', 'Brasília', 'CE', NULL, 5, 3, 1, FALSE, 228.57, 'Descrição do imóvel 13.', 'female', '2024-03-28 21:39:43', '2024-04-01 21:39:43'),
('user_4', 'Rua 118, Bairro 39', 'Belo Horizonte', 'BA', NULL, 5, 5, 1, TRUE, 1788.09, 'Descrição do imóvel 14.', 'any', '2024-12-12 21:39:43', '2025-01-09 21:39:43'),
('user_2', 'Rua 191, Bairro 13', 'Belo Horizonte', 'CE', NULL, 3, 3, 2, TRUE, 1868.06, 'Descrição do imóvel 15.', 'any', '2024-09-07 21:39:43', '2024-10-04 21:39:43'),
('user_7', 'Rua 34, Bairro 19', 'Fortaleza', 'SP', NULL, 2, 1, 3, FALSE, 1439.83, 'Descrição do imóvel 16.', 'any', '2024-04-25 21:39:43', '2024-04-26 21:39:43'),
('user_2', 'Rua 152, Bairro 16', 'Curitiba', 'BA', NULL, 9, 1, 1, FALSE, 766.02, 'Descrição do imóvel 17.', 'any', '2024-08-06 21:39:43', '2024-08-30 21:39:43'),
('user_7', 'Rua 108, Bairro 36', 'São Paulo', 'DF', NULL, 4, 3, 1, FALSE, 1143.83, 'Descrição do imóvel 18.', 'any', '2024-11-08 21:39:43', '2024-11-18 21:39:43'),
('user_2', 'Rua 65, Bairro 17', 'Brasília', 'SP', NULL, 8, 4, 3, FALSE, 1941.00, 'Descrição do imóvel 19.', 'male', '2024-09-07 21:39:43', '2024-09-18 21:39:43'),
('user_3', 'Rua 147, Bairro 39', 'Recife', 'MG', NULL, 8, 3, 1, TRUE, 138.15, 'Descrição do imóvel 20.', 'any', '2024-11-24 21:39:43', '2024-12-19 21:39:43'),
('user_3', 'Rua 68, Bairro 17', 'Curitiba', 'CE', NULL, 3, 4, 3, FALSE, 1856.20, 'Descrição do imóvel 21.', 'female', '2024-04-10 21:39:43', '2024-04-26 21:39:43'),
('user_7', 'Rua 181, Bairro 21', 'Brasília', 'CE', NULL, 9, 3, 2, FALSE, 254.42, 'Descrição do imóvel 22.', 'male', '2024-05-04 21:39:43', '2024-05-08 21:39:43'),
('user_4', 'Rua 104, Bairro 7', 'Belo Horizonte', 'SP', NULL, 10, 4, 1, FALSE, 1342.51, 'Descrição do imóvel 23.', 'male', '2024-11-06 21:39:43', '2024-11-10 21:39:43'),
('user_5', 'Rua 162, Bairro 34', 'Salvador', 'PR', NULL, 4, 1, 3, TRUE, 1944.03, 'Descrição do imóvel 24.', 'male', '2024-05-11 21:39:43', '2024-05-17 21:39:43');
