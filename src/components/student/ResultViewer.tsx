"use client";

import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Download, ArrowLeft, CheckCircle, XCircle } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Subject {
  subjectName: string;
  marks: number;
  totalMarks?: number;
}

interface ResultProps {
  result: {
    name: string;
    registerNumber: string;
    className: string;
    attendance: number;
    eligible: boolean;
    subjects: Subject[];
  };
  onReset: () => void;
}

function getGrade(marks: number): string {
  if (marks >= 45) return "A+";
  if (marks >= 40) return "A";
  if (marks >= 35) return "B+";
  if (marks >= 30) return "B";
  if (marks >= 25) return "C+";
  if (marks >= 20) return "C";
  if (marks >= 18) return "D+";
  return "D";
}

function isPassed(marks: number): boolean {
  // D+ (18) and above is pass
  return marks >= 18;
}

export default function ResultViewer({ result, onReset }: ResultProps) {
  const totalObtained = result.subjects.reduce((sum, s) => sum + (Number(s.marks) || 0), 0);
  const totalMaxMarks = result.subjects.reduce((sum, s) => sum + (Number(s.totalMarks) || 0), 0);
  const percentage = totalMaxMarks > 0
    ? ((totalObtained / totalMaxMarks) * 100).toFixed(1)
    : "N/A";

  // Overall pass: all subjects must be passed (D+ and above)
  const overallPassed = result.subjects.every((s) => isPassed(Number(s.marks) || 0));

  const downloadPDF = () => {
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const margin = 25;
    const col2 = pageW / 2 + 5;
    const valOffset = 36;

    const today = new Date().toLocaleDateString("en-GB", {
      day: "2-digit", month: "long", year: "numeric",
    });

    // ── Title ───────────────────────────────────────────────────────
    // ── Title ───────────────────────────────────────────────────────
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(18);
    pdf.setTextColor(20, 20, 20);
    pdf.text("Noorul Huda Madrassa", pageW / 2, 22, { align: "center" });

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(90, 90, 90);
    pdf.text("Pannikkottur (Po), Palangad", pageW / 2, 29, { align: "center" });

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(60, 60, 60);
    pdf.text("Public Examination Result - 2026", pageW / 2, 36, { align: "center" });

    // Divider line
    pdf.setDrawColor(200, 200, 200);
    pdf.setLineWidth(0.3);
    pdf.line(margin, 42, pageW - margin, 42);

    // ── Student Info ────────────────────────────────────────────────
    let y = 47;

    const drawRow = (
      l1: string, v1: string,
      l2: string, v2: string,
      rowY: number
    ) => {
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8.5);
      pdf.setTextColor(130, 130, 130);
      pdf.text(l1, margin, rowY);
      pdf.text(l2, col2, rowY);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(9.5);
      pdf.setTextColor(20, 20, 20);
      pdf.text(v1, margin + valOffset, rowY);
      pdf.text(v2, col2 + valOffset, rowY);
    };

    drawRow("Student Name", result.name, "Register No.", result.registerNumber, y);
    y += 10;
    drawRow("Class", `Class ${result.className}`, "Attendance", `${result.attendance}%`, y);

    // ── Table label ─────────────────────────────────────────────────
    y += 16;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8.5);
    pdf.setTextColor(100, 100, 100);
    pdf.text("SUBJECT MARKS", margin, y);
    y += 4;

    // ── Marks Table ─────────────────────────────────────────────────
    autoTable(pdf, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["No", "Subject", "Marks", "Total", "Grade"]],
      body: result.subjects.map((s, i) => {
        const marks = Number(s.marks) || 0;
        const grade = getGrade(marks);
        const passed = isPassed(marks);
        return [
          (i + 1).toString(),
          s.subjectName,
          marks.toString(),
          (Number(s.totalMarks) || 0).toString(),
          grade + (passed ? "" : " ✗"),
        ];
      }),
      foot: [[
        "",
        "Grand Total",
        totalObtained.toString(),
        totalMaxMarks.toString(),
        overallPassed ? "PASS" : "FAIL",
      ]],
      styles: {
        font: "helvetica",
        fontSize: 9.5,
        cellPadding: { top: 5, bottom: 5, left: 6, right: 6 },
        textColor: [30, 30, 30],
        lineColor: [215, 215, 215],
        lineWidth: 0.25,
        fillColor: [255, 255, 255],
      },
      headStyles: {
        fillColor: [35, 35, 35],
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 9,
        lineWidth: 0,
      },
      footStyles: {
        fillColor: [245, 245, 245],
        textColor: overallPassed ? [30, 120, 60] : [180, 40, 40],
        fontStyle: "bold",
        fontSize: 10,
        lineWidth: 0,
      },
      alternateRowStyles: {
        fillColor: [251, 251, 251],
      },
      columnStyles: {
        0: { cellWidth: 14, halign: "center" },
        1: { cellWidth: "auto" },
        2: { cellWidth: 24, halign: "center" },
        3: { cellWidth: 24, halign: "center" },
        4: { cellWidth: 30, halign: "center" },
      },
    });

    // ── Grade Legend ─────────────────────────────────────────────────
    y = (pdf as any).lastAutoTable.finalY + 6;
    pdf.setFont("helvetica", "italic");
    pdf.setFontSize(7.5);
    pdf.setTextColor(130, 130, 130);
    pdf.text(
      "Grade Scale: A+(45-50)  A(40-44)  B+(35-39)  B(30-34)  C+(25-29)  C(20-24)  D+(18-19)  D(01-17)   |   D+ and above = Pass",
      margin,
      y
    );

    // ── Summary ─────────────────────────────────────────────────────
    y += 10;

    pdf.setDrawColor(210, 210, 210);
    pdf.setLineWidth(0.25);
    pdf.line(margin, y, pageW - margin, y);
    y += 9;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8.5);
    pdf.setTextColor(130, 130, 130);
    pdf.text("Overall Percentage", margin, y);
    pdf.text("Result", col2, y);

    y += 7;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.setTextColor(20, 20, 20);
    pdf.text(percentage !== "N/A" ? `${percentage}%` : "N/A", margin, y);

    pdf.setFontSize(11);
    if (overallPassed) {
      pdf.setTextColor(30, 120, 60);
      pdf.text("PASS", col2, y);
    } else {
      pdf.setTextColor(180, 40, 40);
      pdf.text("FAIL", col2, y);
    }

    // ── Signature ──────────────────────────────────────────────────
    const sigY = pageH - 28;

    const img = new Image();
    img.src = "/signature.png"; // make sure it's inside /public

    img.onload = () => {
      const imgWidth = 35;
      const imgHeight = 12;

      // ✅ RIGHT SIDE POSITION
      const rightX = pageW - margin - imgWidth - 5;

      // Draw image
      pdf.addImage(
        img,
        "PNG",
        rightX,
        sigY - imgHeight + 2,
        imgWidth,
        imgHeight
      );

      // Draw signature line (right side)
      pdf.setDrawColor(100, 100, 100);
      pdf.setLineWidth(0.3);
      pdf.line(
        pageW - margin - 50,
        sigY,
        pageW - margin,
        sigY
      );

      // Name
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(9);
      pdf.setTextColor(20, 20, 20);
      pdf.text("RAHEEM FAISY", pageW - margin - 50, sigY + 5);

      // Role
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.setTextColor(100, 100, 100);
      pdf.text("Sadar Muallim Noorul Huda Madrassa Palangad", pageW - margin - 50, sigY + 10);

      pdf.save(`Result_${result.registerNumber}.pdf`);
    };
  }
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center gap-4">
        <Button variant="outline" onClick={onReset} className="flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Back to Search
        </Button>
        <Button onClick={downloadPDF} className="flex items-center gap-2 bg-primary hover:bg-primary/90">
          <Download className="w-4 h-4" /> Download PDF
        </Button>
      </div>

      <div className="bg-white p-6 md:p-10 rounded-xl shadow-2xl border-4 border-primary/20">
        <div className="text-center space-y-2 mb-8 pb-6 border-b-2 border-dashed border-muted">
          <h2 className="text-3xl font-bold text-primary uppercase tracking-wider">Noorul Huda Madrassa</h2>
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

        {/* Subjects Table */}
        <div className="rounded-lg border shadow-sm overflow-hidden mb-4">
          <Table>
            <TableHeader className="bg-primary/5">
              <TableRow>
                <TableHead className="font-bold text-primary">Subject Name</TableHead>
                <TableHead className="text-center font-bold text-primary">Marks Obtained</TableHead>
                <TableHead className="text-center font-bold text-primary">Total Marks</TableHead>
                <TableHead className="text-center font-bold text-primary">Grade</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.subjects.map((sub, idx) => {
                const marks = Number(sub.marks) || 0;
                const grade = getGrade(marks);
                const passed = isPassed(marks);
                return (
                  <TableRow key={idx}>
                    <TableCell className="font-medium">{sub.subjectName}</TableCell>
                    <TableCell className="text-center font-bold text-lg">{sub.marks}</TableCell>
                    <TableCell className="text-center text-muted-foreground">
                      {sub.totalMarks ?? "-"}
                    </TableCell>
                    <TableCell className="text-center">
                      <span className={`font-bold text-lg ${passed ? "text-primary" : "text-destructive"}`}>
                        {grade}
                      </span>
                      {!passed && (
                        <span className="ml-1 text-xs text-destructive font-semibold"></span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {/* Grand Total row */}
              <TableRow className="bg-muted/30">
                <TableCell className="font-bold text-primary">Grand Total</TableCell>
                <TableCell className="text-center font-bold text-2xl text-primary">
                  {totalObtained}
                </TableCell>
                <TableCell className="text-center font-bold text-muted-foreground">
                  {totalMaxMarks}
                </TableCell>
                <TableCell className="text-center font-bold text-xl">
                  {overallPassed
                    ? <span className="text-green-600">PASS</span>
                    : <span className="text-destructive">FAIL</span>
                  }
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        {/* Grade Scale Note */}
        <p className="text-xs text-muted-foreground italic mb-6 px-1">
          Grade Scale: A+(45–50) · A(40–44) · B+(35–39) · B(30–34) · C+(25–29) · C(20–24) · D+(18–19) · D(01–17)
          &nbsp;&nbsp;|&nbsp;&nbsp; <strong>D+ and above is considered Passed</strong>
        </p>

        <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-6 border-t-2 border-dashed border-muted">
          {/* Percentage */}
          <div className="flex items-center gap-3">
            <span className="font-bold text-muted-foreground">Overall Percentage:</span>
            <span className="text-2xl font-bold text-primary">
              {percentage !== "N/A" ? `${percentage}%` : "N/A"}
            </span>
          </div>
          {/* Pass/Fail Status */}
          <div className="flex items-center gap-3">
            <span className="font-bold text-muted-foreground">Result:</span>
            {overallPassed ? (
              <div className="flex items-center gap-2 text-green-600 font-bold text-lg">
                <CheckCircle className="w-5 h-5" /> PASS
              </div>
            ) : (
              <div className="flex items-center gap-2 text-destructive font-bold text-lg">
                <XCircle className="w-5 h-5" /> FAIL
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