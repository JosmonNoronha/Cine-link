import React, { useCallback } from "react";
import { View, Text, FlatList, Pressable, StyleSheet, TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";

const W = 112;
const H = 168;

const Card = React.memo(({ item, onOpen, colors, theme }) => (
  <Pressable
    onPress={() => onOpen(item)}
    style={({ pressed }) => [{ width: W, opacity: pressed ? 0.8 : 1 }]}
    accessibilityRole="button"
    accessibilityLabel={`${item.Title}${item.Year ? `, ${item.Year}` : ""}`}
  >
    <View style={[styles.poster, { backgroundColor: theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" }]}>
      <Image source={{ uri: item.Poster }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
      {item.imdbRating ? (
        <View style={styles.rating}>
          <Ionicons name="star" size={9} color="#f5c518" />
          <Text style={styles.ratingText}>{item.imdbRating}</Text>
        </View>
      ) : null}
    </View>
    <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
      {item.Title}
    </Text>
    {item.Year ? <Text style={[styles.year, { color: colors.text }]}>{item.Year}</Text> : null}
  </Pressable>
));
Card.displayName = "SimilarCard";

const Gap = () => <View style={{ width: 12 }} />;

// "More like this" row at the bottom of Details. Hidden when there is nothing to show.
const SimilarSection = ({ status, items, type, onOpen, onRetry, colors, theme }) => {
  const render = useCallback(
    ({ item }) => <Card item={item} onOpen={onOpen} colors={colors} theme={theme} />,
    [onOpen, colors, theme],
  );
  if (status === "idle" || (status === "ready" && !items.length)) return null;

  const heading = type === "tv" ? "Similar series" : "Similar movies";
  const tile = theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";

  return (
    <View style={[styles.card, { backgroundColor: colors.card }]}>
      <Text style={[styles.heading, { color: colors.text }]}>{heading}</Text>
      {status === "loading" ? (
        <View style={styles.skeletonRow}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={[styles.poster, { backgroundColor: tile }]} />
          ))}
        </View>
      ) : status === "error" ? (
        <View style={styles.errorRow}>
          <Text style={[styles.errorText, { color: colors.text }]}>Couldn't load suggestions.</Text>
          <TouchableOpacity onPress={onRetry} activeOpacity={0.7}>
            <Text style={[styles.retry, { color: colors.primary }]}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          horizontal
          data={items}
          renderItem={render}
          keyExtractor={(i) => i.imdbID}
          ItemSeparatorComponent={Gap}
          showsHorizontalScrollIndicator={false}
          initialNumToRender={4}
          windowSize={5}
          nestedScrollEnabled
        />
      )}
    </View>
  );
};

export default React.memo(SimilarSection);

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    overflow: "hidden",
  },
  heading: { fontSize: 13, fontWeight: "700", textTransform: "uppercase", letterSpacing: 1.2, opacity: 0.45, marginBottom: 16 },
  poster: { width: W, height: H, borderRadius: 12, overflow: "hidden" },
  rating: { position: "absolute", top: 6, left: 6, flexDirection: "row", alignItems: "center", gap: 3, backgroundColor: "rgba(0,0,0,0.65)", borderRadius: 7, paddingHorizontal: 5, paddingVertical: 2 },
  ratingText: { color: "#fff", fontSize: 10.5, fontWeight: "800" },
  title: { fontSize: 12.5, fontWeight: "700", marginTop: 7, lineHeight: 16 },
  year: { fontSize: 11.5, opacity: 0.55, marginTop: 2 },
  skeletonRow: { flexDirection: "row", gap: 12 },
  errorRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 8 },
  errorText: { fontSize: 14, opacity: 0.6 },
  retry: { fontSize: 14, fontWeight: "700" },
});
