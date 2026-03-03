import { useState } from "react";
import { Plus, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import CourseForm from "@/components/CourseForm";
import { Course, GradingScale } from "@/types/gpa";

interface EmptyStateProps {
  onAddCourse: (course: Course) => void;
}

export default function EmptyState({ onAddCourse }: EmptyStateProps) {
  const [isAdding, setIsAdding] = useState(false);

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="max-w-2xl w-full shadow-card">
        <CardContent className="pt-12 pb-12 text-center">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center">
              <BookOpen className="w-10 h-10 text-primary" />
            </div>
          </div>

          {!isAdding ? (
            <>
              <h2 className="text-2xl font-display font-semibold text-foreground mb-2">
                No courses yet
              </h2>
              <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                Start by adding your courses with course codes, grades, and credit units. Your
                GPA will be calculated automatically in real-time.
              </p>

              <Button
                onClick={() => setIsAdding(true)}
                size="lg"
                className="gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Your First Course
              </Button>

              <div className="mt-8 pt-8 border-t border-border">
                <h3 className="text-sm font-medium text-foreground mb-3">
                  Quick Tips
                </h3>
                <div className="grid sm:grid-cols-3 gap-4 text-left max-w-xl mx-auto">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">
                      📚 Add Courses
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Enter course code, credit units, and grade
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">
                      📊 Track GPA
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Real-time calculation and classification
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">
                      💾 Auto-Save
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Data saved locally in your browser
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="max-w-3xl mx-auto">
              <CourseForm
                gradingScale="5.0"
                onSubmit={(course) => {
                  onAddCourse(course);
                  setIsAdding(false);
                }}
                onCancel={() => setIsAdding(false)}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
