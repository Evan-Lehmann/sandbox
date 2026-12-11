# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Google sign-in

New players register with email so Wagerly can collect their username and date of birth. Returning players can continue with Google when their Google email matches their verified Wagerly email. Supabase links those identities to the existing account.

1. Apply the Supabase migrations and configure `public.require_email_registration` as the **Before User Created** hook in **Authentication → Hooks**. Local Supabase loads the hook from `supabase/config.toml`. If the hosted project already has a hook, add this Google rule to the existing hook.
2. Enable the Google provider in **Authentication → Sign In / Providers** and enter the Google OAuth client ID and secret. In Google Cloud, add the callback URL listed in Supabase's Google provider settings as an authorized redirect URI.
3. In **Authentication → URL Configuration**, add the app's full `/sign-in` URL to **Redirect URLs**, such as `http://localhost:5173/sign-in` for Vite's default dev port. The app host must serve the Vite entry point at both `/sign-in` and `/sign-up`.

[Supabase Google provider setup](https://supabase.com/docs/guides/auth/social-login/auth-google)
