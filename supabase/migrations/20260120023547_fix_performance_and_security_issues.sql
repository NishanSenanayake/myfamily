/*
  # Fix Performance and Security Issues

  1. Performance Improvements
    - Add missing indexes for foreign keys on:
      - check_ins.user_id
      - families.created_by
      - family_join_requests.family_id
      - family_members.user_id
    - Remove unused index: idx_family_join_requests_sender_id
    - Optimize all RLS policies to use (select auth.uid()) instead of auth.uid()
    - Fix function search_path to be immutable

  2. Security Improvements
    - Consolidate multiple permissive policies where appropriate
    - Ensure all policies are optimized for scale

  3. Changes
    - Drop and recreate all affected RLS policies with optimized queries
    - Add covering indexes for all foreign keys
    - Update function definitions
*/

-- Add missing indexes for foreign keys
CREATE INDEX IF NOT EXISTS idx_check_ins_user_id ON check_ins(user_id);
CREATE INDEX IF NOT EXISTS idx_families_created_by ON families(created_by);
CREATE INDEX IF NOT EXISTS idx_family_join_requests_family_id ON family_join_requests(family_id);
CREATE INDEX IF NOT EXISTS idx_family_members_user_id ON family_members(user_id);

-- Remove unused index
DROP INDEX IF EXISTS idx_family_join_requests_sender_id;

-- Fix function search_path for update_updated_at_column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

-- Optimize profiles table RLS policies
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can view family members profiles" ON profiles;
DROP POLICY IF EXISTS "Users can view senders of join requests" ON profiles;

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

-- Consolidated SELECT policy for profiles (combines own, family members, and request senders)
CREATE POLICY "Users can view profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    (select auth.uid()) = id
    OR EXISTS (
      SELECT 1
      FROM get_user_family_ids((select auth.uid())) user_families(family_id)
      WHERE is_family_member(user_families.family_id, profiles.id)
    )
    OR id IN (
      SELECT sender_id
      FROM family_join_requests
      WHERE recipient_email = get_current_user_email()
      AND status = 'pending'
    )
  );

-- Optimize families table RLS policies
DROP POLICY IF EXISTS "Users can create families" ON families;
DROP POLICY IF EXISTS "Family creators can update their families" ON families;
DROP POLICY IF EXISTS "Users can view families they belong to or created" ON families;
DROP POLICY IF EXISTS "Users can view families for their join requests" ON families;

CREATE POLICY "Users can create families"
  ON families FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = created_by);

CREATE POLICY "Family creators can update their families"
  ON families FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = created_by)
  WITH CHECK ((select auth.uid()) = created_by);

-- Consolidated SELECT policy for families (combines belong to, created, and join requests)
CREATE POLICY "Users can view families"
  ON families FOR SELECT
  TO authenticated
  USING (
    (select auth.uid()) = created_by
    OR id IN (SELECT get_user_family_ids((select auth.uid())))
    OR id IN (
      SELECT family_id
      FROM family_join_requests
      WHERE recipient_email = get_current_user_email()
      AND status = 'pending'
    )
  );

-- Optimize family_members table RLS policies
DROP POLICY IF EXISTS "Users can join families" ON family_members;
DROP POLICY IF EXISTS "Users can leave families" ON family_members;
DROP POLICY IF EXISTS "Users can view members of their families" ON family_members;

CREATE POLICY "Users can join families"
  ON family_members FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can leave families"
  ON family_members FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can view members of their families"
  ON family_members FOR SELECT
  TO authenticated
  USING (family_id IN (SELECT get_user_family_ids((select auth.uid()))));

-- Optimize check_ins table RLS policies
DROP POLICY IF EXISTS "Users can create their own check-ins" ON check_ins;
DROP POLICY IF EXISTS "Users can view check-ins from their family members" ON check_ins;

CREATE POLICY "Users can create their own check-ins"
  ON check_ins FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can view check-ins from their family members"
  ON check_ins FOR SELECT
  TO authenticated
  USING (family_id IN (SELECT get_user_family_ids((select auth.uid()))));

-- Optimize user_settings table RLS policies
DROP POLICY IF EXISTS "Users can insert own settings" ON user_settings;
DROP POLICY IF EXISTS "Users can update own settings" ON user_settings;
DROP POLICY IF EXISTS "Users can view own settings" ON user_settings;

CREATE POLICY "Users can insert own settings"
  ON user_settings FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own settings"
  ON user_settings FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can view own settings"
  ON user_settings FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- Optimize family_join_requests table RLS policies
DROP POLICY IF EXISTS "Family members can send join requests" ON family_join_requests;
DROP POLICY IF EXISTS "Users can view requests sent to their email" ON family_join_requests;
DROP POLICY IF EXISTS "Users can view requests they sent" ON family_join_requests;
DROP POLICY IF EXISTS "Users can update requests sent to their email" ON family_join_requests;

CREATE POLICY "Family members can send join requests"
  ON family_join_requests FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM family_members
      WHERE family_members.family_id = family_join_requests.family_id
      AND family_members.user_id = (select auth.uid())
    )
  );

-- Consolidated SELECT policy for family_join_requests (combines sent to email and sent by user)
CREATE POLICY "Users can view join requests"
  ON family_join_requests FOR SELECT
  TO authenticated
  USING (
    recipient_email = get_current_user_email()
    OR sender_id = (select auth.uid())
  );

CREATE POLICY "Users can update requests sent to their email"
  ON family_join_requests FOR UPDATE
  TO authenticated
  USING (recipient_email = get_current_user_email())
  WITH CHECK (recipient_email = get_current_user_email());

-- Optimize custom_avatars table RLS policies
DROP POLICY IF EXISTS "Users can insert own avatar" ON custom_avatars;
DROP POLICY IF EXISTS "Users can read own avatar" ON custom_avatars;
DROP POLICY IF EXISTS "Users can update own avatar" ON custom_avatars;
DROP POLICY IF EXISTS "Users can delete own avatar" ON custom_avatars;

CREATE POLICY "Users can insert own avatar"
  ON custom_avatars FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can read own avatar"
  ON custom_avatars FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own avatar"
  ON custom_avatars FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own avatar"
  ON custom_avatars FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);