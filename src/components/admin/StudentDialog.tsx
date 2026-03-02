"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Plus,
  Trash2,
  Save,
  User,
  FileText,
  BookOpen,
  Percent,
} from "lucide-react";
import { doc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";

interface StudentDialogProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  student?: any;
}

export default function StudentDialog({ open, setOpen, student }: StudentDialogProps) {
  const [name, setName] = useState("");
  const [registerNumber, setRegisterNumber] = useState("");
  const [className, setClassName] = useState("1");
  const [attendedDays, setAttendedDays] = useState("0");
  const [totalDays, setTotalDays] = useState("0");
  const [eligible, setEligible] = useState(true);
  const [published, setPublished] = useState(false);
  const [subjects, setSubjects] = useState<any[]>([{ subjectName: "", marks: "", totalMarks: "" }]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (student) {
      setName(student.name);
      setRegisterNumber(student.registerNumber);
      setClassName(student.className);
      setAttendedDays(student.attendedDays?.toString() || "0");
      setTotalDays(student.totalDays?.toString() || "0");
      setEligible(student.eligible);
      setPublished(student.published);
      setSubjects(student.subjects || [{ subjectName: "", marks: "", totalMarks: "" }]);
    } else {
      setName("");
      setRegisterNumber("");
      setClassName("1");
      setAttendedDays("0");
      setTotalDays("0");
      setEligible(true);
      setPublished(false);
      setSubjects([{ subjectName: "", marks: "", totalMarks: "" }]);
    }
  }, [student, open]);

  const addSubject = () => {
    setSubjects([...subjects, { subjectName: "", marks: "", totalMarks: "" }]);
  };

  const removeSubject = (index: number) => {
    if (subjects.length === 1) return;
    setSubjects(subjects.filter((_, i) => i !== index));
  };

  const updateSubject = (index: number, field: string, value: string) => {
    const newSubjects = [...subjects];
    newSubjects[index][field] = value;
    setSubjects(newSubjects);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !registerNumber) {
      toast({
        variant: "destructive",
        title: "Missing fields",
        description: "Name and Register Number are required."
      });
      return;
    }

    // ✅ CALCULATE HERE
    const calculatedAttendance =
      Number(totalDays) > 0
        ? (Number(attendedDays) / Number(totalDays)) * 100
        : 0;

    setLoading(true);

    const data = {
      name,
      registerNumber,
      className,
      attendedDays: Number(attendedDays),
      totalDays: Number(totalDays),
      attendance: Number(calculatedAttendance.toFixed(2)), // now it works
      eligible,
      published,
      subjects: subjects.filter(s => s.subjectName.trim() !== ""),
      updatedAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, "students", registerNumber), data, { merge: true });

      toast({
        title: student ? "Result Updated" : "Result Added",
        description: `Academic record for ${name} has been saved.`,
      });

      setOpen(false);
    } catch (error) {
      console.error("Save error:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save result."
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-3xl h-[90vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            {student ? <FileText className="text-primary" /> : <Plus className="text-primary" />}
            {student ? "Edit Student Result" : "Add New Student Result"}
          </DialogTitle>
          <DialogDescription>
            Enter student details and academic performance. Documents are identified by Register Number.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
          <ScrollArea className="flex-1 px-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left column */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <User className="w-4 h-4" /> Student Full Name
                  </Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ahmad Ali"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <FileText className="w-4 h-4" /> Register Number (Unique ID)
                  </Label>
                  <Input
                    value={registerNumber}
                    onChange={(e) => setRegisterNumber(e.target.value)}
                    placeholder="e.g. REG-2024-001"
                    required
                    disabled={!!student}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4" /> Class
                  </Label>
                  <Select value={className} onValueChange={setClassName}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Class" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 12 }, (_, i) => (
                        <SelectItem key={i + 1} value={(i + 1).toString()}>
                          Class {i + 1}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Right column */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Percent className="w-4 h-4" /> Attendance Details
                    </Label>

                    <div className="flex gap-3">
                      <Input
                        type="number"
                        value={attendedDays}
                        onChange={(e) => setAttendedDays(e.target.value)}
                        placeholder="Attended Days"
                        min="0"
                      />
                      <Input
                        type="number"
                        value={totalDays}
                        onChange={(e) => setTotalDays(e.target.value)}
                        placeholder="Total Days"
                        min="0"
                      />
                    </div>

                    {Number(totalDays) > 0 && (
                      <p className="text-sm text-muted-foreground">
                        Attendance Percentage:{" "}
                        <span className="font-semibold text-primary">
                          {((Number(attendedDays) / Number(totalDays)) * 100).toFixed(2)}%
                        </span>
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="space-y-0.5">
                    <Label className="text-base">Eligibility Status</Label>
                    <p className="text-xs text-muted-foreground">Eligible for higher studies</p>
                  </div>
                  <Switch checked={eligible} onCheckedChange={setEligible} />
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg bg-primary/5 border-primary/20">
                  <div className="space-y-0.5">
                    <Label className="text-base font-bold text-primary">Publish Result</Label>
                    <p className="text-xs text-muted-foreground">Make visible to students</p>
                  </div>
                  <Switch checked={published} onCheckedChange={setPublished} />
                </div>
              </div>
            </div>

            {/* Subjects section */}
            <div className="mt-8 space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" /> Subjects & Marks
                </h3>
                <Button type="button" variant="outline" size="sm" onClick={addSubject} className="h-8">
                  <Plus className="w-4 h-4 mr-1" /> Add Subject
                </Button>
              </div>

              <div className="space-y-3">
                {/* Column headers */}
                <div className="flex gap-3 px-1">
                  <div className="flex-1">
                    <span className="text-xs font-medium text-muted-foreground">Subject Name</span>
                  </div>
                  <div className="w-24">
                    <span className="text-xs font-medium text-muted-foreground">Marks Scored</span>
                  </div>
                  <div className="w-24">
                    <span className="text-xs font-medium text-muted-foreground">Total Marks</span>
                  </div>
                  <div className="w-9" />
                </div>

                {subjects.map((sub, idx) => (
                  <div
                    key={idx}
                    className="flex gap-3 animate-in fade-in slide-in-from-left-2 duration-200"
                  >
                    <div className="flex-1">
                      <Input
                        placeholder="e.g. Mathematics"
                        value={sub.subjectName}
                        onChange={(e) => updateSubject(idx, "subjectName", e.target.value)}
                      />
                    </div>
                    <div className="w-24">
                      <Input
                        type="number"
                        placeholder="e.g. 45"
                        value={sub.marks}
                        onChange={(e) => updateSubject(idx, "marks", e.target.value)}
                      />
                    </div>
                    <div className="w-24">
                      <Input
                        type="number"
                        placeholder="e.g. 100"
                        value={sub.totalMarks ?? ""}
                        onChange={(e) => updateSubject(idx, "totalMarks", e.target.value)}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeSubject(idx)}
                      disabled={subjects.length === 1}
                      className="text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </ScrollArea>

          <DialogFooter className="p-6 bg-muted/20 border-t">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-primary hover:bg-primary/90 shadow-md min-w-[120px]"
              disabled={loading}
            >
              {loading ? "Saving..." : <><Save className="w-4 h-4 mr-2" /> Save Result</>}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}