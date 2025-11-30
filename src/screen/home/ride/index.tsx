import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Vibration,
} from 'react-native'
import React, { useState, useEffect, useMemo } from 'react'
import appColors from '../../../theme/appColors'
import { useTheme, useRoute } from '@react-navigation/native'
import styles from './styles'
import commanStyles from '../../../style/commanStyles'
import {
  Button,
  BackButton,
  notificationHelper,
} from '../../../commonComponents'
import { UserDetails } from './component/userDetails'
import { useValues } from '../../../utils/context'
import { DriverRideRequest } from '../../../api/interface/rideRequestInterface'
import { bidDataPost, rideDataGets } from '../../../api/store/action/index'
import { useDispatch, useSelector } from 'react-redux'
import { windowHeight } from '../../../theme/appConstant'
import { useAppNavigation } from '../../../utils/navigation'
import { initializeApp } from 'firebase/app'
import { getFirestore, doc, onSnapshot } from 'firebase/firestore'
import { firebaseConfig } from '../../../../firebase'
import { WebView } from 'react-native-webview'

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

export function Ride() {
  const navigation = useAppNavigation()
  const { textRtlStyle, viewRtlStyle, isDark, Google_Map_Key } = useValues()
  const { colors } = useTheme()
  const [bidId, setBidID] = useState<number | null>(null)
  const route = useRoute()
  const { ride } = route.params
  const [value, setValue] = useState(String(ride?.total))
  const dispatch = useDispatch()
  const { translateData, taxidoSettingData } = useSelector(
    state => state.setting,
  )
  const { zoneValue } = useSelector(state => state.zoneUpdate)
  const [bidload, setbidloading] = useState(false)

  const increaseAmount = parseFloat(
    taxidoSettingData?.taxido_values?.ride?.increase_amount_range ?? 10,
  )
  const minFare = parseFloat(ride?.total)
  const maxPercentage = parseFloat(
    taxidoSettingData?.taxido_values?.ride?.max_bidding_fare_driver ?? 0,
  )
  const maxFare = minFare + (minFare * maxPercentage) / 100
  const numericFare = parseFloat(
    String(value).replace(/,/g, '').replace(zoneValue?.currency_symbol, ''),
  )
  const safeFare = isNaN(numericFare) ? minFare : numericFare
  const isPlusDisabled = safeFare >= maxFare
  const isMinusDisabled = safeFare <= minFare

  useEffect(() => {
    if (!ride?.id || !bidId) return

    const bidDocRef = doc(
      db,
      'ride_requests',
      String(ride?.id),
      'bids',
      String(bidId),
    )

    const unsubscribe = onSnapshot(bidDocRef, docSnap => {
      if (!docSnap.exists()) {
        navigation.goBack()
        return
      }

      const data = docSnap.data()
      const status = data?.status
      const ride_ID = data?.ride_id

      if (status === 'accepted') {
        dispatch(rideDataGets())
        if (data?.service_category?.service_category_type === 'schedule') {
          navigation.navigate('TabNav')
        } else {
          navigation.navigate('AcceptFare', {
            ride_Id: ride_ID,
          })
        }
      } else if (status === 'rejected') {
        navigation.goBack()
        notificationHelper(
          '',
          'Your bid has been rejected by the rider.',
          'error',
        )
      }
    })

    return () => unsubscribe()
  }, [ride?.id, bidId])

  const truncateToTwoDecimals = value => {
    return Math.trunc(value * 100) / 100
  }

  const gotoAcceptFare = async () => {
    setbidloading(true)
    const payload: DriverRideRequest = {
      amount: truncateToTwoDecimals(safeFare),
      ride_request_id: ride?.id,
      currency_code: zoneValue?.currency_code,
    }

    dispatch(bidDataPost(payload))
      .unwrap()
      .then(async (res: any) => {
        if (res?.id) {
          notificationHelper('', translateData.bidPlace, 'success')
          setBidID(res.id)
        } else {
          notificationHelper('', res?.message, 'error')
        }
        setbidloading(false)
      })
  }

  const handleIncrement = () => {
    Vibration.vibrate(42)
    const newFare = safeFare + increaseAmount
    setValue(newFare >= maxFare ? String(maxFare) : String(newFare))
  }

  const handleDecrement = () => {
    Vibration.vibrate(42)
    const newFare = safeFare - increaseAmount
    setValue(newFare <= minFare ? String(minFare) : String(newFare))
  }

  const handleChange = (text: string) => {
    const numericText = text
      .replace(zoneValue?.currency_symbol, '')
      .replace(/,/g, '')
    const num = parseFloat(numericText)
    if (!isNaN(num)) {
      setValue(String(num))
    } else {
      setValue('0')
    }
  }

  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount
    return `${zoneValue?.currency_symbol}${num.toLocaleString(undefined, {
      minimumFractionDigits: 2,
    })}`
  }

  const handleDecline = () => {
    Vibration.cancel()
    navigation.goBack()
  }

  const buttonColor =
    safeFare >= ride?.ride_fare ? appColors.primary : appColors.disabled

  const pickup = ride?.location_coordinates?.[0] || {
    latitude: 0,
    longitude: 0,
  }
  const destination = ride?.location_coordinates?.[1] || {
    latitude: 0,
    longitude: 0,
  }



  const mapHtml = useMemo(() => {
    return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
        <style>
          #map { height: 100%; width: 100%; }
          html, body { height: 100%; margin: 0; padding: 0; }
        </style>
        <script src="https://maps.googleapis.com/maps/api/js?key=${Google_Map_Key}"></script>
        <script>
          function initMap() {
            const pickup = { lat: ${pickup?.lat}, lng: ${pickup?.lng} };
            const destination = { lat: ${destination?.lat}, lng: ${destination?.lng} };

            const map = new google.maps.Map(document.getElementById("map"), {
              zoom: 13,
              center: pickup,
              mapTypeControl: false,  // 🚫 disable map/satellite toggle
              streetViewControl: false, // 🚫 disable street view
              fullscreenControl: false // 🚫 disable fullscreen button
            });

            new google.maps.Marker({ position: pickup, map, label: "A" });
            new google.maps.Marker({ position: destination, map, label: "B" });

            const directionsService = new google.maps.DirectionsService();
            const directionsRenderer = new google.maps.DirectionsRenderer({
              map: map,
              suppressMarkers: true,
              polylineOptions: {
                strokeColor: "#199675",
                strokeOpacity: 1.0,
                strokeWeight: 5
              }
            });

            directionsService.route(
              {
                origin: pickup,
                destination: destination,
                travelMode: google.maps.TravelMode.DRIVING
              },
              (result, status) => {
                if (status === google.maps.DirectionsStatus.OK) {
                  directionsRenderer.setDirections(result);
                } else {
                  console.error("Directions request failed: " + status);
                }
              }
            );
          }
        </script>
      </head>
      <body onload="initMap()">
        <div id="map"></div>
      </body>
    </html>
  `
  }, [pickup, destination])

  return (
    <View style={commanStyles.main}>
      {/* WebView Map */}
      <View style={styles.mapSection}>
        <WebView
          originWhitelist={['*']}
          source={{ html: mapHtml }}
          style={{ flex: 1 }}
        />
      </View>

      <View style={styles.extraSection}></View>

      <View style={[styles.backButton]}>
        <BackButton />
      </View>

      <View style={styles.greenSection}>
        <UserDetails RideData={ride} />
        <View style={[styles.bottomView, { backgroundColor: colors.card }]}>
          <Text
            style={[
              styles.text,
              { color: colors.text, textAlign: textRtlStyle },
            ]}
          >
            {translateData.offerYourFare}
          </Text>

          <View
            style={[
              styles.boxContainer,
              {
                backgroundColor: colors.background,
                flexDirection: viewRtlStyle,
              },
            ]}
          >
            {/* Decrement */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleDecrement}
              style={[
                styles.boxLeft,
                {
                  backgroundColor: colors.card,
                  opacity: isMinusDisabled ? 0.5 : 1,
                },
              ]}
              disabled={isMinusDisabled}
            >
              <Text
                style={[
                  styles.value,
                  { color: isDark ? appColors.white : appColors.primaryFont },
                ]}
              >
                -{increaseAmount}
              </Text>
            </TouchableOpacity>

            {/* Input */}
            <View style={{ top: windowHeight(0.4) }}>
              <TextInput
                borderColor={colors.background}
                value={formatCurrency(value)}
                onChangeText={handleChange}
                keyboardType="numeric"
                style={styles.textInput}
              />
            </View>

            {/* Increment */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleIncrement}
              style={[
                styles.boxRight,
                {
                  backgroundColor: colors.card,
                  opacity: isPlusDisabled ? 0.5 : 1,
                },
              ]}
              disabled={isPlusDisabled}
            >
              <Text
                style={[
                  styles.value,
                  { color: isDark ? appColors.white : appColors.primaryFont },
                ]}
              >
                +{increaseAmount}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Accept Fare Button */}
          <View style={styles.button}>
            <Button
              onPress={gotoAcceptFare}
              title={`${translateData.acceptFareon} ${zoneValue?.currency_symbol
                }${safeFare.toFixed(2)}`}
              backgroundColor={buttonColor}
              color={appColors.white}
              loading={bidload}
            />
          </View>

          {/* Decline Button */}
          <View style={[styles.button, { marginTop: windowHeight(0.5) }]}>
            <Button
              onPress={handleDecline}
              title="Decline"
              backgroundColor={appColors.red}
              color={appColors.white}
            />
          </View>
        </View>
      </View>
    </View>
  )
}
