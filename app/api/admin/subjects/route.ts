import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { subject, grade } from "@/lib/db/schema";
import { requireRole, handleApiError } from "@/lib/auth";
import { createSubjectSchema, updateSubjectSchema } from "@/lib/types";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
    await requireRole(["admin"]);
    const { searchParams } = new URL(request.url);
    const gradeId = searchParams.get("gradeId");
    
    let query = db.query.subject.findMany({
      with: {
        grade: true,
      },
      orderBy: desc(subject.createdAt),
    });
    
    if (gradeId) {
      query = db.query.subject.findMany({
        where: eq(subject.gradeId, gradeId),
        with: {
          grade: true,
        },
        orderBy: desc(subject.createdAt),
      });
    }
    
    const subjects = await query;
    return NextResponse.json(subjects);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireRole(["admin"]);
    const body = await request.json();
    const validatedData = createSubjectSchema.parse(body);
    
    const newSubject = await db
      .insert(subject)
      .values(validatedData)
      .returning();
    
    return NextResponse.json(newSubject[0], { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.issues },
        { status: 400 }
      );
    }
    return handleApiError(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    await requireRole(["admin"]);
    const body = await request.json();
    const validatedData = updateSubjectSchema.parse(body);
    const { id, ...updateData } = validatedData;
    
    const updatedSubject = await db
      .update(subject)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(subject.id, id))
      .returning();
    
    if (updatedSubject.length === 0) {
      return NextResponse.json({ error: "Subject not found" }, { status: 404 });
    }
    
    return NextResponse.json(updatedSubject[0]);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.issues },
        { status: 400 }
      );
    }
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireRole(["admin"]);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    
    if (!id) {
      return NextResponse.json(
        { error: "ID is required" },
        { status: 400 }
      );
    }
    
    const deletedSubject = await db
      .delete(subject)
      .where(eq(subject.id, id))
      .returning();
    
    if (deletedSubject.length === 0) {
      return NextResponse.json({ error: "Subject not found" }, { status: 404 });
    }
    
    return NextResponse.json({ message: "Subject deleted successfully" });
  } catch (error) {
    return handleApiError(error);
  }
}
