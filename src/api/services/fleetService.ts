import { fleetVehicle } from '../endpoints/fleetEndpoint'
import { FleetVehicleInterface } from '../interface/fleetInterface'
import { POST_API } from '../methods'

export const fleetVehicleAdd = async (data: FleetVehicleInterface) => {
  return POST_API(data, fleetVehicle)
    .then(res => {
      return res
    })
    .catch(e => {
      return e?.response
    })
}

const fleetServices = {
  fleetVehicleAdd,
}

export default fleetServices
