import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { fleetVehicleAdd } from '../action/fleetAction'
import { FleetVehicleInterface } from '../../interface/fleetInterface'

const initialState: FleetVehicleInterface = {
    loading: false,
    success: false,
}

const fleetSlice = createSlice({
    name: 'fleet',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(fleetVehicleAdd.pending, state => {
            state.loading = true
        })
        builder.addCase(
            fleetVehicleAdd.fulfilled,
            (state, action: PayloadAction<any[]>) => {
                state.loading = false
                state.success = true
            },
        )
        builder.addCase(fleetVehicleAdd.rejected, state => {
            state.loading = false
            state.success = false
        })
    },
})

export default fleetSlice.reducer
