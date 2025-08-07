// src/app/UsersClient.tsx
// This is run on the client side
"use client";

import { useFormState, useFormStatus } from "react-dom";
import type { ActionState, UsersRow } from "./page";
import { useActionState } from "react";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded border px-4 py-2 text-sm font-medium transition-opacity disabled:opacity-50"
    >
      {pending ? "Loading…" : "Load users"}
    </button>
  );
}

export default function UsersClient({
  action,
}: {
  action: (state: ActionState | undefined, formData: FormData) => Promise<ActionState>;
}) {
  const [state, formAction] = useActionState(action, undefined as unknown as ActionState);

  return (
    <div className="space-y-4">
      <form action={formAction} className="flex items-center gap-3">
        <SubmitButton />
        <span className="text-sm opacity-70">
          Runs a server-side query against Postgres and renders the rows below.
        </span>
      </form>

      {state?.ok === false && (
        <div className="text-red-600 text-sm border border-red-600/30 bg-red-50/50 rounded p-3">
          <strong>Error:</strong> {state.error}
        </div>
      )}

      {state?.ok === true && <UsersTable rows={state.rows} />}
    </div>
  );
}

function UsersTable({ rows }: { rows: UsersRow[] }) {
  return (
    <div className="w-full overflow-auto">
      <table className="w-full text-left text-sm border-collapse">
        <thead>
          <tr className="border-b">
            <th className="py-2 pr-3">ID</th>
            <th className="py-2 pr-3">Email</th>
            <th className="py-2 pr-3">Username</th>
            <th className="py-2 pr-3">Free Data</th>
            <th className="py-2 pr-3">Prepaid Data</th>
            <th className="py-2 pr-3">Free Left</th>
            <th className="py-2 pr-3">Prepaid Left</th>
            <th className="py-2 pr-3">Recovery Email</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b hover:bg-black/5">
              <td className="py-2 pr-3">{r.id}</td>
              <td className="py-2 pr-3">{r.email ?? ""}</td>
              <td className="py-2 pr-3">{r.username ?? ""}</td>
              <td className="py-2 pr-3">{r.free_data ?? ""}</td>
              <td className="py-2 pr-3">{r.prepaid_data ?? ""}</td>
              <td className="py-2 pr-3">{r.free_data_left ?? ""}</td>
              <td className="py-2 pr-3">{r.prepaid_data_left ?? ""}</td>
              <td className="py-2 pr-3">{r.recovery_email ?? ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
