// src/app/UsersClient.tsx
// This is run on the client side
"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import type { ActionState, ServerRow, UserRow } from "./page";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded border px-4 py-2 text-sm font-medium transition-opacity disabled:opacity-50"
    >
      {pending ? "Loading…" : label}
    </button>
  );
}

export default function UsersClient({
  usersAction,
  serversAction,
}: {
  usersAction: (s: ActionState<UserRow> | undefined, f: FormData) => Promise<ActionState<UserRow>>;
  serversAction: (s: ActionState<ServerRow> | undefined, f: FormData) => Promise<ActionState<ServerRow>>;
}) {
  const [view, setView] = useState<"none" | "users" | "servers">("none");

  // Two independent server actions
  const [usersState, usersFormAction] = useActionState(usersAction, undefined as unknown as ActionState<UserRow>);
  const [serversState, serversFormAction] = useActionState(serversAction, undefined as unknown as ActionState<ServerRow>);

  // Track which result we're expecting to render next
  const expectRef = useRef<"users" | "servers" | null>(null);

  // Clear output immediately on button click
  const runUsers = () => {
    setView("none");
    expectRef.current = "users";
  };
  const runServers = () => {
    setView("none");
    expectRef.current = "servers";
  };
  const clearAll = () => {
    setView("none");
    expectRef.current = null;
  };

  // When a server action completes, show its table
  useEffect(() => {
    if (expectRef.current === "users" && usersState) setView("users");
  }, [usersState]);

  useEffect(() => {
    if (expectRef.current === "servers" && serversState) setView("servers");
  }, [serversState]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        {/* USERS */}
        <form action={usersFormAction} onSubmit={runUsers}>
          <SubmitButton label="Load users" />
        </form>

        {/* SERVERS */}
        <form action={serversFormAction} onSubmit={runServers}>
          <SubmitButton label="Load servers" />
        </form>

        {/* CLEAR */}
        <button
          type="button"
          onClick={clearAll}
          className="rounded border px-4 py-2 text-sm font-medium transition-opacity"
        >
          Clear
        </button>
      </div>

      {/* ERRORS */}
      {view === "users" && usersState?.ok === false && (
        <ErrorBox msg={usersState.error} />
      )}
      {view === "servers" && serversState?.ok === false && (
        <ErrorBox msg={serversState.error} />
      )}

      {/* TABLES */}
      {view === "users" && usersState?.ok === true && <UsersTable rows={usersState.rows} />}
      {view === "servers" && serversState?.ok === true && <ServersTable rows={serversState.rows} />}
    </div>
  );
}

function ErrorBox({ msg }: { msg: string }) {
  return (
    <div className="text-red-600 text-sm border border-red-600/30 bg-red-50/50 rounded p-3">
      <strong>Error:</strong> {msg}
    </div>
  );
}

function UsersTable({ rows }: { rows: UserRow[] }) {
  return (
    <div className="w-full overflow-auto">
      <table className="w-full text-left text-sm border-collapse">
        <thead>
          <tr className="border-b">
            <Th>ID</Th>
            <Th>Email</Th>
            <Th>Username</Th>
            <Th>Free Data</Th>
            <Th>Prepaid Data</Th>
            <Th>Free Left</Th>
            <Th>Prepaid Left</Th>
            <Th>Recovery Email</Th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b hover:bg-black/5 dark:hover:bg-white/5">
              <Td>{r.id}</Td>
              <Td>{r.email ?? ""}</Td>
              <Td>{r.username ?? ""}</Td>
              <Td>{r.free_data ?? ""}</Td>
              <Td>{r.prepaid_data ?? ""}</Td>
              <Td>{r.free_data_left ?? ""}</Td>
              <Td>{r.prepaid_data_left ?? ""}</Td>
              <Td>{r.recovery_email ?? ""}</Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ServersTable({ rows }: { rows: ServerRow[] }) {
  return (
    <div className="w-full overflow-auto">
      <table className="w-full text-left text-sm border-collapse">
        <thead>
          <tr className="border-b">
            <Th>ID</Th>
            <Th>IPv4</Th>
            <Th>Last Ping</Th>
            <Th>Node Type</Th>
            <Th>Latitude</Th>
            <Th>Longitude</Th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b hover:bg-black/5 dark:hover:bg-white/5">
              <Td>{r.id}</Td>
              <Td>{r.ipv4 ?? ""}</Td>
              <Td>{formatTs(r.last_ping)}</Td>
              <Td>{r.node_type ?? ""}</Td>
              <Td>{r.latitude ?? ""}</Td>
              <Td>{r.longitude ?? ""}</Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="py-2 pr-3">{children}</th>;
}
function Td({ children }: { children: React.ReactNode }) {
  return <td className="py-2 pr-3">{children}</td>;
}

function formatTs(v: string | Date | null) {
  if (!v) return "";
  const d = typeof v === "string" ? new Date(v) : v;
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleString();
}
