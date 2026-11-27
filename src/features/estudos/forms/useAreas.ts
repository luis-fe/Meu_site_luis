import { useEffect, useState } from "react";
import { api, type Area, type SubArea } from "../../../services/api";

export function useAreas() {
  const [areas, setAreas] = useState<Area[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => {
    api.listarAreas().then(setAreas).catch((e: Error) => setErro(e.message));
  }, []);
  return { areas, erro };
}

export function useSubAreas(area: number | null) {
  const [subAreas, setSubAreas] = useState<SubArea[]>([]);
  useEffect(() => {
    if (!area) {
      setSubAreas([]);
      return;
    }
    let ativo = true;
    api.listarSubAreas(area).then((s) => ativo && setSubAreas(s)).catch(() => ativo && setSubAreas([]));
    return () => {
      ativo = false;
    };
  }, [area]);
  return subAreas;
}
