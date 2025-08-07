// this is a server component

import type { Metadata } from "next";
import { Pool } from "pg";
import UsersClient from "./UserClient";

export const metadata: Metadata = {
  title: "Max Accounts – Postgres Demo",
  description: "Query Postgres with Next.js Server Actions.",
};

// ----- SERVER: Postgres pool -----
const pool = new Pool({
  host: process.env.POSTGRES_HOST ?? "db-staging.maxbrowser.com.au",
  database: process.env.POSTGRES_DB ?? "maxdb",
  user: process.env.POSTGRES_USER ?? "postgres",
  password: process.env.POSTGRES_PASSWORD ?? "!databench2024$",
  ssl: process.env.POSTGRES_SSL === "true" ? { rejectUnauthorized: false } : undefined,
});

// ----- TYPES -----
export type UserRow = {
  id: number;
  email: string | null;
  username: string | null;
  free_data: number | null;
  prepaid_data: number | null;
  free_data_left: number | null;
  prepaid_data_left: number | null;
  recovery_email: string | null;
};

export type ServerRow = {
  id: number;
  ipv4: string | null;
  last_ping: string | Date | null;
  node_type: string | null;
  latitude: number | null;
  longitude: number | null;
};

export type ActionState<T> =
  | { ok: false; error: string }
  | { ok: true; rows: T[] };

// ----- SERVER ACTIONS -----
export async function getUsersAction(
  _prev: ActionState<UserRow> | undefined,
  _fd: FormData
): Promise<ActionState<UserRow>> {
  "use server";
  try {
    const client = await pool.connect();
    try {
      const { rows } = await client.query<UserRow>(`
        SELECT id, email, username, free_data, prepaid_data, free_data_left, prepaid_data_left, recovery_email
        FROM public.users;
      `);
      return { ok: true, rows };
    } finally {
      client.release();
    }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Unknown error" };
  }
}

export async function getServersAction(
  _prev: ActionState<ServerRow> | undefined,
  _fd: FormData
): Promise<ActionState<ServerRow>> {
  "use server";
  try {
    const client = await pool.connect();
    try {
      const { rows } = await client.query<ServerRow>(`
        SELECT id, ipv4, last_ping, node_type, latitude, longitude
        FROM public.vpn_servers;
      `);
      return { ok: true, rows };
    } finally {
      client.release();
    }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Unknown error" };
  }
}

export default function Page() {
  return (
    <div className="min-h-screen p-8 grid place-items-center">
      <main className="w-full max-w-5xl space-y-6">
        <h1 className="text-2xl font-semibold">Postgres Query Demo</h1>
        <UsersClient usersAction={getUsersAction} serversAction={getServersAction} />
      </main>
    </div>
  );
}
