"use client";

import { useState } from "react";
import { CAN, useManage, type Role } from "@/lib/manage";
import { btnPrimary, field, PageHead } from "../ui";

const ROLES: Role[] = ["Owner", "Manager", "Staff"];
const RULES: [string, boolean, boolean, boolean][] = [
  ["See and update orders", true, true, true],
  ["Print packing slips", true, true, true],
  ["Update stock", true, true, true],
  ["Change prices", true, true, false],
  ["Hide or publish products", true, true, true],
  ["See sales and revenue", true, true, false],
  ["Invite people and change roles", true, false, false],
];

export default function Team() {
  const { team, session, invite, setRole, removeMember } = useManage();
  const owner = CAN.manageTeam(session?.role);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setNewRole] = useState<Role>("Staff");
  const [err, setErr] = useState("");

  if (session?.role === "Staff") return <PageHead title="Team" sub="Ask the shop owner to manage the team." />;

  return (
    <>
      <PageHead title="Team" sub={`${team.length} people can sign in to this shop`} />

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <section>
          <table className="w-full border border-stone-300 bg-[#fbfaf7] text-left">
            <thead className="text-[12px] text-stone-500">
              <tr><th className="px-4 py-2 font-medium">Person</th><th className="font-medium">Role</th><th className="font-medium">Last active</th><th /></tr>
            </thead>
            <tbody>
              {team.map((m) => (
                <tr key={m.id} className="border-t border-stone-300">
                  <td className="px-4 py-2.5">{m.name}<span className="block text-[12px] text-stone-500">{m.email}</span></td>
                  <td>
                    {owner && m.role !== "Owner" ? (
                      <select value={m.role} onChange={(e) => setRole(m.id, e.target.value as Role)} className={field} aria-label={`Role for ${m.name}`}>
                        {ROLES.filter((r) => r !== "Owner").map((r) => <option key={r}>{r}</option>)}
                      </select>
                    ) : (
                      <span className="text-[13px]">{m.role}</span>
                    )}
                  </td>
                  <td className="text-[13px] text-stone-500">{m.lastActive}</td>
                  <td className="px-4 text-right">
                    {owner && m.role !== "Owner" && (
                      <button onClick={() => confirm(`Remove ${m.name}? They lose access straight away.`) && removeMember(m.id)} className="text-[13px] text-[#b91c1c] underline-offset-2 hover:underline">Remove</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {owner && (
            <form
              className="mt-6 border border-stone-300 bg-[#fbfaf7] p-4"
              onSubmit={(e) => {
                e.preventDefault();
                setErr("");
                if (name.trim().length < 2) return setErr("Add their name.");
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setErr("That email doesn't look right.");
                if (team.some((m) => m.email.toLowerCase() === email.trim().toLowerCase())) return setErr("They're already on the team.");
                invite({ name: name.trim(), email: email.trim(), role });
                setName("");
                setEmail("");
              }}
            >
              <p className="font-medium">Invite someone</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className={`${field} w-40`} aria-label="Name" />
                <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" className={`${field} w-56`} aria-label="Email" />
                <select value={role} onChange={(e) => setNewRole(e.target.value as Role)} className={field} aria-label="Role">
                  <option>Staff</option>
                  <option>Manager</option>
                </select>
                <button className={btnPrimary}>Send invite</button>
              </div>
              {err && <p className="mt-2 text-[13px] text-[#b91c1c]" role="alert">{err}</p>}
            </form>
          )}
          {!owner && <p className="mt-4 text-[13px] text-stone-500">Only the owner can invite people or change roles.</p>}
        </section>

        <section>
          <h2 className="mb-2 text-[13px] font-semibold uppercase tracking-wide text-stone-500">Who can do what</h2>
          <table className="w-full border border-stone-300 bg-[#fbfaf7] text-[13px]">
            <thead>
              <tr className="text-[12px] text-stone-500">
                <th className="px-3 py-2 text-left font-medium" />
                {ROLES.map((r) => <th key={r} className="px-2 py-2 font-medium">{r}</th>)}
              </tr>
            </thead>
            <tbody>
              {RULES.map(([rule, ...can]) => (
                <tr key={rule} className="border-t border-stone-300">
                  <th scope="row" className="px-3 py-2 text-left font-normal">{rule}</th>
                  {can.map((ok, i) => (
                    <td key={i} className="text-center">{ok ? <span aria-label="Yes">✓</span> : <span className="text-stone-300" aria-label="No">–</span>}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
