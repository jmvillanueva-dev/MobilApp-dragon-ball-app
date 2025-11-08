import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { CharacterFilters } from "../src/domain/models/Character.model";
import { Colors } from "../src/presentation/styles/globalStyles";

interface AdvancedFilterProps {
  filters: CharacterFilters;
  onFiltersChange: (filters: CharacterFilters) => void;
  onClearFilters: () => void;
}

// Opciones disponibles según la documentación de la API
const GENDER_OPTIONS = ["Male", "Female", "Unknown"] as const;

const RACE_OPTIONS = [
  "Human",
  "Saiyan",
  "Namekian",
  "Majin",
  "Frieza Race",
  "Android",
  "Jiren Race",
  "God",
  "Angel",
  "Evil",
  "Nucleico",
  "Nucleico benigno",
  "Unknown",
] as const;

const AFFILIATION_OPTIONS = [
  "Z Fighter",
  "Red Ribbon Army",
  "Namekian Warrior",
  "Freelancer",
  "Army of Frieza",
  "Pride Troopers",
  "Assistant of Vermoud",
  "God",
  "Assistant of Beerus",
  "Villain",
  "Other",
] as const;

export const AdvancedFilter: React.FC<AdvancedFilterProps> = ({
  filters,
  onFiltersChange,
  onClearFilters,
}) => {
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [tempFilters, setTempFilters] = useState<CharacterFilters>(filters);

  const handleApplyFilters = () => {
    onFiltersChange(tempFilters);
    setShowFilterModal(false);
  };

  const handleClearFilters = () => {
    const emptyFilters: CharacterFilters = {};
    setTempFilters(emptyFilters);
    onClearFilters();
    setShowFilterModal(false);
  };

  const getActiveFiltersCount = () => {
    return Object.values(filters).filter(
      (value) => value && value.trim() !== ""
    ).length;
  };

  const renderFilterButton = () => {
    const activeCount = getActiveFiltersCount();
    return (
      <TouchableOpacity
        style={[
          styles.filterButton,
          activeCount > 0 && styles.filterButtonActive,
        ]}
        onPress={() => {
          setTempFilters(filters);
          setShowFilterModal(true);
        }}
      >
        <Ionicons name="filter" size={21} color={Colors.text} />        
        <Text
          style={[
            styles.filterButtonText,
            activeCount > 0 && styles.filterButtonTextActive,
          ]}
        >
          Filtros {activeCount > 0 && `(${activeCount})`}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderSelectOption = (
    title: string,
    options: readonly string[],
    selectedValue: string | undefined,
    onSelect: (value: string | undefined) => void
  ) => (
    <View style={styles.filterSection}>
      <Text style={styles.filterSectionTitle}>{title}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.optionsContainer}
      >
        <TouchableOpacity
          style={[
            styles.optionChip,
            !selectedValue && styles.optionChipSelected,
          ]}
          onPress={() => onSelect(undefined)}
        >
          <Text
            style={[
              styles.optionText,
              !selectedValue && styles.optionTextSelected,
            ]}
          >
            Todos
          </Text>
        </TouchableOpacity>
        {options.map((option) => (
          <TouchableOpacity
            key={option}
            style={[
              styles.optionChip,
              selectedValue === option && styles.optionChipSelected,
            ]}
            onPress={() =>
              onSelect(selectedValue === option ? undefined : option)
            }
          >
            <Text
              style={[
                styles.optionText,
                selectedValue === option && styles.optionTextSelected,
              ]}
            >
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Barra de búsqueda por nombre */}
      <TextInput
        style={styles.searchInput}
        placeholder="🔍 Buscar por nombre..."
        placeholderTextColor={Colors.textSecondary}
        value={filters.name || ""}
        onChangeText={(text) => onFiltersChange({ ...filters, name: text })}
      />

      {/* Botón de filtros avanzados */}
      {renderFilterButton()}

      {/* Modal de filtros avanzados */}
      <Modal
        visible={showFilterModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filtros Avanzados</Text>
            <TouchableOpacity onPress={() => setShowFilterModal(false)}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {/* Búsqueda por nombre */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Nombre</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="🔍 Buscar por nombre..."
                placeholderTextColor={Colors.textSecondary}
                value={tempFilters.name || ""}
                onChangeText={(text) =>
                  setTempFilters({ ...tempFilters, name: text })
                }
              />
            </View>

            {/* Filtro por género */}
            {renderSelectOption(
              "Género",
              GENDER_OPTIONS,
              tempFilters.gender,
              (gender) =>
                setTempFilters({ ...tempFilters, gender: gender as any })
            )}

            {/* Filtro por raza */}
            {renderSelectOption(
              "Raza",
              RACE_OPTIONS,
              tempFilters.race,
              (race) => setTempFilters({ ...tempFilters, race: race as any })
            )}

            {/* Filtro por afiliación */}
            {renderSelectOption(
              "Afiliación",
              AFFILIATION_OPTIONS,
              tempFilters.affiliation,
              (affiliation) =>
                setTempFilters({
                  ...tempFilters,
                  affiliation: affiliation as any,
                })
            )}
          </ScrollView>

          {/* Botones de acción */}
          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.clearButton}
              onPress={handleClearFilters}
            >
              <Ionicons name="close-circle" size={21} color={Colors.text} />
              <Text style={styles.clearButtonText}>Limpiar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.applyButton}
              onPress={handleApplyFilters}
            >
              <Text style={styles.applyButtonText}>Aplicar</Text>
              <Ionicons
                name="chevron-forward-circle"
                size={21}
                color={Colors.text}
              />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: Colors.background,
  },
  searchInput: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: Colors.text,
    marginBottom: 12,
  },
  filterButton: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.cardBackground,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterButtonText: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontWeight: "500",
  },
  filterButtonTextActive: {
    color: Colors.text,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: Colors.text,
  },
  closeButton: {
    fontSize: 24,
    color: Colors.textSecondary,
    padding: 4,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  filterSection: {
    marginBottom: 24,
  },
  filterSectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 12,
  },
  modalInput: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: Colors.text,
  },
  optionsContainer: {
    flexDirection: "row",
  },
  optionChip: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  optionChipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  optionText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
  optionTextSelected: {
    color: Colors.text,
  },
  modalFooter: {
    flexDirection: "row",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 12,
  },
  clearButton: {
    flex: 1,
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.cardBackground,
    borderRadius: 8,
    padding: 16,
  },
  clearButtonText: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontWeight: "600",
  },
  applyButton: {
    flex: 1,
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    padding: 16,
  },
  applyButtonText: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
});
