import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

export function PasswordInput({
  value,
  style,
  allowCopy = true,
  ...props
}: TextInputProps & { allowCopy?: boolean }) {
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.wrap}>
      <TextInput
        {...props}
        value={value}
        secureTextEntry={!visible}
        placeholderTextColor="#8a8a8a"
        style={[styles.input, style]}
      />
      <Pressable
        accessibilityLabel={visible ? "Hide password" : "Show password"}
        onPress={() => setVisible((current) => !current)}
        style={styles.icon}
      >
        <Ionicons
          name={visible ? "eye-off-outline" : "eye-outline"}
          size={20}
          color="#111"
        />
      </Pressable>
      {allowCopy ? (
        <Pressable
          accessibilityLabel="Copy password"
          onPress={() => {
            void Clipboard.setStringAsync(String(value ?? ""));
          }}
          style={styles.icon}
        >
          <Ionicons name="copy-outline" size={18} color="#111" />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
  },
  input: {
    flex: 1,
    padding: 12,
    color: "#111",
  },
  icon: { paddingHorizontal: 8, paddingVertical: 12 },
});
