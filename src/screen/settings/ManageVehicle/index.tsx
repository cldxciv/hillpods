import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";
import Icons from "../../../utils/icons/icons";
import appColors from "../../../theme/appColors";
import { fontSizes, windowHeight, windowWidth } from "../../../theme/appConstant";
import { BackButton } from "../../../commonComponents";
import appFonts from "../../../theme/appFonts";
import Images from "../../../utils/images/images";
import styles from "./styles";
import { useNavigation } from "@react-navigation/native";



const drivers = [
    {
        id: 1,
        name: 'Toyota Corolla Altis',
        email: 'CLMV069',
        status: 'Approved',
        statusColor: appColors.primary,
        bgColor: appColors.cardicon,
    },
    {
        id: 2,
        name: 'SUV',
        email: 'CLMV069',
        status: 'Waiting',
        statusColor: '#ECB238',
        bgColor: '#FDF7EB',
    },
    {
        id: 3,
        name: 'Toyota Corolla',
        email: 'CLMV069',
        status: 'Rejected',
        statusColor: appColors.red,
        bgColor: appColors.lightRed,
    },
];

const DriverCard = ({ name, email, status, statusColor, bgColor }) => (
    <View
        style={{
            backgroundColor: appColors.white,
            borderWidth: windowHeight(0.1),
            borderColor: appColors.border,
            width: '90%',
            height: windowHeight(16),
            marginTop: windowHeight(3),
            alignSelf: 'center',
            borderRadius: windowHeight(0.9),
            elevation: 1,
        }}
    >
        <View
            style={{
                flexDirection: 'row',
                marginTop: windowHeight(2),
                marginHorizontal: windowHeight(2),

            }}
        >
            <View style={{ height: windowHeight(7), width: windowHeight(7), alignItems: 'center', justifyContent: 'center', borderRadius: windowHeight(0.5), backgroundColor: appColors.graybackground }}>
                <Image
                    source={Images.user}
                    resizeMode="contain"
                    style={{ height: windowHeight(5), width: windowHeight(5) }}
                />
            </View>
            <View style={{ marginHorizontal: windowHeight(1.4), justifyContent: 'space-around' }}>
                <Text
                    style={{
                        color: appColors.black,
                        fontFamily: appFonts.medium,
                        fontSize: fontSizes.FONT3SMALL,
                    }}
                >
                    {name}
                </Text>
                <View style={{ flexDirection: 'row' }}>
                    <Text><Icons.NumberPlat /></Text>
                    <Text
                        style={{
                            color: appColors.primary,
                            fontFamily: appFonts.medium,
                            fontSize: fontSizes.FONT3SMALL,
                        }}
                    >
                        {email}
                    </Text>
                </View>
            </View>
        </View>



        <View
            style={{
                borderBottomWidth: windowHeight(0.1),
                borderColor: appColors.border,
                width: '90%',
                alignSelf: 'center',
                marginVertical: windowHeight(1)
            }}
        />

        <View
            style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginHorizontal: windowWidth(4),
            }}
        >
            <View
                style={{
                    backgroundColor: bgColor,
                    paddingVertical: windowHeight(0.5),
                    borderRadius: windowHeight(2),
                    paddingHorizontal: windowHeight(2),
                }}
            >
                <Text
                    style={{
                        color: statusColor,
                        fontFamily: appFonts.medium,
                        fontSize: fontSizes.FONT3HALF,
                    }}
                >
                    {status}
                </Text>
            </View>

            <View
                style={{
                    alignItems: 'flex-end',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    gap: 10,
                    alignSelf: 'center',
                }}
            >
                <Icons.edit color="#60A5FA" />
                <View
                    style={{
                        height: windowHeight(2),
                        borderColor: appColors.border,
                        borderWidth: windowHeight(0.1),
                    }}
                />
                <Icons.Delete />
            </View>
        </View>
    </View>
);

export function ManageVehicle() {
    const { navigate } = useNavigation()

    const gotoAddVehicle = () => {
        navigate("AddVehicleDetails")
    }

    return (
        <View>
            <View
                style={[
                    styles.header,
                    {
                        backgroundColor: appColors.white,
                        flexDirection: 'row',
                    },
                ]}
            >
                <BackButton />
                <View style={styles.headerTitle}>
                    <Text
                        style={[styles.activeRide, { color: appColors.primaryFont }]}
                    >
                        Manage Vehicle
                    </Text>
                </View>
                <TouchableOpacity
                    style={{
                        height: windowHeight(4.7),
                        width: windowHeight(4.7),
                        borderWidth: 1,
                        borderRadius: windowHeight(0.9),
                        borderColor: appColors.border,
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                    onPress={gotoAddVehicle}
                >
                    <Icons.plus />
                </TouchableOpacity>
            </View>

            {drivers.map((driver) => (
                <DriverCard key={driver.id} {...driver} />
            ))}
        </View>
    );
};

