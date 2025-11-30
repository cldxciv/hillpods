
export type OtpScreen = {
  countryCode?: string;
  phoneNumber?: string;
  demouser?: boolean;
  cca2?: string;
  userType?: string;
  confirmation?: any;
  smsGateway?: string
}


export type OtpVerifyScreen = {
  email?: string,
  demouser?: string | any
}

export type CreateAccountScreen = {
  countryCode?: string;
  phoneNumber?: string;
  demouser?: boolean;
  cca2?: string;
  userType?: string;
  confirmation?: any;
  smsGateway?: string
}

export type OtpRide = {
  rideData?: any,
  ride_Id?: number | string | null
}


export type RideDetails = {
  ride_Id?: number | string | null,

}

export type RideComplete = {
  rideData?: any,

}

export type RootStackParamList = {
  Splash: undefined
  OnBoarding: undefined
  Login: undefined
  LoginMail: undefined
  Otp: OtpScreen
  Registration: undefined
  DocumentVerify: undefined
  VehicleRegistration: undefined
  BankDetail: undefined
  TabNav: undefined
  CreateAccount: CreateAccountScreen
  Settings: undefined
  AppSettings: undefined
  MyWallet: undefined
  TopupWallet: undefined
  Chat: undefined
  AddNewOffer: undefined
  OfferList: undefined
  ProfileSetting: undefined
  EndRide: undefined
  RentalDetails: undefined
  DocumentDetail: undefined
  BankDetails: undefined
  VehicleDetail: undefined
  Notification: undefined
  Subscription: undefined
  Map: any
  AddVehicle: undefined
  VehicleList: undefined
  ResetPassword: undefined
  OtpVerify: OtpVerifyScreen
  SupportTicket: undefined
  CreateTicket: undefined
  TicketDetails: undefined
  PaymentSelect: undefined
  PaymentWebView: undefined
  AcceptFare: undefined
  ActiveRide: undefined
  Home: undefined
  OtpRide: OtpRide
  Ride: undefined
  RideComplete: RideComplete
  RideDetails: any
  MyRide: undefined
  CompleteRide: undefined
  CancelRide: undefined
  PendingRide: undefined
  PendingDetails: undefined
  CompleteDetails: undefined
  CancelDetails: undefined
  MapDetails: undefined
  NoService: undefined
  UploadedDocument: undefined
  FleetDetails: undefined
  RideInfo: undefined
  Verification: undefined
  AmbulanceTrack: undefined
  DriverList: undefined
  ManageVehicle: undefined
  TopUp: undefined
  TotalEarnings: undefined
  DashBoard: undefined
  MapWebView: any
  PdfViewer: undefined
  AddVehicleDetails: undefined
  AddDocument: undefined
  NoInternalServer: undefined,
  NoInternet: undefined
}
