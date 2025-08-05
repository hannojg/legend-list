import { LegendList, type LegendListRef } from '@legendapp/list';
import React, { useEffect, useRef, useState } from 'react';
import { Button, StyleSheet, View, Text, Image, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';
import { Header } from '../../components/header';
import { createStyleSheet, UnistyleImage, useStyles } from 'react-native-unistyles';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

// This is just some external state so we are able to update the height of the ancestor items
const useStore = create((set) => ({
    map: {},
    updateAncestor: (index) =>
        set((state) => {
            const prevIndex = index - 1;
            const prevHeight = state.map[prevIndex] ?? 300;

            const newHeight = prevHeight + 100;
            console.log('set', prevIndex, 'to', newHeight);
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
    if (index === 0) {
        return null;
    }

    const height = useStore((state) => state.map[index] ?? 300);
    const updateAncestorHeight = useStore((state) => state.updateAncestor);

    const randomBgColor = ['red', 'green', 'yellow', 'purple', 'blue', 'orange', 'lightgrey'][index % 7];
    return (
        <View
            style={{
                aspectRatio: 1.33,
                width: '100%',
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

function Test2({ index }) {
    const { styles } = useStyles(stylesheet);
    const { width } = useWindowDimensions();
    const [showMoreData, setShowMoreData] = useState(false);
    const [isZoomed, setIsZoomed] = useState(false);

    useEffect(() => {
        requestAnimationFrame(() => {
            setShowMoreData(true);
        });
    }, []);

    if (index == 0) {
        return null;
    }

    return (
        <>
            <View>
                <ZoomableMedia onZoom={setIsZoomed} isLandscape={false}>
                    <View
                        style={styles.container({
                            width,
                            aspectRatio: 1.33,
                        })}
                    >
                        <Image
                            // random image by index:
                            source={{ uri: `https://picsum.photos/200/300?random=${index}` }}
                            style={styles.image}
                        />
                    </View>
                </ZoomableMedia>
                <Text
                    style={{
                        position: 'absolute',
                        padding: 20,
                        color: 'white',
                        fontSize: 30,
                        fontWeight: 'bold',
                    }}
                >
                    Item #{index}
                </Text>
            </View>
        </>
    );
}

const stylesheet = createStyleSheet((theme) => {
    return {
        container: (styles?: UnistyleImage) => ({
            justifyContent: 'center',
            alignItems: 'center',
            height: '100%',
            width: '100%',
            overflow: 'hidden',
            borderRadius: theme.radii.md,
            ...styles,
        }),
        blurhash: {
            width: '100%',
            height: '100%',
            position: 'absolute',
        },
        image: {
            width: '100%',
            height: '100%',
            zIndex: 1,
        },
        descriptionContainer: (hasDescription: boolean) => ({
            height: 50, // fixed height to avoid layout shifts in the list
            marginTop: theme.spacings.lg,
            paddingHorizontal: theme.spacings.xxl,
            flexDirection: 'row',
            gap: theme.spacings.md,
            maxWidth: '100%',
            alignItems: hasDescription ? 'flex-start' : 'center',
        }),
        wrapper: (isZoomed: boolean, isLandscape: boolean) => ({
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: theme.colors.almostBlack,
            borderRadius: theme.radii.md,
            zIndex: isZoomed ? 2 : 0,
            aspectRatio: isLandscape ? 1.33 : 0.75,
        }),
    };
});

const ZoomableMedia = ({ children, onZoom, isLandscape }: ZoomableMediaProps) => {
    const { styles } = useStyles(stylesheet);

    const [isZoomed, setIsZoomed] = useState(false);
    const lastZoomState = useSharedValue(false);

    const scale = useSharedValue(1);
    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);

    const pinchGesture = Gesture.Pinch()
        .onUpdate((event) => {
            scale.set(Math.min(Math.max(event.scale, 1), 3));
        })
        .onEnd(() => {
            scale.set(withTiming(1));
            translateX.set(withTiming(0));
            translateY.set(withTiming(0));
        });

    const panGesture = Gesture.Pan()
        .averageTouches(true)
        .minPointers(2)
        .onUpdate((event) => {
            if (scale.get() > 1) {
                translateX.set(event.translationX);
                translateY.set(event.translationY);
            }
        })
        .onEnd(() => {
            translateX.set(withTiming(0));
            translateY.set(withTiming(0));
        });

    const composedGesture = Gesture.Simultaneous(pinchGesture, panGesture);

    const animatedStyle = useAnimatedStyle(() => {
        const isZoomed = scale.get() > 1;

        if (lastZoomState.value !== isZoomed) {
            lastZoomState.value = isZoomed;

            runOnJS(setIsZoomed)(isZoomed);
            if (onZoom) runOnJS(onZoom)(isZoomed);
        }

        return {
            transform: [{ scale: scale.get() }, { translateX: translateX.get() }, { translateY: translateY.get() }],
        };
    });

    return (
        <GestureDetector gesture={composedGesture}>
            <Animated.View style={styles.wrapper(isZoomed, isLandscape)}>
                <Animated.View style={[animatedStyle]}>{children}</Animated.View>
            </Animated.View>
        </GestureDetector>
    );
};

export default function Reproduction() {
    const listRef = useRef<LegendListRef>(null);

    const [data, setData] = useState(
        () =>
            Array.from({ length: 30 }, (_, i) => ({
                id: i.toString(),
            })) as any[]
    );

    const { top, bottom } = useSafeAreaInsets();

    const index = Math.floor(data.length * Math.random());
    console.log('random index', index);
    return (
        <View style={styles.outerContainer} key="legendlist">
            <LegendList
                ref={listRef}
                initialScrollIndex={22}
                style={styles.scrollContainer}
                contentContainerStyle={styles.listContainer}
                data={data}
                renderItem={({ item, index }) => <Test2 index={index} />}
                keyExtractor={(item) => `id${item.id}`}
                maintainVisibleContentPosition
                // recycleItems={true}
                ListHeaderComponent={<Header withBackButton={false} />}
                ListFooterComponent={<View style={{ height: bottom }} />}
                // numColumns={1}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    listHeader: {
        alignSelf: 'center',
        height: 100,
        width: 100,
        backgroundColor: '#456AAA',
        borderRadius: 12,
        marginHorizontal: 8,
        marginVertical: 8,
    },
    listEmpty: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#6789AB',
        paddingVertical: 16,
    },
    outerContainer: {
        backgroundColor: '#456',
    },
    scrollContainer: {},
    listContainer: {
        width: '100%',
        maxWidth: '100%',
        marginHorizontal: 'auto',
    },
});
