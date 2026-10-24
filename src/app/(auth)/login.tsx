import { PasswordInput } from "@/components/password-input";
import { api, ApiRequestError, type AuthResponse } from "@/lib/api";
import { saveSession } from "@/lib/session";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useRouter } from "expo-router";
import { useState, type ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { z } from "zod";

const schema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email")
    .max(254, "Enter a valid email"),
  password: z
    .string()
    .min(1, "Enter your password")
    .max(72, "Use 72 characters or fewer"),
});

type Values = z.infer<typeof schema>;

export default function LoginScreen() {
  const router = useRouter();
  const [formError, setFormError] = useState("");
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: Values) {
    setFormError("");
    try {
      const data = await api<AuthResponse>("/api/v1/auth/login", {
        method: "POST",
        body: values,
        auth: false,
      });
      if (data.user.role !== "AFFILIATE") {
        void api("/api/v1/auth/logout", {
          method: "POST",
          auth: false,
          body: { refreshToken: data.tokens.refreshToken },
        });
        setFormError(
          "This app is for affiliates. Staff accounts use the dashboard.",
        );
        return;
      }
      await saveSession({
        accessToken: data.tokens.accessToken,
        refreshToken: data.tokens.refreshToken,
        user: data.user,
      });
      router.replace("/(tabs)/home");
    } catch (error) {
      setFormError(
        error instanceof ApiRequestError ? error.message : "Sign in failed.",
      );
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={styles.title}>Affiliate</Text>
      <Text style={styles.subtitle}>
        Sign in to see your referrals, commissions, and payouts.
      </Text>
      <Field label="Email" error={form.formState.errors.email?.message}>
        <Controller
          control={form.control}
          name="email"
          render={({ field }) => (
            <TextInput
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              maxLength={254}
              placeholderTextColor="#8a8a8a"
              style={styles.input}
              value={field.value}
              onChangeText={field.onChange}
            />
          )}
        />
      </Field>
      <Field label="Password" error={form.formState.errors.password?.message}>
        <Controller
          control={form.control}
          name="password"
          render={({ field }) => (
            <PasswordInput
              allowCopy={false}
              autoComplete="password"
              maxLength={72}
              value={field.value}
              onChangeText={field.onChange}
            />
          )}
        />
      </Field>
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
          {form.formState.isSubmitting ? "Signing in..." : "Sign in"}
        </Text>
      </Pressable>
      <Link href="/(auth)/register" style={styles.link}>
        Create an affiliate account
      </Link>
    </KeyboardAvoidingView>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#f6f7f9",
  },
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
