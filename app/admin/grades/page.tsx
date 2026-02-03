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
import { Grade, Level, CreateGradeInput } from "@/lib/types";
import { Pencil, Trash2, Plus } from "lucide-react";

const levelLabels: Record<Level, string> = {
  elementary: "Elementary",
  middle_school: "Middle School",
  junior_high: "Junior High",
  high_school: "High School",
  higher_education: "Higher Education",
};

export default function GradesPage() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editingGrade, setEditingGrade] = useState<Grade | null>(null);
  const [formData, setFormData] = useState<CreateGradeInput>({
    gradeNumber: 1,
    title: "",
    order: 0,
    color: "bg-gradient-to-br from-blue-500 to-blue-700",
    level: "elementary",
    isActive: true,
  });

  useEffect(() => {
    fetchGrades();
  }, []);

  const fetchGrades = async () => {
    try {
      const response = await fetch("/api/admin/grades");
      if (response.ok) {
        const data = await response.json();
        setGrades(data);
      }
    } catch (error) {
      console.error("Failed to fetch grades:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = "/api/admin/grades";
      const method = isEditing ? "PUT" : "POST";
      const body = isEditing && editingGrade 
        ? { ...formData, id: editingGrade.id }
        : formData;

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        resetForm();
        fetchGrades();
      }
    } catch (error) {
      console.error("Failed to save grade:", error);
    }
  };

  const handleEdit = (grade: Grade) => {
    setEditingGrade(grade);
    setFormData({
      gradeNumber: grade.gradeNumber,
      title: grade.title,
      order: grade.order,
      color: grade.color,
      level: grade.level,
      isActive: grade.isActive,
    });
    setIsEditing(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this grade?")) return;
    
    try {
      const response = await fetch(`/api/admin/grades?id=${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        fetchGrades();
      }
    } catch (error) {
      console.error("Failed to delete grade:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      gradeNumber: 1,
      title: "",
      order: 0,
      color: "bg-gradient-to-br from-blue-500 to-blue-700",
      level: "elementary",
      isActive: true,
    });
    setIsEditing(false);
    setEditingGrade(null);
  };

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
        <h1 className="text-3xl font-bold text-zinc-900">Grades Management</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isEditing ? "Edit Grade" : "Create Grade"}</CardTitle>
          <CardDescription>
            {isEditing ? "Update the grade details below" : "Add a new grade to the system"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gradeNumber">Grade Number</Label>
                <Input
                  id="gradeNumber"
                  type="number"
                  value={formData.gradeNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, gradeNumber: parseInt(e.target.value) })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Grade 1"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="order">Order</Label>
                <Input
                  id="order"
                  type="number"
                  value={formData.order}
                  onChange={(e) =>
                    setFormData({ ...formData, order: parseInt(e.target.value) })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="level">Level</Label>
                <select
                  id="level"
                  value={formData.level}
                  onChange={(e) =>
                    setFormData({ ...formData, level: e.target.value as Level })
                  }
                  className="flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm"
                  required
                >
                  {Object.entries(levelLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="color">Color (Tailwind classes)</Label>
                <Input
                  id="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  placeholder="e.g., bg-gradient-to-br from-blue-500 to-blue-700"
                  required
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit">
                <Plus className="h-4 w-4 mr-2" />
                {isEditing ? "Update Grade" : "Create Grade"}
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
          <CardTitle>All Grades</CardTitle>
          <CardDescription>Manage existing grades</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Grade Number</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Level</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {grades.map((grade) => (
                <TableRow key={grade.id}>
                  <TableCell className="font-medium">{grade.gradeNumber}</TableCell>
                  <TableCell>{grade.title}</TableCell>
                  <TableCell>{levelLabels[grade.level]}</TableCell>
                  <TableCell>{grade.order}</TableCell>
                  <TableCell>
                    <Badge variant={grade.isActive ? "default" : "secondary"}>
                      {grade.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(grade)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(grade.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
