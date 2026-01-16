import { ThemeToggle } from "./theme-toggle";
import { Car, TrendingUp } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center h-10 w-10 rounded-md bg-primary text-primary-foreground">
            <Car className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight flex items-center gap-1.5">
              <span>급상승 레이더</span>
              <TrendingUp className="h-4 w-4 text-chart-1" />
            </h1>
            <p className="text-xs text-muted-foreground hidden sm:block">
              다나와 자동차 판매실적 분석
            </p>
          </div>
        </div>
        
        <ThemeToggle />
      </div>
    </header>
  );
}
