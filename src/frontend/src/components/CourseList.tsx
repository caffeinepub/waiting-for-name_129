import { useRef } from "react";
import { Plus, Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CourseCard from "@/components/CourseCard";
import BulkAddDialog from "@/components/BulkAddDialog";
import { Course, GradingScale } from "@/types/gpa";
import { toast } from "sonner";

interface CourseListProps {
  courses: Course[];
  gradingScale: GradingScale;
  onAddCourse: (course: Course) => void;
  onUpdateCourse: (id: string, course: Partial<Course>) => void;
  onDeleteCourse: (id: string) => void;
  onExport: () => Course[];
  onImport: (courses: Course[]) => void;
}

export default function CourseList({
  courses,
  gradingScale,
  onAddCourse,
  onUpdateCourse,
  onDeleteCourse,
  onExport,
  onImport,
}: CourseListProps) {
  const courseRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const handleAddSingleCourse = () => {
    const newCourse: Course = {
      id: crypto.randomUUID(),
      code: "",
      creditUnits: 0,
      grade: "",
    };
    onAddCourse(newCourse);
  };

  const handleBulkAdd = (count: number) => {
    for (let i = 0; i < count; i++) {
      const newCourse: Course = {
        id: crypto.randomUUID(),
        code: "",
        creditUnits: 0,
        grade: "",
      };
      onAddCourse(newCourse);
    }
    toast.success(`Added ${count} empty course rows`);
  };

  const handleEnterFromLastField = (currentIndex: number) => {
    const nextIndex = currentIndex + 1;
    if (nextIndex < courses.length) {
      // Focus on next row's first input
      const nextCourse = courses[nextIndex];
      const nextRow = courseRefs.current.get(nextCourse.id);
      const firstInput = nextRow?.querySelector("input") as HTMLInputElement;
      firstInput?.focus();
    } else {
      // Last row - add new empty row and focus it
      handleAddSingleCourse();
      setTimeout(() => {
        const lastCourse = courses[courses.length - 1];
        if (lastCourse) {
          const lastRow = courseRefs.current.get(lastCourse.id);
          const firstInput = lastRow?.querySelector("input") as HTMLInputElement;
          firstInput?.focus();
        }
      }, 100);
    }
  };

  const handleExportJSON = () => {
    const dataStr = JSON.stringify(courses, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `gpa-courses-${new Date().toISOString().split("T")[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Courses exported as JSON");
  };

  const handleExportCSV = () => {
    const headers = ["Course Code", "Credit Units", "Grade"];
    const rows = courses.map((c) => [
      c.code,
      c.creditUnits.toString(),
      c.grade,
    ]);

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
    link.download = `gpa-courses-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Courses exported as CSV");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (Array.isArray(data) && data.length > 0) {
          const validCourses = data.filter(
            (c) =>
              c.id &&
              c.code &&
              typeof c.creditUnits === "number" &&
              c.grade &&
              ["A", "B", "C", "D", "E", "F"].includes(c.grade)
          );

          if (validCourses.length > 0) {
            onImport(validCourses);
            toast.success(`Imported ${validCourses.length} courses`);
          } else {
            toast.error("No valid courses found in file");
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <CardTitle className="text-2xl font-display">Your Courses</CardTitle>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportJSON}
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              JSON
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-2 relative overflow-hidden"
            >
              <Upload className="w-4 h-4" />
              Import
              <input
                type="file"
                accept=".json"
                onChange={handleImport}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </Button>
            <BulkAddDialog onBulkAdd={handleBulkAdd} />
            <Button
              onClick={handleAddSingleCourse}
              className="gap-2"
              size="sm"
            >
              <Plus className="w-4 h-4" />
              Add Course
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {courses.length > 0 ? (
          courses.map((course, index) => (
            <div
              key={course.id}
              ref={(el) => {
                if (el) {
                  courseRefs.current.set(course.id, el);
                } else {
                  courseRefs.current.delete(course.id);
                }
              }}
            >
              <CourseCard
                course={course}
                gradingScale={gradingScale}
                onUpdate={(updated) => onUpdateCourse(course.id, updated)}
                onDelete={() => {
                  onDeleteCourse(course.id);
                  toast.success("Course deleted");
                }}
                onEnterFromLastField={() => handleEnterFromLastField(index)}
              />
            </div>
          ))
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-lg mb-4">No courses added yet</p>
            <p className="text-sm">
              Click "Add Course" to add one, or "Bulk Add" to add multiple at once
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
