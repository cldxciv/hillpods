import React, { useEffect } from 'react';
import { Linking, Platform } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

export function MapWebView() {
    const navigation = useNavigation();
    const route = useRoute();
    const { lat, lng, type }: any = route.params || {};

    const mapType = (type || '').toLowerCase();

    useEffect(() => {
        const openMap = async () => {
            let url = '';
            let fallbackUrl = '';

            if (mapType === 'waze') {
                url = `waze://?ll=${lat},${lng}&navigate=yes`;
                fallbackUrl = `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`;
            } else if (mapType === 'bing') {
                url = `https://bing.com/maps/default.aspx?cp=${lat}~${lng}`;
                fallbackUrl = url;
            } else {
                if (Platform.OS === 'android') {
                    url = `google.navigation:q=${lat},${lng}&mode=d`;
                } else {
                    url = `comgooglemaps://?daddr=${lat},${lng}&directionsmode=driving`;
                }
                fallbackUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
            }

            try {
                const supported = await Linking.canOpenURL(url);
                if (supported) {
                    await Linking.openURL(url);
                } else {
                    await Linking.openURL(fallbackUrl);
                }
            } catch (error) {
                await Linking.openURL(fallbackUrl);
            }

            navigation.goBack();
        };

        openMap();
    }, []);

    return null;
};
