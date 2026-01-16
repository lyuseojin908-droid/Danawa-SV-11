import { z } from "zod";

export interface CarSalesRecord {
  rank: number;
  modelName: string;
  manufacturer: string;
  sales: number;
  prevSales: number;
  momAbs: number;
  momPct: number;
  rankChange: number;
  score: number;
  danawaLink: string;
}

export interface RadarData {
  month: string;
  nation: "domestic" | "export";
  records: CarSalesRecord[];
  fetchedAt: string;
}

export const radarQuerySchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}-00$/).optional(),
  nation: z.enum(["domestic", "export"]).default("domestic"),
});

export type RadarQuery = z.infer<typeof radarQuerySchema>;

export interface FilterOptions {
  minSales: number;
  excludeNewEntry: boolean;
}

export const users = {} as any;
export const insertUserSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = { id: string; username: string; password: string };
