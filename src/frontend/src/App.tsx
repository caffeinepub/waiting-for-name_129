import { useState, useEffect } from "react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, Upload, Calendar, Lightbulb, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import CourseList from "@/components/CourseList";
import GPASummary from "@/components/GPASummary";
import EmptyState from "@/components/EmptyState";
import SemesterManager from "@/components/SemesterManager";
import BoostAdvice from "@/components/BoostAdvice";
import FuturePlanner from "@/components/FuturePlanner";
import ExportImportControls from "@/components/ExportImportControls";
import OCRUploadDialog from "@/components/OCRUploadDialog";
import OCRPreviewTable from "@/components/OCRPreviewTable";
import SemesterSelector from "@/components/SemesterSelector";
import { Course, GradingScale, Semester, AppMode, PlannedCourse } from "@/types/gpa";
import { calculateGPA, calculateCGPA } from "@/lib/gpa-calculator";
import { ParsedCourse, convertToAppCourses } from "@/lib/ocr-parser";
import { toast } from "sonner";

const STORAGE_KEY = "gpa-calculator-courses";
const SCALE_KEY = "gpa-calculator-scale";
const MODE_KEY = "gpa-calculator-mode";
const SEMESTERS_KEY = "gpa-calculator-semesters";
const PLANNED_KEY = "gpa-calculator-planned-courses";

