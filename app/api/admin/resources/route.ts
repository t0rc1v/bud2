import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { resource, topic, subject } from "@/lib/db/schema";
import { requireRole, handleApiError } from "@/lib/auth";
import { createResourceSchema, updateResourceSchema } from "@/lib/types";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
    await requireRole(["admin"]);
    const { searchParams } = new URL(request.url);
    const topicId = searchParams.get("topicId");
    const subjectId = searchParams.get("subjectId");
    
    let conditions = [];
    if (topicId) conditions.push(eq(resource.topicId, topicId));
    if (subjectId) conditions.push(eq(resource.subjectId, subjectId));
    
    const resources = await db.query.resource.findMany({
      where: conditions.length > 0 ? conditions[0] : undefined,
      with: {
        topic: true,
        subject: {
          with: {
            grade: true,
          },
        },
      },
      orderBy: desc(resource.createdAt),
    });
    
    return NextResponse.json(resources);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireRole(["admin"]);
    const body = await request.json();
    const validatedData = createResourceSchema.parse(body);
    
    const newResource = await db
      .insert(resource)
      .values(validatedData)
      .returning();
    
    return NextResponse.json(newResource[0], { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error(error)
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
    const validatedData = updateResourceSchema.parse(body);
    const { id, ...updateData } = validatedData;
    
    const updatedResource = await db
      .update(resource)
      .set(updateData)
      .where(eq(resource.id, id))
      .returning();
    
    if (updatedResource.length === 0) {
      return NextResponse.json({ error: "Resource not found" }, { status: 404 });
    }
    
    return NextResponse.json(updatedResource[0]);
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
    
    const deletedResource = await db
      .delete(resource)
      .where(eq(resource.id, id))
      .returning();
    
    if (deletedResource.length === 0) {
      return NextResponse.json({ error: "Resource not found" }, { status: 404 });
    }
    
    return NextResponse.json({ message: "Resource deleted successfully" });
  } catch (error) {
    return handleApiError(error);
  }
}
