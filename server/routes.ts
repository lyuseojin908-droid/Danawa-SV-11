import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { fetchDanawaData } from "./danawa-scraper";
import { radarQuerySchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/radar", async (req, res) => {
    try {
      const query = radarQuerySchema.parse({
        month: req.query.month as string | undefined,
        nation: req.query.nation as string | undefined,
      });
      
      const month = query.month || getDefaultMonth();
      const nation = query.nation;
      
      let data = await storage.getRadarData(month, nation);
      
      if (!data) {
        data = await fetchDanawaData(month, nation);
        await storage.saveRadarData(data);
      } else {
        const fetchedAt = new Date(data.fetchedAt);
        const now = new Date();
        const hoursSinceFetch = (now.getTime() - fetchedAt.getTime()) / (1000 * 60 * 60);
        
        if (hoursSinceFetch > 6) {
          data = await fetchDanawaData(month, nation);
          await storage.saveRadarData(data);
        }
      }
      
      res.json(data);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid query parameters", details: error.errors });
      } else {
        console.error("Radar API error:", error);
        res.status(500).json({ error: "Failed to fetch radar data" });
      }
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  return httpServer;
}

function getDefaultMonth(): string {
  const now = new Date();
  const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const year = prevMonth.getFullYear();
  const month = String(prevMonth.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}-00`;
}
