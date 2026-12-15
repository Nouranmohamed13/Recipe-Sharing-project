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

INSERT INTO recipes (category_id, title, time_minutes, servings, image_url) VALUES
  (1, 'Fluffy Pancakes', 25, 4, 'images/recipes/pancakes.jpg'),
  (1, 'Shakshuka', 30, 3, 'images/recipes/shakshuka.jpg'),
  (2, 'Chicken Rice Bowl', 45, 4, 'images/recipes/chicken-rice.jpg'),
  (2, 'Spaghetti Bolognese', 50, 4, 'images/recipes/spaghetti.jpg'),
  (2, 'Koshari', 60, 6, 'images/recipes/koshari.jpg'),
  (3, 'Chocolate Brownies', 40, 8, 'images/recipes/brownies.jpg'),
  (3, 'Basbousa', 45, 10, 'images/recipes/basbousa.jpg'),
  (4, 'Greek Salad', 15, 2, 'images/recipes/greek-salad.jpg'),
  (4, 'Tabbouleh', 20, 4, 'images/recipes/tabbouleh.jpg'),
  (5, 'Fresh Lemonade', 10, 4, 'images/recipes/lemonade.jpg');

INSERT INTO ingredients (name) VALUES
  ('Flour'),
  ('Milk'),
  ('Eggs'),
  ('Sugar'),
  ('Butter'),
  ('Baking powder'),
  ('Tomatoes'),
  ('Onion'),
  ('Garlic'),
  ('Olive oil'),
  ('Salt'),
  ('Chicken breast'),
  ('Rice'),
  ('Spaghetti'),
  ('Beef mince'),
  ('Chocolate'),
  ('Semolina'),
  ('Cucumber'),
  ('Feta cheese'),
  ('Parsley'),
  ('Lemon'),
  ('Water'),
  ('Mint'),
  ('Cinnamon'),
  ('Honey');

INSERT INTO recipe_ingredients (recipe_id, ingredient_id, amount) VALUES
  (1, 1, '200 g'),
  (1, 2, '300 ml'),
  (1, 3, '2'),
  (1, 4, '2 tbsp'),
  (1, 5, '30 g'),
  (1, 6, '2 tsp'),
  (2, 3, '6'),
  (2, 7, '6'),
  (2, 8, '1'),
  (2, 9, '3 cloves'),
  (2, 10, '3 tbsp'),
  (2, 11, '1 tsp'),
  (3, 12, '500 g'),
  (3, 13, '2 cups'),
  (3, 8, '1'),
  (3, 9, '4 cloves'),
  (3, 10, '2 tbsp'),
  (3, 11, '2 tsp'),
  (4, 14, '400 g'),
  (4, 15, '500 g'),
  (4, 7, '5'),
  (4, 8, '1'),
  (4, 9, '3 cloves'),
  (4, 10, '2 tbsp'),
  (5, 13, '2 cups'),
  (5, 14, '200 g'),
  (5, 7, '6'),
  (5, 8, '3'),
  (5, 9, '5 cloves'),
  (5, 11, '2 tsp'),
  (6, 1, '150 g'),
  (6, 4, '200 g'),
  (6, 5, '150 g'),
  (6, 3, '3'),
  (6, 16, '200 g'),
  (7, 17, '2 cups'),
  (7, 4, '1 cup'),
  (7, 5, '100 g'),
  (7, 2, '1 cup'),
  (7, 6, '1 tsp'),
  (8, 7, '3'),
  (8, 18, '2'),
  (8, 8, '1'),
  (8, 10, '3 tbsp'),
  (8, 19, '100 g'),
  (8, 11, '1 tsp'),
  (9, 20, '3 bunches'),
  (9, 7, '3'),
  (9, 8, '1'),
  (9, 21, '2'),
  (9, 10, '4 tbsp'),
  (9, 11, '1 tsp'),
  (10, 21, '6'),
  (10, 4, '100 g'),
  (10, 22, '1000 ml'),
  (10, 23, '10 leaves');

-- ===== DEMIANA: reviews + messages sample data (original lines 163-183) =====
