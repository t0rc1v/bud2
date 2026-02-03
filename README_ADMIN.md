# Admin Panel Setup Guide

## 1. Install Dependencies

```bash
pnpm install
```

## 2. Set Up the Database

```bash
pnpm drizzle-kit push
```

## 3. Configure Clerk Authentication

1. Sign up at [clerk.com](https://clerk.com)
2. Create a new application in the Clerk dashboard
3. Copy the **Publishable Key** and **Secret Key** to your `.env.local` file
4. Configure user roles in Clerk:
   - In the Clerk dashboard, go to **Users**
   - Select a user and click **Edit User**
   - Add metadata: `{ "role": "admin" }`
   - Only users with `role: "admin"` can access the admin panel

## 4. Run the Development Server

```bash
pnpm dev
```

## 5. Access the Admin Panel

- Admin panel: [http://localhost:3000/admin](http://localhost:3000/admin)
- You will be redirected to sign in if not authenticated

## 6. API Routes

Admin API endpoints are available at:
- `/api/admin/*`

These routes require authentication and admin role authorization.
