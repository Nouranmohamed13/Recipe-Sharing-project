-- Recipe Sharing database (MySQL / XAMPP)
-- Import this file in phpMyAdmin (Import tab) or run:  mysql -u root < database/schema.sql

DROP DATABASE IF EXISTS recipe_sharing;
CREATE DATABASE recipe_sharing CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE recipe_sharing;

-- ===== DEMIANA: categories table (original lines 8-11) =====

CREATE TABLE recipes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  time_minutes INT NOT NULL,
  servings INT NOT NULL,
  image_url VARCHAR(255) NOT NULL DEFAULT 'images/placeholder.svg',
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE ingredients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);

-- many-to-many link between recipes and ingredients ("amount" is written for the recipe's own servings, e.g. '200 g')
CREATE TABLE recipe_ingredients (
  recipe_id INT NOT NULL,
  ingredient_id INT NOT NULL,
  amount VARCHAR(50) NOT NULL,
  PRIMARY KEY (recipe_id, ingredient_id),
  FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
  FOREIGN KEY (ingredient_id) REFERENCES ingredients(id) ON DELETE CASCADE
);

-- ===== DEMIANA: reviews + messages tables (original lines 38-56) =====

-- ===== DEMIANA: categories sample data (original lines 58-64) =====

-- ===== ATEF: recipes/ingredients/recipe_ingredients sample data (original lines 66-162) =====

-- ===== DEMIANA: reviews + messages sample data (original lines 163-183) =====
