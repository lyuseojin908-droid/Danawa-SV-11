import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, ExternalLink, Minus } from "lucide-react";
import type { CarSalesRecord } from "@shared/schema";

interface ModelCardProps {
  record: CarSalesRecord;
  index: number;
}

export function ModelCard({ record, index }: ModelCardProps) {
  const isPositive = record.momAbs > 0;
  const isNegative = record.momAbs < 0;
  const isNew = record.prevSales === 0;

  const formatNumber = (n: number) => n.toLocaleString("ko-KR");
  const formatPercent = (n: number) => {
    if (n > 999) return "+999%+";
    return `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`;
  };

  return (
    <Card 
      className="group hover-elevate active-elevate-2 transition-all duration-200"
      data-testid={`card-model-${index}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-muted-foreground w-8">
              {record.rank}
            </span>
            <div>
              <h3 className="font-semibold text-foreground leading-tight" data-testid={`text-model-name-${index}`}>
                {record.modelName}
              </h3>
              <p className="text-sm text-muted-foreground">{record.manufacturer}</p>
            </div>
          </div>
          {isNew && (
            <Badge variant="secondary" className="shrink-0">
              NEW
            </Badge>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-muted-foreground">이번달 판매량</span>
            <span className="text-xl font-bold tabular-nums" data-testid={`text-sales-${index}`}>
              {formatNumber(record.sales)}대
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">전월대비</span>
            <div className="flex items-center gap-2">
              <span 
                className={`font-semibold tabular-nums ${
                  isPositive ? "text-chart-1" : isNegative ? "text-destructive" : "text-muted-foreground"
                }`}
                data-testid={`text-mom-abs-${index}`}
              >
                {record.momAbs >= 0 ? "+" : ""}{formatNumber(record.momAbs)}대
              </span>
              <Badge 
                variant={isPositive ? "default" : isNegative ? "destructive" : "secondary"}
                className={isPositive ? "bg-chart-1 hover:bg-chart-1/90 border-chart-1" : ""}
              >
                {formatPercent(record.momPct * 100)}
              </Badge>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">랭크 변화</span>
            <div className="flex items-center gap-1">
              {record.rankChange > 0 ? (
                <>
                  <TrendingUp className="h-4 w-4 text-chart-1" />
                  <span className="font-semibold text-chart-1" data-testid={`text-rank-change-${index}`}>
                    {record.rankChange}위 상승
                  </span>
                </>
              ) : record.rankChange < 0 ? (
                <>
                  <TrendingDown className="h-4 w-4 text-destructive" />
                  <span className="font-semibold text-destructive" data-testid={`text-rank-change-${index}`}>
                    {Math.abs(record.rankChange)}위 하락
                  </span>
                </>
              ) : (
                <>
                  <Minus className="h-4 w-4 text-muted-foreground" />
                  <span className="font-semibold text-muted-foreground" data-testid={`text-rank-change-${index}`}>
                    변동없음
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => window.open(record.danawaLink, "_blank")}
          data-testid={`button-danawa-link-${index}`}
        >
          <ExternalLink className="h-4 w-4 mr-2" />
          다나와 원문 보기
        </Button>
      </CardFooter>
    </Card>
  );
}
