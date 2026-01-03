import { useThemeColor } from "@/hooks/use-theme-color";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { TagChip, getTagColor } from "./tag-chip";
import { ThemedText } from "./themed-text";
import { ThemedView } from "./themed-view";

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  tags: string[];
}

interface TaskItemProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
}

export function TaskItem({
  task,
  onToggleComplete,
  onDelete,
  onEdit,
}: TaskItemProps) {
  const borderColor = useThemeColor({ light: "#e0e0e0", dark: "#333" }, "text");
  const completedColor = useThemeColor({ light: "#999", dark: "#666" }, "text");
  const iconColor = useThemeColor({ light: "#666", dark: "#aaa" }, "text");
  const deleteColor = "#FF3B30";

  return (
    <ThemedView style={[styles.container, { borderColor }]}>
      <TouchableOpacity
        style={styles.checkboxContainer}
        onPress={() => onToggleComplete(task.id)}
      >
        <Ionicons
          name={task.completed ? "checkmark-circle" : "ellipse-outline"}
          size={28}
          color={task.completed ? "#34C759" : iconColor}
        />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.contentContainer}
        onPress={() => onEdit(task)}
        activeOpacity={0.7}
      >
        <ThemedText
          style={[
            styles.title,
            task.completed && {
              textDecorationLine: "line-through",
              color: completedColor,
            },
          ]}
        >
          {task.title}
        </ThemedText>
        {task.description ? (
          <ThemedText
            style={[
              styles.description,
              task.completed && { color: completedColor },
            ]}
          >
            {task.description}
          </ThemedText>
        ) : null}

        {task.tags && task.tags.length > 0 && (
          <View style={styles.tagsContainer}>
            {task.tags.map((tag, index) => (
              <TagChip
                key={index}
                tag={tag}
                color={getTagColor(tag)}
                size="small"
              />
            ))}
          </View>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => onDelete(task.id)}
      >
        <Ionicons name="trash-outline" size={22} color={deleteColor} />
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  checkboxContainer: {
    padding: 4,
  },
  contentContainer: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  description: {
    fontSize: 14,
    opacity: 0.8,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
  },
  deleteButton: {
    padding: 8,
  },
});
