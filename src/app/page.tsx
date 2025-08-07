// src/app/page.tsx
import type { Metadata } from "next";
import { Pool } from "pg";
import UsersClient from "./UserClient"; // client component

export const metadata: Metadata = {
  title: "Max Accounts – Postgres Demo",
  description: "Server Action querying Postgres and rendering results on button press.",
};

// ----- SERVER: Postgres pool (initialized once per server process) -----
const pool = new Pool({
  host: process.env.POSTGRES_HOST ?? "db-staging.maxbrowser.com.au",
  database: process.env.POSTGRES_DB ?? "maxdb",
  user: process.env.POSTGRES_USER ?? "postgres",
  password: process.env.POSTGRES_PASSWORD ?? "!databench2024$",
  // If your DB requires SSL, set POSTGRES_SSL=true in .env.local
  ssl: process.env.POSTGRES_SSL === "true" ? { rejectUnauthorized: false } : undefined,
});

// Types for row & action state
export type UsersRow = {
  id: number;
  email: string | null;
  username: string | null;
  free_data: number | null;
  prepaid_data: number | null;
  free_data_left: number | null;
  prepaid_data_left: number | null;
  recovery_email: string | null;
};

export type ActionState =
  | { ok: false; error: string }
  | { ok: true; rows: UsersRow[] };

// ----- SERVER ACTION -----
export async function getUsersAction(_: ActionState | undefined, __: FormData): Promise<ActionState> {
  "use server";
  try {
    const client = await pool.connect();
    try {
      const { rows } = await client.query<UsersRow>(`
        SELECT id, email, username, free_data, prepaid_data, free_data_left, prepaid_data_left, recovery_email
        FROM public.users;
      `);
      return { ok: true, rows };
    } finally {
      client.release();
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return { ok: false, error: msg };
  }
}

export default function Page() {
  return (
    <div className="min-h-screen p-8 grid place-items-center">
      <main className="w-full max-w-5xl space-y-6">
        <h1 className="text-2xl font-semibold">Postgres Query Demo</h1>
        <UsersClient action={getUsersAction} />
      </main>
    </div>
  );
}
