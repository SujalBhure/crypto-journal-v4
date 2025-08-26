import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface EditCapitalDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  currentCapital: number;
  onSave: (newCapital: number) => void;
}

export function EditCapitalDialog({ isOpen, onOpenChange, currentCapital, onSave }: EditCapitalDialogProps) {
  const [newCapital, setNewCapital] = useState<number | string>(currentCapital);

  const handleSave = () => {
    const capitalValue = typeof newCapital === 'string' ? parseFloat(newCapital) : newCapital;
    if (!isNaN(capitalValue)) {
      onSave(capitalValue);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Capital</DialogTitle>
          <DialogDescription>
            Update your starting capital. This will affect all calculations.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="capital-input" className="text-right">
              Capital
            </Label>
            <Input
              id="capital-input"
              type="number"
              value={newCapital}
              onChange={(e) => setNewCapital(e.target.value)}
              className="col-span-3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSave}>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
