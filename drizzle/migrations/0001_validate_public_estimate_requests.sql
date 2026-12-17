ALTER POLICY "Anyone can submit an estimate request"
ON public.estimate_requests
TO anon, authenticated
WITH CHECK (
  char_length(btrim(full_name)) BETWEEN 1 AND 120
  AND char_length(btrim(phone)) BETWEEN 7 AND 30
  AND char_length(btrim(email)) BETWEEN 3 AND 200
  AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  AND char_length(btrim(details)) BETWEEN 1 AND 3000
  AND service IN ('Deck Construction & Rebuilding', 'Fencing', 'Home Remodeling', 'Flooring', 'Roofing & Exterior Work', 'General Home Repairs', 'Other / Not sure')
  AND contact_method IN ('Phone', 'Email', 'Text')
);