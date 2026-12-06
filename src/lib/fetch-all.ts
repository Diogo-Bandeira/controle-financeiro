import type { PostgrestError } from "@supabase/supabase-js";

// Limite "Max rows" da API do Supabase: respostas maiores são cortadas silenciosamente.
const TAMANHO_PAGINA = 1000;

type Pagina<T> = PromiseLike<{ data: T[] | null; error: PostgrestError | null }>;

/**
 * Busca todas as linhas paginando com `.range()` até vir uma página incompleta.
 * `consulta` deve montar a query do zero a cada chamada e ter ordenação estável (ex.: `.order("id")`).
 */
export async function fetchAll<T>(consulta: (de: number, ate: number) => Pagina<T>): Promise<{ data: T[]; error: PostgrestError | null }> {
  const linhas: T[] = [];
  for (let de = 0; ; de += TAMANHO_PAGINA) {
    const { data, error } = await consulta(de, de + TAMANHO_PAGINA - 1);
    if (error) return { data: [], error };
    linhas.push(...(data ?? []));
    if (!data || data.length < TAMANHO_PAGINA) return { data: linhas, error: null };
  }
}
