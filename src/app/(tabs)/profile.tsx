import { SkeletonBlock } from "@/components/skeleton";
import { api, ApiRequestError } from "@/lib/api";
import { clearSession, getSession } from "@/lib/session";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Pressable,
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
  payoutLabel: z.string().trim().max(80, "Use 80 characters or fewer"),
});

type Values = z.infer<typeof schema>;

type MeResponse = {
  user: { name: string; email: string };
  affiliate: { referralCode: string; payoutLabel: string } | null;
};

export default function ProfileScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", payoutLabel: "" },
  });

  useEffect(() => {
    api<MeResponse>("/api/v1/auth/me")
      .then((data) => {
        setEmail(data.user.email);
        setCode(data.affiliate?.referralCode || "");
        form.reset({
          name: data.user.name,
          payoutLabel: data.affiliate?.payoutLabel || "",
        });
      })
      .catch((error) => setMessage(error.message))
      .finally(() => setReady(true));
  }, [form]);

  async function onSubmit(values: Values) {
    setMessage("");
    try {
      await api("/api/v1/me/profile", { method: "PATCH", body: values });
      setMessage("Profile saved");
    } catch (error) {
      setMessage(
        error instanceof ApiRequestError
          ? error.message
          : "Could not save the profile.",
      );
    }
  }

  if (!ready) {
    return (
      <View style={styles.screen}>
        <SkeletonBlock style={{ height: 28, width: "55%" }} />
        <SkeletonBlock style={{ height: 14, width: "70%" }} />
        <SkeletonBlock style={{ height: 14, width: "30%", marginTop: 12 }} />
        <SkeletonBlock style={{ height: 46, width: "100%" }} />
        <SkeletonBlock style={{ height: 14, width: "30%", marginTop: 8 }} />
        <SkeletonBlock style={{ height: 46, width: "100%" }} />
        <SkeletonBlock style={{ height: 48, width: "100%", marginTop: 8 }} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.code}>Code {code || "-"}</Text>
      <Text style={styles.meta}>{email}</Text>
      <Text style={styles.label}>Name</Text>
      <Controller
        control={form.control}
        name="name"
        render={({ field }) => (
          <TextInput
            style={styles.input}
            value={field.value}
            onChangeText={field.onChange}
            maxLength={80}
          />
        )}
      />
      {form.formState.errors.name ? (
        <Text style={styles.error}>{form.formState.errors.name.message}</Text>
      ) : null}
      <Text style={styles.label}>Payout label</Text>
      <Controller
        control={form.control}
        name="payoutLabel"
        render={({ field }) => (
          <TextInput
            style={styles.input}
            value={field.value}
            onChangeText={field.onChange}
            maxLength={80}
          />
        )}
      />
      {form.formState.errors.payoutLabel ? (
        <Text style={styles.error}>
          {form.formState.errors.payoutLabel.message}
        </Text>
      ) : null}
      {message ? <Text style={styles.meta}>{message}</Text> : null}
      <Pressable
        style={styles.button}
        onPress={() => {
          void form.handleSubmit(onSubmit)();
        }}
        disabled={form.formState.isSubmitting}
      >
        {form.formState.isSubmitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Save</Text>
        )}
      </Pressable>
      <Pressable
        style={styles.secondary}
        onPress={async () => {
          const session = await getSession();
          await clearSession();
          if (session) {
            void api("/api/v1/auth/logout", {
              method: "POST",
              auth: false,
              body: { refreshToken: session.refreshToken },
            });
          }
          router.replace("/(auth)/login");
        }}
      >
        <Text>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 8 },
  code: { fontSize: 22, fontWeight: "700" },
  label: { marginTop: 8, fontWeight: "600" },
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
    marginTop: 8,
  },
  buttonText: { color: "#fff", fontWeight: "700" },
  secondary: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
  },
  meta: { color: "#555" },
  error: { color: "#9b1c1c" },
});
