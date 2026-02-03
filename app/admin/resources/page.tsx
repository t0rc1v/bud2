"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Resource, Subject, Topic, ResourceType, CreateResourceInput } from "@/lib/types";
import { UploadButton } from "@/lib/uploadthing";
import { Pencil, Trash2, Plus, FileText, Image as ImageIcon, Video, Music, ExternalLink } from "lucide-react";

const resourceTypeColors: Record<ResourceType, string> = {
  notes: "bg-blue-500 hover:bg-blue-600",
  video: "bg-red-500 hover:bg-red-600",
  audio: "bg-purple-500 hover:bg-purple-600",
  image: "bg-green-500 hover:bg-green-600",
};

const resourceTypeLabels: Record<ResourceType, string> = {
  notes: "Notes",
  video: "Video",
  audio: "Audio",
  image: "Image",
};

const resourceTypeIcons: Record<ResourceType, React.ElementType> = {
  notes: FileText,
  video: Video,
  audio: Music,
  image: ImageIcon,
};

// UploadThing endpoint mapping based on resource type
const getUploadEndpoint = (type: ResourceType): "notesUploader" | "imageUploader" | "audioUploader" | "videoUploader" => {
  switch (type) {
    case "notes":
      return "notesUploader";
    case "image":
      return "imageUploader";
    case "audio":
      return "audioUploader";
    case "video":
      return "videoUploader";
    default:
      return "notesUploader";
  }
};

