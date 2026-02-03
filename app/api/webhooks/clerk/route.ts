import { Webhook } from "svix";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { WebhookEvent } from "@clerk/nextjs/server";

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    console.error("CLERK_WEBHOOK_SECRET is not set");
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 500 }
    );
  }

  // Get the headers
  const headerPayload = await headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  // If there are no headers, error out
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return NextResponse.json(
      { error: "Missing svix headers" },
      { status: 400 }
    );
  }

  // Get the body
  const payload = await req.json();
  const body = JSON.stringify(payload);

  // Create a new Svix instance with the secret
  const wh = new Webhook(WEBHOOK_SECRET);

  let evt: WebhookEvent;

  // Verify the payload with the headers
  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error("Error verifying webhook:", err);
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 400 }
    );
  }

  // Get the event type
  const eventType = evt.type;
  console.log(`Processing Clerk webhook: ${eventType}`);

  try {
    switch (eventType) {
      case "user.created":
        await handleUserCreated(evt.data);
        break;
      case "user.updated":
        await handleUserUpdated(evt.data);
        break;
      case "user.deleted":
        await handleUserDeleted(evt.data);
        break;
      default:
        console.log(`Unhandled event type: ${eventType}`);
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Error processing webhook:", error);
    return NextResponse.json(
      { error: "Failed to process webhook" },
      { status: 500 }
    );
  }
}

async function handleUserCreated(data: any) {
  const { id, email_addresses, public_metadata, unsafe_metadata } = data;
  
  const primaryEmail = email_addresses?.[0]?.email_address;
  // Check both public_metadata (for admin/manual updates) and unsafe_metadata (for sign-up flow)
  const role = public_metadata?.role || unsafe_metadata?.role || "learner";

  if (!primaryEmail) {
    console.error("No email address found for user:", id);
    return;
  }

  // Check if user already exists
  const existingUser = await db.query.user.findFirst({
    where: eq(user.userId, id),
  });

  if (existingUser) {
    console.log("User already exists, updating:", id);
    await db
      .update(user)
      .set({
        email: primaryEmail,
        role: role,
        updatedAt: new Date(),
      })
      .where(eq(user.userId, id));
  } else {
    console.log("Creating new user:", id);
    await db.insert(user).values({
      userId: id,
      email: primaryEmail,
      role: role,
    });
  }
}

async function handleUserUpdated(data: any) {
  const { id, email_addresses, public_metadata } = data;
  
  const primaryEmail = email_addresses?.[0]?.email_address;
  const role = public_metadata?.role;

  // Update user in database
  const updateData: any = {
    updatedAt: new Date(),
  };

  if (primaryEmail) {
    updateData.email = primaryEmail;
  }

  if (role) {
    updateData.role = role;
  }

  await db
    .update(user)
    .set(updateData)
    .where(eq(user.userId, id));

  console.log("Updated user:", id);
}

async function handleUserDeleted(data: any) {
  const { id } = data;

  // Soft delete by marking as inactive or actually delete
  // For now, we'll actually delete the user record
  await db
    .delete(user)
    .where(eq(user.userId, id));

  console.log("Deleted user:", id);
}
