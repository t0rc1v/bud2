import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { topic, subject } from "@/lib/db/schema";
import { requireRole, handleApiError } from "@/lib/auth";
import { createTopicSchema, updateTopicSchema } from "@/lib/types";
import { eq, asc } from "drizzle-orm";
import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
    await requireRole(["admin"]);
    const { searchParams } = new URL(request.url);
    const subjectId = searchParams.get("subjectId");
    
    let query;
    if (subjectId) {
      query = db.query.topic.findMany({
        where: eq(topic.subjectId, subjectId),
        with: {
          subject: {
            with: {
              grade: true,
            },
          },
        },
        orderBy: asc(topic.order),
      });
    } else {
      query = db.query.topic.findMany({
        with: {
          subject: {
            with: {
              grade: true,
            },
          },
        },
        orderBy: asc(topic.order),
      });
    }
    
    const topics = await query;
    return NextResponse.json(topics);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireRole(["admin"]);
    const body = await request.json();
    const validatedData = createTopicSchema.parse(body);
    
    const newTopic = await db
      .insert(topic)
      .values(validatedData)
      .returning();
    
    return NextResponse.json(newTopic[0], { status: 201 });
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
    const validatedData = updateTopicSchema.parse(body);
    const { id, ...updateData } = validatedData;
    
    const updatedTopic = await db
      .update(topic)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(topic.id, id))
      .returning();
    
    if (updatedTopic.length === 0) {
      return NextResponse.json({ error: "Topic not found" }, { status: 404 });
    }
    
    return NextResponse.json(updatedTopic[0]);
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
    
    const deletedTopic = await db
      .delete(topic)
      .where(eq(topic.id, id))
      .returning();
    
    if (deletedTopic.length === 0) {
      return NextResponse.json({ error: "Topic not found" }, { status: 404 });
    }
    
    return NextResponse.json({ message: "Topic deleted successfully" });
  } catch (error) {
    return handleApiError(error);
  }
}
