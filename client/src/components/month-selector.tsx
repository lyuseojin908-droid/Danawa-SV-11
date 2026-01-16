import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "lucide-react";

interface MonthSelectorProps {
  value: string;
  onChange: (value: string) => void;
  availableMonths: string[];
}

export function MonthSelector({ value, onChange, availableMonths }: MonthSelectorProps) {
  const formatMonth = (month: string) => {
    const [year, m] = month.split("-");
    return `${year}년 ${parseInt(m)}월`;
  };

  return (
    <div className="flex items-center gap-2">
      <Calendar className="h-4 w-4 text-muted-foreground" />
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-[160px]" data-testid="select-month">
          <SelectValue placeholder="월 선택">
            {value && formatMonth(value)}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {availableMonths.map((month) => (
            <SelectItem key={month} value={month} data-testid={`option-month-${month}`}>
              {formatMonth(month)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
