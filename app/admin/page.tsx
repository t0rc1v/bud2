"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { Grade, Subject, Topic, Resource } from "@/lib/types";
import { GraduationCap, BookOpen, FileText, FolderOpen } from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    grades: 0,
    subjects: 0,
    topics: 0,
    resources: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [gradesRes, subjectsRes, topicsRes, resourcesRes] = await Promise.all([
        fetch("/api/admin/grades"),
        fetch("/api/admin/subjects"),
        fetch("/api/admin/topics"),
        fetch("/api/admin/resources"),
      ]);

      const [grades, subjects, topics, resources] = await Promise.all([
        gradesRes.json(),
        subjectsRes.json(),
        topicsRes.json(),
        resourcesRes.json(),
      ]);

      setStats({
        grades: Array.isArray(grades) ? grades.length : 0,
        subjects: Array.isArray(subjects) ? subjects.length : 0,
        topics: Array.isArray(topics) ? topics.length : 0,
        resources: Array.isArray(resources) ? resources.length : 0,
      });
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    {
      title: "Grades",
      count: stats.grades,
      description: "Total grades in the system",
      href: "/admin/grades",
      icon: GraduationCap,
      color: "from-blue-500 to-blue-700",
    },
    {
      title: "Subjects",
      count: stats.subjects,
      description: "Total subjects across all grades",
      href: "/admin/subjects",
      icon: BookOpen,
      color: "from-green-500 to-green-700",
    },
    {
      title: "Topics",
      count: stats.topics,
      description: "Total topics in the curriculum",
      href: "/admin/topics",
      icon: FileText,
      color: "from-purple-500 to-purple-700",
    },
    {
      title: "Resources",
      count: stats.resources,
      description: "Total learning resources uploaded",
      href: "/admin/resources",
      icon: FolderOpen,
      color: "from-orange-500 to-orange-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900">Admin Dashboard</h1>
        <p className="text-zinc-600 mt-2">
          Manage your educational platform content
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-40 w-full" />
            ))
          : cards.map((card) => (
              <Link key={card.title} href={card.href}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader
                    className={`bg-gradient-to-br ${card.color} text-white rounded-t-lg`}
                  >
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-white">{card.title}</CardTitle>
                      <card.icon className="h-6 w-6 text-white/80" />
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="text-3xl font-bold text-zinc-900">
                      {card.count}
                    </div>
                    <CardDescription className="mt-2">
                      {card.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </Link>
            ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Common tasks to manage your platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              href="/admin/grades"
              className="flex items-center gap-3 p-4 rounded-lg border border-zinc-200 hover:bg-zinc-50 transition-colors"
            >
              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                <GraduationCap className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium text-zinc-900">Manage Grades</h3>
                <p className="text-sm text-zinc-600">Create and edit grade levels</p>
              </div>
            </Link>
            <Link
              href="/admin/subjects"
              className="flex items-center gap-3 p-4 rounded-lg border border-zinc-200 hover:bg-zinc-50 transition-colors"
            >
              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-medium text-zinc-900">Manage Subjects</h3>
                <p className="text-sm text-zinc-600">Add subjects to grades</p>
              </div>
            </Link>
            <Link
              href="/admin/topics"
              className="flex items-center gap-3 p-4 rounded-lg border border-zinc-200 hover:bg-zinc-50 transition-colors"
            >
              <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                <FileText className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-medium text-zinc-900">Manage Topics</h3>
                <p className="text-sm text-zinc-600">Create curriculum topics</p>
              </div>
            </Link>
            <Link
              href="/admin/resources"
              className="flex items-center gap-3 p-4 rounded-lg border border-zinc-200 hover:bg-zinc-50 transition-colors"
            >
              <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                <FolderOpen className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <h3 className="font-medium text-zinc-900">Manage Resources</h3>
                <p className="text-sm text-zinc-600">Upload learning materials</p>
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
