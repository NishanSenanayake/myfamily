/*
  # Add Invite Code Lookup Function

  1. Problem
    - RLS policies prevent users from looking up families by invite code
    - Users need to find a family before they can join it
    
  2. Solution
    - Create a secure function that returns only the family ID for a valid invite code
    - Function runs with SECURITY DEFINER to bypass RLS
    - Only returns minimal data (just the ID) to maintain security
    
  3. Security
    - Function only returns family ID, no sensitive data
    - Requires exact invite code match
    - Invite codes are meant to be shared, so this is safe
*/

CREATE OR REPLACE FUNCTION lookup_family_by_invite_code(code text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  family_uuid uuid;
BEGIN
  SELECT id INTO family_uuid
  FROM families
  WHERE invite_code = UPPER(code)
  LIMIT 1;
  
  RETURN family_uuid;
END;
$$;
