"use client";

import { Resource, ResourceType } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Image as ImageIcon, 
  Video, 
  Music, 
  Download,
  ExternalLink,
  BookOpen,
  PlayCircle
} from "lucide-react";

interface ResourceViewerProps {
  resource: Resource;
}

const resourceTypeConfig: Record<ResourceType, { 
  icon: React.ElementType; 
  label: string;
  color: string;
}> = {
  notes: { 
    icon: FileText, 
    label: "Notes", 
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" 
  },
  video: { 
    icon: Video, 
    label: "Video", 
    color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" 
  },
  audio: { 
    icon: Music, 
    label: "Audio", 
    color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" 
  },
  image: { 
    icon: ImageIcon, 
    label: "Image", 
    color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
  },
};

// PDF Notes Viewer Component
function NotesViewer({ resource }: ResourceViewerProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <BookOpen className="h-5 w-5 text-zinc-500" />
        <span className="text-sm text-zinc-600 dark:text-zinc-400">PDF Document</span>
      </div>
      
      {/* PDF Preview */}
      <div className="aspect-[3/4] w-full rounded-lg overflow-hidden border bg-zinc-50 dark:bg-zinc-900">
        <iframe
          src={`${resource.url}#toolbar=1&navpanes=0`}
          className="w-full h-full"
          title={resource.title}
        />
      </div>

      <div className="flex gap-2">
        <a 
          href={resource.url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-100 h-10 px-4 py-2"
        >
          <ExternalLink className="h-4 w-4 mr-2" />
          Open in New Tab
        </a>
        <a 
          href={resource.url} 
          download
          className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 h-10 px-4 py-2"
        >
          <Download className="h-4 w-4 mr-2" />
          Download PDF
        </a>
      </div>
    </div>
  );
}

// Video Viewer Component
function VideoViewer({ resource }: ResourceViewerProps) {
  // Check if it's a YouTube URL
  const youtubeRegex = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/;
  const youtubeMatch = resource.url.match(youtubeRegex);
  const youtubeId = youtubeMatch ? youtubeMatch[1] : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <PlayCircle className="h-5 w-5 text-zinc-500" />
        <span className="text-sm text-zinc-600 dark:text-zinc-400">
          {youtubeId ? "YouTube Video" : "Video File"}
        </span>
      </div>

      {youtubeId ? (
        <div className="aspect-video w-full rounded-lg overflow-hidden">
          <iframe
            src={`https://www.youtube.com/embed/${youtubeId}`}
            title={resource.title}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="aspect-video w-full rounded-lg overflow-hidden bg-black">
          <video
            src={resource.url}
            controls
            className="w-full h-full"
            poster={resource.thumbnailUrl || undefined}
          >
            Your browser does not support the video tag.
          </video>
        </div>
      )}

      {!youtubeId && (
        <a 
          href={resource.url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-100 h-10 px-4 py-2"
        >
          <ExternalLink className="h-4 w-4 mr-2" />
          Open Video in New Tab
        </a>
      )}
    </div>
  );
}

// Audio Player Component
function AudioViewer({ resource }: ResourceViewerProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Music className="h-5 w-5 text-zinc-500" />
        <span className="text-sm text-zinc-600 dark:text-zinc-400">Audio File</span>
      </div>

      <Card className="p-6 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-4 mb-4">
          {resource.thumbnailUrl ? (
            <img
              src={resource.thumbnailUrl}
              alt={resource.title}
              className="w-20 h-20 object-cover rounded"
            />
          ) : (
            <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-800 rounded flex items-center justify-center">
              <Music className="h-8 w-8 text-zinc-400" />
            </div>
          )}
          <div>
            <h3 className="font-semibold text-lg text-zinc-900 dark:text-zinc-100">{resource.title}</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {resource.subject?.name}
            </p>
          </div>
        </div>

        <audio
          src={resource.url}
          controls
          className="w-full"
        >
          Your browser does not support the audio element.
        </audio>
      </Card>

      <a 
        href={resource.url} 
        download
        className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-100 h-10 px-4 py-2"
      >
        <Download className="h-4 w-4 mr-2" />
        Download Audio
      </a>
    </div>
  );
}

// Image Viewer Component
function ImageViewer({ resource }: ResourceViewerProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <ImageIcon className="h-5 w-5 text-zinc-500" />
        <span className="text-sm text-zinc-600 dark:text-zinc-400">Image File</span>
      </div>

      <div className="rounded-lg overflow-hidden border bg-zinc-50 dark:bg-zinc-900">
        <img
          src={resource.url}
          alt={resource.title}
          className="w-full h-auto max-h-[600px] object-contain"
        />
      </div>

      <div className="flex gap-2">
        <a 
          href={resource.url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-100 h-10 px-4 py-2"
        >
          <ExternalLink className="h-4 w-4 mr-2" />
          View Full Size
        </a>
        <a 
          href={resource.url} 
          download
          className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 h-10 px-4 py-2"
        >
          <Download className="h-4 w-4 mr-2" />
          Download Image
        </a>
      </div>
    </div>
  );
}

// Main Resource Viewer Component
export function ResourceViewer({ resource }: ResourceViewerProps) {
  const config = resourceTypeConfig[resource.type];
  const Icon = config.icon;

  const renderViewer = () => {
    switch (resource.type) {
      case "notes":
        return <NotesViewer resource={resource} />;
      case "video":
        return <VideoViewer resource={resource} />;
      case "audio":
        return <AudioViewer resource={resource} />;
      case "image":
        return <ImageViewer resource={resource} />;
      default:
        return (
          <div className="p-8 text-center text-zinc-500 dark:text-zinc-400">
            <ExternalLink className="h-12 w-12 mx-auto mb-4" />
            <p className="text-zinc-600 dark:text-zinc-300">Unsupported resource type</p>
            <a 
              href={resource.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center justify-center rounded-md text-sm font-medium bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 h-10 px-4 py-2"
            >
              Open Resource
            </a>
          </div>
        );
    }
  };

  return (
    <Card className="w-full bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-2xl text-zinc-900 dark:text-zinc-100">{resource.title}</CardTitle>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {resource.subject?.name} {resource.topic?.title && `• ${resource.topic.title}`}
            </p>
          </div>
          <Badge className={config.color}>
            <Icon className="h-3 w-3 mr-1" />
            {config.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {resource.description && (
          <p className="text-zinc-600 dark:text-zinc-400 text-sm">
            {resource.description}
          </p>
        )}
        {renderViewer()}
      </CardContent>
    </Card>
  );
}

// Resource Card Component (for lists/grids)
interface ResourceCardProps {
  resource: Resource;
  onClick?: () => void;
}

export function ResourceCard({ resource, onClick }: ResourceCardProps) {
  const config = resourceTypeConfig[resource.type];
  const Icon = config.icon;

  return (
    <Card 
      className="cursor-pointer hover:shadow-md transition-shadow bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className={`p-2 rounded ${config.color}`}>
            <Icon className="h-5 w-5" />
          </div>
          <Badge variant={resource.isActive ? "default" : "secondary"}>
            {resource.isActive ? "Active" : "Inactive"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <h3 className="font-semibold text-lg mb-1 line-clamp-2 text-zinc-900 dark:text-zinc-100">{resource.title}</h3>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-2">
          {resource.subject?.name}
        </p>
        <p className="text-xs text-zinc-400 dark:text-zinc-600 line-clamp-2">
          {resource.description}
        </p>
      </CardContent>
    </Card>
  );
}

export default ResourceViewer;
