import { FLEET_VEHICLE } from '../types/index'
import { FleetVehicleInterface } from '../../interface/fleetInterface'
import { fleetServices } from '../../services/index'
import { createAsyncThunk } from '@reduxjs/toolkit'

export const fleetVehicleAdd = createAsyncThunk(
    FLEET_VEHICLE,
    async (data: FleetVehicleInterface) => {
        const response = await fleetServices.fleetVehicleAdd(data)
        return response?.data
    },
)