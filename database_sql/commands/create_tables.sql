DROP TABLE IF EXISTS inv_edible;
DROP TABLE IF EXISTS inv_nonedible;
DROP TABLE IF EXISTS menu_drink;
DROP TABLE IF EXISTS menu_toppings;
DROP TABLE IF EXISTS join_menu_drink_and_inv_edible;
DROP TABLE IF EXISTS join_menu_topping_and_inv_edible;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS orders;

CREATE TABLE inv_edible(
    id_edible int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text,
    amount_servings int
);


CREATE TABLE inv_nonedible(
    id_nonedible int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text,
    amount int CHECK (amount >= 0)
);



CREATE TABLE menu_drinks(
    id_drink int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text,
    price numeric,
    hot_available boolean,
    is_non_caffeinated boolean,
    category text,
    image_url text
);

CREATE TABLE menu_toppings(
    id_topping int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text,
    price numeric,
    image_url text
);


CREATE TABLE join_menu_drinks_and_inv_edible(
    id_join_menu_drinks_and_inv_edible int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_drink int,
    id_edible int
);

CREATE TABLE join_menu_toppings_and_inv_edible(
    id_join_menu_toppings_and_inv_edible int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_topping int,
    id_edible int
);

CREATE TABLE employees(
    id_employee int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text,
    position text,
    phone_number text,
    current_pay_rate numeric,
    hours_worked_for_week int
    
);

CREATE TABLE orders(
    id_order int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    ticket_number int NOT NULL,
    status text,
    time_created_at timestamptz,
    total_spent numeric,
	id_employee int,
    tip numeric,
    id_drink int,
    id_toppings int[],
    ice_level int,
    sugar_level int,
    hot_chosen boolean,
    cup_size text NOT NULL DEFAULT 'Medium'
);

CREATE TABLE rewards_options(
    id_reward int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text,
    description text,
    point_cost int,
    type text,
    total_discount numeric,
    id_drinks int[]
);

CREATE TABLE rewards_profiles(
    id_profile int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    phone_number text,
    reward_points int
);

CREATE TABLE translation_drinks(
    id_drink int,
    lang text,
    name text
);

CREATE TABLE translation_headings(
    heading_key text,
    lang text,
    name text
);

CREATE TABLE translation_toppings(
    id_topping int,
    lang text,
    name text
);

CREATE INDEX idx_orders_time_id  ON orders (time_created_at, id_order);
CREATE INDEX idx_orders_total_id ON orders (total_spent, id_order);

\copy employees from '../csv_data/employees.csv' CSV HEADER
\copy inv_edible from '../csv_data/inv_edible.csv' CSV HEADER
\copy inv_nonedible from '../csv_data/inv_nonedible.csv' CSV HEADER
\copy join_menu_drinks_and_inv_edible from '../csv_data/join_menu_drinks_and_inv_edible.csv' CSV HEADER
\copy join_menu_toppings_and_inv_edible from '../csv_data/join_menu_toppings_and_inv_edible.csv' CSV HEADER
\copy menu_drinks from '../csv_data/menu_drinks.csv' CSV HEADER
\copy menu_toppings from '../csv_data/menu_toppings.csv' CSV HEADER
\copy orders (id_order, ticket_number, status, time_created_at, total_spent, id_employee, tip, id_drink, id_toppings, ice_level, sugar_level, hot_chosen) from '../csv_data/orders.csv' CSV HEADER
\copy rewards_options from '../csv_data/rewards_options.csv' CSV HEADER
\copy rewards_profiles from '../csv_data/rewards_profiles.csv' CSV HEADER
\copy translation_drinks from '../csv_data/translation_drinks.csv' CSV HEADER
\copy translation_headings from '../csv_data/translation_headings.csv' CSV HEADER
\copy translation_toppings from '../csv_data/translation_toppings.csv' CSV HEADER