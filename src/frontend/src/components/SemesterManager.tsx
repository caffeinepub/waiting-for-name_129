import { useState, useRef } from "react";
import { Plus, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import CourseCard from "@/components/CourseCard";
import BulkAddDialog from "@/components/BulkAddDialog";
import { Course, GradingScale, Semester } from "@/types/gpa";
import { calculateSemesterGPA } from "@/lib/gpa-calculator";
import { toast } from "sonner";

interface SemesterManagerProps {
  semesters: Semester[];
  gradingScale: GradingScale;
  onAddSemester: () => void;
  onDeleteSemester: (semesterId: string) => void;
  onRenameSemester: (semesterId: string, newName: string) => void;
  onAddCourse: (semesterId: string, course: Course) => void;
  onUpdateCourse: (
    semesterId: string,
    courseId: string,
    updated: Partial<Course>
  ) => void;
  onDeleteCourse: (semesterId: string, courseId: string) => void;
}

export default function SemesterManager({
  semesters,
  gradingScale,
  onAddSemester,
  onDeleteSemester,
  onRenameSemester,
  onAddCourse,
  onUpdateCourse,
  onDeleteCourse,
}: SemesterManagerProps) {
  const [openSemesters, setOpenSemesters] = useState<Record<string, boolean>>(
    () => {
      const lastSemester = semesters[semesters.length - 1];
      return lastSemester ? { [lastSemester.id]: true } : {};
    }
  );
  const [editingSemesterName, setEditingSemesterName] = useState<string | null>(null);
  const [editNameValue, setEditNameValue] = useState("");
  const courseRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const toggleSemester = (semesterId: string) => {
    setOpenSemesters((prev) => ({
      ...prev,
      [semesterId]: !prev[semesterId],
    }));
  };

  const handleStartRename = (semester: Semester) => {
    setEditingSemesterName(semester.id);
    setEditNameValue(semester.name);
  };

  const handleFinishRename = (semesterId: string) => {
    if (editNameValue.trim()) {
      onRenameSemester(semesterId, editNameValue.trim());
      toast.success("Semester renamed");
    }
    setEditingSemesterName(null);
  };

  const handleAddSingleCourse = (semesterId: string) => {
    const newCourse: Course = {
      id: crypto.randomUUID(),
      code: "",
      creditUnits: 0,
      grade: "",
    };
    onAddCourse(semesterId, newCourse);
  };

  const handleBulkAdd = (semesterId: string, count: number) => {
    for (let i = 0; i < count; i++) {
      const newCourse: Course = {
        id: crypto.randomUUID(),
        code: "",
        creditUnits: 0,
        grade: "",
      };
      onAddCourse(semesterId, newCourse);
    }
    toast.success(`Added ${count} empty course rows`);
  };

  const handleEnterFromLastField = (semesterId: string, courses: Course[], currentIndex: number) => {
    const nextIndex = currentIndex + 1;
    if (nextIndex < courses.length) {
      const nextCourse = courses[nextIndex];
      const nextRow = courseRefs.current.get(nextCourse.id);
      const firstInput = nextRow?.querySelector("input") as HTMLInputElement;
      firstInput?.focus();
    } else {
      handleAddSingleCourse(semesterId);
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

  return (
    <div className="space-y-4">
      {semesters.map((semester) => {
        const semesterGPA = calculateSemesterGPA(semester.courses, gradingScale);
        const isOpen = openSemesters[semester.id] ?? false;

        return (
          <Card key={semester.id} className="shadow-card">
            <Collapsible open={isOpen} onOpenChange={() => toggleSemester(semester.id)}>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <CollapsibleTrigger asChild>
                      <Button variant="ghost" size="icon" className="shrink-0">
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </Button>
                    </CollapsibleTrigger>

                    {editingSemesterName === semester.id ? (
                      <input
                        type="text"
                        value={editNameValue}
                        onChange={(e) => setEditNameValue(e.target.value)}
                        onBlur={() => handleFinishRename(semester.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleFinishRename(semester.id);
                          if (e.key === "Escape") setEditingSemesterName(null);
                        }}
                        className="flex-1 px-2 py-1 text-xl font-display font-semibold bg-muted rounded border-2 border-primary focus:outline-none"
                        autoFocus
                      />
                    ) : (
                      <CardTitle
                        className="text-xl font-display cursor-pointer hover:text-primary transition-colors truncate"
                        onClick={() => handleStartRename(semester)}
                      >
                        {semester.name}
                      </CardTitle>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="outline" className="font-mono-num">
                      {semester.courses.length} course{semester.courses.length !== 1 ? "s" : ""}
                    </Badge>
                    {semester.courses.length > 0 && (
                      <Badge className={`${semesterGPA.classificationColor} font-mono-num`}>
                        GPA: {semesterGPA.gpa.toFixed(2)}
                      </Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        if (
                          semester.courses.length === 0 ||
                          confirm(
                            `Delete ${semester.name}? This will remove ${semester.courses.length} course(s).`
                          )
                        ) {
                          onDeleteSemester(semester.id);
                          toast.success("Semester deleted");
                        }
                      }}
                      className="hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {semester.courses.length > 0 && (
                  <CardDescription>
                    {semesterGPA.totalUnits} credit units · {semesterGPA.totalGradePoints.toFixed(2)} grade points
                  </CardDescription>
                )}
              </CardHeader>

              <CollapsibleContent>
                <CardContent className="space-y-4 pt-0">
                  {semester.courses.length > 0 ? (
                    <div className="space-y-3">
                      {semester.courses.map((course, index) => (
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
                            onUpdate={(updated) => onUpdateCourse(semester.id, course.id, updated)}
                            onDelete={() => {
                              onDeleteCourse(semester.id, course.id);
                              toast.success("Course deleted");
                            }}
                            onEnterFromLastField={() => handleEnterFromLastField(semester.id, semester.courses, index)}
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 text-muted-foreground text-sm">
                      No courses in this semester yet
                    </div>
                  )}

                  <div className="flex gap-2 flex-wrap">
                    <Button
                      variant="outline"
                      onClick={() => handleAddSingleCourse(semester.id)}
                      className="gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Course
                    </Button>
                    <BulkAddDialog onBulkAdd={(count) => handleBulkAdd(semester.id, count)} />
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Collapsible>
          </Card>
        );
      })}

      <Button onClick={onAddSemester} variant="outline" className="w-full gap-2">
        <Plus className="w-4 h-4" />
        Add New Semester
      </Button>
    </div>
  );
}
