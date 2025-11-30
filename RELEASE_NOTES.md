# Hillpods Driver App - Release Notes
**Version:** 1.0.6
**Release Date:** November 20, 2025

## What's New

### Bug Fixes
- **Fixed splash screen hang issue** - App no longer gets stuck on the splash screen during startup
- **Fixed ride assignment filtering** - Rides now correctly assigned only to drivers with matching service type and vehicle type
  - Freight rides only go to Freight drivers
  - Cab rides only go to Cab drivers
  - Parcel deliveries only go to Parcel drivers
  - Ambulance requests only go to Ambulance drivers
- **Fixed maintenance mode check** - Corrected API path for maintenance mode detection
- **Improved error handling** - Better transaction management prevents incomplete ride requests

### Improvements
- **Enhanced splash screen** - Updated branding with "HILLPODS DRIVER" text
- **Better notification logging** - Added debug logs for FCM topic subscriptions and message receipt
- **Optimized database transactions** - Ride requests now properly rolled back if no matching drivers are found

## Technical Changes
- Fixed database commit timing in ride request creation
- Updated maintenance mode API path from `activation` to `maintenance`
- Added notification service initialization
- Improved FCM topic subscription error handling

## Known Issues
- None

---

For support, contact: support@hillpods.com
