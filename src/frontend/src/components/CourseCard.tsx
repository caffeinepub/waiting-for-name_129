import { useRef } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Course, GradingScale, LetterGrade } from "@/types/gpa";
import { GRADE_OPTIONS } from "@/lib/gpa-calculator";

interface CourseCardProps {
  course: Course;
  gradingScale: GradingScale;
  onUpdate: (course: Partial<Course>) => void;
  onDelete: () => void;
  onEnterFromLastField?: () => void;
}

export default function CourseCard({
  course,
  gradingScale,
  onUpdate,
  onDelete,
  onEnterFromLastField,
}: CourseCardProps) {
  const codeInputRef = useRef<HTMLInputElement>(null);
  const unitsInputRef = useRef<HTMLInputElement>(null);

  const isIncomplete = !course.code || !course.code.trim() || course.creditUnits <= 0 || !course.grade;

  const handleKeyDown = (e: React.KeyboardEvent, currentField: "code" | "units" | "grade") => {
    if (e.key === "Tab") {
      // Let default tab behavior work
      return;
    }
    
    if (e.key === "Enter") {
      e.preventDefault();
      if (currentField === "code") {
        unitsInputRef.current?.focus();
      } else if (currentField === "units") {
        // Focus on the grade select trigger
        const gradeSelectTrigger = e.currentTarget.parentElement?.parentElement?.querySelector('[role="combobox"]') as HTMLElement;
        gradeSelectTrigger?.focus();
      } else if (currentField === "grade") {
        // Last field - trigger callback to focus next row or add new
        onEnterFromLastField?.();
      }
    }
  };

  return (
    <div
      className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
        isIncomplete
          ? "border-2 border-dashed border-amber-500/40 bg-amber-50/30 dark:bg-amber-950/10"
          : "border border-border bg-card"
      }`}
    >
      {/* Course Code */}
      <div className="flex-1 min-w-[120px]">
        <Input
          ref={codeInputRef}
          value={course.code}
          onChange={(e) => onUpdate({ code: e.target.value })}
          onKeyDown={(e) => handleKeyDown(e, "code")}
          placeholder="Course Code"
          className={`h-9 ${!course.code || !course.code.trim() ? "border-amber-400/50" : ""}`}
        />
      </div>

      {/* Credit Units */}
      <div className="w-24">
        <Input
          ref={unitsInputRef}
          type="number"
          min="0"
          step="0.5"
          value={course.creditUnits || ""}
          onChange={(e) =>
            onUpdate({
              creditUnits: parseFloat(e.target.value) || 0,
            })
          }
          onKeyDown={(e) => handleKeyDown(e, "units")}
          placeholder="Units"
          className={`h-9 ${course.creditUnits <= 0 ? "border-amber-400/50" : ""}`}
        />
      </div>

      {/* Grade Select */}
      <div className="w-28">
        <Select
          value={course.grade}
          onValueChange={(value) => {
            onUpdate({ grade: value as LetterGrade });
            // After selecting grade, trigger the enter callback
            setTimeout(() => onEnterFromLastField?.(), 100);
          }}
        >
          <SelectTrigger
            className={`h-9 ${!course.grade ? "border-amber-400/50" : ""}`}
            onKeyDown={(e) => handleKeyDown(e, "grade")}
          >
            <SelectValue placeholder="Grade" />
          </SelectTrigger>
          <SelectContent>
            {GRADE_OPTIONS.map((grade) => (
              <SelectItem key={grade} value={grade}>
                {grade}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Delete Button */}
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0 hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">Delete course</span>
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete course?</AlertDialogTitle>
            <AlertDialogDescription>
              {course.code
                ? `Are you sure you want to delete "${course.code}"?`
                : "Are you sure you want to delete this course?"}{" "}
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={onDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
