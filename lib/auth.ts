import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { UserRole } from "./types";
import { db } from "./db";
import { user } from "./db/schema";
import { eq } from "drizzle-orm";

export async function requireAuth() {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }
  return userId;
}

export async function requireRole(allowedRoles: UserRole[]) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  // Query the database for the user's role
  const dbUser = await db.query.user.findFirst({
    where: eq(user.userId, userId),
  });

  if (!dbUser) {
    throw new Error("Forbidden: User not found in database");
  }

  // Map 'learner' to 'student' for consistency with our types
  const userRole: UserRole = dbUser.role === "learner" ? "student" : (dbUser.role as UserRole);
  
  if (!allowedRoles.includes(userRole)) {
    throw new Error("Forbidden: Insufficient permissions");
  }

  return { userId, role: userRole, user: dbUser };
}

export function handleApiError(error: unknown) {
  if (error instanceof Error) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error.message.includes("Forbidden")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}
