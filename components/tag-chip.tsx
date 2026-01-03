import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { ThemedText } from "./themed-text";

const TAG_COLORS = [
  "#FF6B6B", // red
  "#4ECDC4", // teal
  "#45B7D1", // blue
  "#FFA07A", // salmon
  "#98D8C8", // mint
  "#FFD93D", // yellow
  "#C7CEEA", // lavender
  "#FF8ED4", // pink
  "#95E1D3", // aqua
  "#F38181", // coral
];

// hash function to consistently assign same color to same tag
export function getTagColor(tag: string): string {
  let hash = 0;
  for (let i = 0; i < tag.length; i++) {
    hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  }
  return TAG_COLORS[Math.abs(hash) % TAG_COLORS.length];
}

// helper to determine if text should be light or dark based on background
// https://stackoverflow.com/questions/946544/good-text-foreground-color-for-a-given-background-color
function getContrastColor(hexColor: string): string {
  // convert hex to RGB
  const r = parseInt(hexColor.slice(1, 3), 16);
  const g = parseInt(hexColor.slice(3, 5), 16);
  const b = parseInt(hexColor.slice(5, 7), 16);

  // calculate relative luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  // return dark text for light backgrounds, light text for dark backgrounds
  return luminance > 0.6 ? "#000000" : "#FFFFFF";
}

interface TagChipProps {
  tag: string;
  color: string;
  size: "small" | "medium";
  onDelete?: () => void;
}

export function TagChip({
  tag,
  color,
  onDelete,
  size = "medium",
}: TagChipProps) {
  const textColor = getContrastColor(color);
  const isSmall = size === "small";

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: color },
        isSmall ? styles.containerSmall : styles.containerMedium,
      ]}
    >
      <ThemedText
        style={[
          styles.text,
          { color: textColor },
          isSmall ? styles.textSmall : styles.textMedium,
        ]}
      >
        #{tag}
      </ThemedText>
      {onDelete && (
        <TouchableOpacity
          onPress={onDelete}
          style={styles.deleteButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name="close-circle"
            size={isSmall ? 14 : 16}
            color={textColor}
          />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    gap: 4,
  },
  containerSmall: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  containerMedium: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  text: {
    fontWeight: "600",
  },
  textSmall: {
    fontSize: 12,
  },
  textMedium: {
    fontSize: 14,
  },
  deleteButton: {
    marginLeft: 2,
  },
});
