import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Award, Trophy, AlertCircle } from "lucide-react";
import { Course, GPAData, GradingScale } from "@/types/gpa";
import { getCompleteCourses } from "@/lib/gpa-calculator";

interface GPASummaryProps {
  gpaData: GPAData;
  gradingScale: GradingScale;
  allCourses: Course[];
}

export default function GPASummary({
  gpaData,
  gradingScale,
  allCourses,
}: GPASummaryProps) {
  const [displayGPA, setDisplayGPA] = useState(0);
  const maxGPA = gradingScale === "5.0" ? 5.0 : 4.0;
  const progressPercentage = (gpaData.gpa / maxGPA) * 100;

  const completeCourses = getCompleteCourses(allCourses);
  const incompleteCount = allCourses.length - completeCourses.length;

  useEffect(() => {
    const duration = 600;
    const steps = 30;
    const increment = (gpaData.gpa - displayGPA) / steps;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      if (currentStep >= steps) {
        setDisplayGPA(gpaData.gpa);
        clearInterval(timer);
      } else {
        setDisplayGPA((prev) => prev + increment);
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [gpaData.gpa]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="shadow-card hover:shadow-card-hover transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Total Units
                </p>
                <p className="text-3xl font-display font-bold font-mono-num text-foreground">
                  {gpaData.totalUnits}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-card-hover transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Grade Points
                </p>
                <p className="text-3xl font-display font-bold font-mono-num text-foreground">
                  {gpaData.totalGradePoints}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                <Award className="w-6 h-6 text-accent" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-card-hover transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Max GPA
                </p>
                <p className="text-3xl font-display font-bold font-mono-num text-foreground">
                  {maxGPA.toFixed(1)}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                <Trophy className="w-6 h-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-card border-2">
        <CardContent className="pt-8 pb-8">
          <div className="space-y-6">
            {incompleteCount > 0 && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-500 shrink-0" />
                <p className="text-sm text-amber-800 dark:text-amber-300">
                  Calculated from {completeCourses.length} of {allCourses.length} courses ({incompleteCount} incomplete)
                </p>
              </div>
            )}
            
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">
                  Your GPA
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="text-6xl font-display font-bold font-mono-num text-foreground transition-gpa animate-count-up">
                    {displayGPA.toFixed(2)}
                  </span>
                  <span className="text-2xl font-medium text-muted-foreground font-mono-num">
                    / {maxGPA.toFixed(1)}
                  </span>
                </div>
              </div>

              <Badge
                className={`${gpaData.classificationColor} px-4 py-2 text-sm font-medium border-0`}
              >
                {gpaData.classification}
              </Badge>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-mono-num font-medium text-foreground">
                  {progressPercentage.toFixed(1)}%
                </span>
              </div>
              <Progress
                value={progressPercentage}
                className="h-3 transition-gpa"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
