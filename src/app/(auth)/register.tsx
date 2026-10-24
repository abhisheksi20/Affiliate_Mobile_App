import { PasswordInput } from "@/components/password-input";
import { api, ApiRequestError, type AuthResponse } from "@/lib/api";
import { saveSession } from "@/lib/session";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { z } from "zod";

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your name")
    .max(80, "Use 80 characters or fewer"),
  email: z
    .string()
    .trim()
    .email("Enter a valid email")
    .max(254, "Enter a valid email"),
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .max(72, "Use 72 characters or fewer"),
  payoutLabel: z
    .string()
    .trim()
    .max(80, "Use 80 characters or fewer")
    .optional(),
});

type Values = z.infer<typeof schema>;

export default function RegisterScreen() {
  const router = useRouter();
  const [formError, setFormError] = useState("");
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "", payoutLabel: "" },
  });

  async function onSubmit(values: Values) {
    setFormError("");
    try {
      const data = await api<AuthResponse>("/api/v1/auth/register", {
        method: "POST",
        auth: false,
        body: { ...values, payoutLabel: values.payoutLabel || undefined },
      });
      await saveSession({
        accessToken: data.tokens.accessToken,
        refreshToken: data.tokens.refreshToken,
        user: data.user,
      });
      router.replace("/(tabs)/home");
    } catch (error) {
      setFormError(
        error instanceof ApiRequestError
          ? error.message
          : "Registration failed.",
      );
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.screen}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Join the program</Text>
        <Text style={styles.subtitle}>
          You will get a referral code as soon as the account is created.
        </Text>
        <Field
          label="Name"
          error={form.formState.errors.name?.message}
          control={form.control}
          name="name"
          maxLength={80}
        />
        <Field
          label="Email"
          error={form.formState.errors.email?.message}
          control={form.control}
          name="email"
          keyboardType="email-address"
          maxLength={254}
        />
        <Field
          label="Password"
          error={form.formState.errors.password?.message}
          control={form.control}
          name="password"
          secure
          maxLength={72}
        />
        <Field
          label="Payout label (optional)"
          error={form.formState.errors.payoutLabel?.message}
          control={form.control}
          name="payoutLabel"
          maxLength={80}
        />
        {formError ? <Text style={styles.error}>{formError}</Text> : null}
        <Pressable
          style={styles.button}
          onPress={() => {
            void form.handleSubmit(onSubmit)();
          }}
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : null}
          <Text style={styles.buttonText}>
            {form.formState.isSubmitting
              ? "Creating account..."
              : "Create account"}
          </Text>
        </Pressable>
        <Link href="/(auth)/login" style={styles.link}>
          Already have an account? Sign in
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({
  label,
  name,
  control,
  error,
  secure,
  keyboardType,
  maxLength,
}: {
  label: string;
  name: "name" | "email" | "password" | "payoutLabel";
  control: ReturnType<typeof useForm<Values>>["control"];
  error?: string;
  secure?: boolean;
  keyboardType?: "email-address" | "default";
  maxLength: number;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Controller
        control={control}
        name={name}
        render={({ field }) =>
          secure ? (
            <PasswordInput
              autoCapitalize="none"
              maxLength={maxLength}
              value={field.value || ""}
              onChangeText={field.onChange}
            />
          ) : (
            <TextInput
              style={styles.input}
              value={field.value || ""}
              onChangeText={field.onChange}
              autoCapitalize={name === "name" ? "words" : "none"}
              keyboardType={keyboardType || "default"}
              maxLength={maxLength}
              placeholderTextColor="#8a8a8a"
            />
          )
        }
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 24, paddingTop: 72, backgroundColor: "#f6f7f9" },
  title: { fontSize: 32, fontWeight: "700" },
  subtitle: { marginTop: 8, marginBottom: 24, color: "#555" },
  field: { marginBottom: 14 },
  label: { marginBottom: 6, fontWeight: "600" },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    color: "#111",
  },
  button: {
    backgroundColor: "#111",
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  buttonText: { color: "#fff", fontWeight: "700" },
  link: { marginTop: 18, textAlign: "center", color: "#111" },
  error: { color: "#9b1c1c", marginTop: 6 },
});
