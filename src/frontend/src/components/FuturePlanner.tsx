import { useState } from "react";
import { Plus, Target, Calculator, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GradingScale, LetterGrade, PlannedCourse } from "@/types/gpa";
import { calculateRequiredGPA, calculateProjectedCGPA, GRADE_OPTIONS } from "@/lib/gpa-calculator";
import { toast } from "sonner";

interface FuturePlannerProps {
  currentCGPA: number;
  currentUnits: number;
  plannedCourses: PlannedCourse[];
  gradingScale: GradingScale;
  onAddPlannedCourse: (course: PlannedCourse) => void;
  onUpdatePlannedCourse: (courseId: string, updated: Partial<PlannedCourse>) => void;
  onDeletePlannedCourse: (courseId: string) => void;
}

export default function FuturePlanner({
  currentCGPA,
  currentUnits,
  plannedCourses,
  gradingScale,
  onAddPlannedCourse,
  onUpdatePlannedCourse,
  onDeletePlannedCourse,
}: FuturePlannerProps) {
  const [isAddingCourse, setIsAddingCourse] = useState(false);
  const [newCourseCode, setNewCourseCode] = useState("");
  const [newCourseUnits, setNewCourseUnits] = useState("");
  const [targetCGPA, setTargetCGPA] = useState("");

  const maxGPA = gradingScale === "5.0" ? 5.0 : 4.0;
  const totalPlannedUnits = plannedCourses.reduce((sum, c) => sum + c.creditUnits, 0);

  const requiredGPA = targetCGPA
    ? calculateRequiredGPA(currentCGPA, currentUnits, parseFloat(targetCGPA), totalPlannedUnits)
    : null;

  const projectedCGPA = calculateProjectedCGPA(currentCGPA, currentUnits, plannedCourses, gradingScale);

  const handleAddCourse = () => {
    if (!newCourseCode.trim() || !newCourseUnits || parseFloat(newCourseUnits) <= 0) {
      toast.error("Please provide a valid course code and credit units");
      return;
    }

    const course: PlannedCourse = {
      id: Date.now().toString(),
      code: newCourseCode.trim(),
      creditUnits: parseFloat(newCourseUnits),
    };

    onAddPlannedCourse(course);
    setNewCourseCode("");
    setNewCourseUnits("");
    setIsAddingCourse(false);
    toast.success("Planned course added");
  };

  return (
    <div className="space-y-6">
      {/* Current Status */}
      <Card className="shadow-card border-2">
        <CardContent className="pt-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Current CGPA</p>
              <p className="text-3xl font-display font-bold font-mono-num text-foreground">
                {currentCGPA.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">
                Completed Units
              </p>
              <p className="text-3xl font-display font-bold font-mono-num text-foreground">
                {currentUnits}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Planning Tools */}
      <Tabs defaultValue="target" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="target" className="gap-2">
            <Target className="w-4 h-4" />
            Target CGPA
          </TabsTrigger>
          <TabsTrigger value="scenario" className="gap-2">
            <Calculator className="w-4 h-4" />
            Grade Scenario
          </TabsTrigger>
        </TabsList>

        {/* Target CGPA Mode */}
        <TabsContent value="target" className="space-y-4">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-xl font-display">Calculate Required GPA</CardTitle>
              <CardDescription>
                Enter your target CGPA to see what GPA you need in upcoming courses
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="targetCGPA">Target CGPA</Label>
                <Input
                  id="targetCGPA"
                  type="number"
                  step="0.01"
                  min="0"
                  max={maxGPA}
                  value={targetCGPA}
                  onChange={(e) => setTargetCGPA(e.target.value)}
                  placeholder={`Enter target (0.00 - ${maxGPA.toFixed(2)})`}
                  className="font-mono-num text-lg"
                />
              </div>

              {requiredGPA !== null && totalPlannedUnits > 0 && (
                <Card className={`border-2 ${requiredGPA > maxGPA ? "border-destructive" : "border-success"}`}>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-sm font-medium text-muted-foreground mb-2">
                        Required GPA for {totalPlannedUnits} planned units
                      </p>
                      <p className={`text-5xl font-display font-bold font-mono-num ${requiredGPA > maxGPA ? "text-destructive" : "text-success"}`}>
                        {requiredGPA.toFixed(2)}
                      </p>
                      {requiredGPA > maxGPA ? (
                        <p className="text-sm text-destructive mt-3">
                          ⚠️ This target is not achievable with {totalPlannedUnits} units. You would need a GPA above the maximum ({maxGPA.toFixed(1)}).
                        </p>
                      ) : requiredGPA < 0 ? (
                        <p className="text-sm text-muted-foreground mt-3">
                          This target is easily achievable!
                        </p>
                      ) : (
                        <p className="text-sm text-muted-foreground mt-3">
                          You need an average of {requiredGPA.toFixed(2)} across your planned courses
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {totalPlannedUnits === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Add planned courses below to calculate required GPA
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Grade Scenario Mode */}
        <TabsContent value="scenario" className="space-y-4">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-xl font-display">Project Future CGPA</CardTitle>
              <CardDescription>
                Set expected grades for planned courses to see your projected CGPA
              </CardDescription>
            </CardHeader>
            <CardContent>
              {projectedCGPA !== null ? (
                <Card className="border-2 border-primary">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-sm font-medium text-muted-foreground mb-2">
                        Projected CGPA
                      </p>
                      <p className="text-5xl font-display font-bold font-mono-num text-primary">
                        {projectedCGPA.toFixed(2)}
                      </p>
                      <p className="text-sm text-muted-foreground mt-3">
                        Based on {plannedCourses.filter(c => c.grade).length} course(s) with grades
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Add grades to planned courses below to see projected CGPA
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Planned Courses */}
      <Card className="shadow-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl font-display">Planned Courses</CardTitle>
              <CardDescription>
                {totalPlannedUnits} total units · {plannedCourses.length} course{plannedCourses.length !== 1 ? "s" : ""}
              </CardDescription>
            </div>
            <Button
              onClick={() => setIsAddingCourse(true)}
              disabled={isAddingCourse}
              size="sm"
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Course
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {isAddingCourse && (
            <Card className="border-2 border-primary">
              <CardContent className="pt-4 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="courseCode">Course Code *</Label>
                    <Input
                      id="courseCode"
                      value={newCourseCode}
                      onChange={(e) => setNewCourseCode(e.target.value)}
                      placeholder="e.g., CSC 401"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="courseUnits">Credit Units *</Label>
                    <Input
                      id="courseUnits"
                      type="number"
                      min="0.5"
                      step="0.5"
                      value={newCourseUnits}
                      onChange={(e) => setNewCourseUnits(e.target.value)}
                      placeholder="e.g., 3"
                      className="font-mono-num"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleAddCourse} className="flex-1">
                    Add Course
                  </Button>
                  <Button
                    onClick={() => {
                      setIsAddingCourse(false);
                      setNewCourseCode("");
                      setNewCourseUnits("");
                    }}
                    variant="outline"
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {plannedCourses.length > 0 ? (
            <div className="space-y-3">
              {plannedCourses.map((course) => (
                <Card key={course.id} className="border">
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-semibold font-mono truncate">{course.code}</h4>
                          <Badge className="font-mono-num shrink-0">
                            {course.creditUnits} units
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <Label className="text-xs text-muted-foreground">Grade:</Label>
                            <Select
                              value={course.grade || "none"}
                              onValueChange={(value) => {
                                if (value === "none") {
                                  const { grade, ...rest } = course;
                                  onUpdatePlannedCourse(course.id, rest);
                                } else {
                                  onUpdatePlannedCourse(course.id, { grade: value as LetterGrade });
                                }
                              }}
                            >
                              <SelectTrigger className="w-24 h-8">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">None</SelectItem>
                                {GRADE_OPTIONS.map((grade) => (
                                  <SelectItem key={grade} value={grade}>
                                    {grade}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          onDeletePlannedCourse(course.id);
                          toast.success("Planned course removed");
                        }}
                        className="shrink-0 hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No planned courses yet. Add courses to start planning.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
