import { TaskInput } from "@/components/task-input";
import { TaskItem } from "@/components/task-item";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useThemeColor } from "@/hooks/use-theme-color";
import { Task } from "@/types/task";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function TaskManagerScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");

  const searchInputRef = useRef<TextInput>(null);
  const fabColor = useThemeColor({ light: "#007AFF", dark: "#0A84FF" }, "tint");
  const iconColor = useThemeColor({ light: "#666", dark: "#aaa" }, "text");
  const textColor = useThemeColor({}, "text");
  const borderColor = useThemeColor({ light: "#e0e0e0", dark: "#333" }, "text");
  const placeholderColor = useThemeColor(
    { light: "#999", dark: "#666" },
    "text"
  );

  // debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // filter tasks based on search query
  const filteredTasks = useMemo(() => {
    if (!debouncedSearchQuery.trim()) {
      return tasks;
    }

    const query = debouncedSearchQuery.toLowerCase().trim();
    const isExplicitTagSearch = query.startsWith("#");
    const searchTerm = isExplicitTagSearch ? query.slice(1) : query;

    return tasks.filter((task) => {
      // explicit tag search with # prefix
      if (isExplicitTagSearch) {
        return task.tags.some((tag) => tag.toLowerCase().includes(searchTerm));
      }

      // check if query exactly matches any tag
      const exactTagMatch = task.tags.some(
        (tag) => tag.toLowerCase() === searchTerm
      );
      if (exactTagMatch) {
        return true;
      }

      // check for partial tag match
      const partialTagMatch = task.tags.some((tag) =>
        tag.toLowerCase().includes(searchTerm)
      );

      // text search (title + description)
      const titleMatch = task.title.toLowerCase().includes(searchTerm);
      const descriptionMatch = task.description
        .toLowerCase()
        .includes(searchTerm);

      return titleMatch || descriptionMatch || partialTagMatch;
    });
  }, [tasks, debouncedSearchQuery]);

  const handleAddTask = (
    title: string,
    description: string,
    tags: string[]
  ) => {
    const newTask: Task = {
      id: Date.now().toString(),
      title,
      description,
      tags,
      completed: false,
    };
    setTasks([newTask, ...tasks]);
  };

  const handleEditTask = (
    id: string,
    title: string,
    description: string,
    tags: string[]
  ) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, title, description, tags } : task
      )
    );
  };

  const handleOpenEdit = (task: Task) => {
    setEditingTask(task);
    setIsModalVisible(true);
  };

  const handleToggleComplete = (id: string) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
    setEditingTask(null);
  };

  const handleOpenAddModal = () => {
    setIsSearchActive(false);
    setSearchQuery("");
    setIsModalVisible(true);
  };

  const toggleSearch = () => {
    if (!isSearchActive) {
      setIsSearchActive(true);
      setTimeout(() => searchInputRef.current?.focus(), 100);
    } else {
      setIsSearchActive(false);
      setSearchQuery("");
    }
  };

  const handleSearchBlur = () => {
    if (!searchQuery.trim()) {
      setIsSearchActive(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          {!isSearchActive && (
            <ThemedText type="title" style={styles.headerText}>
              Inbox
            </ThemedText>
          )}

          {isSearchActive && (
            <View style={[styles.searchContainer, { borderColor }]}>
              <Ionicons name="search" size={20} color={iconColor} />
              <TextInput
                ref={searchInputRef}
                style={[styles.searchInput, { color: textColor }]}
                placeholder="Search tasks or #tags"
                placeholderTextColor={placeholderColor}
                value={searchQuery}
                onChangeText={setSearchQuery}
                onBlur={handleSearchBlur}
                autoCapitalize="none"
                autoCorrect={false}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery("")}>
                  <Ionicons name="close-circle" size={20} color={iconColor} />
                </TouchableOpacity>
              )}
            </View>
          )}

          <TouchableOpacity
            onPress={toggleSearch}
            style={styles.searchIconButton}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name={isSearchActive ? "close" : "search"}
              size={24}
              color={iconColor}
            />
          </TouchableOpacity>
        </View>

        {/* task Count / search results count */}
        {tasks.length > 0 && (
          <ThemedText style={styles.taskCount}>
            {debouncedSearchQuery.trim()
              ? `${filteredTasks.length} result${
                  filteredTasks.length !== 1 ? "s" : ""
                }`
              : `${tasks.filter((t) => !t.completed).length} active, ${
                  tasks.filter((t) => t.completed).length
                } completed`}
          </ThemedText>
        )}
      </View>

      <ScrollView style={styles.taskList}>
        {filteredTasks.length === 0 ? (
          <View style={styles.emptyState}>
            {debouncedSearchQuery.trim() ? (
              <>
                <ThemedText style={styles.emptyText}>
                  No tasks match &ldquo;{debouncedSearchQuery}&rdquo;
                </ThemedText>
                <TouchableOpacity onPress={() => setSearchQuery("")}>
                  <ThemedText style={styles.clearSearchText}>
                    Clear search
                  </ThemedText>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <ThemedText style={styles.emptyText}>No tasks yet</ThemedText>
                <ThemedText style={styles.emptySubtext}>
                  Tap the + button to add a task
                </ThemedText>
              </>
            )}
          </View>
        ) : (
          filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggleComplete={handleToggleComplete}
              onDelete={handleDeleteTask}
              onEdit={handleOpenEdit}
            />
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: fabColor }]}
        onPress={handleOpenAddModal}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>

      <TaskInput
        visible={isModalVisible}
        onClose={handleCloseModal}
        onAddTask={handleAddTask}
        editingTask={editingTask}
        onEditTask={handleEditTask}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 4,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  headerText: {
    fontSize: 24,
    fontWeight: "bold",
    flex: 1,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    padding: 0,
  },
  searchIconButton: {
    padding: 4,
  },
  taskCount: {
    fontSize: 14,
    opacity: 0.6,
  },
  taskList: {
    flex: 1,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 8,
  },
  emptyText: {
    fontSize: 18,
    opacity: 0.5,
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.4,
  },
  clearSearchText: {
    fontSize: 16,
    color: "#007AFF",
    marginTop: 8,
  },
  fab: {
    position: "absolute",
    right: 30,
    bottom: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
