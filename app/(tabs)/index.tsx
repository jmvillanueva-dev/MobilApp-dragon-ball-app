import React from "react";
import { FlatList, RefreshControl, Text, View } from "react-native";
import { AdvancedFilter } from "../../components/AdvancedFilter";
import { CharacterCard } from "../../components/CharacterCard";
import { ErrorState } from "../../components/ErrorState";
import { LoadingState } from "../../components/LoadingState";
import { Character } from "../../src/domain/models/Character.model";
import { useCharacters } from "../../src/presentation/hooks/useCharacters";
import { globalStyles } from "../../src/presentation/styles/globalStyles";

/**
 * Pantalla principal de personajes
 */
export default function CharactersScreen() {
  const {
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
  } = useCharacters();

  // Estado de carga inicial
  if (loading && (!characters || characters.length === 0)) {
    return <LoadingState message="Cargando personajes..." />;
  }

  // Estado de error
  if (error && (!characters || characters.length === 0)) {
    return <ErrorState message={error} />;
  }

  // Renderizar cada personaje
  const renderCharacter = ({ item }: { item: Character }) => (
    <CharacterCard character={item} />
  );

  // Footer de la lista
  const renderFooter = () => {
    if (!loading) return null;
    return (
      <View style={globalStyles.footerLoader}>
        <Text>Cargando más personajes...</Text>
      </View>
    );
  };

  // Componente cuando no hay resultados
  const renderEmptyComponent = () => {
    if (loading) return null;

    // Verificar si hay filtros aplicados
    const hasFilters = Object.values(filters).some(
      (value) => value && value.trim() !== ""
    );

    return (
      <View style={globalStyles.emptyContainer}>
        <Text style={globalStyles.emptyText}>
          {hasFilters
            ? "No se encontraron personajes con los filtros aplicados"
            : "No hay personajes disponibles"}
        </Text>
      </View>
    );
  };

  return (
    <View style={globalStyles.container}>
      <AdvancedFilter
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onClearFilters={clearFilters}
      />
      <FlatList
        data={characters || []}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderCharacter}
        onEndReached={!isFiltering ? loadMore : undefined}
        onEndReachedThreshold={0.5}
        ListFooterComponent={!isFiltering ? renderFooter : null}
        ListEmptyComponent={renderEmptyComponent}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} />
        }
        contentContainerStyle={globalStyles.listContent}
      />
    </View>
  );
}
