import { Download, Upload, FileUp, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Semester, GradingScale } from "@/types/gpa";
import { getCompleteCourses } from "@/lib/gpa-calculator";
import { toast } from "sonner";

interface ExportImportControlsProps {
  semesters: Semester[];
  gradingScale: GradingScale;
  onImport: (semesters: Semester[]) => void;
  onOpenOCR: () => void;
}

export default function ExportImportControls({
  semesters,
  gradingScale,
  onImport,
  onOpenOCR,
}: ExportImportControlsProps) {
  const allCourses = semesters.flatMap((s) => s.courses);
  const completeCourses = getCompleteCourses(allCourses);
  const incompleteCount = allCourses.length - completeCourses.length;
  const hasIncompleteCourses = incompleteCount > 0;

  const doExportJSON = () => {
    const exportData = {
      version: "1.0",
      exportDate: new Date().toISOString(),
      gradingScale,
      semesters,
    };
    const dataStr = JSON.stringify(exportData, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `gpa-cgpa-data-${new Date().toISOString().split("T")[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Data exported successfully");
  };

  const handleExportJSON = () => {
    if (hasIncompleteCourses) {
      return; // Will be triggered through AlertDialog
    }
    doExportJSON();
  };

  const handleExportCSV = () => {
    const headers = ["Semester", "Course Code", "Credit Units", "Grade"];
    const rows: string[][] = [];

    for (const semester of semesters) {
      const completeSemesterCourses = getCompleteCourses(semester.courses);
      for (const course of completeSemesterCourses) {
        rows.push([
          semester.name,
          course.code,
          course.creditUnits.toString(),
          course.grade,
        ]);
      }
    }

    if (rows.length === 0) {
      toast.error("No complete courses to export");
      return;
    }

    const csvContent = [
      headers.join(","),
      ...rows.map((row) =>
        row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `gpa-cgpa-data-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    
    if (hasIncompleteCourses) {
      toast.success(`Exported ${rows.length} complete courses (${incompleteCount} incomplete courses excluded)`);
    } else {
      toast.success("Data exported as CSV");
    }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        
        if (data.semesters && Array.isArray(data.semesters)) {
          const validSemesters = data.semesters.filter(
            (s: any) =>
              s.id &&
              s.name &&
              Array.isArray(s.courses)
          );

          if (validSemesters.length > 0) {
            onImport(validSemesters);
            const totalCourses = validSemesters.reduce(
              (sum: number, s: any) => sum + s.courses.length,
              0
            );
            toast.success(
              `Imported ${validSemesters.length} semester(s) with ${totalCourses} course(s)`
            );
          } else {
            toast.error("No valid semesters found in file");
          }
        } else {
          toast.error("Invalid file format");
        }
      } catch (error) {
        toast.error("Failed to import file. Please check the format.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <Card className="shadow-card">
      <CardHeader>
        <CardTitle className="text-xl font-display">Export / Import Data</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {hasIncompleteCourses && (
            <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-800 dark:text-amber-300">
                You have {incompleteCount} incomplete course{incompleteCount !== 1 ? "s" : ""}. 
                Only complete courses will be included in exports.
              </p>
            </div>
          )}
          
          <div className="flex flex-wrap gap-2">
            {hasIncompleteCourses ? (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <Download className="w-4 h-4" />
                    Export JSON
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Export with incomplete courses?</AlertDialogTitle>
                    <AlertDialogDescription>
                      You have {incompleteCount} incomplete course{incompleteCount !== 1 ? "s" : ""} (missing code, units, or grade). 
                      Do you want to export all courses including incomplete ones, or only complete courses?
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={doExportJSON}>
                      Export All
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : (
              <Button variant="outline" onClick={doExportJSON} className="gap-2">
                <Download className="w-4 h-4" />
                Export JSON
              </Button>
            )}
            
            <Button variant="outline" onClick={handleExportCSV} className="gap-2">
              <Download className="w-4 h-4" />
              Export CSV
            </Button>
            <Button variant="outline" className="gap-2 relative overflow-hidden">
              <Upload className="w-4 h-4" />
              Import JSON
              <input
                type="file"
                accept=".json"
                onChange={handleImport}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </Button>
            <Button variant="outline" onClick={onOpenOCR} className="gap-2">
              <FileUp className="w-4 h-4" />
              Import from Document
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
