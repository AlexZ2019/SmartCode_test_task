import { Injectable } from '@nestjs/common';
import { Booking, Claim } from './dto/match.dto';

type MatchResult = {
  booking: string;
  claim: string;
  mismatch: string[];
};

@Injectable()
export class MatchService {
  private readonly testsMap: { bookingTestId: string; claimTestId: string }[] = [
    { bookingTestId: 'test_1', claimTestId: 'medical_service_1' },
    { bookingTestId: 'test_2', claimTestId: 'medical_service_2' },
  ];

  private buildClaimsIndex(claims: Claim[]): Record<string, Claim[]> {
    return claims.reduce((acc, claim) => {
      const key = `${claim.patient}_${this.toDate(claim.bookingDate)}`;
      if (!acc[key]) acc[key] = [];
      acc[key].push(claim);
      return acc;
    }, {} as Record<string, Claim[]>);
  }

  private getPossibleClaims(
    booking: Booking,
    claimsIndex: Record<string, Claim[]>,
    used: Set<string>
  ): Claim[] {
    const key = `${booking.patient}_${this.toDate(booking.reservationDate)}`;
    const candidates = claimsIndex[key] || [];
    return candidates.filter((c) => !used.has(c.id));
  }

  private getMismatch(b: Booking, c: Claim): string[] {
    const mismatch: string[] = [];

    if (this.toDateTime(b.reservationDate) !== this.toDateTime(c.bookingDate))
      mismatch.push('time');

    if (b.insurance !== c.insurance) mismatch.push('insurance');

    const testMatched = this.testsMap.some(
      (t) => t.bookingTestId === b.test && t.claimTestId === c.medicalServiceCode
    );
    if (!testMatched) mismatch.push('test');

    return mismatch;
  }

  private toDate = (iso: string) => iso.slice(0, 10);
  private toDateTime = (iso: string) => iso.slice(0, 16);

  matchBookingsWithClaims(bookings: Booking[], claims: Claim[]): MatchResult[] {
    const matchedClaimIds = new Set<string>();
    const claimsIndex = this.buildClaimsIndex(claims);

    return bookings.flatMap((booking) => {
      const candidates = this.getPossibleClaims(booking, claimsIndex, matchedClaimIds);
      if (candidates.length === 0) return [];

      const matches = candidates.map((claim) => ({
        booking: booking.id,
        claim: claim.id,
        mismatch: this.getMismatch(booking, claim),
      }));

      const bestMatch = matches.reduce((best, curr) =>
        curr.mismatch.length < best.mismatch.length ? curr : best
      );

      matchedClaimIds.add(bestMatch.claim);
      return [bestMatch];
    });
  }
}