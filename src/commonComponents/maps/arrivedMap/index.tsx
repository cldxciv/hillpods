import React, { useEffect, useRef, useState, useMemo } from 'react'
import { View } from 'react-native'
import WebView from 'react-native-webview'
import { useSelector } from 'react-redux'
import { useValues } from '../../../utils/context'
import { initializeApp } from 'firebase/app'
import { getFirestore, doc, onSnapshot } from 'firebase/firestore'
import { firebaseConfig } from '../../../../firebase'

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

export function ArrivedMap({ Pickuplocation, driverId }: any) {
  const webViewRef = useRef<any>(null)
  const [driverLocation, setDriverLocation] = useState<null | any>(null)
  const [isWebViewReady, setIsWebViewReady] = useState<boolean>(false)
  const [cachedRoute, setCachedRoute] = useState<null | any>(null)
  const { Google_Map_Key, isDark } = useValues()
  const { selfDriver } = useSelector((state: any) => state.account)

  const pickupLocation = useMemo(() => {
    if (!Pickuplocation) return null
    return {
      latitude: parseFloat(Pickuplocation?.lat),
      longitude: parseFloat(Pickuplocation?.lng),
    }
  }, [Pickuplocation])

  useEffect(() => {
    if (!driverId) return
    const unsub = onSnapshot(
      doc(db, 'driverTrack', driverId.toString()),
      docSnap => {
        if (docSnap.exists()) {
          const { lat, lng } = docSnap.data()
          const loc = {
            latitude: parseFloat(lat),
            longitude: parseFloat(lng),
          }
          setDriverLocation(loc)
        }
      },
    )
    return () => unsub()
  }, [driverId])

  useEffect(() => {
    if (isWebViewReady && cachedRoute && webViewRef.current) {
      const encodedPoints = cachedRoute?.overview_polyline?.points
      if (encodedPoints) {
        webViewRef.current.injectJavaScript(`
          try {
            window.setEncodedRoute("${encodedPoints}");
          } catch(e) {
            window.ReactNativeWebView.postMessage("ERR:setEncodedRoute:" + e.message);
          }
          true;
        `)
      }
    }
  }, [isWebViewReady, cachedRoute])

  useEffect(() => {
    if (isWebViewReady && driverLocation && webViewRef.current) {
      webViewRef.current.injectJavaScript(`
        try {
          window.updateDriverLocation(${driverLocation.latitude}, ${driverLocation.longitude});
        } catch(e) {
          window.ReactNativeWebView.postMessage("ERR:updateDriver:" + e.message);
        }
        true;
      `)
    }
  }, [driverLocation, isWebViewReady])

  const vehicleIcon = JSON.stringify(
    selfDriver?.vehicle_info?.vehicle_type_map_icon_url ||
    'https://maps.gstatic.com/mapfiles/ms2/micons/car.png',
  )

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Live Map</title>
  <style>
    html, body, #map { height: 100%; margin: 0; padding: 0; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://maps.googleapis.com/maps/api/js?key=${Google_Map_Key}"></script>
  <script>
    let map, driverMarker, pickupMarker, directionsService, directionsRenderer;
    let pendingDriverPos = null;              // queue first update if it arrives early
    let didSetInitialZoom = false;            // set zoom once, keep focus on driver

    function initMap() {
      const pickupPos = {
        lat: ${pickupLocation?.latitude || 0},
        lng: ${pickupLocation?.longitude || 0}
      };

      map = new google.maps.Map(document.getElementById('map'), {
        center: pickupPos,
        zoom: 14,
        disableDefaultUI: true,
        styles: ${isDark
      ? JSON.stringify(require('../../../screen/mapView/darkMap'))
      : '[]'
    },
      });

      // Pickup marker
      pickupMarker = new google.maps.Marker({
        position: pickupPos,
        map: map,
        label: "P",
      });

      // Directions (road-wise) — keep our own viewport
      directionsService = new google.maps.DirectionsService();
      directionsRenderer = new google.maps.DirectionsRenderer({
        map: map,
        suppressMarkers: true,
        preserveViewport: true,               // 👈 prevents auto-fit from stealing focus
        polylineOptions: {
          strokeColor: "#199675",
          strokeOpacity: 1.0,
          strokeWeight: 4,
        },
      });

      // If a driver update arrived before map existed, replay it now
      if (pendingDriverPos) {
        const { lat, lng } = pendingDriverPos;
        pendingDriverPos = null;
        setTimeout(() => window.updateDriverLocation(lat, lng), 0);
      }

      window.ReactNativeWebView?.postMessage("WebViewReady");
    }

    // Draw road-wise route (driver -> pickup) without changing viewport
    function drawRoute(driverPos, pickupPos) {
      directionsService.route(
        {
          origin: driverPos,
          destination: pickupPos,
          travelMode: google.maps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (status === google.maps.DirectionsStatus.OK) {
            directionsRenderer.setDirections(result);
          } else {
            console.error("❌ Directions failed:", status);
          }
        }
      );
    }

    // Public API: called from React Native
    window.updateDriverLocation = function(lat, lng) {
      // If map isn't ready yet, queue it
      if (!map) {
        pendingDriverPos = { lat, lng };
        return;
      }

      const driverPos = new google.maps.LatLng(lat, lng);
      const pickupPos = new google.maps.LatLng(
        ${pickupLocation?.latitude || 0},
        ${pickupLocation?.longitude || 0}
      );

      // Create/update driver marker
      if (!driverMarker) {
        driverMarker = new google.maps.Marker({
          position: driverPos,
          map: map,
          icon: {
            url: ${vehicleIcon},
            scaledSize: new google.maps.Size(50, 50),
            anchor: new google.maps.Point(25, 25),
          },
        });
      } else {
        driverMarker.setPosition(driverPos);
      }

      // Keep map focused on the driver (no auto-fit)
      if (!didSetInitialZoom) {
        map.setZoom(16);
        didSetInitialZoom = true;
      }
      map.panTo(driverPos);  // smoother than setCenter

      // Update road-wise route (renderer won't change viewport due to preserveViewport)
      drawRoute(driverPos, pickupPos);
    };

    window.addEventListener("load", initMap);
  </script>
</body>
</html>
`

  return (
    <View style={{ flex: 1 }}>
      <WebView
        ref={webViewRef}
        originWhitelist={['*']}
        source={{ html }}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        style={{ flex: 1 }}
        onMessage={event => {
          const msg = event.nativeEvent.data
          if (msg === 'WebViewReady') {
            setIsWebViewReady(true)
            // Replay driver location if already available
            if (driverLocation && webViewRef.current) {
              webViewRef.current.injectJavaScript(`
                window.updateDriverLocation(${driverLocation.latitude}, ${driverLocation.longitude});
                true;
              `)
            }
          }
        }}
      />
    </View>
  )
}
