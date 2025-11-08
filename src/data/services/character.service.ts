import {
  Character,
  CharacterFilters,
  CharactersResponse,
  FilteredCharactersResponse,
} from "../../domain/models/Character.model";
import { apiClient } from "./api.config";

/**
 * Servicio de Personajes
 * Maneja todas las peticiones relacionadas con personajes
 */
export class CharacterService {
  /**
   * ENDPOINT 1: Obtener lista de personajes con paginación
   * GET /characters?page={page}&limit={limit}
   */
  static async getCharacters(
    page: number = 1,
    limit: number = 10
  ): Promise<CharactersResponse> {
    try {
      const response = await apiClient.get<CharactersResponse>("/characters", {
        params: { page, limit },
      });
      return response.data;
    } catch (error) {
      console.error("Error al obtener personajes:", error);
      throw error;
    }
  }

  /**
   * ENDPOINT 2: Obtener un personaje por ID
   * GET /characters/{id}
   *
   * Retorna toda la información del personaje, incluyendo:
   * - Datos básicos (nombre, ki, raza, etc.)
   * - Transformaciones (array de transformaciones)
   * - Planeta de origen
   */
  static async getCharacterById(id: number): Promise<Character> {
    try {
      const response = await apiClient.get<Character>(`/characters/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error al obtener personaje ${id}:`, error);
      throw error;
    }
  }

  /**
   * ENDPOINT 3: Filtrar personajes (sin paginación)
   * GET /characters?name={name}&race={race}&affiliation={affiliation}&gender={gender}
   *
   * Los filtros no tienen paginación y devuelven directamente un array
   */
  static async filterCharacters(
    filters: CharacterFilters
  ): Promise<FilteredCharactersResponse> {
    try {
      // Construir parámetros de query, excluyendo valores vacíos
      const params: Record<string, string> = {};

      if (filters.name && filters.name.trim()) {
        params.name = filters.name.trim();
      }
      if (filters.race) {
        params.race = filters.race;
      }
      if (filters.affiliation) {
        params.affiliation = filters.affiliation;
      }
      if (filters.gender) {
        params.gender = filters.gender;
      }

      console.log("Filter params:", params);

      const response = await apiClient.get<FilteredCharactersResponse>(
        "/characters",
        {
          params,
        }
      );

      console.log("Filter API Response:", response.data);
      return response.data;
    } catch (error) {
      console.error("Error al filtrar personajes:", error);
      throw error;
    }
  }

  /**
   * ENDPOINT 4: Buscar personajes por nombre solamente
   * GET /characters?name={searchTerm}
   */
  static async searchCharactersByName(
    searchTerm: string
  ): Promise<FilteredCharactersResponse> {
    return this.filterCharacters({ name: searchTerm });
  }
}
