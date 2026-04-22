-- ============================================================
-- Court of Appeal ITSM - Seed Script
-- Run AFTER schema.sql
-- ============================================================
--
-- STEP 1: Create the three demo accounts in Supabase Auth
--         Go to: Authentication > Users > Add User
--         Create these three users:
--           admin@court.gov.ng      / password123
--           itstaff@court.gov.ng    / password123
--           staff@court.gov.ng      / password123
--
-- STEP 2: The trigger (handle_new_user) will auto-create profiles.
--         Then run the UPDATE below to set the correct roles.
--
-- STEP 3: Run this script in the Supabase SQL Editor:

UPDATE public.users SET role = 'admin'      WHERE email = 'admin@court.gov.ng';
UPDATE public.users SET role = 'it_staff'   WHERE email = 'itstaff@court.gov.ng';
UPDATE public.users SET role = 'court_staff' WHERE email = 'staff@court.gov.ng';

-- Also set proper display names
UPDATE public.users SET name = 'Administrator'       WHERE email = 'admin@court.gov.ng';
UPDATE public.users SET name = 'IT Officer Bolaji'   WHERE email = 'itstaff@court.gov.ng';
UPDATE public.users SET name = 'Clerk Emeka Obi'     WHERE email = 'staff@court.gov.ng';

-- ============================================================
-- OPTIONAL: Seed sample tickets (run after user setup above)
-- ============================================================

-- Uncomment and replace UUIDs with real ones from your users table:
/*
DO $$
DECLARE
  admin_id UUID;
  it_id    UUID;
  staff_id UUID;
BEGIN
  SELECT id INTO admin_id FROM public.users WHERE email = 'admin@court.gov.ng';
  SELECT id INTO it_id    FROM public.users WHERE email = 'itstaff@court.gov.ng';
  SELECT id INTO staff_id FROM public.users WHERE email = 'staff@court.gov.ng';

  INSERT INTO public.tickets (title, description, service_category, priority, status, created_by, assigned_to)
  VALUES
    (
      'Cannot login to Case Management System',
      'Getting "invalid credentials" error when trying to log into the CMS portal. This started after the weekend. My password has not changed.',
      'Case Management System', 'High', 'In Progress', staff_id, it_id
    ),
    (
      'Printer on 3rd floor not responding',
      'The HP LaserJet on the 3rd floor registry has been offline since Monday morning. Multiple staff are affected.',
      'Printing & Scanning', 'Medium', 'Open', staff_id, NULL
    ),
    (
      'Slow internet connection in courtroom 2',
      'Internet is extremely slow in Courtroom 2. It is affecting our ability to access online legal databases during proceedings.',
      'Network & Internet', 'High', 'Open', staff_id, it_id
    ),
    (
      'Request for new user account',
      'New staff member joining next week needs an account created for the court systems. Name: Adaobi Nwosu, Department: Registry.',
      'Account & Access', 'Low', 'Resolved', staff_id, it_id
    ),
    (
      'Laptop screen flickering',
      'My laptop screen has been flickering intermittently for the past two days. Model: Dell Latitude 5420.',
      'Computer Support', 'Medium', 'Closed', staff_id, it_id
    );
END $$;
*/
