-- Wasatch Gear Library seed data (IS 5770/6770 Midterm Exam, Fall 2026)
-- PostgreSQL. Run this AFTER TypeORM has created the gear, members, and checkouts tables
-- (start your app once with synchronize: true). Don't edit it.
-- Safe to run again: it empties the three tables and restarts their ids at 1.
-- Dates are relative to today, so there is always one overdue checkout and one due soon.

TRUNCATE TABLE checkouts, members, gear RESTART IDENTITY;

INSERT INTO gear (name, category, condition, daily_fee, description) VALUES
  ('Black Diamond Trail Trekking Poles', 'Hiking', 'Good', 3.00, 'Adjustable aluminum poles, 100-140 cm.'),
  ('REI Half Dome 2 Tent', 'Camping', 'Excellent', 12.00, 'Two-person, three-season backpacking tent.'),
  ('Kelty Cosmic 20 Sleeping Bag', 'Camping', 'Good', 6.00, 'Rated to 20 F. Washed after every return.'),
  ('Jetboil Flash Stove', 'Camping', 'Fair', 5.00, 'Fuel canister not included.'),
  ('Osprey Atmos 65 Backpack', 'Hiking', 'Excellent', 9.00, '65-liter pack with adjustable torso.'),
  ('MSR Lightning Ascent Snowshoes', 'Winter', 'Good', 8.00, '25-inch frames for deep Wasatch powder.'),
  ('Petzl Actik Headlamp', 'Hiking', 'Good', 2.00, '450 lumens, rechargeable.'),
  ('Perception Pescador 10 Kayak', 'Water', 'Fair', 25.00, 'Sit-on-top kayak. Paddle and PFD included.'),
  ('Rossignol Backcountry Skis', 'Winter', 'Excellent', 30.00, 'Touring skis with skins. Boots sold separately.'),
  ('Garmin inReach Mini 2', 'Safety', 'Excellent', 7.00, 'Satellite messenger with SOS.');

INSERT INTO members (first_name, last_name, email, joined_on) VALUES
  ('Diana', 'Prince', 'diana.prince@example.com', CURRENT_DATE - 400),
  ('Bruce', 'Banner', 'bruce.banner@example.com', CURRENT_DATE - 210),
  ('Peter', 'Parker', 'peter.parker@example.com', CURRENT_DATE - 95),
  ('Carol', 'Danvers', 'carol.danvers@example.com', CURRENT_DATE - 30),
  ('Miles', 'Morales', 'miles.morales@example.com', CURRENT_DATE - 7);

-- Checkouts look up their gear and member by name/email, so they don't depend on id order.
INSERT INTO checkouts (gear_id, member_id, checked_out_on, due_on, returned_on) VALUES
  ((SELECT id FROM gear WHERE name = 'REI Half Dome 2 Tent'), (SELECT id FROM members WHERE email = 'diana.prince@example.com'), CURRENT_DATE - 3, CURRENT_DATE + 2, NULL),
  ((SELECT id FROM gear WHERE name = 'MSR Lightning Ascent Snowshoes'), (SELECT id FROM members WHERE email = 'bruce.banner@example.com'), CURRENT_DATE - 10, CURRENT_DATE - 2, NULL),
  ((SELECT id FROM gear WHERE name = 'Osprey Atmos 65 Backpack'), (SELECT id FROM members WHERE email = 'peter.parker@example.com'), CURRENT_DATE - 1, CURRENT_DATE + 6, NULL),
  ((SELECT id FROM gear WHERE name = 'Black Diamond Trail Trekking Poles'), (SELECT id FROM members WHERE email = 'diana.prince@example.com'), CURRENT_DATE - 40, CURRENT_DATE - 35, CURRENT_DATE - 35);
