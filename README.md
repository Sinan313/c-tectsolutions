# C-Tech Solutions

An online learning platform: technology courses plus Islamic and general study resources.
Plain HTML, CSS and JavaScript, with an optional Supabase backend. Accounts and messages need the Supabase setup below.

## Run locally

    npm run dev    # http://localhost:3000
    npm test

With `js/config.js` left empty the site runs in **demo mode**: accounts and enrollments stay in your browser, passwords are not stored or checked, and contact messages are not sent.

## Connect the backend (Supabase)

1. Create a project at supabase.com.
2. In **SQL Editor**, run `supabase/schema.sql`, then `supabase/lms.sql`.
3. In **Authentication > URL Configuration**, set the Site URL to the address where the site is published.
4. In **Project Settings > API Keys**, copy the project URL and the **publishable** key into `js/config.js`.

Signup, login, enrollments and the contact form now use the database. Messages appear in the `messages` table.
The contact form accepts anonymous messages, so add CAPTCHA or rate limiting before wider use.

## Test payments (Razorpay, optional)

Only test keys (`rzp_test_...`) are accepted.

    npx supabase login
    npx supabase link --project-ref YOUR_PROJECT_REF
    npx supabase secrets set RAZORPAY_KEY_ID=rzp_test_xxx RAZORPAY_KEY_SECRET=xxx
    npx supabase functions deploy checkout

Then set `payments: true` in `js/config.js`.
Prices are in USD. Razorpay needs international payments enabled for that; if orders fail, set the `CURRENCY` secret and update the prices to match.

## Deploy

GitHub: **Settings > Pages > Deploy from a branch > main**.

## Learning area

Signed-in users get a dashboard, lessons, quizzes and progress tracking. Lessons and quizzes are in `js/lessons.js`.
Lesson text and quiz answers are public files, and access is checked in the browser only, so do not put paid-only material there.

## Editing content

Courses, plans and resources are in `js/data.js`. If you add a course or change a price, update the database tables too.

## License

MIT, see `LICENSE`.
