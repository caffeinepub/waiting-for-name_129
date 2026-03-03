import { useState, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { FileUp, Upload, AlertCircle } from "lucide-react";
import { GradingScale } from "@/types/gpa";
import { extractText, parseCourses, convertToAppCourses, ParsedCourse } from "@/lib/ocr-parser";
import { cn } from "@/lib/utils";

interface OCRUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gradingScale: GradingScale;
  onCoursesExtracted: (courses: ParsedCourse[]) => void;
}

export default function OCRUploadDialog({
  open,
  onOpenChange,
  gradingScale,
  onCoursesExtracted,
}: OCRUploadDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const [contextScale, setContextScale] = useState<GradingScale>(gradingScale);
  const [institutionName, setInstitutionName] = useState("");
  const [documentType, setDocumentType] = useState("transcript");

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      validateAndSetFile(droppedFile);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      validateAndSetFile(selectedFile);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    const validTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
    
    if (!validTypes.includes(selectedFile.type.toLowerCase())) {
      setError("Please upload a PDF, JPG, or PNG file");
      return;
    }
    
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (selectedFile.size > maxSize) {
      setError("File size must be less than 10MB");
      return;
    }
    
    setFile(selectedFile);
    setError(null);
  };

  const handleProcess = async () => {
    if (!file) return;
    
    setIsProcessing(true);
    setProgress(0);
    setError(null);
    
    try {
      // Simulate progress during extraction
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 10, 90));
      }, 500);
      
      // Extract text from document
      const extractedText = await extractText(file);
      
      clearInterval(progressInterval);
      setProgress(95);
      
      // Parse courses from text
      const parsedCourses = parseCourses(extractedText, {
        gradingScale: contextScale,
        institutionName: institutionName || undefined,
        documentType,
      });
      
      setProgress(100);
      
      if (parsedCourses.length === 0) {
        setError(
          "No courses could be detected. Please check the document quality or try manual entry."
        );
        setIsProcessing(false);
        return;
      }
      
      // Pass parsed courses to parent for preview
      onCoursesExtracted(parsedCourses);
      
      // Reset form
      setTimeout(() => {
        resetForm();
        onOpenChange(false);
      }, 500);
    } catch (err) {
      console.error("OCR processing error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to process document. Please try again or enter courses manually."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setProgress(0);
    setError(null);
    setInstitutionName("");
    setDocumentType("transcript");
  };

  const handleClose = () => {
    if (!isProcessing) {
      resetForm();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Import from Document</DialogTitle>
          <DialogDescription>
            Upload a PDF transcript or grade sheet image. The app will extract course data
            automatically.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Context Form */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="grading-scale">Grading Scale</Label>
              <Select
                value={contextScale}
                onValueChange={(value) => setContextScale(value as GradingScale)}
                disabled={isProcessing}
              >
                <SelectTrigger id="grading-scale">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5.0">5.0 Scale</SelectItem>
                  <SelectItem value="4.0">4.0 Scale</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="institution">Institution Name (Optional)</Label>
              <Input
                id="institution"
                placeholder="e.g., University of Lagos"
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
                disabled={isProcessing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="doc-type">Document Type</Label>
              <Select
                value={documentType}
                onValueChange={setDocumentType}
                disabled={isProcessing}
              >
                <SelectTrigger id="doc-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="transcript">Official Transcript</SelectItem>
                  <SelectItem value="grade-sheet">Grade Sheet</SelectItem>
                  <SelectItem value="portal-screenshot">Portal Screenshot</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* File Upload Dropzone */}
          <div
            className={cn(
              "relative rounded-lg border-2 border-dashed p-8 transition-colors",
              isDragging
                ? "border-primary bg-primary/5"
                : "border-border bg-muted/20 hover:bg-muted/40",
              isProcessing && "pointer-events-none opacity-60"
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input
              type="file"
              id="file-upload"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileSelect}
              disabled={isProcessing}
              className="sr-only"
            />
            
            <label
              htmlFor="file-upload"
              className="flex flex-col items-center justify-center cursor-pointer"
            >
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <FileUp className="w-8 h-8 text-primary" />
              </div>
              
              {file ? (
                <div className="text-center">
                  <p className="text-sm font-medium text-foreground mb-1">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-sm font-medium text-foreground mb-1">
                    Drop your file here, or click to browse
                  </p>
                  <p className="text-xs text-muted-foreground">
                    PDF, JPG, or PNG up to 10MB
                  </p>
                </div>
              )}
            </label>
          </div>

          {/* Tips */}
          <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-2">
              Tips for Best Results
            </h4>
            <ul className="text-xs text-blue-800 dark:text-blue-200 space-y-1">
              <li>• Use clear, well-lit photos or high-quality scans</li>
              <li>• Official transcripts work best</li>
              <li>• Ensure text is not blurry or distorted</li>
              <li>• OCR accuracy varies with document quality</li>
            </ul>
          </div>

          {/* Progress */}
          {isProcessing && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Processing document...</span>
                <span className="font-medium">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
              <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isProcessing}
          >
            Cancel
          </Button>
          <Button
            onClick={handleProcess}
            disabled={!file || isProcessing}
            className="gap-2"
          >
            {isProcessing ? (
              <>Processing...</>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Process Document
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