function App() {
  const [appMode, setAppMode] = useState<AppMode>("single");
  const [gradingScale, setGradingScale] = useState<GradingScale>("5.0");
  const [isLoading, setIsLoading] = useState(true);

  // Single semester mode state
  const [courses, setCourses] = useState<Course[]>([]);

  // Multi-semester mode state
  const [semesters, setSemesters] = useState<Semester[]>([]);

  // Future planner state
  const [plannedCourses, setPlannedCourses] = useState<PlannedCourse[]>([]);

  // OCR import state
  const [ocrDialogOpen, setOcrDialogOpen] = useState(false);
  const [ocrPreviewOpen, setOcrPreviewOpen] = useState(false);
  const [parsedCourses, setParsedCourses] = useState<ParsedCourse[]>([]);
  const [semesterSelectorOpen, setSemesterSelectorOpen] = useState(false);
  const [pendingImportCourses, setPendingImportCourses] = useState<Course[]>([]);
  const [pendingImportScale, setPendingImportScale] = useState<GradingScale>("5.0");

  // Load data from localStorage on mount
  useEffect(() => {
    try {
      const savedMode = localStorage.getItem(MODE_KEY);
      const savedScale = localStorage.getItem(SCALE_KEY);
      const savedCourses = localStorage.getItem(STORAGE_KEY);
      const savedSemesters = localStorage.getItem(SEMESTERS_KEY);
      const savedPlanned = localStorage.getItem(PLANNED_KEY);

      if (savedMode) {
        setAppMode(savedMode as AppMode);
      }
      if (savedScale) {
        setGradingScale(savedScale as GradingScale);
      }
      
      // Migrate courses data: remove 'name' field, ensure 'code' exists
      if (savedCourses) {
        const parsedCourses = JSON.parse(savedCourses);
        const migratedCourses = parsedCourses.map((c: any) => ({
          id: c.id,
          code: c.code || c.name || "Unknown",
          creditUnits: c.creditUnits,
          grade: c.grade,
        }));
        setCourses(migratedCourses);
      }
      
      // Migrate semesters data
      if (savedSemesters) {
        const parsedSemesters = JSON.parse(savedSemesters);
        const migratedSemesters = parsedSemesters.map((s: any) => ({
          ...s,
          courses: s.courses.map((c: any) => ({
            id: c.id,
            code: c.code || c.name || "Unknown",
            creditUnits: c.creditUnits,
            grade: c.grade,
          })),
        }));
        setSemesters(migratedSemesters);
      }
      
      // Migrate planned courses data
      if (savedPlanned) {
        const parsedPlanned = JSON.parse(savedPlanned);
        const migratedPlanned = parsedPlanned.map((c: any) => ({
          id: c.id,
          code: c.code || c.name || "Unknown",
          creditUnits: c.creditUnits,
          grade: c.grade,
        }));
        setPlannedCourses(migratedPlanned);
      }
    } catch (error) {
      console.error("Failed to load saved data:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(MODE_KEY, appMode);
      localStorage.setItem(SCALE_KEY, gradingScale);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
      localStorage.setItem(SEMESTERS_KEY, JSON.stringify(semesters));
      localStorage.setItem(PLANNED_KEY, JSON.stringify(plannedCourses));
    }
  }, [appMode, gradingScale, courses, semesters, plannedCourses, isLoading]);

  // Mode switching with migration
  const handleModeChange = (mode: AppMode) => {
    if (mode === "multi" && semesters.length === 0 && courses.length > 0) {
      // Migrate existing courses to first semester
      const semester: Semester = {
        id: Date.now().toString(),
        name: "Semester 1",
        courses: courses,
      };
      setSemesters([semester]);
      toast.success("Courses moved to Semester 1");
    }
    setAppMode(mode);
  };

  // Single semester handlers
  const handleAddCourse = (course: Course) => {
    setCourses((prev) => [...prev, course]);
  };

  const handleUpdateCourse = (id: string, updatedCourse: Partial<Course>) => {
    setCourses((prev) =>
      prev.map((course) =>
        course.id === id ? { ...course, ...updatedCourse } : course
      )
    );
  };

  const handleDeleteCourse = (id: string) => {
    setCourses((prev) => prev.filter((course) => course.id !== id));
  };

  const handleImport = (importedCourses: Course[]) => {
    setCourses(importedCourses);
  };

  // Multi-semester handlers
  const handleAddSemester = () => {
    const newSemester: Semester = {
      id: Date.now().toString(),
      name: `Semester ${semesters.length + 1}`,
      courses: [],
    };
    setSemesters((prev) => [...prev, newSemester]);
    toast.success("Semester added");
  };

  const handleDeleteSemester = (semesterId: string) => {
    setSemesters((prev) => prev.filter((sem) => sem.id !== semesterId));
  };

  const handleRenameSemester = (semesterId: string, newName: string) => {
    setSemesters((prev) =>
      prev.map((sem) => (sem.id === semesterId ? { ...sem, name: newName } : sem))
    );
  };

  const handleAddCourseToSemester = (semesterId: string, course: Course) => {
    setSemesters((prev) =>
      prev.map((sem) =>
        sem.id === semesterId
          ? { ...sem, courses: [...sem.courses, course] }
          : sem
      )
    );
  };

  const handleUpdateCourseInSemester = (
    semesterId: string,
    courseId: string,
    updated: Partial<Course>
  ) => {
    setSemesters((prev) =>
      prev.map((sem) =>
        sem.id === semesterId
          ? {
              ...sem,
              courses: sem.courses.map((course) =>
                course.id === courseId ? { ...course, ...updated } : course
              ),
            }
          : sem
      )
    );
  };

  const handleDeleteCourseFromSemester = (semesterId: string, courseId: string) => {
    setSemesters((prev) =>
      prev.map((sem) =>
        sem.id === semesterId
          ? { ...sem, courses: sem.courses.filter((c) => c.id !== courseId) }
          : sem
      )
    );
  };

  // Future planner handlers
  const handleAddPlannedCourse = (course: PlannedCourse) => {
    setPlannedCourses((prev) => [...prev, course]);
  };

  const handleUpdatePlannedCourse = (courseId: string, updated: Partial<PlannedCourse>) => {
    setPlannedCourses((prev) =>
      prev.map((course) =>
        course.id === courseId ? { ...course, ...updated } : course
      )
    );
  };

  const handleDeletePlannedCourse = (courseId: string) => {
    setPlannedCourses((prev) => prev.filter((c) => c.id !== courseId));
  };

  const handleImportSemesters = (importedSemesters: Semester[]) => {
    setSemesters(importedSemesters);
  };

  // OCR import handlers
  const handleOCRCoursesExtracted = (extracted: ParsedCourse[]) => {
    setParsedCourses(extracted);
    setOcrPreviewOpen(true);
  };

  const handleOCRConfirm = (confirmedCourses: ParsedCourse[], scale: GradingScale) => {
    const appCourses = convertToAppCourses(confirmedCourses);
    
    if (appMode === "single") {
      // Add directly to single semester mode
      setCourses((prev) => [...prev, ...appCourses]);
      setGradingScale(scale);
      toast.success(`Imported ${appCourses.length} course(s)`);
    } else {
      // Multi-semester mode: show semester selector
      setPendingImportCourses(appCourses);
      setPendingImportScale(scale);
      setSemesterSelectorOpen(true);
    }
  };

  const handleSemesterSelect = (semesterId: string, newSemesterName?: string) => {
    if (semesterId === "new" && newSemesterName) {
      // Create new semester with imported courses
      const newSemester: Semester = {
        id: Date.now().toString(),
        name: newSemesterName,
        courses: pendingImportCourses,
      };
      setSemesters((prev) => [...prev, newSemester]);
      toast.success(`Created "${newSemesterName}" with ${pendingImportCourses.length} course(s)`);
    } else {
      // Add to existing semester
      setSemesters((prev) =>
        prev.map((sem) =>
          sem.id === semesterId
            ? { ...sem, courses: [...sem.courses, ...pendingImportCourses] }
            : sem
        )
      );
      const semester = semesters.find((s) => s.id === semesterId);
      toast.success(`Added ${pendingImportCourses.length} course(s) to ${semester?.name}`);
    }
    
    setGradingScale(pendingImportScale);
    setPendingImportCourses([]);
  };

  // Clear all data
  const handleClearAll = () => {
    setCourses([]);
    setSemesters([]);
    setPlannedCourses([]);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(SEMESTERS_KEY);
    localStorage.removeItem(PLANNED_KEY);
    toast.success("All data cleared");
  };

  // Calculate GPA/CGPA based on mode
  const gpaData =
    appMode === "single"
      ? calculateGPA(courses, gradingScale)
      : calculateCGPA(semesters, gradingScale);

  const allCourses =
    appMode === "single" ? courses : semesters.flatMap((sem) => sem.courses);

  const hasCourses = allCourses.length > 0;

  if (isLoading) {
    return (
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <div className="min-h-screen bg-background bg-grain">
        <Header
          gradingScale={gradingScale}
          onScaleChange={setGradingScale}
          onClearAll={handleClearAll}
          hasCourses={hasCourses}
          appMode={appMode}
          onModeChange={handleModeChange}
        />

        <main className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          {appMode === "single" ? (
            // Single Semester Mode
            <>
              {courses.length === 0 ? (
                <EmptyState onAddCourse={handleAddCourse} />
              ) : (
                <>
                  <GPASummary gpaData={gpaData} gradingScale={gradingScale} allCourses={courses} />
                  <CourseList
                    courses={courses}
                    gradingScale={gradingScale}
                    onAddCourse={handleAddCourse}
                    onUpdateCourse={handleUpdateCourse}
                    onDeleteCourse={handleDeleteCourse}
                    onExport={() => courses}
                    onImport={handleImport}
                  />
                </>
              )}
            </>
          ) : (
            // Multi-Semester Mode
            <>
              {semesters.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                    <Calendar className="w-10 h-10 text-primary" />
                  </div>
                  <h2 className="text-2xl font-display font-semibold mb-2">
                    Start Multi-Semester Tracking
                  </h2>
                  <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                    Track your academic performance across multiple semesters and calculate your
                    cumulative GPA (CGPA).
                  </p>
                  <Button onClick={handleAddSemester} size="lg" className="gap-2">
                    <Calendar className="w-5 h-5" />
                    Add First Semester
                  </Button>
                </div>
              ) : (
                <>
                  <GPASummary gpaData={gpaData} gradingScale={gradingScale} allCourses={allCourses} />

                  <Tabs defaultValue="semesters" className="space-y-6">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="semesters" className="gap-2">
                        <Calendar className="w-4 h-4" />
                        <span className="hidden sm:inline">Semesters & CGPA</span>
                        <span className="sm:hidden">Semesters</span>
                      </TabsTrigger>
                      <TabsTrigger value="advice" className="gap-2">
                        <Lightbulb className="w-4 h-4" />
                        <span className="hidden sm:inline">Boost Advice</span>
                        <span className="sm:hidden">Advice</span>
                      </TabsTrigger>
                      <TabsTrigger value="planner" className="gap-2">
                        <Target className="w-4 h-4" />
                        <span className="hidden sm:inline">Future Planner</span>
                        <span className="sm:hidden">Planner</span>
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="semesters" className="space-y-4">
                      <ExportImportControls
                        semesters={semesters}
                        gradingScale={gradingScale}
                        onImport={handleImportSemesters}
                        onOpenOCR={() => setOcrDialogOpen(true)}
                      />
                      <SemesterManager
                        semesters={semesters}
                        gradingScale={gradingScale}
                        onAddSemester={handleAddSemester}
                        onDeleteSemester={handleDeleteSemester}
                        onRenameSemester={handleRenameSemester}
                        onAddCourse={handleAddCourseToSemester}
                        onUpdateCourse={handleUpdateCourseInSemester}
                        onDeleteCourse={handleDeleteCourseFromSemester}
                      />
                    </TabsContent>

                    <TabsContent value="advice">
                      <BoostAdvice courses={allCourses} gradingScale={gradingScale} />
                    </TabsContent>

                    <TabsContent value="planner">
                      <FuturePlanner
                        currentCGPA={gpaData.gpa}
                        currentUnits={gpaData.totalUnits}
                        plannedCourses={plannedCourses}
                        gradingScale={gradingScale}
                        onAddPlannedCourse={handleAddPlannedCourse}
                        onUpdatePlannedCourse={handleUpdatePlannedCourse}
                        onDeletePlannedCourse={handleDeletePlannedCourse}
                      />
                    </TabsContent>
                  </Tabs>
                </>
              )}
            </>
          )}
        </main>

        <footer className="border-t border-border mt-16 py-8">
          <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-center text-sm text-muted-foreground">
              © 2026. Built with love using{" "}
              <a
                href="https://caffeine.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline font-medium"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </footer>

        <Toaster />

        {/* OCR Import Dialogs */}
        <OCRUploadDialog
          open={ocrDialogOpen}
          onOpenChange={setOcrDialogOpen}
          gradingScale={gradingScale}
          onCoursesExtracted={handleOCRCoursesExtracted}
        />

        <OCRPreviewTable
          open={ocrPreviewOpen}
          onOpenChange={setOcrPreviewOpen}
          parsedCourses={parsedCourses}
          gradingScale={gradingScale}
          onConfirm={handleOCRConfirm}
        />

        <SemesterSelector
          open={semesterSelectorOpen}
          onOpenChange={setSemesterSelectorOpen}
          semesters={semesters}
          onSelect={handleSemesterSelect}
        />
      </div>
    </ThemeProvider>
  );
}

export default App;
