"use client";

import { useSession } from "./auth";
import { useBackendData } from "./backend-data";
import { getStudent, type Student } from "./campus";

export interface CurrentAccount {
  id: string; studentId: string; name: string; role: "student" | "admin"; student: Student | null; status: string;
}
export function useCurrentAccount(): CurrentAccount | null {
  const { user, ready } = useSession();
  useBackendData();
  if (!ready || !user) return null;
  return { id: user.id, studentId: user.studentId, name: user.name, role: user.role,
    student: getStudent(user.studentId) ?? null, status: user.status ?? "ACTIVE" };
}
