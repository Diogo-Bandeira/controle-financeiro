import { describe, expect, it, vi } from "vitest";
import type { PostgrestError } from "@supabase/supabase-js";
import { fetchAll } from "./fetch-all";

const linhas = Array.from({ length: 2132 }, (_, i) => i);
const paginar = (de: number, ate: number) => Promise.resolve({ data: linhas.slice(de, ate + 1), error: null });

describe("fetchAll", () => {
  it("concatena páginas de 1000 até vir página incompleta", async () => {
    const consulta = vi.fn(paginar);
    const { data, error } = await fetchAll(consulta);
    expect(error).toBeNull();
    expect(data).toEqual(linhas);
    expect(consulta.mock.calls).toEqual([[0, 999], [1000, 1999], [2000, 2999]]);
  });

  it("propaga erro de qualquer página", async () => {
    const erro = { message: "falhou" } as PostgrestError;
    const consulta = vi.fn((de: number, ate: number) => (de === 0 ? paginar(de, ate) : Promise.resolve({ data: null, error: erro })));
    expect(await fetchAll(consulta)).toEqual({ data: [], error: erro });
  });
});
