"use client";

import { useState, useEffect } from "react";
import { Resource, Grade, Subject, Topic } from "@/lib/types";
import { ResourceCard, ResourceViewer } from "@/components/resources/resource-viewer";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, ChevronRight, GraduationCap, FileText } from "lucide-react";

export default function ResourcesPage() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedGrade, setSelectedGrade] = useState<Grade | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);

  useEffect(() => {
    fetchGrades();
    fetchSubjects();
    fetchTopics();
    fetchResources();
  }, []);

  const fetchGrades = async () => {
    try {
      const response = await fetch("/api/admin/grades");
      if (response.ok) {
        const data = await response.json();
        setGrades(data.filter((g: Grade) => g.isActive));
      }
    } catch (error) {
      console.error("Failed to fetch grades:", error);
    }
  };

  const fetchSubjects = async () => {
    try {
      const response = await fetch("/api/admin/subjects");
      if (response.ok) {
        const data = await response.json();
        setSubjects(data.filter((s: Subject) => s.isActive));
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
        setTopics(data.filter((t: Topic) => t.isActive));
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
        setResources(data.filter((r: Resource) => r.isActive));
      }
    } catch (error) {
      console.error("Failed to fetch resources:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSubjects = selectedGrade
    ? subjects.filter((s) => s.gradeId === selectedGrade.id)
    : subjects;

  const filteredTopics = selectedSubject
    ? topics.filter((t) => t.subjectId === selectedSubject.id)
    : topics;

  const filteredResources = selectedTopic
    ? resources.filter(
        (r) => r.topicId === selectedTopic.id && r.subjectId === selectedSubject?.id
      )
    : selectedSubject
    ? resources.filter((r) => r.subjectId === selectedSubject.id)
    : resources;

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Skeleton className="h-8 w-48 mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      </div>
    );
  }

  // Show resource detail view
  if (selectedResource) {
    return (
      <div className="container mx-auto py-8 px-4">
        <button
          onClick={() => setSelectedResource(null)}
          className="mb-4 text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 flex items-center gap-1"
        >
          ← Back to resources
        </button>
        <ResourceViewer resource={selectedResource} />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 bg-white dark:bg-zinc-950 min-h-screen">
      <h1 className="text-3xl font-bold mb-8 text-zinc-900 dark:text-zinc-100">Learning Resources</h1>

      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 mb-6 text-sm flex-wrap">
        <button
          onClick={() => {
            setSelectedGrade(null);
            setSelectedSubject(null);
            setSelectedTopic(null);
          }}
          className={`text-zinc-700 dark:text-zinc-300 hover:underline ${!selectedGrade ? "font-semibold text-zinc-900 dark:text-zinc-100" : ""}`}
        >
          All Grades
        </button>
        
        {selectedGrade && (
          <>
            <ChevronRight className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
            <button
              onClick={() => {
                setSelectedSubject(null);
                setSelectedTopic(null);
              }}
              className={`text-zinc-700 dark:text-zinc-300 hover:underline ${!selectedSubject ? "font-semibold text-zinc-900 dark:text-zinc-100" : ""}`}
            >
              {selectedGrade.title}
            </button>
          </>
        )}
        
        {selectedSubject && (
          <>
            <ChevronRight className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
            <button
              onClick={() => setSelectedTopic(null)}
              className={`text-zinc-700 dark:text-zinc-300 hover:underline ${!selectedTopic ? "font-semibold text-zinc-900 dark:text-zinc-100" : ""}`}
            >
              {selectedSubject.name}
            </button>
          </>
        )}
        
        {selectedTopic && (
          <>
            <ChevronRight className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">{selectedTopic.title}</span>
          </>
        )}
      </div>

      {/* Grade Selection */}
      {!selectedGrade && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-zinc-900 dark:text-zinc-100">
            <GraduationCap className="h-5 w-5 text-zinc-700 dark:text-zinc-300" />
            Select Grade Level
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {grades.map((grade) => (
              <Card
                key={grade.id}
                className="cursor-pointer hover:shadow-md transition-shadow bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                onClick={() => setSelectedGrade(grade)}
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                      style={{ backgroundColor: grade.color }}
                    >
                      {grade.gradeNumber}
                    </div>
                    <div>
                      <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">{grade.title}</h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {subjects.filter((s) => s.gradeId === grade.id).length} subjects
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Subject Selection */}
      {selectedGrade && !selectedSubject && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-zinc-900 dark:text-zinc-100">
            <BookOpen className="h-5 w-5 text-zinc-700 dark:text-zinc-300" />
            Select Subject
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {filteredSubjects.map((subject) => (
              <Card
                key={subject.id}
                className="cursor-pointer hover:shadow-md transition-shadow bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                onClick={() => setSelectedSubject(subject)}
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white"
                      style={{ backgroundColor: subject.color }}
                    >
                      <span className="text-lg">{subject.icon}</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">{subject.name}</h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {topics.filter((t) => t.subjectId === subject.id).length} topics
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Topic Selection */}
      {selectedSubject && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-zinc-900 dark:text-zinc-100">
            <FileText className="h-5 w-5 text-zinc-700 dark:text-zinc-300" />
            {selectedTopic ? "Resources" : "Select Topic"}
          </h2>
          
          {/* Show topics if no topic selected */}
          {!selectedTopic && filteredTopics.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              <Card
                className="cursor-pointer hover:shadow-md transition-shadow border-2 border-dashed border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                onClick={() => setSelectedTopic(null)}
              >
                <CardContent className="p-6 text-center">
                  <h3 className="font-semibold text-zinc-700 dark:text-zinc-300">All Resources</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                    {resources.filter((r) => r.subjectId === selectedSubject.id).length} resources
                  </p>
                </CardContent>
              </Card>
              
              {filteredTopics.map((topic) => (
                <Card
                  key={topic.id}
                  className="cursor-pointer hover:shadow-md transition-shadow bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                  onClick={() => setSelectedTopic(topic)}
                >
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">{topic.title}</h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                      {resources.filter((r) => r.topicId === topic.id).length} resources
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Resources Grid */}
          {filteredResources.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredResources.map((resource) => (
                <ResourceCard
                  key={resource.id}
                  resource={resource}
                  onClick={() => setSelectedResource(resource)}
                />
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800">
              <p className="text-zinc-600 dark:text-zinc-400">No resources available for this selection.</p>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
