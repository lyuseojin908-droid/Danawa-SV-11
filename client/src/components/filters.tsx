import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SlidersHorizontal } from "lucide-react";
import type { FilterOptions } from "@shared/schema";

interface FiltersProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
}

export function Filters({ filters, onFiltersChange }: FiltersProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4" />
          필터
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="min-sales" className="text-sm text-muted-foreground">
              최소 판매량
            </Label>
            <span className="text-sm font-medium tabular-nums" data-testid="text-min-sales-value">
              {filters.minSales.toLocaleString("ko-KR")}대
            </span>
          </div>
          <Slider
            id="min-sales"
            min={0}
            max={2000}
            step={50}
            value={[filters.minSales]}
            onValueChange={([value]) => onFiltersChange({ ...filters, minSales: value })}
            className="w-full"
            data-testid="slider-min-sales"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>0대</span>
            <span>2,000대</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Checkbox
            id="exclude-new"
            checked={filters.excludeNewEntry}
            onCheckedChange={(checked) => 
              onFiltersChange({ ...filters, excludeNewEntry: checked === true })
            }
            data-testid="checkbox-exclude-new"
          />
          <Label 
            htmlFor="exclude-new" 
            className="text-sm font-normal cursor-pointer"
          >
            신규 진입(전월 판매 0대) 제외
          </Label>
        </div>
      </CardContent>
    </Card>
  );
}
