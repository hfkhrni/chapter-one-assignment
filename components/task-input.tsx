import { useThemeColor } from "@/hooks/use-theme-color";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { ThemedText } from "./themed-text";

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
}

interface TaskInputProps {
  visible: boolean;
  onClose: () => void;
  onAddTask: (title: string, description: string) => void;
  editingTask?: Task | null;
  onEditTask?: (id: string, title: string, description: string) => void;
}

export function TaskInput({
  visible,
  onClose,
  onAddTask,
  editingTask,
  onEditTask,
}: TaskInputProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const slideAnim = useRef(new Animated.Value(300)).current;
  const titleInputRef = useRef<TextInput>(null);

  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const borderColor = useThemeColor({ light: "#e0e0e0", dark: "#333" }, "text");
  const buttonColor = useThemeColor(
    { light: "#007AFF", dark: "#0A84FF" },
    "tint"
  );

  // populate inputs when editing a task
  useEffect(() => {
    if (visible && editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
    } else if (!visible) {
      // clear inputs when modal closes
      setTitle("");
      setDescription("");
    }
  }, [visible, editingTask]);

  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 80,
        friction: 10,
      }).start();
      // auto focus the title input when modal opens
      setTimeout(() => titleInputRef.current?.focus(), 80);
    } else {
      Animated.timing(slideAnim, {
        toValue: 300,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideAnim]);

  const handleSubmit = () => {
    if (title.trim()) {
      if (editingTask && onEditTask) {
        onEditTask(editingTask.id, title.trim(), description.trim());
      } else {
        onAddTask(title.trim(), description.trim());
      }
      setTitle("");
      setDescription("");
      onClose();
    }
  };

  const handleCancel = () => {
    setTitle("");
    setDescription("");
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <Pressable style={styles.overlay} onPress={handleCancel}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <Pressable onPress={(e) => e.stopPropagation()}>
            <Animated.View
              style={[
                styles.modalContainer,
                {
                  backgroundColor,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <View style={[styles.handle, { backgroundColor: borderColor }]} />

              {/* <ThemedText style={styles.modalTitle}>New Task</ThemedText> */}

              <TextInput
                ref={titleInputRef}
                style={[styles.input, { borderColor, color: textColor }]}
                placeholder="e.g. Apply to Chapter One"
                placeholderTextColor={useThemeColor(
                  { light: "#999", dark: "#666" },
                  "text"
                )}
                value={title}
                onChangeText={setTitle}
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
                blurOnSubmit={false}
              />

              <TextInput
                style={[
                  styles.input,
                  styles.descriptionInput,
                  { borderColor, color: textColor },
                ]}
                placeholder="Description"
                placeholderTextColor={useThemeColor(
                  { light: "#999", dark: "#666" },
                  "text"
                )}
                value={description}
                onChangeText={setDescription}
                multiline
              />

              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[styles.button, styles.cancelButton, { borderColor }]}
                  onPress={handleCancel}
                >
                  <ThemedText style={styles.cancelButtonText}>
                    Cancel
                  </ThemedText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.button,
                    styles.addButton,
                    {
                      backgroundColor: buttonColor,
                      opacity: title.trim() ? 1 : 0.5,
                    },
                  ]}
                  onPress={handleSubmit}
                  disabled={!title.trim()}
                >
                  <ThemedText style={styles.addButtonText}>
                    {editingTask ? "Save Changes" : "Add Task"}
                  </ThemedText>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  keyboardView: {
    justifyContent: "flex-end",
  },
  modalContainer: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: Platform.OS === "ios" ? 40 : 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
    opacity: 0.3,
  },
  // modalTitle: {
  //   fontSize: 20,
  //   fontWeight: "bold",
  //   marginBottom: 16,
  // },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  descriptionInput: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelButton: {
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  addButton: {
    backgroundColor: "#007AFF",
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
