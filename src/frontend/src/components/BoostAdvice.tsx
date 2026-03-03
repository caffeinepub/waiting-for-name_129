import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Lightbulb, TrendingUp, ArrowUp } from "lucide-react";
import { Course, GradingScale } from "@/types/gpa";
import { getGenericTips, generatePersonalizedAdvice, getImpactDescription } from "@/lib/advice-generator";

interface BoostAdviceProps {
  courses: Course[];
  gradingScale: GradingScale;
}

export default function BoostAdvice({ courses, gradingScale }: BoostAdviceProps) {
  const genericTips = getGenericTips();
  const personalizedAdvice = generatePersonalizedAdvice(courses, gradingScale);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Generic Tips */}
      <Card className="shadow-card">
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
              <Lightbulb className="w-5 h-5 text-warning" />
            </div>
            <div>
              <CardTitle className="text-xl font-display">Study Tips</CardTitle>
              <CardDescription>General advice to improve your GPA</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px] pr-4">
            <ul className="space-y-3">
              {genericTips.map((tip, index) => (
                <li key={index} className="flex gap-3 text-sm">
                  <span className="text-primary font-bold shrink-0">·</span>
                  <span className="text-muted-foreground leading-relaxed">{tip}</span>
                </li>
              ))}
            </ul>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Personalized Advice */}
      <Card className="shadow-card">
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-success" />
            </div>
            <div>
              <CardTitle className="text-xl font-display">Personalized Advice</CardTitle>
              <CardDescription>Course-specific improvement opportunities</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {personalizedAdvice.length > 0 ? (
            <ScrollArea className="h-[500px] pr-4">
              <div className="space-y-4">
                {personalizedAdvice.map((impact) => (
                  <Card key={impact.courseId} className="border-2 hover:border-primary transition-colors">
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold font-mono truncate">{impact.courseCode}</h4>
                            <Badge variant="outline" className="font-mono-num shrink-0">
                              {impact.creditUnits} units
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">
                            {getImpactDescription(impact)}
                          </p>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs text-muted-foreground">Current:</span>
                              <Badge variant="outline" className="font-mono-num">
                                {impact.currentGrade}
                              </Badge>
                            </div>
                            <ArrowUp className="w-3 h-3 text-success" />
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs text-muted-foreground">Target:</span>
                              <Badge className="bg-success text-success-foreground font-mono-num">
                                {impact.suggestedGrade}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <div className="text-2xl font-display font-bold text-success font-mono-num">
                            +{impact.gpaIncrease.toFixed(2)}
                          </div>
                          <div className="text-xs text-muted-foreground">GPA boost</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-8 h-8 text-success" />
              </div>
              <h3 className="text-lg font-semibold mb-2">All courses at maximum grade!</h3>
              <p className="text-sm text-muted-foreground">
                {courses.length > 0
                  ? "Excellent work! You're already achieving the highest grades in all your courses."
                  : "Add some courses to see personalized improvement suggestions."}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
