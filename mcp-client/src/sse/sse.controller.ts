import { Controller, Param, Sse } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { StreamerService } from 'src/streamer/streamer.service';

@Controller('sse')
export class SseController {
     constructor(private readonly streamService: StreamerService) {}
      @Sse(':id')
  stream(@Param('id') id: string): Observable<{ data: string }> {
    const stream$ = this.streamService.createStream(id);
    stream$.pipe(tap((data) => console.log(`Received data: ${data}`)));
    return stream$ as unknown as Observable<{ data: string }>;
  }
}
