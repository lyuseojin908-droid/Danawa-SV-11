import { Card } from "@/components/ui/card";
import { TrendingUp, Car, Award, BarChart3 } from "lucide-react";
import type { CarSalesRecord } from "@shared/schema";

interface StatsBarProps {
  records: CarSalesRecord[];
}

export function StatsBar({ records }: StatsBarProps) {
  const totalSales = records.reduce((sum, r) => sum + r.sales, 0);
  const avgGrowth = records.length > 0 
    ? records.reduce((sum, r) => sum + r.momPct, 0) / records.length * 100
    : 0;
  const topGainer = records.length > 0 
    ? records.reduce((max, r) => r.momAbs > max.momAbs ? r : max, records[0])
    : null;
  const maxRankUp = records.length > 0
    ? records.reduce((max, r) => r.rankChange > max.rankChange ? r : max, records[0])
    : null;

  const stats = [
    {
      label: "표시 모델 수",
      value: records.length.toLocaleString("ko-KR"),
      suffix: "개",
      icon: Car,
    },
    {
      label: "총 판매량",
      value: totalSales.toLocaleString("ko-KR"),
      suffix: "대",
      icon: BarChart3,
    },
    {
      label: "평균 증가율",
      value: avgGrowth.toFixed(1),
      suffix: "%",
      icon: TrendingUp,
      highlight: avgGrowth > 0,
    },
    {
      label: "최다 증가",
      value: topGainer?.modelName || "-",
      suffix: topGainer ? `+${topGainer.momAbs.toLocaleString("ko-KR")}대` : "",
      icon: Award,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((stat, i) => (
        <Card key={i} className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-10 w-10 rounded-md bg-muted">
              <stat.icon className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground truncate">{stat.label}</p>
              <p className={`font-semibold truncate ${stat.highlight ? "text-chart-1" : ""}`}>
                {stat.value}
                <span className="text-muted-foreground font-normal text-sm ml-1">
                  {stat.suffix}
                </span>
              </p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
