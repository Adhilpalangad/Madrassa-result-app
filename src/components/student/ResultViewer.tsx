
"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Download, ArrowLeft, Printer, CheckCircle, XCircle } from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

interface ResultProps {
  result: {
    name: string;
    registerNumber: string;
    className: string;
    attendance: number;
    eligible: boolean;
    subjects: Array<{ subjectName: string; marks: number }>;
  };
  onReset: () => void;
}

export default function ResultViewer({ result, onReset }: ResultProps) {
  const resultRef = useRef<HTMLDivElement>(null);

  const downloadPDF = async () => {
    if (!resultRef.current) return;
    
    const canvas = await html2canvas(resultRef.current, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: "#ffffff"
    });
    
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Result_${result.registerNumber}.pdf`);
  };

  const totalMarks = result.subjects.reduce((sum, s) => sum + (Number(s.marks) || 0), 0);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center gap-4">
        <Button variant="outline" onClick={onReset} className="flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Back to Search
        </Button>
        <div className="flex gap-2">
          <Button onClick={downloadPDF} className="flex items-center gap-2 bg-primary hover:bg-primary/90">
            <Download className="w-4 h-4" /> Download PDF
          </Button>
        </div>
      </div>

      <div ref={resultRef} className="bg-white p-6 md:p-10 rounded-xl shadow-2xl border-4 border-primary/20">
        <div className="text-center space-y-2 mb-8 pb-6 border-b-2 border-dashed border-muted">
          <h2 className="text-3xl font-bold text-primary uppercase tracking-wider">Madrasa Result Hub</h2>
          <p className="text-muted-foreground font-medium">Academic Performance Report</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground font-semibold min-w-32">Student Name:</span>
              <span className="font-bold text-lg">{result.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground font-semibold min-w-32">Register Number:</span>
              <span className="font-mono bg-muted px-2 py-0.5 rounded">{result.registerNumber}</span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground font-semibold min-w-32">Class:</span>
              <span className="font-bold">{result.className}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground font-semibold min-w-32">Attendance:</span>
              <Badge variant={result.attendance >= 75 ? "secondary" : "destructive"} className="font-bold">
                {result.attendance}%
              </Badge>
            </div>
          </div>
        </div>

        <div className="rounded-lg border shadow-sm overflow-hidden mb-8">
          <Table>
            <TableHeader className="bg-primary/5">
              <TableRow>
                <TableHead className="font-bold text-primary">Subject Name</TableHead>
                <TableHead className="text-right font-bold text-primary">Marks Obtained</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.subjects.map((sub, idx) => (
                <TableRow key={idx}>
                  <TableCell className="font-medium">{sub.subjectName}</TableCell>
                  <TableCell className="text-right font-bold text-lg">{sub.marks}</TableCell>
                </TableRow>
              ))}
              <TableRow className="bg-muted/30">
                <TableCell className="font-bold text-primary">Grand Total</TableCell>
                <TableCell className="text-right font-bold text-2xl text-primary">{totalMarks}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-6 border-t-2 border-dashed border-muted">
          <div className="flex items-center gap-3">
            <span className="font-bold text-muted-foreground">Eligibility Status:</span>
            {result.eligible ? (
              <div className="flex items-center gap-2 text-green-600 font-bold">
                <CheckCircle className="w-5 h-5" /> Eligible for Higher Studies
              </div>
            ) : (
              <div className="flex items-center gap-2 text-destructive font-bold">
                <XCircle className="w-5 h-5" /> Not Eligible
              </div>
            )}
          </div>
          <div className="text-right italic text-sm text-muted-foreground">
            Computer generated report. Official signature not required.
          </div>
        </div>
      </div>
    </div>
  );
}
