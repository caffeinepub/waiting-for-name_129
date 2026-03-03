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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Semester } from "@/types/gpa";
import { Plus } from "lucide-react";

interface SemesterSelectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  semesters: Semester[];
  onSelect: (semesterId: string | "new", newSemesterName?: string) => void;
}

export default function SemesterSelector({
  open,
  onOpenChange,
  semesters,
  onSelect,
}: SemesterSelectorProps) {
  const [selectedSemester, setSelectedSemester] = useState<string>(
    semesters.length > 0 ? semesters[0].id : "new"
  );
  const [isCreatingNew, setIsCreatingNew] = useState(semesters.length === 0);
  const [newSemesterName, setNewSemesterName] = useState(
    `Semester ${semesters.length + 1}`
  );

  const handleConfirm = () => {
    if (isCreatingNew || selectedSemester === "new") {
      onSelect("new", newSemesterName);
    } else {
      onSelect(selectedSemester);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Select Semester</DialogTitle>
          <DialogDescription>
            Choose which semester to add the imported courses to.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {semesters.length > 0 && !isCreatingNew ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="semester-select">Existing Semester</Label>
                <Select value={selectedSemester} onValueChange={setSelectedSemester}>
                  <SelectTrigger id="semester-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {semesters.map((semester) => (
                      <SelectItem key={semester.id} value={semester.id}>
                        {semester.name} ({semester.courses.length} courses)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Or</span>
                </div>
              </div>

              <Button
                variant="outline"
                onClick={() => setIsCreatingNew(true)}
                className="w-full gap-2"
              >
                <Plus className="w-4 h-4" />
                Create New Semester
              </Button>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="new-semester-name">New Semester Name</Label>
                <Input
                  id="new-semester-name"
                  value={newSemesterName}
                  onChange={(e) => setNewSemesterName(e.target.value)}
                  placeholder="e.g., Semester 1, Fall 2024"
                />
              </div>

              {semesters.length > 0 && (
                <Button
                  variant="outline"
                  onClick={() => setIsCreatingNew(false)}
                  className="w-full"
                >
                  Choose Existing Semester Instead
                </Button>
              )}
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={isCreatingNew && !newSemesterName.trim()}>
            Continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
