"use client";

import { useState, useEffect, useMemo } from "react";
import AuthGuard from "@/components/admin/AuthGuard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Search,
  LogOut,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  GraduationCap,
  Users,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import {
  collection,
  query,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import StudentDialog from "@/components/admin/StudentDialog";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

export default function AdminDashboard() {
  const [students, setStudents] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState<string>("all");
  const [collapsedClasses, setCollapsedClasses] = useState<Set<string>>(new Set());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any>(null);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const q = query(collection(db, "students"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const studentData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setStudents(studentData);
    });
    return () => unsubscribe();
  }, []);

  // All unique class names, sorted
  const allClasses = useMemo(() => {
    const classes = [...new Set(students.map((s) => s.className))];
    return classes.sort((a, b) => String(a).localeCompare(String(b), undefined, { numeric: true }));
  }, [students]);

  // Filter by search + selected class, then group by className
  const groupedStudents = useMemo(() => {
    const filtered = students.filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.registerNumber.toLowerCase().includes(search.toLowerCase());
      const matchesClass =
        selectedClass === "all" || String(s.className) === selectedClass;
      return matchesSearch && matchesClass;
    });

    // Sort within each group by register number
    filtered.sort((a, b) =>
      String(a.registerNumber).localeCompare(String(b.registerNumber), undefined, { numeric: true })
    );

    // Group
    const groups: Record<string, any[]> = {};
    for (const student of filtered) {
      const cls = String(student.className);
      if (!groups[cls]) groups[cls] = [];
      groups[cls].push(student);
    }

    // Return sorted class keys
    return Object.entries(groups).sort(([a], [b]) =>
      a.localeCompare(b, undefined, { numeric: true })
    );
  }, [students, search, selectedClass]);

  const totalFiltered = groupedStudents.reduce((acc, [, arr]) => acc + arr.length, 0);

  const toggleClass = (cls: string) => {
    setCollapsedClasses((prev) => {
      const next = new Set(prev);
      next.has(cls) ? next.delete(cls) : next.add(cls);
      return next;
    });
  };

  const collapseAll = () =>
    setCollapsedClasses(new Set(groupedStudents.map(([cls]) => cls)));
  const expandAll = () => setCollapsedClasses(new Set());

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push("/admin/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleDelete = async (regNo: string) => {
    if (!window.confirm(`Are you sure you want to delete result for ${regNo}?`)) return;
    try {
      await deleteDoc(doc(db, "students", regNo));
      toast({ title: "Deleted", description: "Student record has been removed." });
    } catch {
      toast({ variant: "destructive", title: "Error", description: "Failed to delete student record." });
    }
  };

  const togglePublish = async (student: any) => {
    try {
      await updateDoc(doc(db, "students", student.registerNumber), {
        published: !student.published,
      });
      toast({
        title: student.published ? "Unpublished" : "Published",
        description: `Result for ${student.name} is now ${student.published ? "hidden" : "visible"} to students.`,
      });
    } catch (error) {
      console.error("Toggle error:", error);
    }
  };

  const handleEdit = (student: any) => {
    setEditingStudent(student);
    setDialogOpen(true);
  };

  const handleAddNew = () => {
    setEditingStudent(null);
    setDialogOpen(true);
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background flex flex-col">
        {/* Header */}
        <header className="bg-white border-b shadow-sm sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-8 h-8 text-primary" />
              <h1 className="text-xl font-bold text-foreground">Admin Portal</h1>
            </div>
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="text-muted-foreground hover:text-destructive"
            >
              <LogOut className="w-4 h-4 mr-2" /> Logout
            </Button>
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 space-y-6">
          {/* Title row */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-3xl font-bold flex items-center gap-2">
                <Users className="w-8 h-8 text-primary" /> Result Management
              </h2>
              <p className="text-muted-foreground">
                Manage and publish student academic records
              </p>
            </div>
            <Button
              onClick={handleAddNew}
              className="bg-primary hover:bg-primary/90 shadow-lg"
            >
              <Plus className="w-4 h-4 mr-2" /> Add New Result
            </Button>
          </div>

          {/* Stats bar */}
          <div className="flex flex-wrap gap-3">
            {allClasses.map((cls) => {
              const count = students.filter((s) => String(s.className) === String(cls)).length;
              return (
                <button
                  key={cls}
                  onClick={() =>
                    setSelectedClass(String(cls) === selectedClass ? "all" : String(cls))
                  }
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${String(cls) === selectedClass
                      ? "bg-primary text-white border-primary"
                      : "bg-muted text-muted-foreground border-border hover:border-primary hover:text-primary"
                    }`}
                >
                  Class {cls}{" "}
                  <span className="ml-1 opacity-75">({count})</span>
                </button>
              );
            })}
            {selectedClass !== "all" && (
              <button
                onClick={() => setSelectedClass("all")}
                className="px-3 py-1.5 rounded-full text-sm font-medium border border-dashed border-border text-muted-foreground hover:text-foreground"
              >
                Clear filter ✕
              </button>
            )}
          </div>

          {/* Search + controls */}
          <Card className="border-none shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Search */}
                <div className="relative flex-1">
                  <Input
                    placeholder="Search by name or register number..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 h-11"
                  />
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                </div>

                {/* Class dropdown filter */}
                <Select value={selectedClass} onValueChange={setSelectedClass}>
                  <SelectTrigger className="w-full sm:w-44 h-11">
                    <SelectValue placeholder="All Classes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Classes</SelectItem>
                    {allClasses.map((cls) => (
                      <SelectItem key={cls} value={String(cls)}>
                        Class {cls}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Collapse / Expand */}
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={expandAll} className="h-11 px-3 text-xs">
                    Expand All
                  </Button>
                  <Button variant="outline" size="sm" onClick={collapseAll} className="h-11 px-3 text-xs">
                    Collapse All
                  </Button>
                </div>
              </div>

              {/* Result count */}
              <p className="text-xs text-muted-foreground mt-2">
                Showing{" "}
                <span className="font-semibold text-foreground">{totalFiltered}</span>{" "}
                student{totalFiltered !== 1 ? "s" : ""} across{" "}
                <span className="font-semibold text-foreground">{groupedStudents.length}</span>{" "}
                class{groupedStudents.length !== 1 ? "es" : ""}
              </p>
            </CardHeader>

            <CardContent className="space-y-4">
              {groupedStudents.length > 0 ? (
                groupedStudents.map(([cls, classStudents]) => {
                  const isCollapsed = collapsedClasses.has(cls);
                  const publishedCount = classStudents.filter((s) => s.published).length;

                  return (
                    <div key={cls} className="rounded-md border overflow-hidden">
                      {/* Class group header */}
                      <button
                        onClick={() => toggleClass(cls)}
                        className="w-full flex items-center justify-between px-4 py-3 bg-muted/60 hover:bg-muted transition-colors text-left"
                      >
                        <div className="flex items-center gap-3">
                          {isCollapsed ? (
                            <ChevronRight className="w-4 h-4 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-muted-foreground" />
                          )}
                          <span className="font-semibold text-foreground">
                            Class {cls}
                          </span>
                          <Badge variant="secondary" className="text-xs">
                            {classStudents.length} student{classStudents.length !== 1 ? "s" : ""}
                          </Badge>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {publishedCount} published · {classStudents.length - publishedCount} draft
                        </span>
                      </button>

                      {/* Student rows */}
                      {!isCollapsed && (
                        <Table>
                          <TableHeader className="bg-background">
                            <TableRow>
                              <TableHead>Register No</TableHead>
                              <TableHead>Name</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {classStudents.map((student) => (
                              <TableRow key={student.registerNumber}>
                                <TableCell className="font-mono font-bold">
                                  {student.registerNumber}
                                </TableCell>
                                <TableCell className="font-medium">{student.name}</TableCell>
                                <TableCell>
                                  <Badge
                                    variant={student.published ? "default" : "secondary"}
                                  >
                                    {student.published ? "Published" : "Draft"}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className="flex justify-end gap-2">
                                    <Button
                                      variant="outline"
                                      size="icon"
                                      onClick={() => togglePublish(student)}
                                      title={student.published ? "Unpublish" : "Publish"}
                                    >
                                      {student.published ? (
                                        <EyeOff className="w-4 h-4" />
                                      ) : (
                                        <Eye className="w-4 h-4" />
                                      )}
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="icon"
                                      onClick={() => handleEdit(student)}
                                      title="Edit"
                                    >
                                      <Edit className="w-4 h-4" />
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="icon"
                                      onClick={() => handleDelete(student.registerNumber)}
                                      className="text-destructive hover:bg-destructive/10"
                                      title="Delete"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-16 text-muted-foreground">
                  No students found. Add your first result to get started.
                </div>
              )}
            </CardContent>
          </Card>
        </main>

        <StudentDialog
          open={dialogOpen}
          setOpen={setDialogOpen}
          student={editingStudent}
        />
      </div>
    </AuthGuard>
  );
}