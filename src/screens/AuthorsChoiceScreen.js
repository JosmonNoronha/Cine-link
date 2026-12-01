// screens/AuthorsChoiceScreen.js
//
// The author's picks. The note is the point of this screen, so it is always shown in full,
// as a quiet quote next to a large poster. No boxes or labels, just poster, title and words.
import React, { useCallback, useMemo, useState } from "react";
import { View, Text, FlatList, Pressable, StyleSheet, RefreshControl } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCustomTheme } from "../contexts/ThemeContext";
import { useTabBarHeight } from "../hooks/useTabBarHeight";
import useDiscoverFeed from "../hooks/useDiscoverFeed";
import RetryState from "../components/shared/RetryState";

const PAD = 20;
const TYPES = [
  { key: "movie", label: "Movies" },
  { key: "tv", label: "Series" },
];

const Pick = React.memo(({ item, onPress, colors, line, soft }) => {
  const rating = item.imdbRating && item.imdbRating !== "N/A" ? item.imdbRating : null;
  const year = item.Year && item.Year !== "N/A" ? item.Year : null;
  const meta = [year, rating ? `★ ${rating}` : null].filter(Boolean).join("  ·  ");

  return (
    <Pressable
      onPress={() => onPress(item)}
      style={({ pressed }) => [styles.pick, { opacity: pressed ? 0.75 : 1 }]}
      accessibilityRole="button"
      accessibilityLabel={`${item.Title}${year ? `, ${year}` : ""}${item.note ? `. Author's note: ${item.note}` : ""}`}
    >
      <View style={[styles.poster, { backgroundColor: soft, borderColor: line }]}>
        <Image source={{ uri: item.Poster }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
      </View>

      <View style={styles.body}>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
          {item.Title}
        </Text>
        {meta ? <Text style={[styles.meta, { color: colors.text }]}>{meta}</Text> : null}
        {item.note ? (
          <View style={styles.quote}>
            <Text style={[styles.note, { color: colors.text }]}>{item.note}</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
});
Pick.displayName = "AuthorsChoicePick";

export default function AuthorsChoiceScreen({ navigation }) {
  const { colors } = useTheme();
  const { theme } = useCustomTheme();
  const isDark = theme === "dark";
  const accent = isDark ? "#74b7ff" : "#2f6bff";
  const selectedBackground = isDark
    ? "rgba(116,183,255,0.20)"
    : "rgba(47,107,255,0.18)";
  const selectedBorder = isDark
    ? "rgba(116,183,255,0.42)"
    : "rgba(47,107,255,0.42)";
  const tabBarHeight = useTabBarHeight();
  const [type, setType] = useState("movie");
  const list = useDiscoverFeed("authors-choice", { type });

  const soft = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)";
  const line = isDark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.12)";

  const openDetails = useCallback(
    (item) => item?.imdbID && navigation.navigate("Details", { imdbID: item.imdbID }),
    [navigation],
  );
  const renderItem = useCallback(
    ({ item }) => <Pick item={item} onPress={openDetails} colors={colors} line={line} soft={soft} />,
    [openDetails, colors, line, soft],
  );
  const Divider = useMemo(() => {
    const D = () => <View style={[styles.divider, { backgroundColor: line }]} />;
    return D;
  }, [line]);

  const skeleton = (
    <View style={{ paddingHorizontal: PAD }}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={styles.pick}>
          <View style={[styles.poster, { backgroundColor: soft, borderColor: "transparent" }]} />
          <View style={[styles.body, { gap: 10 }]}>
            <View style={[styles.skelLine, { width: "70%", backgroundColor: soft }]} />
            <View style={[styles.skelLine, { width: "30%", height: 10, backgroundColor: soft }]} />
            <View style={[styles.skelLine, { width: "95%", height: 10, backgroundColor: soft, marginTop: 6 }]} />
            <View style={[styles.skelLine, { width: "85%", height: 10, backgroundColor: soft }]} />
          </View>
        </View>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={["top"]}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={[styles.back, { borderColor: line }]} accessibilityRole="button" accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </Pressable>
        <Text style={[styles.screenTitle, { color: colors.text }]} numberOfLines={1}>
          Author's choice
        </Text>
      </View>

      <View style={[styles.segment, { borderColor: line }]}>
        {TYPES.map((t) => {
          const on = t.key === type;
          return (
            <Pressable
              key={t.key}
              onPress={() => setType(t.key)}
              style={[
                styles.segItem,
                on && {
                  backgroundColor: selectedBackground,
                  borderColor: selectedBorder,
                },
              ]}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
            >
              <Text style={[styles.segText, { color: on ? accent : colors.text, opacity: on ? 1 : 0.6 }]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {list.status === "error" ? (
        <RetryState title="Couldn't load the picks" message="Check your connection and try again." onRetry={list.retry} />
      ) : list.status === "loading" ? (
        skeleton
      ) : (
        <FlatList
          data={list.items}
          keyExtractor={(i) => i.imdbID}
          renderItem={renderItem}
          ItemSeparatorComponent={Divider}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: PAD, paddingBottom: tabBarHeight + 16, flexGrow: 1 }}
          initialNumToRender={4}
          windowSize={7}
          refreshControl={<RefreshControl refreshing={list.refreshing} onRefresh={list.reload} tintColor={colors.primary} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="ribbon-outline" size={36} color={colors.text} style={{ opacity: 0.25 }} />
              <Text style={[styles.emptyText, { color: colors.text }]}>No picks here yet.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: PAD, paddingTop: 8, paddingBottom: 14 },
  back: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  screenTitle: { flex: 1, fontSize: 22, fontWeight: "800", letterSpacing: -0.5 },

  segment: { flexDirection: "row", marginHorizontal: PAD, padding: 3, borderRadius: 16, borderWidth: 1, gap: 3, marginBottom: 6 },
  segItem: { flex: 1, height: 34, borderRadius: 13, borderWidth: 1, borderColor: "transparent", alignItems: "center", justifyContent: "center" },
  segText: { fontSize: 13.5, fontWeight: "800" },

  pick: { flexDirection: "row", gap: 16, paddingVertical: 18 },
  poster: { width: 104, height: 156, borderRadius: 10, overflow: "hidden", borderWidth: StyleSheet.hairlineWidth },
  body: { flex: 1, paddingTop: 2 },
  title: { fontSize: 18, fontWeight: "800", lineHeight: 23, letterSpacing: -0.3 },
  meta: { fontSize: 13, opacity: 0.5, marginTop: 4 },
  quote: { borderLeftWidth: 2, borderLeftColor: "#673ab7", paddingLeft: 12, marginTop: 14 },
  note: { fontSize: 14.5, lineHeight: 21, opacity: 0.8 },
  divider: { height: StyleSheet.hairlineWidth },

  skelLine: { height: 14, borderRadius: 7 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 60 },
  emptyText: { fontSize: 14.5, opacity: 0.55, textAlign: "center" },
});