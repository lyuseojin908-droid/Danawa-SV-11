import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { ModelCard } from "@/components/model-card";
import { Filters } from "@/components/filters";
import { MonthSelector } from "@/components/month-selector";
import { NationToggle } from "@/components/nation-toggle";
import { StatsBar } from "@/components/stats-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, TrendingUp, RefreshCw, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { RadarData, FilterOptions, CarSalesRecord } from "@shared/schema";

function getDefaultMonth(): string {
  const now = new Date();
  const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const year = prevMonth.getFullYear();
  const month = String(prevMonth.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}-00`;
}

function getAvailableMonths(): string[] {
  const months: string[] = [];
  const now = new Date();
  for (let i = 1; i <= 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    months.push(`${year}-${month}-00`);
  }
  return months;
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <Card key={i} className="p-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Skeleton className="h-6 w-8" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-20" />
              </div>
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
            <Skeleton className="h-9 w-full" />
          </div>
        </Card>
      ))}
    </div>
  );
}

function EmptyState({ nation }: { nation: string }) {
  return (
    <Card className="p-12 text-center">
      <div className="flex flex-col items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
          <TrendingUp className="h-8 w-8 text-muted-foreground" />
        </div>
        <div>
          <h3 className="font-semibold text-lg mb-1">데이터가 없습니다</h3>
          <p className="text-muted-foreground text-sm">
            선택한 조건에 맞는 {nation === "domestic" ? "국산" : "수입"}차 급상승 모델이 없습니다.
          </p>
        </div>
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const [month, setMonth] = useState(getDefaultMonth());
  const [nation, setNation] = useState<"domestic" | "export">("domestic");
  const [filters, setFilters] = useState<FilterOptions>({
    minSales: 300,
    excludeNewEntry: false,
  });

  const availableMonths = useMemo(() => getAvailableMonths(), []);

  const { data, isLoading, isError, error, refetch } = useQuery<RadarData>({
    queryKey: ["/api/radar", month, nation],
    queryFn: async () => {
      const res = await fetch(`/api/radar?month=${month}&nation=${nation}`);
      if (!res.ok) throw new Error("데이터를 불러오는데 실패했습니다");
      return res.json();
    },
    staleTime: 1000 * 60 * 5,
    retry: 2,
  });

  const filteredRecords = useMemo(() => {
    if (!data?.records) return [];
    return data.records.filter((r: CarSalesRecord) => {
      if (r.sales < filters.minSales) return false;
      if (filters.excludeNewEntry && r.prevSales === 0) return false;
      return true;
    }).slice(0, 20);
  }, [data?.records, filters]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <aside className="w-full lg:w-64 shrink-0 space-y-4">
            <div className="space-y-3">
              <MonthSelector
                value={month}
                onChange={setMonth}
                availableMonths={availableMonths}
              />
              <NationToggle value={nation} onChange={setNation} />
            </div>
            <Filters filters={filters} onFiltersChange={setFilters} />
            
            <Card className="p-4">
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div className="text-xs text-muted-foreground space-y-1">
                  <p>데이터 출처: 다나와 자동차</p>
                  <p>국산: 매월 1일 갱신 (트림 상세 25일)</p>
                  <p>수입: 매월 15일경 갱신</p>
                </div>
              </div>
            </Card>
          </aside>

          <div className="flex-1 min-w-0 space-y-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  {nation === "domestic" ? "국산차" : "수입차"} 급상승 TOP 20
                  <TrendingUp className="h-5 w-5 text-chart-1" />
                </h2>
                <p className="text-sm text-muted-foreground">
                  전월 대비 판매량, 증감률, 순위 변화를 종합 분석한 결과입니다
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                disabled={isLoading}
                data-testid="button-refresh"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                새로고침
              </Button>
            </div>

            {isError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>오류 발생</AlertTitle>
                <AlertDescription>
                  {error instanceof Error ? error.message : "데이터를 불러오는데 실패했습니다"}
                </AlertDescription>
              </Alert>
            )}

            {isLoading && <LoadingSkeleton />}

            {!isLoading && !isError && data && (
              <>
                <StatsBar records={filteredRecords} />
                
                {filteredRecords.length === 0 ? (
                  <EmptyState nation={nation} />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredRecords.map((record, index) => (
                      <ModelCard
                        key={`${record.modelName}-${record.rank}`}
                        record={record}
                        index={index}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t py-6 mt-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            본 대시보드는 다나와 자동차 판매실적 데이터를 기반으로 한 파생 지표 분석 서비스입니다.
          </p>
          <p className="mt-1">
            원문 데이터의 저작권은 다나와에 있으며, 상세 정보는 다나와 원문 페이지에서 확인하세요.
          </p>
        </div>
      </footer>
    </div>
  );
}
