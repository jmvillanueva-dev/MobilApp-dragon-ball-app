import { useEffect, useState } from "react";
import { CharacterService } from "../../data/services/character.service";
import {
  Character,
  CharacterFilters,
} from "../../domain/models/Character.model";

/**
 * Hook personalizado para manejar la lista de personajes
 *
 * Responsabilidades:
 * - Obtener lista de personajes
 * - Manejar estados de carga
 * - Manejar errores
 * - Implementar paginación
 */
export const useCharacters = (initialPage: number = 1) => {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(initialPage);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [filters, setFilters] = useState<CharacterFilters>({});
  const [debouncedFilters, setDebouncedFilters] = useState<CharacterFilters>(
    {}
  );
  const [isFiltering, setIsFiltering] = useState<boolean>(false);

  /**
   * Función para cargar personajes (paginación normal)
   */
  const fetchCharacters = async (pageNumber: number) => {
    try {
      setLoading(true);
      setError(null);
      setIsFiltering(false);

      const response = await CharacterService.getCharacters(pageNumber, 10);

      // Validar que la respuesta tenga la estructura esperada
      if (!response || !response.items) {
        console.warn("Invalid API response structure:", response);
        setCharacters([]);
        setHasMore(false);
        return;
      }

      if (pageNumber === 1) {
        setCharacters(response.items || []);
      } else {
        // Agregar más personajes (paginación)
        setCharacters((prev) => [...prev, ...(response.items || [])]);
      }

      // Verificar si hay más páginas - validar que meta existe
      if (
        response.meta &&
        typeof response.meta.currentPage === "number" &&
        typeof response.meta.totalPages === "number"
      ) {
        setHasMore(response.meta.currentPage < response.meta.totalPages);
      } else {
        setHasMore(false);
      }
    } catch (err) {
      setError("Error al cargar personajes. Intenta nuevamente.");
      console.error("fetchCharacters error:", err);
      setCharacters([]);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Función para filtrar personajes (sin paginación)
   */
  const filterCharacters = async (filterParams: CharacterFilters) => {
    try {
      setLoading(true);
      setError(null);
      setIsFiltering(true);

      const response = await CharacterService.filterCharacters(filterParams);

      // Los filtros devuelven directamente un array
      if (Array.isArray(response)) {
        setCharacters(response);
        setHasMore(false); // Los filtros no tienen paginación
      } else {
        console.warn("Invalid filter response:", response);
        setCharacters([]);
        setHasMore(false);
      }
    } catch (err) {
      setError("Error al buscar personajes. Intenta nuevamente.");
      console.error("filterCharacters error:", err);
      setCharacters([]);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Manejar cambios en los filtros
   */
  const handleFiltersChange = (newFilters: CharacterFilters) => {
    setFilters(newFilters);
    setPage(1);
  };

  /**
   * Limpiar todos los filtros
   */
  const clearFilters = () => {
    const emptyFilters: CharacterFilters = {};
    setFilters(emptyFilters);
    setDebouncedFilters(emptyFilters);
    setPage(1);
  };

  /**
   * Cargar más personajes (siguiente página)
   * Solo funciona en modo paginación (no en filtros)
   */
  const loadMore = () => {
    if (!loading && hasMore && !isFiltering) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchCharacters(nextPage);
    }
  };

  /**
   * Recargar personajes (pull to refresh)
   */
  const refresh = () => {
    clearFilters();
    fetchCharacters(1);
  };

  // Debouncing effect para filtros
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilters(filters);
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [filters]);

  // Effect para realizar búsqueda cuando cambian los filtros debouncificados
  useEffect(() => {
    setPage(1);

    // Verificar si hay algún filtro aplicado
    const hasFilters = Object.values(debouncedFilters).some(
      (value) => value && value.trim() !== ""
    );

    if (hasFilters) {
      // Si hay filtros, usar la API de filtros
      filterCharacters(debouncedFilters);
    } else {
      // Si no hay filtros, cargar personajes normales con paginación
      fetchCharacters(1);
    }
  }, [debouncedFilters]);

  // Cargar personajes al montar el componente (solo una vez)
  useEffect(() => {
    fetchCharacters(1);
  }, []);

  return {
    characters,
    loading,
    error,
    filters,
    handleFiltersChange,
    clearFilters,
    loadMore,
    refresh,
    hasMore,
    isFiltering,
  };
};
