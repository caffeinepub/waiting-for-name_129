import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Course, GradingScale, LetterGrade } from "@/types/gpa";
import { GRADE_OPTIONS } from "@/lib/gpa-calculator";

interface CourseFormProps {
  gradingScale: GradingScale;
  onSubmit: (course: Course) => void;
  onCancel: () => void;
}

export default function CourseForm({
  gradingScale,
  onSubmit,
  onCancel,
}: CourseFormProps) {
  const [code, setCode] = useState("");
  const [creditUnits, setCreditUnits] = useState<number>(3);
  const [grade, setGrade] = useState<LetterGrade>("A");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!code.trim() || creditUnits <= 0) {
      return;
    }

    const newCourse: Course = {
      id: crypto.randomUUID(),
      code: code.trim(),
      creditUnits,
      grade,
    };

    onSubmit(newCourse);

    // Reset form
    setCode("");
    setCreditUnits(3);
    setGrade("A");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && code.trim() && creditUnits > 0) {
      handleSubmit(e as any);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-primary/5 border-2 border-dashed border-primary/20 rounded-lg p-4 space-y-4"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-foreground">Add New Course</h3>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onCancel}
          className="h-8 w-8"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label
            htmlFor="code"
            className="text-xs font-medium text-muted-foreground mb-1 block"
          >
            Course Code *
          </label>
          <Input
            id="code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g., CSC 301"
            required
            autoFocus
          />
        </div>

        <div>
          <label
            htmlFor="units"
            className="text-xs font-medium text-muted-foreground mb-1 block"
          >
            Credit Units *
          </label>
          <Input
            id="units"
            type="number"
            min="0"
            step="0.5"
            value={creditUnits}
            onChange={(e) => setCreditUnits(parseFloat(e.target.value) || 0)}
            onKeyDown={handleKeyDown}
            required
          />
        </div>

        <div>
          <label
            htmlFor="grade"
            className="text-xs font-medium text-muted-foreground mb-1 block"
          >
            Grade *
          </label>
          <Select value={grade} onValueChange={(v) => setGrade(v as LetterGrade)}>
            <SelectTrigger id="grade">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {GRADE_OPTIONS.map((g) => (
                <SelectItem key={g} value={g}>
                  {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex gap-2 justify-end">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={!code.trim() || creditUnits <= 0}
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Course
        </Button>
      </div>
    </form>
  );
}
