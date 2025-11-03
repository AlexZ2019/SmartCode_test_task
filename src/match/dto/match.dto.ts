export interface Booking {
  id: string;
  patient: string;
  test: string;
  insurance: string;
  reservationDate: string;
}

export interface Claim {
  id: string;
  patient: string;
  medicalServiceCode: string;
  insurance: string;
  bookingDate: string;
}

export interface TestMap {
  bookingTestId: string;
  claimTestId: string;
}

export class MatchDto {
  bookings: Booking[];
  claims: Claim[];
  testsMap: TestMap[];
}
