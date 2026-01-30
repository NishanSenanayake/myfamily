/*
  # Fix RLS Circular Dependency

  1. Changes
    - Create a security definer function to check family membership without triggering RLS
    - Update all RLS policies to use this function instead of directly querying family_members
    - This prevents infinite recursion in the family_members SELECT policy

  2. Security
    - The function uses SECURITY DEFINER to bypass RLS, but only returns boolean
    - This is safe because it only checks membership, not exposing actual data
    - All policies still properly restrict access based on family membership
*/

-- Drop existing policies that cause circular dependency
DROP POLICY IF EXISTS "Users can view members of their families" ON family_members;
DROP POLICY IF EXISTS "Users can view families they belong to" ON families;
DROP POLICY IF EXISTS "Users can view check-ins from their family members" ON check_ins;
DROP POLICY IF EXISTS "Users can view family members profiles" ON profiles;

-- Create a security definer function to check family membership
CREATE OR REPLACE FUNCTION public.is_family_member(family_id_param uuid, user_id_param uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM family_members
    WHERE family_id = family_id_param
    AND user_id = user_id_param
  );
END;
$$;

-- Create a function to get user's family IDs
CREATE OR REPLACE FUNCTION public.get_user_family_ids(user_id_param uuid)
RETURNS TABLE(family_id uuid)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT fm.family_id
  FROM family_members fm
  WHERE fm.user_id = user_id_param;
END;
$$;

-- Recreate policies using the security definer functions

-- Family members policies
CREATE POLICY "Users can view members of their families"
  ON family_members
  FOR SELECT
  TO authenticated
  USING (
    family_id IN (SELECT get_user_family_ids(auth.uid()))
  );

-- Families policies  
CREATE POLICY "Users can view families they belong to"
  ON families
  FOR SELECT
  TO authenticated
  USING (
    id IN (SELECT get_user_family_ids(auth.uid()))
  );

-- Check-ins policies
CREATE POLICY "Users can view check-ins from their family members"
  ON check_ins
  FOR SELECT
  TO authenticated
  USING (
    family_id IN (SELECT get_user_family_ids(auth.uid()))
  );

-- Profiles policies
CREATE POLICY "Users can view family members profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM get_user_family_ids(auth.uid()) user_families
      WHERE is_family_member(user_families.family_id, profiles.id)
    )
  );