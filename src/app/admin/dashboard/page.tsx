
"use client";

import { useState, useEffect } from "react";
import AuthGuard from "@/components/admin/AuthGuard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Plus, 
  Search, 
  LogOut, 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff, 
  GraduationCap,
  Users
} from "lucide-react";
import { 
  collection, 
  query, 
  onSnapshot, 
  deleteDoc, 
  doc, 
  updateDoc 
} from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import StudentDialog from "@/components/admin/StudentDialog";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

export default function AdminDashboard() {
  const [students, setStudents] = useState<any[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any>(null);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const q = query(collection(db, "students"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const studentData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setStudents(studentData);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const filtered = students.filter(s => 
      s.name.toLowerCase().includes(search.toLowerCase()) || 
      s.registerNumber.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredStudents(filtered);
  }, [search, students]);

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
      toast({
        title: "Deleted",
        description: "Student record has been removed.",
      });
    } catch (error) {
      console.error("Delete error:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete student record.",
      });
    }
  };

  const togglePublish = async (student: any) => {
    try {
      await updateDoc(doc(db, "students", student.registerNumber), {
        published: !student.published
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
        <header className="bg-white border-b shadow-sm sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-8 h-8 text-primary" />
              <h1 className="text-xl font-bold text-foreground">Admin Portal</h1>
            </div>
            <Button variant="ghost" onClick={handleLogout} className="text-muted-foreground hover:text-destructive">
              <LogOut className="w-4 h-4 mr-2" /> Logout
            </Button>
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-3xl font-bold flex items-center gap-2">
                <Users className="w-8 h-8 text-primary" /> Result Management
              </h2>
              <p className="text-muted-foreground">Manage and publish student academic records</p>
            </div>
            <Button onClick={handleAddNew} className="bg-primary hover:bg-primary/90 shadow-lg">
              <Plus className="w-4 h-4 mr-2" /> Add New Result
            </Button>
          </div>

          <Card className="border-none shadow-sm">
            <CardHeader className="pb-4">
              <div className="relative">
                <Input
                  placeholder="Search by name or register number..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 h-11"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader className="bg-muted/50">
                    <TableRow>
                      <TableHead>Register No</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Class</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.length > 0 ? (
                      filteredStudents.map((student) => (
                        <TableRow key={student.registerNumber}>
                          <TableCell className="font-mono font-bold">{student.registerNumber}</TableCell>
                          <TableCell className="font-medium">{student.name}</TableCell>
                          <TableCell>Class {student.className}</TableCell>
                          <TableCell>
                            <Badge variant={student.published ? "default" : "secondary"}>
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
                                {student.published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                          No students found. Add your first result to get started.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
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
