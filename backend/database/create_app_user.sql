-- Least-privilege MySQL account for the application (run once as an administrator).
-- Replace the password, then put the same values in DB_USERNAME / DB_PASSWORD in .env.
--
--   mysql -u root -p < database/create_app_user.sql

CREATE DATABASE IF NOT EXISTS raseel_travels CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'raseel_app'@'localhost' IDENTIFIED BY 'CHANGE_ME_to_a_long_random_password';

-- Data access plus what `php artisan migrate` needs on this one schema; no global or GRANT privileges.
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, DROP, REFERENCES, LOCK TABLES
    ON raseel_travels.* TO 'raseel_app'@'localhost';

FLUSH PRIVILEGES;