export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  const [formData, setFormData] = useState<CreateResourceInput>({
    subjectId: "",
    topicId: "",
    title: "",
    description: "",
    type: "notes",
    url: "",
    thumbnailUrl: "",
    uploadthingKey: "",
    isActive: true,
  });
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);

  useEffect(() => {
    fetchSubjects();
    fetchTopics();
    fetchResources();
  }, []);

  const fetchSubjects = async () => {
    try {
      const response = await fetch("/api/admin/subjects");
      if (response.ok) {
        const data = await response.json();
        setSubjects(data);
      }
    } catch (error) {
      console.error("Failed to fetch subjects:", error);
    }
  };

  const fetchTopics = async () => {
    try {
      const response = await fetch("/api/admin/topics");
      if (response.ok) {
        const data = await response.json();
        setTopics(data);
      }
    } catch (error) {
      console.error("Failed to fetch topics:", error);
    }
  };

  const fetchResources = async () => {
    try {
      const response = await fetch("/api/admin/resources");
      if (response.ok) {
        const data = await response.json();
        setResources(data);
      }
    } catch (error) {
      console.error("Failed to fetch resources:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = "/api/admin/resources";
      const method = isEditing ? "PUT" : "POST";
      const body = isEditing && editingResource
        ? { ...formData, id: editingResource.id }
        : formData;

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        resetForm();
        fetchResources();
      }
    } catch (error) {
      console.error("Failed to save resource:", error);
    }
  };

  const handleEdit = (resource: Resource) => {
    setEditingResource(resource);
    setFormData({
      subjectId: resource.subjectId,
      topicId: resource.topicId || "",
      title: resource.title,
      description: resource.description,
      type: resource.type,
      url: resource.url,
      thumbnailUrl: resource.thumbnailUrl || "",
      uploadthingKey: resource.uploadthingKey,
      isActive: resource.isActive,
    });
    setIsEditing(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this resource?")) return;

    try {
      const response = await fetch(`/api/admin/resources?id=${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        fetchResources();
      }
    } catch (error) {
      console.error("Failed to delete resource:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      subjectId: subjects[0]?.id || "",
      topicId: "",
      title: "",
      description: "",
      type: "notes",
      url: "",
      thumbnailUrl: "",
      uploadthingKey: "",
      isActive: true,
    });
    setIsEditing(false);
    setEditingResource(null);
    setUploadProgress(null);
  };

  const handleUploadComplete = (res: { url: string; key: string; name?: string }[]) => {
    if (res && res[0]) {
      setFormData((prev) => ({
        ...prev,
        url: res[0].url,
        uploadthingKey: res[0].key,
      }));
      setUploadProgress(`Upload complete: ${res[0].name || res[0].key}`);
    }
  };

  const handleThumbnailUploadComplete = (res: { url: string; key: string }[]) => {
    if (res && res[0]) {
      setFormData((prev) => ({
        ...prev,
        thumbnailUrl: res[0].url,
      }));
    }
  };

  const filteredTopics = topics.filter(
    (topic) => topic.subjectId === formData.subjectId
  );

  const ResourceTypeIcon = resourceTypeIcons[formData.type];

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-zinc-900">Resources Management</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isEditing ? "Edit Resource" : "Create Resource"}</CardTitle>
          <CardDescription>
            {isEditing ? "Update the resource details below" : "Add a new resource to the system"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <select
                  id="subject"
                  value={formData.subjectId}
                  onChange={(e) =>
                    setFormData({ ...formData, subjectId: e.target.value, topicId: "" })
                  }
                  className="flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  required
                >
                  <option value="">Select a subject</option>
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name} ({subject.grade?.title || "N/A"})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="topic">Topic (Optional)</Label>
                <select
                  id="topic"
                  value={formData.topicId}
                  onChange={(e) =>
                    setFormData({ ...formData, topicId: e.target.value })
                  }
                  className="flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  <option value="">Select a topic</option>
                  {filteredTopics.map((topic) => (
                    <option key={topic.id} value={topic.id}>
                      {topic.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Introduction to Calculus"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <select
                  id="type"
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({ 
                      ...formData, 
                      type: e.target.value as ResourceType,
                      url: "",
                      uploadthingKey: ""
                    })
                  }
                  className="flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  required
                >
                  {Object.entries(resourceTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              
              {/* File Upload Section */}
              <div className="col-span-2 space-y-4 border rounded-lg p-4 bg-zinc-50 dark:bg-zinc-900">
                <div className="flex items-center gap-2">
                  <ResourceTypeIcon className="h-5 w-5" />
                  <Label className="font-semibold">
                    Upload {resourceTypeLabels[formData.type]} File
                  </Label>
                </div>
                
                <div className="flex flex-col gap-4">
                  <UploadButton
                    endpoint={getUploadEndpoint(formData.type)}
                    onClientUploadComplete={handleUploadComplete}
                    onUploadError={(error: Error) => {
                      alert(`Upload error: ${error.message}`);
                    }}
                    onUploadBegin={() => {
                      setUploadProgress("Uploading...");
                    }}
                  />
                  
                  {uploadProgress && (
                    <p className="text-sm text-green-600 dark:text-green-400">
                      {uploadProgress}
                    </p>
                  )}
                  
                  {formData.url && (
                    <div className="flex items-center gap-2 p-2 bg-white dark:bg-zinc-800 rounded border">
                      <ExternalLink className="h-4 w-4 text-zinc-500" />
                      <span className="text-sm text-zinc-600 dark:text-zinc-400 truncate">
                        {formData.url}
                      </span>
                    </div>
                  )}
                </div>

                {/* Manual URL fallback for YouTube videos */}
                {formData.type === "video" && (
                  <div className="space-y-2 pt-2 border-t">
                    <Label htmlFor="url">Or Enter URL (for YouTube/external videos)</Label>
                    <Input
                      id="url"
                      type="url"
                      value={formData.url}
                      onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                      placeholder="https://youtube.com/watch?v=..."
                    />
                  </div>
                )}
              </div>

              {/* Thumbnail Upload for videos and images */}
              {(formData.type === "video" || formData.type === "image") && (
                <div className="col-span-2 space-y-4 border rounded-lg p-4 bg-zinc-50 dark:bg-zinc-900">
                  <Label className="font-semibold">Thumbnail Image</Label>
                  <div className="flex flex-col gap-4">
                    <UploadButton
                      endpoint="thumbnailUploader"
                      onClientUploadComplete={handleThumbnailUploadComplete}
                      onUploadError={(error: Error) => {
                        alert(`Upload error: ${error.message}`);
                      }}
                    />
                    {formData.thumbnailUrl && (
                      <div className="relative w-40 h-24">
                        <img
                          src={formData.thumbnailUrl}
                          alt="Thumbnail preview"
                          className="w-full h-full object-cover rounded"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="col-span-2 space-y-2">
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Enter resource description..."
                  className="flex min-h-[80px] w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  required
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={!formData.url}>
                <Plus className="h-4 w-4 mr-2" />
                {isEditing ? "Update Resource" : "Create Resource"}
              </Button>
              {isEditing && (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Resources</CardTitle>
          <CardDescription>Manage existing resources</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Topic</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {resources.map((resource) => {
                const Icon = resourceTypeIcons[resource.type];
                return (
                  <TableRow key={resource.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-zinc-500" />
                        {resource.title}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={resourceTypeColors[resource.type]}>
                        {resourceTypeLabels[resource.type]}
                      </Badge>
                    </TableCell>
                    <TableCell>{resource.subject?.name || "N/A"}</TableCell>
                    <TableCell>{resource.topic?.title || "N/A"}</TableCell>
                    <TableCell>
                      <Badge variant={resource.isActive ? "default" : "secondary"}>
                        {resource.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(resource)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(resource.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
