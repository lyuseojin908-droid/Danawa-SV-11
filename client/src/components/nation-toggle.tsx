import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Flag, Globe } from "lucide-react";

interface NationToggleProps {
  value: "domestic" | "export";
  onChange: (value: "domestic" | "export") => void;
}

export function NationToggle({ value, onChange }: NationToggleProps) {
  return (
    <ToggleGroup 
      type="single" 
      value={value}
      onValueChange={(v) => v && onChange(v as "domestic" | "export")}
      className="bg-muted rounded-md p-1"
    >
      <ToggleGroupItem
        value="domestic"
        className="data-[state=on]:bg-background data-[state=on]:shadow-sm px-4 gap-2"
        data-testid="toggle-domestic"
      >
        <Flag className="h-4 w-4" />
        <span>국산</span>
      </ToggleGroupItem>
      <ToggleGroupItem
        value="export"
        className="data-[state=on]:bg-background data-[state=on]:shadow-sm px-4 gap-2"
        data-testid="toggle-export"
      >
        <Globe className="h-4 w-4" />
        <span>수입</span>
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
