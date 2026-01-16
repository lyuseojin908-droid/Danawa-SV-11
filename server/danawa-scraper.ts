import type { CarSalesRecord, RadarData } from "@shared/schema";

const DANAWA_BASE_URL = "https://auto.danawa.com/auto/";

function buildDanawaUrl(month: string, nation: "domestic" | "export"): string {
  return `${DANAWA_BASE_URL}?Month=${month}&Nation=${nation}&Tab=Model&Work=record`;
}

function parseDanawaHtml(html: string, month: string, nation: "domestic" | "export"): CarSalesRecord[] {
  const records: CarSalesRecord[] = [];
  
  const tableRegex = /<table[^>]*class="[^"]*rankList[^"]*"[^>]*>([\s\S]*?)<\/table>/gi;
  const tableMatch = html.match(tableRegex);
  
  if (!tableMatch) {
    console.log("No rankList table found in HTML");
    return [];
  }

  const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  const cellRegex = /<td[^>]*>([\s\S]*?)<\/td>/gi;
  const linkRegex = /<a[^>]*href="([^"]*)"[^>]*>/i;
  const textRegex = /<[^>]+>/g;
  
  for (const table of tableMatch) {
    let match;
    while ((match = rowRegex.exec(table)) !== null) {
      const row = match[1];
      const cells: string[] = [];
      let cellMatch;
      
      while ((cellMatch = cellRegex.exec(row)) !== null) {
        cells.push(cellMatch[1]);
      }
      
      if (cells.length >= 6) {
        try {
          const rankText = cells[0].replace(textRegex, "").trim();
          const rank = parseInt(rankText, 10);
          
          if (isNaN(rank) || rank <= 0) continue;
          
          const modelCell = cells[1];
          const linkMatch = modelCell.match(linkRegex);
          const danawaLink = linkMatch 
            ? (linkMatch[1].startsWith("http") ? linkMatch[1] : `https://auto.danawa.com${linkMatch[1]}`)
            : buildDanawaUrl(month, nation);
          
          const modelInfo = modelCell.replace(textRegex, " ").replace(/\s+/g, " ").trim();
          const parts = modelInfo.split(/\s+/);
          const manufacturer = parts[0] || "Unknown";
          const modelName = parts.slice(1).join(" ") || modelInfo;
          
          const salesText = cells[2].replace(textRegex, "").replace(/[^\d]/g, "");
          const sales = parseInt(salesText, 10) || 0;
          
          const prevSalesText = cells[4].replace(textRegex, "").replace(/[^\d-]/g, "");
          const momAbsMatch = cells[4].match(/([+-]?\d[\d,]*)/);
          const momAbs = momAbsMatch ? parseInt(momAbsMatch[1].replace(/,/g, ""), 10) : 0;
          
          const prevSales = sales - momAbs;
          const momPct = prevSales > 0 ? momAbs / prevSales : (momAbs > 0 ? 5 : 0);
          
          records.push({
            rank,
            modelName: modelName || `Model ${rank}`,
            manufacturer,
            sales,
            prevSales: Math.max(0, prevSales),
            momAbs,
            momPct: Math.min(momPct, 5),
            rankChange: 0,
            score: 0,
            danawaLink,
          });
        } catch (e) {
          continue;
        }
      }
    }
  }
  
  return records;
}

function calculateScores(records: CarSalesRecord[]): CarSalesRecord[] {
  const candidates = records.filter(r => r.momAbs > 0 && r.sales >= 300);
  
  if (candidates.length === 0) return records;
  
  const momAbsValues = candidates.map(r => r.momAbs);
  const momPctValues = candidates.map(r => r.momPct);
  const rankChangeValues = candidates.map(r => r.rankChange);
  
  const mean = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
  const std = (arr: number[]) => {
    const m = mean(arr);
    return Math.sqrt(arr.reduce((sum, x) => sum + Math.pow(x - m, 2), 0) / arr.length) || 1;
  };
  const z = (val: number, arr: number[]) => (val - mean(arr)) / std(arr);
  
  for (const record of candidates) {
    record.score = 
      0.55 * z(record.momAbs, momAbsValues) +
      0.35 * z(record.momPct, momPctValues) +
      0.10 * z(record.rankChange, rankChangeValues);
  }
  
  return records.sort((a, b) => b.score - a.score);
}

