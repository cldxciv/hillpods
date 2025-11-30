import { View, ScrollView } from 'react-native'
import React, { useState } from 'react'
import { useValues } from '../../../../utils/context'
import { useNavigation, useTheme } from '@react-navigation/native'
import appColors from '../../../../theme/appColors'
import { Button, Header, Input } from '../../../../commonComponents'
import { TitleView } from '../../../auth/component'
import { useSelector } from 'react-redux'
import styles from './styles'

export function AddVehicleDetails() {
    const { isDark, viewRtlStyle } = useValues()
    const { colors } = useTheme()
    const { translateData } = useSelector(state => state.setting)
    const { navigate } = useNavigation()
    const [showWarning, setShowWarning] = useState(false)
    const [formDatas, setFormData] = useState({
        vehicleName: '',
        vehicleNumber: '',
        vehicleModel: '',
        vehicleModelYear: '',
        vehicleColor: '',
    })
    const bars = Array(2).fill(0)

    const gotoNext = () => {
        const isFormValid = Object.values(formDatas).every(
            value => value.trim() !== '',
        )

        if (!isFormValid) {
            setShowWarning(true)
        } else {
            setShowWarning(false)
            navigate('AddDocument', { formDatas: formDatas });
        }
    }



    const handleChange = (key: string, value: string) => {
        setFormData(prevData => ({
            ...prevData,
            [key]: value,
        }))
    }
    return (
        <View style={{ flex: 1 }}>
            <Header title='Add Vehicle' backgroundColor={isDark ? colors.card : appColors.white} />
            <View style={{ backgroundColor: isDark ? colors.card : appColors.white }}>
                <View style={[styles.container, { flexDirection: viewRtlStyle }]}>
                    {bars?.map((_, index) => (
                        <View
                            key={index}
                            style={[
                                index < 1
                                    ? styles.filledBar
                                    : [
                                        styles.emptyBar,
                                        {
                                            backgroundColor: isDark
                                                ? appColors.darkFillBar
                                                : appColors.subPrimary,
                                        },
                                    ],
                            ]}
                        />
                    ))}
                </View>
            </View>
            <ScrollView>
                <View style={styles.space}>
                    <TitleView
                        title={'Add Vehicle Details'}
                        subTitle={'Enter vehicle info for quick setup.'}
                    />
                </View>
                <View style={styles.accNumber}>
                    <Input
                        title={'Vehicle Name'}
                        titleShow={true}
                        backgroundColor={
                            isDark ? appColors.darkThemeSub : appColors.white
                        }
                        placeholder={'Enter Vehicle Name'}
                        keyboardType="default"
                        value={formDatas.vehicleName}
                        onChangeText={text => handleChange('vehicleName', text)}
                        showWarning={showWarning && formDatas.vehicleName === ''}
                        warning={'enter your vehicle name'}
                        backgroundColor={
                            isDark ? appColors.darkThemeSub : appColors.white
                        }
                    />
                </View>
                <View style={styles.accNumber}>
                    <Input
                        title={"Vehicle Number"}
                        titleShow={true}
                        backgroundColor={
                            isDark ? appColors.darkThemeSub : appColors.white
                        }
                        placeholder={"Enter Vehicle Number"}
                        keyboardType="default"
                        value={formDatas.vehicleNumber}
                        onChangeText={text => handleChange('vehicleNumber', text)}
                        showWarning={showWarning && formDatas.vehicleNumber === ''}
                        warning={'enter your vehicle number'}
                        backgroundColor={
                            isDark ? appColors.darkThemeSub : appColors.white
                        }
                    />
                </View>
                <View style={styles.accNumber}>
                    <Input
                        title={"Vehicle Model"}
                        titleShow={true}
                        backgroundColor={
                            isDark ? appColors.darkThemeSub : appColors.white
                        }
                        placeholder={"Enter Vehicle Model"}
                        keyboardType="default"
                        value={formDatas.vehicleModel}
                        onChangeText={text => handleChange('vehicleModel', text)}
                        showWarning={showWarning && formDatas.vehicleModel === ''}
                        warning={"enter your vehicle model"}
                        backgroundColor={
                            isDark ? appColors.darkThemeSub : appColors.white
                        }
                    />
                </View>
                <View style={styles.accNumber}>
                    <Input
                        title={"Vehicle Model Year"}
                        titleShow={true}
                        backgroundColor={
                            isDark ? appColors.darkThemeSub : appColors.white
                        }
                        placeholder={"Enter Vehicle Model Year"}
                        keyboardType="number-pad"
                        value={formDatas.vehicleModelYear}
                        onChangeText={text => handleChange('vehicleModelYear', text)}
                        showWarning={showWarning && formDatas.vehicleModelYear === ''}
                        warning={"enter your vehicle model year"}
                        backgroundColor={
                            isDark ? appColors.darkThemeSub : appColors.white
                        }
                    />
                </View>
                <View style={styles.accNumber}>
                    <Input
                        title={"Vehicle Color"}
                        titleShow={true}
                        backgroundColor={
                            isDark ? appColors.darkThemeSub : appColors.white
                        }
                        placeholder={"Enter Vehicle Color"}
                        keyboardType="ascii-capable"
                        value={formDatas.vehicleColor}
                        onChangeText={text => handleChange('vehicleColor', text)}
                        showWarning={showWarning && formDatas.vehicleColor === ''}
                        warning={"enter your vehicle color"}
                        backgroundColor={
                            isDark ? appColors.darkThemeSub : appColors.white
                        }
                    />
                </View>
            </ScrollView>
            <View style={styles.btnContainer}>
                <Button title='Next' backgroundColor={appColors.primary} color={appColors.white} onPress={gotoNext} />
            </View>
        </View>
    )
}

