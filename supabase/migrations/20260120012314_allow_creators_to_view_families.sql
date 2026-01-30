/*
  # Allow Family Creators to View Their Families

  1. Problem
    - When creating a family, the INSERT succeeds but the SELECT fails
    - The SELECT policy only allows family members to view families
    - But the user isn't added to family_members until after the family is created
    - This causes a RLS violation when trying to return the newly created family

  2. Solution
    - Update the families SELECT policy to allow BOTH:
      - Users who are family members (existing behavior)
      - Users who created the family (new behavior)
    - This allows the creator to immediately see their family before being added to family_members

  3. Security
    - Still properly restricted: only creators and members can view families
    - No security degradation, just fixes the timing issue during creation
*/

-- Drop the existing SELECT policy
DROP POLICY IF EXISTS "Users can view families they belong to" ON families;

-- Recreate with support for both members and creators
CREATE POLICY "Users can view families they belong to or created"
  ON families
  FOR SELECT
  TO authenticated
  USING (
    -- Allow if user is the creator
    auth.uid() = created_by
    OR
    -- Allow if user is a family member
    id IN (SELECT get_user_family_ids(auth.uid()))
  );