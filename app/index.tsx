import { TaskInput } from "@/components/task-input";
import { TaskItem, type Task } from "@/components/task-item";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useThemeColor } from "@/hooks/use-theme-color";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";

export default function TaskManagerScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const fabColor = useThemeColor({ light: "#007AFF", dark: "#0A84FF" }, "tint");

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
    setIsModalVisible(true);
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title" style={styles.headerText}>
          Inbox
        </ThemedText>
        {tasks.length > 0 && (
          <ThemedText style={styles.taskCount}>
            {tasks.filter((t) => !t.completed).length} active,{" "}
            {tasks.filter((t) => t.completed).length} completed
          </ThemedText>
        )}
      </View>

      <ScrollView style={styles.taskList}>
        {tasks.length === 0 ? (
          <View style={styles.emptyState}>
            <ThemedText style={styles.emptyText}>No tasks yet</ThemedText>
            <ThemedText style={styles.emptySubtext}>
              Tap the + button to add a task
            </ThemedText>
          </View>
        ) : (
          tasks.map((task) => (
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
  headerText: {
    fontSize: 24,
    fontWeight: "bold",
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
