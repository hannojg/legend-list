import { type Item, renderItem } from "@/app/cards-renderItem";
import { DRAW_DISTANCE, ESTIMATED_ITEM_LENGTH } from "@/constants/constants";
import { LegendList, type LegendListRef } from "@legendapp/list";
import { useRef, useState } from "react";
import { Button, StyleSheet, View, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { create } from "zustand";

// This is just some external state so we are able to update the height of the ancestor items
const useStore = create((set) => ({
  map: {},
  updateAncestor: (index) =>
    set((state) => {
      const prevIndex = index - 1;
      const prevHeight = state.map[prevIndex] ?? 300;

      const newHeight = prevHeight + 100;
      console.log("set", prevIndex, "to", newHeight);
      const res = {
        map: {
          ...state.map,
          [prevIndex]: newHeight,
        },
      };

      console.log(res);
      return res;
    }),
}));

function Item({ index }) {
  const height = useStore((state) => state.map[index] ?? 300);
  const updateAncestorHeight = useStore((state) => state.updateAncestor);

  const randomBgColor = [
    "red",
    "green",
    "yellow",
    "purple",
    "blue",
    "orange",
    "lightgrey",
  ][index % 7];
  return (
    <View
      style={{
        height,
        width: "100%",
        backgroundColor: randomBgColor,
      }}
    >
      <Text>item #{index}</Text>
      <View style={{ marginTop: 20 }}>
        <Button title="Change" onPress={() => updateAncestorHeight(index)} />
      </View>
    </View>
  );
}

export default function Reproduction() {
    const listRef = useRef<LegendListRef>(null);

    const [data, setData] = useState<Item[]>(
        () =>
            Array.from({ length: 30 }, (_, i) => ({
                id: i.toString(),
            })) as any[],
    );

    const { top, bottom } = useSafeAreaInsets();

    return (
        <View style={[StyleSheet.absoluteFill, styles.outerContainer]} key="legendlist">
            <LegendList
                ref={listRef}
                initialScrollIndex={10}
                style={[StyleSheet.absoluteFill, styles.scrollContainer]}
                contentContainerStyle={styles.listContainer}
                data={data}
                renderItem={({ item, index }) => <Item index={index} />}
                keyExtractor={(item) => `id${item.id}`}
                estimatedItemSize={ESTIMATED_ITEM_LENGTH}
                drawDistance={DRAW_DISTANCE}
                maintainVisibleContentPosition
                recycleItems={true}
                //ListHeaderComponent={<View style={{ height: top }} />}
                ListFooterComponent={<View style={{ height: bottom }} />}
                numColumns={1}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    listHeader: {
        alignSelf: "center",
        height: 100,
        width: 100,
        backgroundColor: "#456AAA",
        borderRadius: 12,
        marginHorizontal: 8,
        marginVertical: 8,
    },
    listEmpty: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#6789AB",
        paddingVertical: 16,
    },
    outerContainer: {
        backgroundColor: "#456",
    },
    scrollContainer: {},
    listContainer: {
        width: "100%",
        maxWidth: "100%",
        marginHorizontal: "auto",
    },
});
