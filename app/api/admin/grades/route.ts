import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { grade } from "@/lib/db/schema";
import { requireRole, handleApiError } from "@/lib/auth";
import { createGradeSchema, updateGradeSchema } from "@/lib/types";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

export async function GET() {
  try {
    await requireRole(["admin"]);
    const grades = await db.query.grade.findMany({
      orderBy: desc(grade.order),
    });
    return NextResponse.json(grades);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireRole(["admin"]);
    const body = await request.json();
    const validatedData = createGradeSchema.parse(body);
    
    const newGrade = await db
      .insert(grade)
      .values(validatedData)
      .returning();
    
    return NextResponse.json(newGrade[0], { status: 201 });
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
    const validatedData = updateGradeSchema.parse(body);
    const { id, ...updateData } = validatedData;
    
    const updatedGrade = await db
      .update(grade)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(grade.id, id))
      .returning();
    
    if (updatedGrade.length === 0) {
      return NextResponse.json({ error: "Grade not found" }, { status: 404 });
    }
    
    return NextResponse.json(updatedGrade[0]);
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
    
    const deletedGrade = await db
      .delete(grade)
      .where(eq(grade.id, id))
      .returning();
    
    if (deletedGrade.length === 0) {
      return NextResponse.json({ error: "Grade not found" }, { status: 404 });
    }
    
    return NextResponse.json({ message: "Grade deleted successfully" });
  } catch (error) {
    return handleApiError(error);
  }
}
