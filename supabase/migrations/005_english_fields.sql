-- Add English columns to categories
ALTER TABLE public.categories ADD COLUMN name_en TEXT;

-- Update existing categories with a placeholder (optional)
UPDATE public.categories SET name_en = name WHERE name_en IS NULL;

-- Add English columns to products
ALTER TABLE public.products ADD COLUMN name_en TEXT;
ALTER TABLE public.products ADD COLUMN description_en TEXT;
ALTER TABLE public.products ADD COLUMN ingredients_en TEXT;
ALTER TABLE public.products ADD COLUMN usage_instructions_en TEXT;
ALTER TABLE public.products ADD COLUMN benefits_en TEXT;

-- Update existing products with a placeholder
UPDATE public.products SET name_en = name WHERE name_en IS NULL;
UPDATE public.products SET description_en = description WHERE description_en IS NULL;
UPDATE public.products SET ingredients_en = ingredients WHERE ingredients_en IS NULL;
UPDATE public.products SET usage_instructions_en = usage_instructions WHERE usage_instructions_en IS NULL;
UPDATE public.products SET benefits_en = benefits WHERE benefits_en IS NULL;

-- Make name_en NOT NULL if required, but usually we leave it nullable until fully translated
