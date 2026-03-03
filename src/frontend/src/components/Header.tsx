import { Moon, Sun, RotateCcw, GraduationCap, Calendar } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { GradingScale, AppMode } from "@/types/gpa";
import { Badge } from "@/components/ui/badge";

interface HeaderProps {
  gradingScale: GradingScale;
  onScaleChange: (scale: GradingScale) => void;
  onClearAll: () => void;
  hasCourses: boolean;
  appMode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

export default function Header({
  gradingScale,
  onScaleChange,
  onClearAll,
  hasCourses,
  appMode,
  onModeChange,
}: HeaderProps) {
  const { theme, setTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10">
              <GraduationCap className="w-6 h-6 text-primary" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-lg sm:text-xl font-display font-semibold text-foreground tracking-tight">
                GPA Calculator
              </h1>
              <Badge variant="outline" className="text-xs w-fit">
                {appMode === "single" ? "Single Semester" : "Multi-Semester"}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Mode Toggle */}
            <ToggleGroup
              type="single"
              value={appMode}
              onValueChange={(value) => {
                if (value) onModeChange(value as AppMode);
              }}
              className="bg-muted rounded-md p-1 hidden sm:flex"
            >
              <ToggleGroupItem
                value="single"
                aria-label="Single semester mode"
                className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground text-xs px-2 gap-1"
              >
                <GraduationCap className="w-3 h-3" />
                Single
              </ToggleGroupItem>
              <ToggleGroupItem
                value="multi"
                aria-label="Multi-semester mode"
                className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground text-xs px-2 gap-1"
              >
                <Calendar className="w-3 h-3" />
                Multi
              </ToggleGroupItem>
            </ToggleGroup>

            {/* Grading Scale */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground hidden md:inline">
                Scale:
              </span>
              <ToggleGroup
                type="single"
                value={gradingScale}
                onValueChange={(value) => {
                  if (value) onScaleChange(value as GradingScale);
                }}
                className="bg-muted rounded-md p-1"
              >
                <ToggleGroupItem
                  value="5.0"
                  aria-label="5.0 scale"
                  className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground font-mono-num text-xs px-2"
                >
                  5.0
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="4.0"
                  aria-label="4.0 scale"
                  className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground font-mono-num text-xs px-2"
                >
                  4.0
                </ToggleGroupItem>
              </ToggleGroup>
            </div>

            {hasCourses && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="hover:bg-destructive/10 hover:text-destructive"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span className="sr-only">Reset all data</span>
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Clear all data?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete all your {appMode === "multi" ? "semesters, courses," : "courses"} and reset
                      your GPA calculation. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={onClearAll}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Clear All
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                  <span className="sr-only">Toggle theme</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setTheme("light")}>
                  Light
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")}>
                  Dark
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                  System
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
