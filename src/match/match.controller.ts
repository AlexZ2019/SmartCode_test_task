import { Controller, Post, Body } from '@nestjs/common';
import { MatchService } from './match.service';
import {MatchDto} from "./dto/match.dto";

@Controller('match')
export class MatchController {
  constructor(private readonly matchService: MatchService) {}

  @Post()
  match(@Body() body: MatchDto) {
    const { bookings, claims, testsMap } = body;
    return this.matchService.matchBookingsWithClaims(bookings, claims, testsMap);
  }
}
