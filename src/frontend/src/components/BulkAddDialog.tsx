import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface BulkAddDialogProps {
  onBulkAdd: (count: number) => void;
}

export default function BulkAddDialog({ onBulkAdd }: BulkAddDialogProps) {
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState<number>(5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (count > 0 && count <= 50) {
      onBulkAdd(count);
      setOpen(false);
      setCount(5); // Reset to default
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Plus className="w-4 h-4" />
          Bulk Add
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Bulk Add Courses</DialogTitle>
            <DialogDescription>
              Add multiple empty course rows at once. You can fill them in later.
            </DialogDescription>
          </DialogHeader>
          <div className="py-6">
            <div className="space-y-2">
              <Label htmlFor="course-count">Number of courses</Label>
              <Input
                id="course-count"
                type="number"
                min="1"
                max="50"
                value={count}
                onChange={(e) => setCount(parseInt(e.target.value) || 1)}
                placeholder="Enter number (1-50)"
                autoFocus
              />
              <p className="text-xs text-muted-foreground">
                Maximum 50 courses at once
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={count < 1 || count > 50}>
              Add {count} Course{count !== 1 ? "s" : ""}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
