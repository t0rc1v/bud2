import { createUploadthing, type FileRouter } from "uploadthing/next";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { UploadThingError } from "uploadthing/server";

const f = createUploadthing();

// Helper to authenticate and get user with role
const authenticateUser = async () => {
  const { userId } = await auth();
  
  if (!userId) {
    throw new UploadThingError("Unauthorized");
  }

  // Get user role from database
  const dbUser = await db.query.user.findFirst({
    where: eq(user.userId, userId),
  });

  if (!dbUser || dbUser.role !== "admin") {
    throw new UploadThingError("Unauthorized: Admin access required");
  }

  return { userId, role: dbUser.role };
};

// FileRouter for your app, can contain multiple FileRoutes
export const ourFileRouter = {
  // File route for PDF notes
  notesUploader: f({
    pdf: {
      maxFileSize: "16MB",
      maxFileCount: 1,
    },
  })
    .middleware(async () => {
      const user = await authenticateUser();
      return { userId: user.userId, type: "notes" };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Notes upload complete for userId:", metadata.userId);
      return { 
        uploadedBy: metadata.userId, 
        type: metadata.type,
        url: file.ufsUrl,
        key: file.key,
        name: file.name
      };
    }),

  // File route for images
  imageUploader: f({
    image: {
      maxFileSize: "8MB",
      maxFileCount: 1,
    },
  })
    .middleware(async () => {
      const user = await authenticateUser();
      return { userId: user.userId, type: "image" };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Image upload complete for userId:", metadata.userId);
      return { 
        uploadedBy: metadata.userId, 
        type: metadata.type,
        url: file.ufsUrl,
        key: file.key,
        name: file.name
      };
    }),

  // File route for audio files
  audioUploader: f({
    audio: {
      maxFileSize: "32MB",
      maxFileCount: 1,
    },
  })
    .middleware(async () => {
      const user = await authenticateUser();
      return { userId: user.userId, type: "audio" };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Audio upload complete for userId:", metadata.userId);
      return { 
        uploadedBy: metadata.userId, 
        type: metadata.type,
        url: file.ufsUrl,
        key: file.key,
        name: file.name
      };
    }),

  // File route for video files
  videoUploader: f({
    video: {
      maxFileSize: "128MB",
      maxFileCount: 1,
    },
  })
    .middleware(async () => {
      const user = await authenticateUser();
      return { userId: user.userId, type: "video" };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Video upload complete for userId:", metadata.userId);
      return { 
        uploadedBy: metadata.userId, 
        type: metadata.type,
        url: file.ufsUrl,
        key: file.key,
        name: file.name
      };
    }),

  // Thumbnail uploader (for videos and resources)
  thumbnailUploader: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 1,
    },
  })
    .middleware(async () => {
      const user = await authenticateUser();
      return { userId: user.userId, type: "thumbnail" };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Thumbnail upload complete for userId:", metadata.userId);
      return { 
        uploadedBy: metadata.userId, 
        type: metadata.type,
        url: file.ufsUrl,
        key: file.key,
        name: file.name
      };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