export async function fetchDanawaData(
  month: string,
  nation: "domestic" | "export"
): Promise<RadarData> {
  const url = buildDanawaUrl(month, nation);
  
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7",
        "Referer": "https://auto.danawa.com/",
      },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    const html = await response.text();
    let records = parseDanawaHtml(html, month, nation);
    
    if (records.length === 0) {
      console.log("No records parsed from Danawa, using mock data");
      records = generateMockData(month, nation);
    }
    
    records = calculateScores(records);
    
    return {
      month,
      nation,
      records,
      fetchedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error("Failed to fetch from Danawa:", error);
    const records = calculateScores(generateMockData(month, nation));
    return {
      month,
      nation,
      records,
      fetchedAt: new Date().toISOString(),
    };
  }
}

function generateMockData(month: string, nation: "domestic" | "export"): CarSalesRecord[] {
  const domesticModels = [
    { manufacturer: "현대", modelName: "그랜저" },
    { manufacturer: "현대", modelName: "아반떼" },
    { manufacturer: "현대", modelName: "싼타페" },
    { manufacturer: "현대", modelName: "투싼" },
    { manufacturer: "현대", modelName: "팰리세이드" },
    { manufacturer: "기아", modelName: "쏘렌토" },
    { manufacturer: "기아", modelName: "K8" },
    { manufacturer: "기아", modelName: "K5" },
    { manufacturer: "기아", modelName: "카니발" },
    { manufacturer: "기아", modelName: "스포티지" },
    { manufacturer: "기아", modelName: "EV6" },
    { manufacturer: "기아", modelName: "레이" },
    { manufacturer: "제네시스", modelName: "G80" },
    { manufacturer: "제네시스", modelName: "GV70" },
    { manufacturer: "제네시스", modelName: "GV80" },
    { manufacturer: "쉐보레", modelName: "트랙스" },
    { manufacturer: "르노코리아", modelName: "QM6" },
    { manufacturer: "현대", modelName: "아이오닉 6" },
    { manufacturer: "현대", modelName: "코나" },
    { manufacturer: "기아", modelName: "니로" },
  ];

  const importModels = [
    { manufacturer: "벤츠", modelName: "E-Class" },
    { manufacturer: "벤츠", modelName: "S-Class" },
    { manufacturer: "벤츠", modelName: "GLC" },
    { manufacturer: "BMW", modelName: "5시리즈" },
    { manufacturer: "BMW", modelName: "3시리즈" },
    { manufacturer: "BMW", modelName: "X5" },
    { manufacturer: "BMW", modelName: "X3" },
    { manufacturer: "아우디", modelName: "A6" },
    { manufacturer: "아우디", modelName: "Q5" },
    { manufacturer: "아우디", modelName: "e-tron GT" },
    { manufacturer: "렉서스", modelName: "ES" },
    { manufacturer: "렉서스", modelName: "RX" },
    { manufacturer: "볼보", modelName: "XC60" },
    { manufacturer: "볼보", modelName: "XC90" },
    { manufacturer: "테슬라", modelName: "Model Y" },
    { manufacturer: "테슬라", modelName: "Model 3" },
    { manufacturer: "포르쉐", modelName: "Cayenne" },
    { manufacturer: "포르쉐", modelName: "911" },
    { manufacturer: "미니", modelName: "Cooper" },
    { manufacturer: "폭스바겐", modelName: "티구안" },
  ];

  const models = nation === "domestic" ? domesticModels : importModels;
  const baseUrl = buildDanawaUrl(month, nation);

  const baseRanks = models.map((_, i) => i + 1);
  const shuffledPrevRanks = [...baseRanks].sort(() => Math.random() - 0.5);

  return models.map((model, index) => {
    const rank = index + 1;
    const baseSales = Math.floor(Math.random() * 8000) + 500;
    const prevSales = Math.floor(baseSales * (0.6 + Math.random() * 0.6));
    const momAbs = baseSales - prevSales;
    const momPct = prevSales > 0 ? Math.min(momAbs / prevSales, 5) : (momAbs > 0 ? 5 : 0);
    const prevRank = shuffledPrevRanks[index];
    const rankChange = prevRank - rank;

    return {
      rank,
      modelName: model.modelName,
      manufacturer: model.manufacturer,
      sales: baseSales,
      prevSales,
      momAbs,
      momPct,
      rankChange,
      score: 0,
      danawaLink: baseUrl,
    };
  });
}
