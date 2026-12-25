"use client";

import { useState, useEffect } from "react";
import { practiceService } from "@/services/practiceService";
import type { Practice } from "@/types";

interface PracticeMap {
  [code: string]: {
    color: string;
    name: string;
  };
}

export function usePractices() {
  const [practices, setPractices] = useState<Practice[]>([]);
  const [practiceMap, setPracticeMap] = useState<PracticeMap>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchPractices = async () => {
      try {
        setIsLoading(true);
        const data = await practiceService.getAll();
        setPractices(data);

        // Create a map for quick lookup
        const map: PracticeMap = {};
        data.forEach((practice) => {
          map[practice.code] = {
            color: practice.color,
            name: practice.name,
          };
        });
        setPracticeMap(map);
      } catch (err) {
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPractices();
  }, []);

  const getPracticeColor = (code: string | null | undefined): string | undefined => {
    if (!code) return undefined;
    return practiceMap[code]?.color;
  };

  const getPracticeName = (code: string | null | undefined): string | undefined => {
    if (!code) return undefined;
    return practiceMap[code]?.name;
  };

  return {
    practices,
    practiceMap,
    isLoading,
    error,
    getPracticeColor,
    getPracticeName,
  };
}
