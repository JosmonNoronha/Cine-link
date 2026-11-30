// screens/UpcomingScreen.js
//
// Upcoming releases as a timeline: movies (for your region) and new series in ONE list, sorted by date and
// grouped under sticky headings ("Today", "This week", "Next week", "December", ...). Each card shows the
// poster, a Movie / Series tag, the date with a countdown, and a short synopsis.
import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  SectionList,
  Pressable,
  StyleSheet,
  RefreshControl,
  useWindowDimensions,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCustomTheme } from "../contexts/ThemeContext";
import { useTabBarHeight } from "../hooks/useTabBarHeight";
import useRegion from "../hooks/useRegion";
import useUpcomingTimeline from "../hooks/useUpcomingTimeline";
import RetryState from "../components/shared/RetryState";
import RegionSheet from "../components/discover/RegionSheet";
import { regionName } from "../utils/region";
import { groupItems, parseDay, countdown, dateText } from "../utils/upcomingGroups";

const PAD = 16;
const MOVIE = "#42a5f5";
const SERIES = "#ab47bc";

const Card = React.memo(({ item, onPress, colors, isDark, now }) => {
  const series = item.Type === "series";
  const tint = series ? SERIES : MOVIE;
  const date = parseDay(item.releaseDate);
  const soon = date && countdown(date, now);
  const imminent = soon === "Today" || soon === "Tomorrow";
  const rating = item.imdbRating && item.imdbRating !== "N/A" ? item.imdbRating : null;
  return (
    <Pressable
      onPress={() => onPress(item)}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)", opacity: pressed ? 0.85 : 1 },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${item.Title}, ${series ? "series" : "movie"}${date ? `, ${dateText(date)}, ${soon}` : ""}`}
    >
      <View style={[styles.poster, { backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" }]}>
        <Image source={{ uri: item.Poster }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
      </View>
      <View style={styles.body}>
        <View style={styles.tagRow}>
          <View style={[styles.tag, { backgroundColor: `${tint}26` }]}>
            <Text style={[styles.tagText, { color: tint }]}>{series ? "SERIES" : "MOVIE"}</Text>
          </View>
          {rating ? (
            <View style={styles.rating}>
              <Ionicons name="star" size={11} color="#f5c518" />
              <Text style={[styles.ratingText, { color: colors.text }]}>{rating}</Text>
            </View>
          ) : null}
        </View>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
          {item.Title}
        </Text>
        {date ? (
          <View style={styles.dateRow}>
            <Ionicons name="calendar-outline" size={13} color={colors.text} style={{ opacity: 0.55 }} />
            <Text style={[styles.dateText, { color: colors.text }]}>{dateText(date)}</Text>
            <View style={[styles.pill, imminent ? { backgroundColor: colors.primary } : { backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.07)" }]}>
              <Text style={[styles.pillText, { color: imminent ? "#fff" : colors.text }]}>{soon}</Text>
            </View>
          </View>
        ) : null}
        {item.overview ? (
          <Text style={[styles.overview, { color: colors.text }]} numberOfLines={3}>
            {item.overview}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
});
Card.displayName = "UpcomingCard";

export default function UpcomingScreen({ navigation }) {
  const { colors } = useTheme();
  const { theme } = useCustomTheme();
  const isDark = theme === "dark";
  const { width } = useWindowDimensions();
  const tabBarHeight = useTabBarHeight();

  const [region, setRegion] = useRegion();
  const [regionOpen, setRegionOpen] = useState(false);
  const data = useUpcomingTimeline(region, !!region);

  const now = useMemo(() => new Date(), [data.items]); // eslint-disable-line react-hooks/exhaustive-deps
  const sections = useMemo(() => groupItems(data.items, now), [data.items, now]);
  const total = data.items.length;

  const openDetails = useCallback(
    (item) => item?.imdbID && navigation.navigate("Details", { imdbID: item.imdbID }),
    [navigation],
  );
  const renderItem = useCallback(
    ({ item }) => <Card item={item} onPress={openDetails} colors={colors} isDark={isDark} now={now} />,
    [openDetails, colors, isDark, now],
  );
  const renderHeader = useCallback(
    ({ section }) => (
      <View style={[styles.sectionHead, { backgroundColor: colors.background }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{section.title}</Text>
        <Text style={[styles.sectionCount, { color: colors.text }]}>{section.data.length}</Text>
      </View>
    ),
    [colors],
  );

  const chipBg = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";
  const loading = !region || data.status === "loading";

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={["top"]}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={[styles.back, { backgroundColor: chipBg }]} accessibilityRole="button" accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title2, { color: colors.text }]} numberOfLines={1}>Upcoming</Text>
          {region ? (
            <Text style={[styles.sub, { color: colors.text }]} numberOfLines={1}>
              Movies in {regionName(region)} and new series
            </Text>
          ) : null}
        </View>
        {region ? (
          <Pressable onPress={() => setRegionOpen(true)} style={[styles.region, { backgroundColor: chipBg }]} accessibilityRole="button" accessibilityLabel={`Region ${regionName(region)}. Change`}>
            <Ionicons name="location-outline" size={14} color={colors.text} />
            <Text style={[styles.regionText, { color: colors.text }]}>{region}</Text>
            <Ionicons name="chevron-down" size={12} color={colors.text} style={{ opacity: 0.6 }} />
          </Pressable>
        ) : null}
      </View>

      {data.status === "error" ? (
        <RetryState title="Couldn't load upcoming releases" message="Check your connection and try again." onRetry={data.retry} />
      ) : loading ? (
        <View style={{ paddingHorizontal: PAD, gap: 12 }}>
          {Array.from({ length: 5 }, (_, i) => (
            <View key={i} style={[styles.card, { backgroundColor: chipBg, height: 138, width: width - PAD * 2 }]} />
          ))}
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(i) => i.imdbID}
          renderItem={renderItem}
          renderSectionHeader={renderHeader}
          stickySectionHeadersEnabled
          ItemSeparatorComponent={Separator}
          contentContainerStyle={{ paddingHorizontal: PAD, paddingBottom: tabBarHeight + 16, flexGrow: 1 }}
          initialNumToRender={6}
          windowSize={7}
          refreshControl={<RefreshControl refreshing={data.refreshing} onRefresh={data.reload} tintColor={colors.primary} />}
          ListFooterComponent={total ? <Text style={[styles.footer, { color: colors.text }]}>{total} upcoming releases</Text> : null}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="calendar-outline" size={40} color={colors.text} style={{ opacity: 0.3 }} />
              <Text style={[styles.emptyText, { color: colors.text }]}>Nothing upcoming found right now.</Text>
            </View>
          }
        />
      )}

      <RegionSheet
        visible={regionOpen}
        selected={region}
        onSelect={(code) => {
          setRegion(code);
          setRegionOpen(false);
        }}
        onClose={() => setRegionOpen(false)}
        colors={colors}
      />
    </SafeAreaView>
  );
}

const Separator = () => <View style={{ height: 12 }} />;

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: PAD, paddingTop: 8, paddingBottom: 12 },
  back: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  title2: { fontSize: 24, fontWeight: "800", letterSpacing: -0.5 },
  sub: { fontSize: 12.5, opacity: 0.55, marginTop: 1 },
  region: { flexDirection: "row", alignItems: "center", gap: 5, height: 34, paddingHorizontal: 12, borderRadius: 17 },
  regionText: { fontSize: 13, fontWeight: "800" },
  sectionHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: 14, paddingBottom: 10 },
  sectionTitle: { fontSize: 17, fontWeight: "800", letterSpacing: -0.2 },
  sectionCount: { fontSize: 12.5, fontWeight: "700", opacity: 0.4 },
  card: { flexDirection: "row", gap: 12, padding: 10, borderRadius: 16 },
  poster: { width: 84, height: 126, borderRadius: 10, overflow: "hidden" },
  body: { flex: 1, gap: 5 },
  tagRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  tag: { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  tagText: { fontSize: 10.5, fontWeight: "900", letterSpacing: 0.6 },
  rating: { flexDirection: "row", alignItems: "center", gap: 3 },
  ratingText: { fontSize: 12, fontWeight: "700" },
  title: { fontSize: 16, fontWeight: "800", lineHeight: 20 },
  dateRow: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  dateText: { fontSize: 13, fontWeight: "600", opacity: 0.8 },
  pill: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  pillText: { fontSize: 11.5, fontWeight: "800" },
  overview: { fontSize: 12.5, lineHeight: 17, opacity: 0.6 },
  footer: { textAlign: "center", fontSize: 12, opacity: 0.4, paddingTop: 18 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 60, paddingHorizontal: 32 },
  emptyText: { fontSize: 14.5, opacity: 0.6, textAlign: "center", lineHeight: 20 },
});
