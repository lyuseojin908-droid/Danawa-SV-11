import type { RadarData, CarSalesRecord } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getRadarData(month: string, nation: "domestic" | "export"): Promise<RadarData | undefined>;
  saveRadarData(data: RadarData): Promise<void>;
}

export class MemStorage implements IStorage {
  private radarData: Map<string, RadarData>;

  constructor() {
    this.radarData = new Map();
  }

  private getKey(month: string, nation: string): string {
    return `${month}-${nation}`;
  }

  async getRadarData(month: string, nation: "domestic" | "export"): Promise<RadarData | undefined> {
    return this.radarData.get(this.getKey(month, nation));
  }

  async saveRadarData(data: RadarData): Promise<void> {
    this.radarData.set(this.getKey(data.month, data.nation), data);
  }
}

export const storage = new MemStorage();
