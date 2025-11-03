import {Module} from '@nestjs/common';
import {AppService} from './app.service';
import {MatchModule} from "./match/match.module";

@Module({
  imports: [MatchModule],
  providers: [AppService],
})
export class AppModule {}
