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
import { TagChip, getTagColor } from "./tag-chip";
import { ThemedText } from "./themed-text";

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  tags: string[];
}

interface TaskInputProps {
  visible: boolean;
  onClose: () => void;
  onAddTask: (title: string, description: string, tags: string[]) => void;
  editingTask?: Task | null;
  onEditTask?: (
    id: string,
    title: string,
    description: string,
    tags: string[]
  ) => void;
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
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const slideAnim = useRef(new Animated.Value(300)).current;
  const titleInputRef = useRef<TextInput>(null);
  const tagInputRef = useRef<TextInput>(null);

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
      setTags(editingTask.tags || []);
    } else if (!visible) {
      // clear inputs when modal closes
      setTitle("");
      setDescription("");
      setTags([]);
      setTagInput("");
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
      // add any pending tag input before submitting
      const finalTags = tagInput.trim() ? [...tags, tagInput.trim()] : tags;

      if (editingTask && onEditTask) {
        onEditTask(editingTask.id, title.trim(), description.trim(), finalTags);
      } else {
        onAddTask(title.trim(), description.trim(), finalTags);
      }
      setTitle("");
      setDescription("");
      setTags([]);
      setTagInput("");
      onClose();
    }
  };

  const handleCancel = () => {
    setTitle("");
    setDescription("");
    setTags([]);
    setTagInput("");
    onClose();
  };

  const handleTagInputChange = (text: string) => {
    // check if space was pressed
    if (text.endsWith(" ")) {
      const newTag = text.trim();
      if (newTag && !tags.includes(newTag)) {
        setTags([...tags, newTag]);
        setTagInput("");
      } else {
        setTagInput("");
      }
    } else {
      setTagInput(text);
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleTagKeyPress = (e: any) => {
    // handle backspace on empty input to remove last tag
    if (
      e.nativeEvent.key === "Backspace" &&
      tagInput === "" &&
      tags.length > 0
    ) {
      const newTags = [...tags];
      newTags.pop();
      setTags(newTags);
    }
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

              {/* tags */}
              <View style={styles.tagsSection}>
                <ThemedText style={styles.tagsLabel}>Tags</ThemedText>

                {/* chips display */}
                {tags.length > 0 && (
                  <View style={styles.tagsChipsContainer}>
                    {tags.map((tag, index) => (
                      <TagChip
                        key={index}
                        tag={tag}
                        color={getTagColor(tag)}
                        onDelete={() => handleRemoveTag(tag)}
                        size="medium"
                      />
                    ))}
                  </View>
                )}

                {/* input */}
                <View style={[styles.tagInputContainer, { borderColor }]}>
                  <ThemedText style={styles.hashSymbol}>#</ThemedText>
                  <TextInput
                    ref={tagInputRef}
                    style={[styles.tagInput, { color: textColor }]}
                    placeholder="Add tag (press space to create)"
                    placeholderTextColor={useThemeColor(
                      { light: "#999", dark: "#666" },
                      "text"
                    )}
                    value={tagInput}
                    onChangeText={handleTagInputChange}
                    onKeyPress={handleTagKeyPress}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </View>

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
  tagsSection: {
    marginTop: 8,
    gap: 8,
    marginBottom: 12,
  },
  tagsLabel: {
    fontSize: 14,
    fontWeight: "600",
    opacity: 0.7,
  },
  tagsChipsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    minHeight: 32,
  },
  tagInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  hashSymbol: {
    fontSize: 16,
    fontWeight: "600",
    marginRight: 4,
    opacity: 0.5,
  },
  tagInput: {
    flex: 1,
    fontSize: 16,
    padding: 0,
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
