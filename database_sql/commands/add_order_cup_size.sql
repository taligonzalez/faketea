ALTER TABLE orders
    ADD COLUMN IF NOT EXISTS cup_size text;

UPDATE orders
SET cup_size = 'Medium'
WHERE cup_size IS NULL;

ALTER TABLE orders
    ALTER COLUMN cup_size SET DEFAULT 'Medium',
    ALTER COLUMN cup_size SET NOT NULL;
