import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Trash2, Plus, Check } from "lucide-react";
import { ParsedCourse } from "@/lib/ocr-parser";
import { LetterGrade, GradingScale } from "@/types/gpa";

interface OCRPreviewTableProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  parsedCourses: ParsedCourse[];
  gradingScale: GradingScale;
  onConfirm: (courses: ParsedCourse[], scale: GradingScale) => void;
}

const GRADE_OPTIONS: LetterGrade[] = ["A", "B", "C", "D", "E", "F"];

export default function OCRPreviewTable({
  open,
  onOpenChange,
  parsedCourses,
  gradingScale: initialScale,
  onConfirm,
}: OCRPreviewTableProps) {
  const [courses, setCourses] = useState<ParsedCourse[]>(parsedCourses);
  const [scale, setScale] = useState<GradingScale>(initialScale);

  // Update courses when parsedCourses changes
  useState(() => {
    setCourses(parsedCourses);
  });

  const handleUpdateCourse = (
    index: number,
    field: keyof ParsedCourse,
    value: string | number
  ) => {
    setCourses((prev) =>
      prev.map((course, i) => (i === index ? { ...course, [field]: value } : course))
    );
  };

  const handleDeleteCourse = (index: number) => {
    setCourses((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddCourse = () => {
    const newCourse: ParsedCourse = {
      code: "",
      creditUnits: 3,
      grade: "A",
      confidence: 1.0,
    };
    setCourses((prev) => [...prev, newCourse]);
  };

  const handleConfirm = () => {
    // Validate all courses have required fields
    const validCourses = courses.filter(
      (course) => course.code.trim() && course.creditUnits > 0 && course.grade
    );
    
    if (validCourses.length === 0) {
      return;
    }
    
    onConfirm(validCourses, scale);
    onOpenChange(false);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300";
    if (confidence >= 0.5) return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300";
    return "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300";
  };

  const hasValidCourses = courses.some(
    (course) => course.code.trim() && course.creditUnits > 0 && course.grade
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Review Extracted Courses</DialogTitle>
          <DialogDescription>
            Review and edit the extracted course data before importing. All fields can be modified.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between py-2">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Grading Scale:</span>
            <Select value={scale} onValueChange={(value) => setScale(value as GradingScale)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5.0">5.0 Scale</SelectItem>
                <SelectItem value="4.0">4.0 Scale</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <Badge variant="secondary" className="text-xs">
            {courses.length} course{courses.length !== 1 ? "s" : ""} detected
          </Badge>
        </div>

        <ScrollArea className="flex-1 -mx-6 px-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[180px]">Course Code</TableHead>
                <TableHead className="w-[120px]">Credit Units</TableHead>
                <TableHead className="w-[120px]">Grade</TableHead>
                <TableHead className="w-[80px] text-center">Conf.</TableHead>
                <TableHead className="w-[60px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.map((course, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <Input
                      value={course.code}
                      onChange={(e) => handleUpdateCourse(index, "code", e.target.value)}
                      placeholder="e.g., CSC 301"
                      className="h-9"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      min="1"
                      max="6"
                      value={course.creditUnits}
                      onChange={(e) =>
                        handleUpdateCourse(index, "creditUnits", parseInt(e.target.value) || 0)
                      }
                      className="h-9"
                    />
                  </TableCell>
                  <TableCell>
                    <Select
                      value={course.grade}
                      onValueChange={(value) => handleUpdateCourse(index, "grade", value)}
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {GRADE_OPTIONS.map((grade) => (
                          <SelectItem key={grade} value={grade}>
                            {grade}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-center">
                      <Badge 
                        variant="outline" 
                        className={`text-xs px-1.5 py-0.5 ${getConfidenceColor(course.confidence)}`}
                      >
                        {Math.round(course.confidence * 100)}%
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteCourse(index)}
                      className="h-9 w-9 text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>

        <div className="flex items-center justify-between pt-4 border-t">
          <Button variant="outline" onClick={handleAddCourse} className="gap-2">
            <Plus className="w-4 h-4" />
            Add Course
          </Button>

          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirm} disabled={!hasValidCourses} className="gap-2">
              <Check className="w-4 h-4" />
              Confirm Import ({courses.filter(c => c.code.trim() && c.grade).length})
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
